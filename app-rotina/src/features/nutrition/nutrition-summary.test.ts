import { describe, expect, it } from 'vitest'
import * as nutrition from './nutrition-summary'

describe('resumos de nutrição', () => {
  it('compara a média móvel dos últimos sete dias com os sete anteriores', () => {
    const measurementDomain = nutrition as typeof nutrition & {
      summarizeBodyTrend?: (measurements: Array<{ localDate: string, weightKg: number }>, today: string) => unknown
    }
    const measurements = [
      { localDate: '2026-10-01', weightKg: 100.4 },
      { localDate: '2026-10-04', weightKg: 100 },
      { localDate: '2026-10-07', weightKg: 99.6 },
      { localDate: '2026-10-08', weightKg: 99.4 },
      { localDate: '2026-10-10', weightKg: 99 },
      { localDate: '2026-10-14', weightKg: 98.6 },
    ]

    expect(measurementDomain.summarizeBodyTrend?.(measurements, '2026-10-14')).toEqual({
      latestWeightKg: 98.6,
      currentAverageKg: 99,
      previousAverageKg: 100,
      weeklyChangeKg: -1,
    })
  })

  it('resume somente as refeições registradas na data solicitada', () => {
    const mealDomain = nutrition as typeof nutrition & {
      summarizeMealDay?: (logs: Array<{ localDate: string, outcome: string }>, date: string) => unknown
    }
    const logs = [
      { localDate: '2026-10-01', outcome: 'with-protein' },
      { localDate: '2026-10-01', outcome: 'without-protein' },
      { localDate: '2026-10-01', outcome: 'skipped' },
      { localDate: '2026-09-30', outcome: 'with-protein' },
    ]

    expect(mealDomain.summarizeMealDay?.(logs, '2026-10-01')).toEqual({ registered: 3, proteinMeals: 1, mealsEaten: 2, skipped: 1 })
  })
})
