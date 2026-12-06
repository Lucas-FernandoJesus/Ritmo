import type { AccountTransfer, AppSettings, AssetAccount, BackupData, BodyMeasurement, CategoryBudget, DailyCheckIn, DailyCompletion, DailyPlanSnapshot, DeliveryShift, Expense, FinancialGoal, FinancialRecord, InstallmentPlan, MealLog, RecurringPlan, RoutineMode, StudyLog, ThirtyDayProgress } from './types'
import { anchoredMonth, occurrenceId, recurringDate } from './finance-schedule'
import { isLocalDate } from './dates'
import { calculateDelivery } from './delivery'
import { hasUnique, isDateTime, isFiniteNumber, isMoneyAmount, isNonEmptyString, isNonNegativeNumber, isNullableFinite, isNullableNonNegative, isObject, isOneOf, isOptionalString, isSafeId, isTime, sameCalculatedValue } from './guards'
import { paymentMethods } from './money'
import { SCHEMA_VERSION } from './settings'

export const MAX_BACKUP_BYTES = 10 * 1024 * 1024
const MAX_RECORDS_PER_STORE = 50_000

const routineModes: RoutineMode[] = ['normal', 'reduzido', 'minimo']
const expenseCategories = ['Moradia', 'Alimentação', 'Transporte', 'Saúde', 'Lazer', 'Desenvolvimento', 'Outros'] as const
const deliveryCostKinds = ['combustivel', 'manutencao', 'alimentacao', 'taxas', 'outros'] as const
const financialGoalTypes = ['income', 'net-income', 'delivery-income', 'delivery-net', 'savings', 'expense-limit'] as const
const studyAreas = ['Inglês', 'Programação', 'Leitura', 'Outro'] as const
const armConditions = ['habitual', 'alterado', 'dor'] as const
const completionStates = ['done', 'skipped'] as const
const progressStates = ['pending', 'done'] as const
const routineAreas = ['sono', 'saude', 'trabalho', 'treino', 'alimentacao', 'casa', 'estudos', 'financas', 'delivery', 'lazer'] as const
const routineNatures = ['fixa', 'flexivel', 'opcional'] as const
const mealSlots = ['breakfast', 'lunch', 'snack', 'dinner'] as const
const mealOutcomes = ['with-protein', 'without-protein', 'skipped'] as const

export function isValidSettings(value: unknown): value is AppSettings {
  if (!isObject(value)
    || value.id !== 'settings'
    || value.schemaVersion !== SCHEMA_VERSION
    || !isOneOf(value.preferredMode, routineModes)
    || (value.trainingWeek !== undefined && (!Number.isInteger(value.trainingWeek) || !isFiniteNumber(value.trainingWeek) || value.trainingWeek < 1 || value.trainingWeek > 24))
    || (value.muayProgress !== undefined && (!isObject(value.muayProgress) || !Object.entries(value.muayProgress).every(([id, status]) => isSafeId(id) && isOneOf(status, ['praticado', 'confortavel', 'repetir'] as const))))
    || (value.theme !== undefined && !isOneOf(value.theme, ['system', 'light', 'dark'] as const))
    || (value.appearanceVersion !== undefined && value.appearanceVersion !== 2)
    || !Array.isArray(value.disabledActivities)
    || !value.disabledActivities.every(isSafeId)
    || !hasUnique(value.disabledActivities, (item) => item)
    || !isObject(value.scheduleOverrides)) return false

  return Object.entries(value.scheduleOverrides).every(([id, override]) => {
    if (!isSafeId(id) || !isObject(override)) return false
    return (override.startTime === undefined || isTime(override.startTime))
      && (override.endTime === undefined || isTime(override.endTime))
  })
}

export function isValidCompletion(value: unknown): value is DailyCompletion {
  if (!isObject(value)
    || !isSafeId(value.id)
    || !isLocalDate(value.localDate)
    || !isSafeId(value.routineItemId)
    || !isOneOf(value.state, completionStates)
    || !isDateTime(value.changedAt)
    || !isOptionalString(value.note)) return false
  return value.id === `${value.localDate}:${value.routineItemId}`
}

