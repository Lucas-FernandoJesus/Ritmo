import { describe, expect, it } from 'vitest'
import { defaultSettings, upgradeAppearance, withScheduleStart } from './settings'

describe('ajustes', () => {
  it('preserva horário final ao limpar apenas o horário inicial', () => {
    const settings = defaultSettings()
    settings.scheduleOverrides.work = { startTime: '09:00', endTime: '17:00' }
    const updated = withScheduleStart(settings, 'work', '')
    expect(updated.scheduleOverrides.work).toEqual({ endTime: '17:00' })
    expect(settings.scheduleOverrides.work).toEqual({ startTime: '09:00', endTime: '17:00' })
    expect(withScheduleStart(defaultSettings(), 'work', '').scheduleOverrides).toEqual({})
  })

  it('ativa o novo tema escuro apenas na primeira migração de aparência', () => {
    const oldSystem = { ...defaultSettings(), theme: 'system' as const, appearanceVersion: undefined }
    const upgraded = upgradeAppearance(oldSystem)
    expect(upgraded.theme).toBe('dark')
    expect(upgraded.appearanceVersion).toBe(2)
    expect(upgradeAppearance({ ...upgraded, theme: 'system' }).theme).toBe('system')
    expect(upgradeAppearance({ ...oldSystem, theme: 'light' }).theme).toBe('light')
  })

  it('inicia novas instalações no tema Claro sem alterar a migração legada', () => {
    expect(defaultSettings().theme).toBe('light')
  })
})
