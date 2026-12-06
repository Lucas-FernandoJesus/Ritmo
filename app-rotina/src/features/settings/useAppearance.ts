import { useState, type Dispatch, type SetStateAction } from 'react'
import type { AppSettings } from '../../core/types'
import { repository } from '../../infrastructure/repository'
import { applyDocumentTheme, effectiveTheme, type AppearanceFeedback, type EffectiveTheme } from './theme'

// Aplica o tema imediatamente e restaura o anterior se a gravação falhar.
export function useAppearance(settings: AppSettings, setSettings: Dispatch<SetStateAction<AppSettings>>) {
  const [appearanceSaving, setAppearanceSaving] = useState(false)
  const [appearanceFeedback, setAppearanceFeedback] = useState<AppearanceFeedback>({ kind: 'idle', message: '' })

  async function changeAppearance(nextTheme: EffectiveTheme) {
    if (appearanceSaving) return false
    if (effectiveTheme(settings.theme) === nextTheme) return true
    const previousSettings = settings
    const nextSettings: AppSettings = { ...settings, theme: nextTheme, appearanceVersion: 2 }
    applyDocumentTheme(nextTheme)
    setSettings(nextSettings)
    setAppearanceSaving(true)
    setAppearanceFeedback({ kind: 'saving', message: 'Salvando aparência…' })
    try {
      await repository.saveSettings(nextSettings)
      setAppearanceFeedback({ kind: 'saved', message: `Aparência ${nextTheme === 'light' ? 'clara' : 'escura'} salva neste aparelho.` })
      return true
    } catch {
      const previousTheme = effectiveTheme(previousSettings.theme)
      applyDocumentTheme(previousTheme)
      setSettings((current) => ({ ...current, theme: previousTheme, appearanceVersion: 2 }))
      setAppearanceFeedback({ kind: 'error', message: `Não foi possível salvar a aparência. O modo ${previousTheme === 'light' ? 'claro' : 'escuro'} foi restaurado; tente novamente.` })
      return false
    } finally {
      setAppearanceSaving(false)
    }
  }

  return { appearanceSaving, appearanceFeedback, changeAppearance }
}