export function isValidDailyPlanSnapshot(value: unknown): value is DailyPlanSnapshot {
  if (!isObject(value)
    || !isSafeId(value.id)
    || !isLocalDate(value.localDate)
    || value.id !== value.localDate
    || !isOneOf(value.mode, routineModes)
    || !isDateTime(value.capturedAt)
    || !Array.isArray(value.activities)
    || value.activities.length > 1_000) return false

  const activities = value.activities
  if (!activities.every((activity) => isObject(activity)
    && isSafeId(activity.routineItemId)
    && isNonEmptyString(activity.title)
    && isOneOf(activity.area, routineAreas)
    && isOneOf(activity.nature, routineNatures)
    && (activity.startTime === undefined || isTime(activity.startTime))
    && (activity.endTime === undefined || isTime(activity.endTime)))) return false

  return hasUnique(activities, (activity) => activity.routineItemId as string)
}

export function isValidCheckIn(value: unknown): value is DailyCheckIn {
  return isObject(value)
    && isLocalDate(value.localDate)
    && (value.enoughSleep === null || typeof value.enoughSleep === 'boolean')
    && (value.fatigueLevel === null || isOneOf(value.fatigueLevel, [0, 1, 2, 3] as const))
    && (value.armCondition === null || isOneOf(value.armCondition, armConditions))
    && (value.safeToRide === null || typeof value.safeToRide === 'boolean')
    && isOptionalString(value.note)
}

export function isValidDeliveryShift(value: unknown): value is DeliveryShift {
  if (!isObject(value)
    || !isSafeId(value.id)
    || !isLocalDate(value.localDate)
    || !isTime(value.startTime)
    || !isTime(value.endTime)
    || !isNullableNonNegative(value.hours)
    || !isNullableNonNegative(value.kilometers)
    || !isNullableNonNegative(value.grossRevenue)
    || !isNullableNonNegative(value.fuelCost)
    || !isNullableNonNegative(value.maintenanceReserve)
    || !isNullableNonNegative(value.otherExpenses)
    || !isNullableFinite(value.estimatedResult)
    || !isNullableFinite(value.resultPerHour)
    || !isNullableFinite(value.resultPerKilometer)
    || (value.fatigueLevel !== null && !isOneOf(value.fatigueLevel, [0, 1, 2, 3] as const))
    || (value.armCondition !== null && !isOneOf(value.armCondition, armConditions))
    || !isOptionalString(value.note)
    || !isDateTime(value.createdAt)
    || (value.accountId !== undefined && !isSafeId(value.accountId))
    || (value.paymentMethod !== undefined && !isOneOf(value.paymentMethod, paymentMethods))) return false

  const calculated = calculateDelivery(value as unknown as DeliveryShift)
  return sameCalculatedValue(value.estimatedResult as number | null, calculated.estimatedResult)
    && sameCalculatedValue(value.resultPerHour as number | null, calculated.resultPerHour)
    && sameCalculatedValue(value.resultPerKilometer as number | null, calculated.resultPerKilometer)
}

export function isValidExpense(value: unknown): value is Expense {
  return isObject(value)
    && isSafeId(value.id)
    && isLocalDate(value.localDate)
    && isNonEmptyString(value.description)
    && isOneOf(value.category, expenseCategories)
    && isNonNegativeNumber(value.amount)
    && Number.isSafeInteger(Math.round(value.amount * 100))
    && isDateTime(value.createdAt)
    && (value.deliveryShiftId === undefined || isSafeId(value.deliveryShiftId))
    && (value.deliveryCostKind === undefined || (isSafeId(value.deliveryShiftId) && isOneOf(value.deliveryCostKind, deliveryCostKinds)))
    && isOptionalString(value.note)
    && (value.accountId === undefined || isSafeId(value.accountId))
    && (value.paymentMethod === undefined || isOneOf(value.paymentMethod, paymentMethods))
}

