import { isLocalDate } from './dates'

// Checagens primitivas compartilhadas pelas validações de registros e backup.

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isString(value: unknown, maxLength = 5_000): value is string {
  return typeof value === 'string' && value.length <= maxLength
}

export function isNonEmptyString(value: unknown, maxLength = 1_000): value is string {
  return isString(value, maxLength) && value.trim().length > 0
}

export function isOptionalString(value: unknown, maxLength = 5_000): value is string | undefined {
  return value === undefined || isString(value, maxLength)
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export function isNonNegativeNumber(value: unknown): value is number {
  return isFiniteNumber(value) && value >= 0
}

export function isNullableNonNegative(value: unknown): value is number | null {
  return value === null || isNonNegativeNumber(value)
}

export function isNullableFinite(value: unknown): value is number | null {
  return value === null || isFiniteNumber(value)
}

export function isOneOf<T extends readonly unknown[]>(value: unknown, allowed: T): value is T[number] {
  return allowed.includes(value)
}

export function isSafeId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,199}$/.test(value)
}

export function isDateTime(value: unknown): value is string {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(value)
    && isLocalDate(value.slice(0, 10))
    && Number.isFinite(Date.parse(value))
}

export function isTime(value: unknown): value is string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

export function hasUnique<T>(items: T[], key: (item: T) => string): boolean {
  const keys = items.map(key)
  return new Set(keys).size === keys.length
}

export function sameCalculatedValue(actual: number | null, expected: number | null): boolean {
  if (actual === null || expected === null) return actual === expected
  return Math.abs(actual - expected) < 0.000_001
}

export function isMoneyAmount(value: unknown, positive = false): value is number {
  return isNonNegativeNumber(value) && Number.isSafeInteger(Math.round(value * 100))
    && Math.abs(value * 100 - Math.round(value * 100)) < .000001 && (!positive || value >= .01)
}
