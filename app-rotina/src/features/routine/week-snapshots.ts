import type { AppSettings, DailyPlanSnapshot, RoutineMode } from '../../core/types'
import { localDateKey, weekBounds } from '../../core/dates'
import { createDailyPlanSnapshot } from '../../core/routine'
import { routineItems } from './data'

export function weekDateKeys(localDate: string): string[] {
  const { weekStart } = weekBounds(localDate)
  const start = new Date(`${weekStart}T12:00:00`)
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    return localDateKey(date)
  })
}

// Cria os snapshots ausentes da semana; com replaceFrom, refaz também os dias a partir dessa data.
export function prepareWeekSnapshots(existing: DailyPlanSnapshot[], localDate: string, mode: RoutineMode, settings: AppSettings, replaceFrom?: string) {
  const byDate = new Map(existing.map((snapshot) => [snapshot.localDate, snapshot]))
  const changed: DailyPlanSnapshot[] = []
  for (const date of weekDateKeys(localDate)) {
    if (byDate.has(date) && (!replaceFrom || date < replaceFrom)) continue
    const snapshot = createDailyPlanSnapshot(date, mode, routineItems, settings)
    byDate.set(date, snapshot)
    changed.push(snapshot)
  }
  return { all: [...byDate.values()], changed }
}