export function isValidFinancialRecord(value: unknown): value is FinancialRecord {
  return isObject(value)
    && isSafeId(value.id)
    && isLocalDate(value.localDate)
    && isNonEmptyString(value.description)
    && isOneOf(value.category, expenseCategories)
    && isOneOf(value.type, ['entrada', 'saida', 'credito', 'pendencia'] as const)
    && isNonNegativeNumber(value.amount)
    && Number.isSafeInteger(Math.round(value.amount * 100))
    && (value.deliveryShiftId === undefined || (isSafeId(value.deliveryShiftId) && (value.type === 'saida' || value.type === 'pendencia')))
    && (value.deliveryCostKind === undefined || (isSafeId(value.deliveryShiftId) && isOneOf(value.deliveryCostKind, deliveryCostKinds) && (value.type === 'saida' || value.type === 'pendencia')))
    && isOptionalString(value.note)
    && isDateTime(value.createdAt)
    && (value.updatedAt === undefined || isDateTime(value.updatedAt))
    && (value.accountId === undefined || isSafeId(value.accountId))
    && (value.paymentMethod === undefined || isOneOf(value.paymentMethod, paymentMethods))
    && (value.liabilityAccountId === undefined || (isSafeId(value.liabilityAccountId) && (value.type === 'saida' || value.type === 'pendencia')))
    && (value.planningRef === undefined || (isObject(value.planningRef)
      && isOneOf(value.planningRef.kind, ['recurring', 'installment'] as const)
      && isSafeId(value.planningRef.planId) && isSafeId(value.planningRef.key)
      && isLocalDate(value.planningRef.dueDate)
      && value.id === occurrenceId(value.planningRef as unknown as FinancialRecord['planningRef'] & object)))
}

function isFinancialEntity(value: Record<string, unknown>): boolean {
  return isSafeId(value.id) && value.id.length <= 100 && isDateTime(value.createdAt) && isDateTime(value.updatedAt) && Date.parse(value.updatedAt) >= Date.parse(value.createdAt)
}
function validPlanAccounts(value: Record<string, unknown>): boolean {
  return (value.accountId === undefined || isSafeId(value.accountId))
    && (value.liabilityAccountId === undefined || (isSafeId(value.liabilityAccountId) && (value.type === undefined || value.type === 'saida' || value.type === 'pendencia')))
}
export function isValidRecurringPlan(value: unknown): value is RecurringPlan {
  return isObject(value) && isFinancialEntity(value) && isNonEmptyString(value.name, 200)
    && isOneOf(value.type, ['entrada', 'saida', 'credito', 'pendencia'] as const) && isOneOf(value.category, expenseCategories)
    && isMoneyAmount(value.amount, true) && isOneOf(value.frequency, ['weekly', 'monthly', 'yearly'] as const)
    && isLocalDate(value.startDate) && (value.endDate === undefined || (isLocalDate(value.endDate) && value.endDate >= value.startDate))
    && typeof value.active === 'boolean' && validPlanAccounts(value)
    && (value.paymentMethod === undefined || ((value.type === 'saida' || value.type === 'pendencia') && isOneOf(value.paymentMethod, paymentMethods)))
}
export function isValidInstallmentPlan(value: unknown): value is InstallmentPlan {
  return isObject(value) && isFinancialEntity(value) && isNonEmptyString(value.name, 200) && isOneOf(value.category, expenseCategories)
    && isMoneyAmount(value.total, true) && isFiniteNumber(value.count) && Number.isInteger(value.count) && value.count >= 1 && value.count <= 600
    && Math.round(value.total * 100) >= value.count && isLocalDate(value.firstDueDate) && typeof value.active === 'boolean' && validPlanAccounts(value)
}
export function isValidAssetAccount(value: unknown): value is AssetAccount {
  return isObject(value) && isFinancialEntity(value) && isNonEmptyString(value.name, 200)
    && isOneOf(value.kind, ['cash', 'bank', 'savings', 'reserve', 'investment', 'liability'] as const)
    && isMoneyAmount(value.openingBalance) && isLocalDate(value.openingDate)
}
export function isValidAccountTransfer(value: unknown): value is AccountTransfer {
  return isObject(value) && isFinancialEntity(value) && isSafeId(value.fromAccountId) && isSafeId(value.toAccountId)
    && value.fromAccountId !== value.toAccountId && isMoneyAmount(value.amount, true) && isLocalDate(value.localDate)
    && (value.voidedAt === undefined || isDateTime(value.voidedAt))
}

