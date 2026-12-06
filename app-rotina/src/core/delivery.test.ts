import { describe, expect, it } from 'vitest'
import { calculateDelivery, rideSafety, rideSafetyForDate } from './delivery'

describe('regras do delivery', () => {
  it('calcula resultado estimado e índices', () => {
    expect(calculateDelivery({ grossRevenue: 200, fuelCost: 30, maintenanceReserve: 20, otherExpenses: 10, hours: 4, kilometers: 80 }))
      .toEqual({ estimatedResult: 140, resultPerHour: 35, resultPerKilometer: 1.75 })
  })

  it('protege divisões por zero e dados ausentes', () => {
    expect(calculateDelivery({ grossRevenue: 100, fuelCost: 10, maintenanceReserve: 5, otherExpenses: 0, hours: 0, kilometers: 0 }))
      .toEqual({ estimatedResult: 85, resultPerHour: null, resultPerKilometer: null })
    expect(calculateDelivery({ grossRevenue: null, fuelCost: 10, maintenanceReserve: 5, otherExpenses: 0, hours: 2, kilometers: 20 }).estimatedResult).toBeNull()
  })

  it('rejeita valores financeiros negativos ou não finitos', () => {
    expect(calculateDelivery({ grossRevenue: -1, fuelCost: 0, maintenanceReserve: 0, otherExpenses: 0, hours: 1, kilometers: 1 }))
      .toEqual({ estimatedResult: null, resultPerHour: null, resultPerKilometer: null })
    expect(calculateDelivery({ grossRevenue: 100, fuelCost: Number.POSITIVE_INFINITY, maintenanceReserve: 0, otherExpenses: 0, hours: 1, kilometers: 1 }))
      .toEqual({ estimatedResult: null, resultPerHour: null, resultPerKilometer: null })
    expect(calculateDelivery({ grossRevenue: Number.MAX_VALUE, fuelCost: Number.MAX_VALUE, maintenanceReserve: Number.MAX_VALUE, otherExpenses: 0, hours: 1, kilometers: 1 }))
      .toEqual({ estimatedResult: null, resultPerHour: null, resultPerKilometer: null })
  })

  it('mantém cálculos finitos e coerentes em uma grade ampla de valores', () => {
    for (const revenue of [0, 1, 99.99, 10_000, 1_000_000]) {
      for (const fuel of [0, 0.01, 100, 999.99]) {
        for (const hours of [0, 0.25, 1, 12, 100]) {
          const result = calculateDelivery({ grossRevenue: revenue, fuelCost: fuel, maintenanceReserve: 10, otherExpenses: 5, hours, kilometers: 40 })
          expect(result.estimatedResult).toBeCloseTo(revenue - fuel - 15)
          expect(result.resultPerHour).toBe(hours === 0 ? null : (revenue - fuel - 15) / hours)
          expect(result.resultPerKilometer).toBeCloseTo((revenue - fuel - 15) / 40)
          expect(Object.values(result).every((value) => value === null || Number.isFinite(value))).toBe(true)
        }
      }
    }
  })

  it('bloqueia pilotagem sem checagem ou com risco', () => {
    expect(rideSafety(null).allowed).toBe(false)
    expect(rideSafety({ localDate: '2026-09-24', enoughSleep: true, fatigueLevel: 2, armCondition: 'habitual', safeToRide: true }).allowed).toBe(false)
    expect(rideSafety({ localDate: '2026-09-24', enoughSleep: true, fatigueLevel: 1, armCondition: 'habitual', safeToRide: true }).allowed).toBe(true)
    expect(rideSafetyForDate({ localDate: '2026-09-23', enoughSleep: true, fatigueLevel: 1, armCondition: 'habitual', safeToRide: true }, '2026-09-24').allowed).toBe(false)
  })
})
