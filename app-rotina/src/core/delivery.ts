import type { DailyCheckIn, DeliveryShift } from './types'
import { isTime } from './guards'

export function rideSafety(checkIn: DailyCheckIn | null): { allowed: boolean; reason: string } {
  if (!checkIn || [checkIn.enoughSleep, checkIn.fatigueLevel, checkIn.armCondition, checkIn.safeToRide].some((value) => value === null)) {
    return { allowed: false, reason: 'Complete a checagem antes de decidir pilotar.' }
  }
  if (!checkIn.enoughSleep) return { allowed: false, reason: 'Sono insuficiente: não inicie o delivery.' }
  if ((checkIn.fatigueLevel ?? 0) >= 2) return { allowed: false, reason: 'Cansaço relevante: descanse e não pilote.' }
  if (checkIn.armCondition !== 'habitual') return { allowed: false, reason: 'Braço com alteração ou dor: não pilote e procure orientação adequada.' }
  if (!checkIn.safeToRide) return { allowed: false, reason: 'Sem controle seguro da moto: não pilote.' }
  return { allowed: true, reason: 'Checagem compatível com pilotagem; reavalie se algo mudar.' }
}

export function rideSafetyForDate(checkIn: DailyCheckIn | null, localDate: string) {
  return rideSafety(checkIn?.localDate === localDate ? checkIn : null)
}

const nonNegativeOrNull = (value: number | null | undefined) => value == null || !Number.isFinite(value) || value < 0 ? null : value

export function shiftDuration(startTime: string, endTime: string): number | null {
  if (!isTime(startTime) || !isTime(endTime)) return null
  const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
  const difference = minutes(endTime) - minutes(startTime)
  return (difference < 0 ? difference + 24 * 60 : difference) / 60
}

export function calculateDelivery(input: Pick<DeliveryShift, 'grossRevenue' | 'fuelCost' | 'maintenanceReserve' | 'otherExpenses' | 'hours' | 'kilometers'>) {
  const revenue = nonNegativeOrNull(input.grossRevenue)
  const costs = [input.fuelCost, input.maintenanceReserve, input.otherExpenses].map(nonNegativeOrNull)
  if (revenue === null || costs.some((value) => value === null)) {
    return { estimatedResult: null, resultPerHour: null, resultPerKilometer: null }
  }
  const estimatedResult = revenue - (costs as number[]).reduce((sum, value) => sum + value, 0)
  if (!Number.isFinite(estimatedResult)) return { estimatedResult: null, resultPerHour: null, resultPerKilometer: null }
  const hours = nonNegativeOrNull(input.hours)
  const kilometers = nonNegativeOrNull(input.kilometers)
  const resultPerHour = hours && hours > 0 ? estimatedResult / hours : null
  const resultPerKilometer = kilometers && kilometers > 0 ? estimatedResult / kilometers : null
  return { estimatedResult, resultPerHour, resultPerKilometer }
}