// Usada antes de restore e em transações de gravação. Não altera os objetos.
export function validFinanceReferences(data: Pick<BackupData, 'financialRecords' | 'expenses' | 'recurringPlans' | 'installmentPlans' | 'assetAccounts' | 'accountTransfers'> & { deliveryShifts?: DeliveryShift[] }): boolean {
  const accounts = new Map((data.assetAccounts ?? []).map(a => [a.id, a]))
  const recurrences = new Map((data.recurringPlans ?? []).map(p => [p.id, p]))
  const installments = new Map((data.installmentPlans ?? []).map(p => [p.id, p]))
  const linked = [...data.expenses, ...data.financialRecords ?? [], ...data.recurringPlans ?? [], ...data.installmentPlans ?? [], ...data.deliveryShifts ?? []]
  if (linked.some(item => item.accountId && (!accounts.has(item.accountId) || accounts.get(item.accountId)?.kind === 'liability'))) return false
  if ([...data.financialRecords ?? [], ...data.recurringPlans ?? [], ...data.installmentPlans ?? []].some(item => item.liabilityAccountId && accounts.get(item.liabilityAccountId)?.kind !== 'liability')) return false
  if ((data.accountTransfers ?? []).some(t => {
    const from = accounts.get(t.fromAccountId), to = accounts.get(t.toAccountId)
    return !from || !to || from.kind === 'liability' || to.kind === 'liability' || t.localDate < from.openingDate || t.localDate < to.openingDate
  })) return false
  return (data.financialRecords ?? []).every(record => {
    const ref = record.planningRef
    if (!ref) return true
    if (ref.kind === 'installment') {
      const plan = installments.get(ref.planId), index = Number(ref.key)
      if (!plan || !Number.isInteger(index) || index < 1 || index > plan.count || String(index) !== ref.key) return false
      const totalCents = Math.round(plan.total * 100), expectedCents = Math.floor(totalCents / plan.count) + (index <= totalCents % plan.count ? 1 : 0)
      return (record.type === 'saida' || record.type === 'pendencia') && Math.round(record.amount * 100) === expectedCents && ref.dueDate === anchoredMonth(plan.firstDueDate, index - 1)
    }
    const plan = recurrences.get(ref.planId)
    if (!plan || ref.key !== ref.dueDate || ref.dueDate < plan.startDate || (plan.endDate && ref.dueDate > plan.endDate)) return false
    if (record.type !== plan.type && !(plan.type === 'credito' && record.type === 'entrada') && !(plan.type === 'pendencia' && record.type === 'saida')) return false
    const start = plan.startDate.split('-').map(Number), due = ref.dueDate.split('-').map(Number)
    const index = plan.frequency === 'weekly' ? Math.round((Date.parse(`${ref.dueDate}T12:00:00Z`) - Date.parse(`${plan.startDate}T12:00:00Z`)) / 604800000)
      : plan.frequency === 'yearly' ? due[0] - start[0] : (due[0] - start[0]) * 12 + due[1] - start[1]
    return recurringDate(plan, index) === ref.dueDate
  })
}

export function categoryBudgetId(month: string, category: CategoryBudget['category'], costKind?: CategoryBudget['deliveryCostKind']): string {
  return `budget:${month}:${costKind ? `delivery-${costKind}` : `category-${expenseCategories.indexOf(category)}`}`
}

