import type { AppSettings } from './types'

export const SCHEMA_VERSION = 1

export function defaultSettings(): AppSettings {
  return { id: 'settings', scheduleOverrides: {}, disabledActivities: [], preferredMode: 'normal', trainingWeek: 1, muayProgress: {}, theme: 'light', appearanceVersion: 2, schemaVersion: SCHEMA_VERSION }
}

export function upgradeAppearance(settings: AppSettings): AppSettings {
  if (settings.appearanceVersion === 2) return settings
  return { ...settings, theme: settings.theme === 'light' || settings.theme === 'dark' ? settings.theme : 'dark', appearanceVersion: 2 }
}

export function withScheduleStart(settings: AppSettings, itemId: string, startTime: string): AppSettings {
  const overrides = { ...settings.scheduleOverrides }
  const next = { ...overrides[itemId] }
  delete next.startTime
  if (startTime) next.startTime = startTime
  if (Object.keys(next).length) overrides[itemId] = next
  else delete overrides[itemId]
  return { ...settings, scheduleOverrides: overrides }
}
