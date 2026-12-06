import { describe, expect, it } from 'vitest'
import * as validation from './validation'
import { validateBackup } from './validation'
import { defaultSettings } from './settings'
import type { BackupData, DailyPlanSnapshot } from './types'

function validBackup(): BackupData {
  return {
    schemaVersion: 1,
    exportedAt: '2026-09-24T18:00:00.000Z',
    completions: [{ id: '2026-09-24:wake', localDate: '2026-09-24', routineItemId: 'wake', state: 'done', changedAt: '2026-09-24T10:00:00.000Z' }],
    checkIns: [{ localDate: '2026-09-24', enoughSleep: true, fatigueLevel: 1, armCondition: 'habitual', safeToRide: true }],
    deliveryShifts: [{ id: 'shift-1', localDate: '2026-09-24', startTime: '18:00', endTime: '20:00', hours: 2, kilometers: 40, grossRevenue: 120, fuelCost: 20, maintenanceReserve: 10, otherExpenses: 5, estimatedResult: 85, resultPerHour: 42.5, resultPerKilometer: 2.125, fatigueLevel: 1, armCondition: 'habitual', createdAt: '2026-09-24T21:00:00.000Z' }],
    expenses: [{ id: 'expense-1', localDate: '2026-09-24', description: 'Mercado', category: 'Alimentação', amount: 42.5, createdAt: '2026-09-24T18:00:00.000Z' }],
    studyLogs: [{ id: 'study-1', localDate: '2026-09-24', area: 'Inglês', minutes: 25, content: 'Vocabulário', createdAt: '2026-09-24T18:00:00.000Z' }],
    progress: [{ id: 'week-1-0', week: 1, item: 'Testar rotina', state: 'done', completedAt: '2026-09-24T18:00:00.000Z' }],
    settings: defaultSettings(),
  }
}

const cloneBackup = () => structuredClone(validBackup())

describe('progresso técnico de Muay Thai nos ajustes', () => {
  it('aceita ajustes antigos sem progresso e um mapa válido sem exigir migração', () => {
    const legacy = defaultSettings()
    delete legacy.muayProgress
    expect(validation.isValidSettings(legacy)).toBe(true)
    expect(validation.isValidSettings({
      ...defaultSettings(),
      muayProgress: { base: 'praticado', directions: 'confortavel', roundhouse: 'repetir' },
    })).toBe(true)
  })

  it('rejeita estados desconhecidos ou chaves inseguras no progresso técnico', () => {
    expect(validation.isValidSettings({ ...defaultSettings(), muayProgress: { base: 'dominado' } })).toBe(false)
    expect(validation.isValidSettings({ ...defaultSettings(), muayProgress: { '../base': 'praticado' } })).toBe(false)
  })
})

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