export function isValidFinancialGoal(value: unknown): value is FinancialGoal {
  return isObject(value) && isSafeId(value.id) && isNonEmptyString(value.name, 200)
    && isOneOf(value.type, financialGoalTypes) && isNonNegativeNumber(value.target) && value.target > 0
    && Number.isSafeInteger(Math.round(value.target * 100)) && Math.round(value.target * 100) > 0
    && isLocalDate(value.startDate) && isLocalDate(value.endDate) && value.startDate <= value.endDate
    && isDateTime(value.createdAt)
}

export function isValidCategoryBudget(value: unknown): value is CategoryBudget {
  return isObject(value) && typeof value.month === 'string' && isLocalDate(`${value.month}-01`)
    && isOneOf(value.category, expenseCategories)
    && (value.deliveryCostKind === undefined || isOneOf(value.deliveryCostKind, deliveryCostKinds))
    && value.id === categoryBudgetId(value.month, value.category, value.deliveryCostKind as CategoryBudget['deliveryCostKind'])
    && isNonNegativeNumber(value.limit) && value.limit > 0
    && Number.isSafeInteger(Math.round(value.limit * 100)) && Math.round(value.limit * 100) > 0
    && isDateTime(value.createdAt)
}

export function isValidStudyLog(value: unknown): value is StudyLog {
  return isObject(value)
    && isSafeId(value.id)
    && isLocalDate(value.localDate)
    && isOneOf(value.area, studyAreas)
    && Number.isInteger(value.minutes)
    && isFiniteNumber(value.minutes)
    && value.minutes > 0
    && isNonEmptyString(value.content)
    && isOptionalString(value.note)
    && isDateTime(value.createdAt)
}

export function isValidProgress(value: unknown): value is ThirtyDayProgress {
  if (!isObject(value)
    || !isSafeId(value.id)
    || !isOneOf(value.week, [1, 2, 3, 4] as const)
    || !isNonEmptyString(value.item)
    || !isOneOf(value.state, progressStates)
    || (value.completedAt !== undefined && !isDateTime(value.completedAt))) return false
  return value.state === 'done' ? isDateTime(value.completedAt) : value.completedAt === undefined
}

export function isValidBodyMeasurement(value: unknown): value is BodyMeasurement {
  return isObject(value)
    && isLocalDate(value.localDate)
    && value.id === value.localDate
    && isFiniteNumber(value.weightKg)
    && value.weightKg >= 30
    && value.weightKg <= 400
    && Number.isInteger(value.weightKg * 10)
    && (value.waistCm === undefined || (isFiniteNumber(value.waistCm) && value.waistCm >= 30 && value.waistCm <= 300 && Number.isInteger(value.waistCm * 10)))
    && isDateTime(value.createdAt)
    && isDateTime(value.updatedAt)
    && Date.parse(value.updatedAt) >= Date.parse(value.createdAt)
}

export function isValidMealLog(value: unknown): value is MealLog {
  return isObject(value)
    && isLocalDate(value.localDate)
    && isOneOf(value.meal, mealSlots)
    && value.id === `${value.localDate}:${value.meal}`
    && isOneOf(value.outcome, mealOutcomes)
    && isOptionalString(value.note, 500)
    && isDateTime(value.createdAt)
    && isDateTime(value.updatedAt)
    && Date.parse(value.updatedAt) >= Date.parse(value.createdAt)
}

