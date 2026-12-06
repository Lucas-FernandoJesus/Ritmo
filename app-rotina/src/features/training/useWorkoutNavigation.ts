import { useEffect, useState } from 'react'
import type { TrainingSelection } from './components/TrainingViews'

export const workoutFromUrl = (): TrainingSelection | null => {
  const value = new URLSearchParams(window.location.search).get('treino')
  return value === 'A' || value === 'B' || value === 'muay-mon' || value === 'muay-fri' ? value : null
}

// Mantém a sessão de treino aberta sincronizada com `?treino=` e com o Voltar do navegador.
export function useWorkoutNavigation(onNavigated: () => void) {
  const [trainingSelection, setTrainingSelection] = useState<TrainingSelection | null>(workoutFromUrl)

  useEffect(() => {
    const onPopState = () => setTrainingSelection(workoutFromUrl())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  function openWorkout(selection: TrainingSelection) {
    const url = new URL(window.location.href)
    url.searchParams.set('treino', selection)
    window.history.pushState({ ...window.history.state, ritmoWorkout: true }, '', url)
    setTrainingSelection(selection)
    onNavigated()
  }

  function closeWorkout() {
    if (window.history.state?.ritmoWorkout) {
      window.history.back()
    } else {
      clearWorkout()
    }
    onNavigated()
  }

  // Sai da sessão sem criar entrada no histórico, usado ao trocar de tela pelo menu.
  function clearWorkout() {
    const url = new URL(window.location.href)
    url.searchParams.delete('treino')
    window.history.replaceState(window.history.state, '', url)
    setTrainingSelection(null)
  }

  return { trainingSelection, openWorkout, closeWorkout, clearWorkout }
}
