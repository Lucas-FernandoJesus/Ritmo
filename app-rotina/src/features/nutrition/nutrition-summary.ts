import type { BodyMeasurement, MealLog } from '../../core/types'
import { addLocalDays } from '../../core/dates'

export function summarizeBodyTrend(measurements: readonly Pick<BodyMeasurement, 'localDate' | 'weightKg'>[], today: string) {
  const round = (value: number) => Math.round(value * 10) / 10
  const average = (values: number[]) => values.length ? round(values.reduce((sum, value) => sum + value, 0) / values.length) : null
  const currentStart = addLocalDays(today, -6)
  const previousStart = addLocalDays(today, -13)
  const previousEnd = addLocalDays(today, -7)
  const eligible = measurements.filter((item) => item.localDate <= today).sort((a, b) => a.localDate.localeCompare(b.localDate))
  const currentAverageKg = average(eligible.filter((item) => item.localDate >= currentStart).map((item) => item.weightKg))
  const previousAverageKg = average(eligible.filter((item) => item.localDate >= previousStart && item.localDate <= previousEnd).map((item) => item.weightKg))
  return {
    latestWeightKg: eligible.at(-1)?.weightKg ?? null,
    currentAverageKg,
    previousAverageKg,
    weeklyChangeKg: currentAverageKg === null || previousAverageKg === null ? null : round(currentAverageKg - previousAverageKg),
  }
}

export function summarizeMealDay(logs: readonly Pick<MealLog, 'localDate' | 'outcome'>[], localDate: string) {
  const daily = logs.filter((item) => item.localDate === localDate)
  return {
    registered: daily.length,
    proteinMeals: daily.filter((item) => item.outcome === 'with-protein').length,
    mealsEaten: daily.filter((item) => item.outcome !== 'skipped').length,
    skipped: daily.filter((item) => item.outcome === 'skipped').length,
  }
}