export function validateBackup(value: unknown): value is BackupData {
  if (!isObject(value)
    || value.schemaVersion !== SCHEMA_VERSION
    || !isDateTime(value.exportedAt)
    || !Array.isArray(value.completions)
    || !Array.isArray(value.checkIns)
    || !Array.isArray(value.deliveryShifts)
    || !Array.isArray(value.expenses)
    || !Array.isArray(value.studyLogs)
    || !Array.isArray(value.progress)
    || (value.bodyMeasurements !== undefined && !Array.isArray(value.bodyMeasurements))
    || (value.mealLogs !== undefined && !Array.isArray(value.mealLogs))
    || (value.financialRecords !== undefined && !Array.isArray(value.financialRecords))
    || (value.financialGoals !== undefined && !Array.isArray(value.financialGoals))
    || (value.categoryBudgets !== undefined && !Array.isArray(value.categoryBudgets))
    || (value.recurringPlans !== undefined && !Array.isArray(value.recurringPlans))
    || (value.installmentPlans !== undefined && !Array.isArray(value.installmentPlans))
    || (value.assetAccounts !== undefined && !Array.isArray(value.assetAccounts))
    || (value.accountTransfers !== undefined && !Array.isArray(value.accountTransfers))
    || (value.dailySnapshots !== undefined && !Array.isArray(value.dailySnapshots))
    || !isValidSettings(value.settings)) return false

  const dailySnapshots = value.dailySnapshots ?? []
  const financialRecords = value.financialRecords ?? []
  const financialGoals = value.financialGoals ?? []
  const categoryBudgets = value.categoryBudgets ?? []
  const recurringPlans = value.recurringPlans ?? [], installmentPlans = value.installmentPlans ?? [], assetAccounts = value.assetAccounts ?? [], accountTransfers = value.accountTransfers ?? []
  const bodyMeasurements = value.bodyMeasurements ?? []
  const mealLogs = value.mealLogs ?? []
  const groups = [value.completions, dailySnapshots, value.checkIns, value.deliveryShifts, value.expenses, financialRecords, financialGoals, categoryBudgets, recurringPlans, installmentPlans, assetAccounts, accountTransfers, value.studyLogs, value.progress, bodyMeasurements, mealLogs]
  if (groups.some((items) => items.length > MAX_RECORDS_PER_STORE)) return false
  if (!value.completions.every(isValidCompletion)
    || !dailySnapshots.every(isValidDailyPlanSnapshot)
    || !value.checkIns.every(isValidCheckIn)
    || !value.deliveryShifts.every(isValidDeliveryShift)
    || !value.expenses.every(isValidExpense)
    || !financialRecords.every(isValidFinancialRecord)
    || !financialGoals.every(isValidFinancialGoal)
    || !categoryBudgets.every(isValidCategoryBudget)
    || !recurringPlans.every(isValidRecurringPlan) || !installmentPlans.every(isValidInstallmentPlan)
    || !assetAccounts.every(isValidAssetAccount) || !accountTransfers.every(isValidAccountTransfer)
    || !value.studyLogs.every(isValidStudyLog)
    || !value.progress.every(isValidProgress)
    || !bodyMeasurements.every(isValidBodyMeasurement)
    || !mealLogs.every(isValidMealLog)) return false

  const shiftIds = new Set(value.deliveryShifts.map((item) => item.id))
  if ([...value.expenses, ...financialRecords].some((item) => item.deliveryShiftId !== undefined && !shiftIds.has(item.deliveryShiftId))) return false
  if (!validFinanceReferences({ expenses: value.expenses, financialRecords, recurringPlans, installmentPlans, assetAccounts, accountTransfers, deliveryShifts: value.deliveryShifts })) return false
  return hasUnique(value.completions, (item) => item.id)
    && hasUnique(dailySnapshots, (item) => item.id)
    && hasUnique(value.checkIns, (item) => item.localDate)
    && hasUnique(value.deliveryShifts, (item) => item.id)
    && hasUnique(value.expenses, (item) => item.id)
    && hasUnique(financialRecords, (item) => item.id)
    && hasUnique(financialGoals, (item) => item.id)
    && hasUnique(categoryBudgets, (item) => item.id)
    && hasUnique(recurringPlans, (item) => item.id) && hasUnique(installmentPlans, (item) => item.id)
    && hasUnique(assetAccounts, (item) => item.id) && hasUnique(accountTransfers, (item) => item.id)
    && hasUnique(value.studyLogs, (item) => item.id)
    && hasUnique(value.progress, (item) => item.id)
    && hasUnique(bodyMeasurements, (item) => item.id)
    && hasUnique(mealLogs, (item) => item.id)
}