describe('validação de registros e backup', () => {
  it('rejeita backup com versão incompatível', () => {
    expect(validateBackup({ schemaVersion: 999 })).toBe(false)
  })

  it('aceita backup completo e coerente', () => {
    expect(validateBackup(validBackup())).toBe(true)
  })

  it('recusa datas ISO que o motor JavaScript normalizaria para outro dia', () => {
    const invalidExport = cloneBackup()
    invalidExport.exportedAt = '2026-02-31T18:00:00.000Z'
    expect(validateBackup(invalidExport)).toBe(false)

    const invalidCreation = cloneBackup()
    invalidCreation.expenses[0].createdAt = '2026-09-31T18:00:00.000Z'
    expect(validateBackup(invalidCreation)).toBe(false)
  })

  it('mantém backups antigos compatíveis e valida a preferência de aparência', () => {
    const oldBackup = cloneBackup()
    delete oldBackup.settings.theme
    delete oldBackup.settings.trainingWeek
    expect(validateBackup(oldBackup)).toBe(true)

    const darkBackup = cloneBackup()
    darkBackup.settings.theme = 'dark'
    expect(validateBackup(darkBackup)).toBe(true)

    const legacySystemBackup = cloneBackup()
    legacySystemBackup.settings.theme = 'system'
    expect(validateBackup(legacySystemBackup)).toBe(true)

    const invalidTheme = cloneBackup()
    invalidTheme.settings.theme = 'neon' as 'light'
    expect(validateBackup(invalidTheme)).toBe(false)
  })

  it('aceita snapshots em backups novos sem exigi-los em backups antigos', () => {
    const oldBackup = cloneBackup()
    expect(validateBackup(oldBackup)).toBe(true)

    const newBackup = cloneBackup()
    newBackup.dailySnapshots = [mondaySnapshot]
    expect(validateBackup(newBackup)).toBe(true)
  })

  it('rejeita snapshots adulterados ou duplicados no backup', () => {
    const invalidMode = cloneBackup()
    invalidMode.dailySnapshots = [{ ...mondaySnapshot, mode: 'turbo' } as unknown as DailyPlanSnapshot]
    expect(validateBackup(invalidMode)).toBe(false)

    const duplicate = cloneBackup()
    duplicate.dailySnapshots = [mondaySnapshot, { ...mondaySnapshot }]
    expect(validateBackup(duplicate)).toBe(false)
  })

  it('valida a semana opcional do treino sem exigir migração de backups antigos', () => {
    const firstWeek = cloneBackup()
    firstWeek.settings.trainingWeek = 1
    expect(validateBackup(firstWeek)).toBe(true)

    const lastWeek = cloneBackup()
    lastWeek.settings.trainingWeek = 24
    expect(validateBackup(lastWeek)).toBe(true)

    const invalidWeek = cloneBackup()
    invalidWeek.settings.trainingWeek = 25
    expect(validateBackup(invalidWeek)).toBe(false)

    const fractionalWeek = cloneBackup()
    fractionalWeek.settings.trainingWeek = 3.5
    expect(validateBackup(fractionalWeek)).toBe(false)
  })

  it('rejeita IDs duplicados, datas impossíveis e vínculos adulterados', () => {
    const duplicate = cloneBackup()
    duplicate.expenses.push({ ...duplicate.expenses[0] })
    expect(validateBackup(duplicate)).toBe(false)

    const impossibleDate = cloneBackup()
    impossibleDate.checkIns[0].localDate = '2026-02-31'
    expect(validateBackup(impossibleDate)).toBe(false)

    const mismatchedId = cloneBackup()
    mismatchedId.completions[0].id = '2026-09-23:wake'
    expect(validateBackup(mismatchedId)).toBe(false)

    const looseTimestamp = cloneBackup()
    looseTimestamp.exportedAt = '1'
    expect(validateBackup(looseTimestamp)).toBe(false)
  })

  it('rejeita totais de delivery adulterados e números negativos', () => {
    const tamperedResult = cloneBackup()
    tamperedResult.deliveryShifts[0].estimatedResult = 999
    expect(validateBackup(tamperedResult)).toBe(false)

    const negativeExpense = cloneBackup()
    negativeExpense.expenses[0].amount = -10
    expect(validateBackup(negativeExpense)).toBe(false)
  })

  it('rejeita configurações e estados internos desconhecidos', () => {
    const invalidMode = cloneBackup()
    invalidMode.settings.preferredMode = 'turbo' as 'normal'
    expect(validateBackup(invalidMode)).toBe(false)

    const invalidTime = cloneBackup()
    invalidTime.settings.scheduleOverrides.wake = { startTime: '29:90' }
    expect(validateBackup(invalidTime)).toBe(false)

    const pendingWithDate = cloneBackup()
    pendingWithDate.progress[0].state = 'pending'
    expect(validateBackup(pendingWithDate)).toBe(false)
  })

  it('valida medidas corporais dentro de limites seguros e com identidade diária', () => {
    const measurementDomain = validation as typeof validation & {
      isValidBodyMeasurement?: (value: unknown) => boolean
    }
    const valid = { id: '2026-10-01', localDate: '2026-10-01', weightKg: 100, waistCm: 110.5, createdAt: '2026-10-01T10:00:00.000Z', updatedAt: '2026-10-01T10:00:00.000Z' }

    expect(measurementDomain.isValidBodyMeasurement?.(valid)).toBe(true)
    expect(measurementDomain.isValidBodyMeasurement?.({ ...valid, id: 'outro-dia' })).toBe(false)
    expect(measurementDomain.isValidBodyMeasurement?.({ ...valid, weightKg: 0 })).toBe(false)
    expect(measurementDomain.isValidBodyMeasurement?.({ ...valid, waistCm: 0 })).toBe(false)
    expect(measurementDomain.isValidBodyMeasurement?.({ ...valid, waistCm: undefined })).toBe(true)
  })

  it('aceita medidas opcionais em backups novos sem exigi-las nos antigos', () => {
    const withMeasurements = {
      ...validBackup(),
      bodyMeasurements: [{ id: '2026-10-01', localDate: '2026-10-01', weightKg: 100, waistCm: 110, createdAt: '2026-10-01T10:00:00.000Z', updatedAt: '2026-10-01T10:00:00.000Z' }],
    }
    const duplicated = { ...withMeasurements, bodyMeasurements: [...withMeasurements.bodyMeasurements, { ...withMeasurements.bodyMeasurements[0] }] }

    expect(validateBackup(withMeasurements)).toBe(true)
    expect(validateBackup(duplicated)).toBe(false)
  })

  it('valida um único resultado observado para cada refeição do dia', () => {
    const mealDomain = validation as typeof validation & { isValidMealLog?: (value: unknown) => boolean }
    const valid = { id: '2026-10-01:lunch', localDate: '2026-10-01', meal: 'lunch', outcome: 'with-protein', note: 'Frango, arroz e feijão', createdAt: '2026-10-01T15:00:00.000Z', updatedAt: '2026-10-01T15:00:00.000Z' }

    expect(mealDomain.isValidMealLog?.(valid)).toBe(true)
    expect(mealDomain.isValidMealLog?.({ ...valid, id: '2026-10-01:dinner' })).toBe(false)
    expect(mealDomain.isValidMealLog?.({ ...valid, outcome: 'perfeito' })).toBe(false)
    expect(mealDomain.isValidMealLog?.({ ...valid, note: 'x'.repeat(501) })).toBe(false)
  })

  it('aceita refeições opcionais em backups novos e rejeita identidade duplicada', () => {
    const meal = { id: '2026-10-01:lunch', localDate: '2026-10-01', meal: 'lunch', outcome: 'with-protein', note: 'Frango, arroz e feijão', createdAt: '2026-10-01T15:00:00.000Z', updatedAt: '2026-10-01T15:00:00.000Z' }
    const withMeals = { ...validBackup(), mealLogs: [meal] }
    const duplicated = { ...withMeals, mealLogs: [meal, { ...meal }] }

    expect(validateBackup(withMeals)).toBe(true)
    expect(validateBackup(duplicated)).toBe(false)
  })
})
