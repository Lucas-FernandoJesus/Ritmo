import type { AppSettings, DailyCompletion, DailyPlanSnapshot, DailyProgressSummary, RoutineItem, RoutineMode, StudyLog, ThirtyDayProgress, WeeklyProgressSummary } from './types'
import { parseLocalDate, weekBounds } from './dates'

export function filterRoutineForDay(items: RoutineItem[], day: number, mode: RoutineMode, settings: AppSettings): RoutineItem[] {
  return items
    .filter((item) => item.active && item.days.includes(day as 0 | 1 | 2 | 3 | 4 | 5 | 6))
    .filter((item) => item.modes.includes(mode))
    .filter((item) => !settings.disabledActivities.includes(item.id))
    .map((item) => ({ ...item, ...settings.scheduleOverrides[item.id] }))
    .sort((a, b) => (a.startTime ?? '99:99').localeCompare(b.startTime ?? '99:99'))
}

export function createDailyPlanSnapshot(localDate: string, mode: RoutineMode, items: RoutineItem[], settings: AppSettings, capturedAt = new Date().toISOString()): DailyPlanSnapshot {
  const day = parseLocalDate(localDate).getDay()
  const activities = filterRoutineForDay(items, day, mode, settings).map((item) => ({
    routineItemId: item.id,
    title: item.title,
    area: item.area,
    nature: item.nature,
    ...(item.startTime ? { startTime: item.startTime } : {}),
    ...(item.endTime ? { endTime: item.endTime } : {}),
  }))
  return { id: localDate, localDate, mode, activities, capturedAt }
}

export function summarizeDailyProgress(snapshot: DailyPlanSnapshot, completions: DailyCompletion[]): DailyProgressSummary {
  const requiredIds = new Set(snapshot.activities.filter((activity) => activity.nature !== 'opcional').map((activity) => activity.routineItemId))
  const completedIds = new Set(completions
    .filter((completion) => completion.localDate === snapshot.localDate && completion.state === 'done' && requiredIds.has(completion.routineItemId))
    .map((completion) => completion.routineItemId))
  const requiredCount = requiredIds.size
  const completedRequiredCount = completedIds.size
  return {
    planned: requiredCount > 0,
    completed: requiredCount > 0 && completedRequiredCount === requiredCount,
    requiredCount,
    completedRequiredCount,
  }
}

export function summarizeWeeklyProgress(localDate: string, snapshots: DailyPlanSnapshot[], completions: DailyCompletion[]): WeeklyProgressSummary {
  const { weekStart, weekEnd } = weekBounds(localDate)
  const daily = snapshots
    .filter((snapshot) => snapshot.localDate >= weekStart && snapshot.localDate <= localDate)
    .map((snapshot) => summarizeDailyProgress(snapshot, completions))
    .filter((summary) => summary.planned)
  const requiredActivities = daily.reduce((total, summary) => total + summary.requiredCount, 0)
  const completedRequiredActivities = daily.reduce((total, summary) => total + summary.completedRequiredCount, 0)
  return {
    weekStart,
    weekEnd,
    plannedDays: daily.length,
    completedDays: daily.filter((summary) => summary.completed).length,
    requiredActivities,
    completedRequiredActivities,
    activityPercentage: requiredActivities ? Math.round(completedRequiredActivities / requiredActivities * 100) : 0,
  }
}

type LinkableRecord =
  | { kind: 'study', area: StudyLog['area'] }
  | { kind: 'delivery', startTime: string, endTime: string }
  | { kind: 'expense' }

const studyActivityIds: Partial<Record<StudyLog['area'], string>> = {
  'Inglês': 'english',
  'Programação': 'programming',
  'Leitura': 'short-study',
}

function timeRangesOverlap(firstStart: string, firstEnd: string, secondStart: string, secondEnd: string): boolean {
  return firstStart < secondEnd && firstEnd > secondStart
}

export function findLinkedActivityId(snapshot: DailyPlanSnapshot, record: LinkableRecord): string | null {
  if (record.kind === 'study') {
    const expectedId = studyActivityIds[record.area]
    if (!expectedId) return null
    const candidates = snapshot.activities.filter((activity) => activity.routineItemId === expectedId)
    return candidates.length === 1 ? candidates[0].routineItemId : null
  }

  if (record.kind === 'expense') {
    const candidates = snapshot.activities.filter((activity) => activity.area === 'financas')
    return candidates.length === 1 ? candidates[0].routineItemId : null
  }

  const candidates = snapshot.activities.filter((activity) => activity.area === 'delivery')
  if (candidates.length === 1) return candidates[0].routineItemId
  const matching = candidates.filter((activity) => activity.startTime && activity.endTime
    && timeRangesOverlap(record.startTime, record.endTime, activity.startTime, activity.endTime))
  return matching.length === 1 ? matching[0].routineItemId : null
}

export function summarizePlanProgress(progress: ThirtyDayProgress[], plan: readonly { week: number; items: readonly string[] }[]) {
  const validIds = new Set(plan.flatMap((stage) => stage.items.map((_, index) => `week-${stage.week}-${index}`)))
  const completedIds = new Set(progress.filter((item) => item.state === 'done' && validIds.has(item.id)).map((item) => item.id))
  const total = validIds.size
  return { completedIds, total, completedCount: completedIds.size, percentage: total ? Math.round(completedIds.size / total * 100) : 0 }
}
