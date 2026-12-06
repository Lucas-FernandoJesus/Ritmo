import { describe, expect, it } from 'vitest'
import { prepareWeekSnapshots, weekDateKeys } from './week-snapshots'
import { createDailyPlanSnapshot } from '../../core/routine'
import { defaultSettings } from '../../core/settings'
import { routineItems } from './data'

describe('snapshots da semana', () => {
  it('lista as datas de segunda a domingo da semana consultada', () => {
    expect(weekDateKeys('2026-09-24')).toEqual(['2026-09-21', '2026-09-22', '2026-09-23', '2026-09-24', '2026-09-25', '2026-09-26', '2026-09-27'])
    expect(weekDateKeys('2026-09-27')[0]).toBe('2026-09-21')
  })

  it('cria somente os dias ausentes e preserva os snapshots existentes', () => {
    const settings = defaultSettings()
    const existing = createDailyPlanSnapshot('2026-09-21', 'minimo', routineItems, settings, '2026-09-21T08:00:00.000Z')
    const plan = prepareWeekSnapshots([existing], '2026-09-24', 'normal', settings)

    expect(plan.changed.map((snapshot) => snapshot.localDate)).toEqual(['2026-09-22', '2026-09-23', '2026-09-24', '2026-09-25', '2026-09-26', '2026-09-27'])
    expect(plan.all).toHaveLength(7)
    expect(plan.all.find((snapshot) => snapshot.localDate === '2026-09-21')).toBe(existing)
  })

  it('substitui a partir da data informada sem alterar os dias anteriores', () => {
    const settings = defaultSettings()
    const week = prepareWeekSnapshots([], '2026-09-24', 'normal', settings).all
    const plan = prepareWeekSnapshots(week, '2026-09-24', 'reduzido', settings, '2026-09-24')

    expect(plan.changed.map((snapshot) => snapshot.localDate)).toEqual(['2026-09-24', '2026-09-25', '2026-09-26', '2026-09-27'])
    expect(plan.changed.every((snapshot) => snapshot.mode === 'reduzido')).toBe(true)
    expect(plan.all.filter((snapshot) => snapshot.localDate < '2026-09-24').every((snapshot) => snapshot.mode === 'normal')).toBe(true)
  })
})
