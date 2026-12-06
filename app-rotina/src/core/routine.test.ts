import { describe, expect, it } from 'vitest'
import * as routine from './routine'
import { filterRoutineForDay, summarizePlanProgress } from './routine'
import { localDateKey } from './dates'
import { defaultSettings } from './settings'
import { progressPlan, routineItems } from '../features/routine/data'
import type { DailyPlanSnapshot } from './types'

const progressDomain = routine as unknown as {
  createDailyPlanSnapshot: (...args: unknown[]) => {
    id: string
    localDate: string
    mode: string
    activities: Array<{ routineItemId: string, title: string, area: string, nature: string, startTime?: string, endTime?: string }>
    capturedAt: string
  }
  summarizeDailyProgress: (...args: unknown[]) => {
    planned: boolean
    completed: boolean
    requiredCount: number
    completedRequiredCount: number
  }
  summarizeWeeklyProgress: (...args: unknown[]) => {
    weekStart: string
    weekEnd: string
    plannedDays: number
    completedDays: number
    requiredActivities: number
    completedRequiredActivities: number
    activityPercentage: number
  }
  findLinkedActivityId: (...args: unknown[]) => string | null
}

const mondaySnapshot: DailyPlanSnapshot = {
  id: '2026-09-21',
  localDate: '2026-09-21',
  mode: 'normal',
  capturedAt: '2026-09-21T09:00:00.000Z',
  activities: [
    { routineItemId: 'required-a', title: 'Obrigatória A', area: 'trabalho', nature: 'fixa', startTime: '08:00', endTime: '09:00' },
    { routineItemId: 'optional-a', title: 'Opcional A', area: 'lazer', nature: 'opcional' },
  ],
}

const done = (localDate: string, routineItemId: string, state: 'done' | 'skipped' = 'done') => ({
  id: `${localDate}:${routineItemId}`,
  localDate,
  routineItemId,
  state,
  changedAt: `${localDate}T18:00:00.000Z`,
})

const planProgressFixture = [{ id: 'week-1-0', week: 1 as const, item: 'Testar rotina', state: 'done' as const, completedAt: '2026-09-24T18:00:00.000Z' }]

