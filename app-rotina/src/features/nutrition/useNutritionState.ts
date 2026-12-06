import { useCallback, useState } from 'react'
import type { BodyMeasurement, MealLog } from '../../core/types'
import { repository } from '../../infrastructure/repository'

const readableError = (error: unknown, fallback: string) => error instanceof Error ? error.message : fallback

export function useNutritionState(onMessage: (message: string) => void) {
  const [bodyMeasurements, setBodyMeasurements] = useState<BodyMeasurement[]>([])
  const [mealLogs, setMealLogs] = useState<MealLog[]>([])

  const hydrateNutrition = useCallback((data: { bodyMeasurements: BodyMeasurement[]; mealLogs: MealLog[] }) => {
    setBodyMeasurements(data.bodyMeasurements)
    setMealLogs(data.mealLogs)
  }, [])

  async function saveBodyMeasurement(next: BodyMeasurement) {
    try {
      await repository.saveBodyMeasurement(next)
      setBodyMeasurements((current) => [...current.filter((item) => item.id !== next.id), next])
      onMessage('Medida salva neste aparelho.')
      return true
    } catch (error) { onMessage(readableError(error, 'Não foi possível salvar a medida.')); return false }
  }

  async function deleteBodyMeasurement(id: string) {
    try {
      await repository.deleteBodyMeasurement(id)
      setBodyMeasurements((current) => current.filter((item) => item.id !== id))
      onMessage('Medida corporal excluída.')
      return true
    } catch (error) { onMessage(readableError(error, 'Não foi possível excluir a medida.')); return false }
  }

  async function saveMealLog(next: MealLog) {
    try {
      await repository.saveMealLog(next)
      setMealLogs((current) => [...current.filter((item) => item.id !== next.id), next])
      onMessage('Refeição salva neste aparelho.')
      return true
    } catch (error) { onMessage(readableError(error, 'Não foi possível salvar a refeição.')); return false }
  }

  async function deleteMealLog(id: string) {
    try {
      await repository.deleteMealLog(id)
      setMealLogs((current) => current.filter((item) => item.id !== id))
      onMessage('Registro de refeição excluído.')
      return true
    } catch (error) { onMessage(readableError(error, 'Não foi possível excluir a refeição.')); return false }
  }

  return { bodyMeasurements, mealLogs, hydrateNutrition, saveBodyMeasurement, deleteBodyMeasurement, saveMealLog, deleteMealLog }
}