describe('rotina e progresso', () => {
  it('mantém data local sem conversão UTC', () => {
    expect(localDateKey(new Date(2026, 8, 4, 23, 59))).toBe('2026-09-04')
  })

  it('produz listas diferentes por modo', () => {
    const settings = defaultSettings()
    const normal = filterRoutineForDay(routineItems, 1, 'normal', settings)
    const reduced = filterRoutineForDay(routineItems, 1, 'reduzido', settings)
    const minimum = filterRoutineForDay(routineItems, 1, 'minimo', settings)
    expect(normal.length).toBeGreaterThan(reduced.length)
    expect(reduced.length).toBeGreaterThan(minimum.length)
  })

  it('conta somente etapas existentes no plano de progresso', () => {
    const extra = { id: 'week-1-99', week: 1 as const, item: 'Etapa antiga', state: 'done' as const, completedAt: '2026-09-24T18:00:00.000Z' }
    const summary = summarizePlanProgress([...planProgressFixture, extra], progressPlan)
    expect(summary.completedCount).toBe(1)
    expect(summary.total).toBe(19)
    expect(summary.percentage).toBe(5)
    expect(summary.completedIds.has(extra.id)).toBe(false)
  })

  it('cria um snapshot datado com o modo e somente as atividades aplicáveis', () => {
    const snapshot = progressDomain.createDailyPlanSnapshot(
      '2026-09-22',
      'normal',
      routineItems,
      defaultSettings(),
      '2026-09-22T10:00:00.000Z',
    )

    expect(snapshot).toMatchObject({
      id: '2026-09-22',
      localDate: '2026-09-22',
      mode: 'normal',
      capturedAt: '2026-09-22T10:00:00.000Z',
    })
    expect(snapshot.activities).toContainEqual(expect.objectContaining({ routineItemId: 'strength', nature: 'flexivel' }))
    expect(snapshot.activities).toContainEqual(expect.objectContaining({ routineItemId: 'programming', nature: 'flexivel' }))
    expect(snapshot.activities.some((item) => item.routineItemId === 'short-study')).toBe(false)
  })

  it('fecha o dia quando todas as obrigatórias estão concluídas mesmo com opcional pendente', () => {
    expect(progressDomain.summarizeDailyProgress(mondaySnapshot, [done('2026-09-21', 'required-a')])).toEqual({
      planned: true,
      completed: true,
      requiredCount: 1,
      completedRequiredCount: 1,
    })
  })

  it('não fecha o dia quando uma atividade obrigatória foi pulada', () => {
    expect(progressDomain.summarizeDailyProgress(mondaySnapshot, [done('2026-09-21', 'required-a', 'skipped')])).toEqual({
      planned: true,
      completed: false,
      requiredCount: 1,
      completedRequiredCount: 0,
    })
  })

  it('resume a semana até a data consultada sem antecipar atividades futuras', () => {
    const tuesdaySnapshot = {
      ...mondaySnapshot,
      id: '2026-09-22',
      localDate: '2026-09-22',
      activities: [{ routineItemId: 'required-b', title: 'Obrigatória B', area: 'casa', nature: 'flexivel' }],
    }
    const sundaySnapshot = {
      ...mondaySnapshot,
      id: '2026-09-27',
      localDate: '2026-09-27',
      activities: [{ routineItemId: 'required-c', title: 'Obrigatória C', area: 'casa', nature: 'fixa' }],
    }
    const outsideSnapshot = { ...mondaySnapshot, id: '2026-09-28', localDate: '2026-09-28' }

    expect(progressDomain.summarizeWeeklyProgress(
      '2026-09-24',
      [mondaySnapshot, tuesdaySnapshot, sundaySnapshot, outsideSnapshot],
      [done('2026-09-21', 'required-a'), done('2026-09-22', 'required-b'), done('2026-09-27', 'required-c')],
    )).toEqual({
      weekStart: '2026-09-21',
      weekEnd: '2026-09-27',
      plannedDays: 2,
      completedDays: 2,
      requiredActivities: 2,
      completedRequiredActivities: 2,
      activityPercentage: 100,
    })
  })

  it('vincula registros somente quando uma atividade correspondente é inequívoca', () => {
    const snapshot = {
      ...mondaySnapshot,
      activities: [
        { routineItemId: 'programming', title: 'Programação', area: 'estudos', nature: 'flexivel' },
        { routineItemId: 'finances', title: 'Finanças', area: 'financas', nature: 'flexivel' },
        { routineItemId: 'sat-delivery-lunch', title: 'Delivery almoço', area: 'delivery', nature: 'opcional', startTime: '11:00', endTime: '14:00' },
        { routineItemId: 'sat-delivery-night', title: 'Delivery noite', area: 'delivery', nature: 'opcional', startTime: '18:00', endTime: '21:30' },
      ],
    }

    expect(progressDomain.findLinkedActivityId(snapshot, { kind: 'study', area: 'Programação' })).toBe('programming')
    expect(progressDomain.findLinkedActivityId(snapshot, { kind: 'expense' })).toBe('finances')
    expect(progressDomain.findLinkedActivityId(snapshot, { kind: 'delivery', startTime: '18:30', endTime: '20:00' })).toBe('sat-delivery-night')
    expect(progressDomain.findLinkedActivityId(snapshot, { kind: 'delivery', startTime: '15:00', endTime: '16:00' })).toBeNull()

    const ambiguous = { ...snapshot, activities: [...snapshot.activities, { routineItemId: 'finances-2', title: 'Outra finança', area: 'financas', nature: 'flexivel' }] }
    expect(progressDomain.findLinkedActivityId(ambiguous, { kind: 'expense' })).toBeNull()
    expect(progressDomain.findLinkedActivityId(snapshot, { kind: 'study', area: 'Outro' })).toBeNull()
  })
})
