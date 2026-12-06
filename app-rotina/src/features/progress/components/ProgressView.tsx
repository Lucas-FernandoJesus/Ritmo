import type { CategoryBudget, DailyCompletion, DailyPlanSnapshot, DeliveryShift, Expense, FinancialGoal, FinancialRecord, FinancePlanningData, StudyLog, WeeklyProgressSummary } from '../../../core/types'
import { PageTitle } from '../../../components/FormPrimitives'
import { ProgressDashboard } from '../../dashboard/components/ProgressDashboard'
import { WeeklyProgressCard } from '../../../components/WeeklyProgressCard'

export function ProgressView({ planning, today, snapshots, completions, studyLogs, deliveryShifts, expenses, financialRecords, financialGoals, categoryBudgets, onFinance, weeklySummary, previousWeeklySummary }: { planning: FinancePlanningData; today: string; snapshots: DailyPlanSnapshot[]; completions: DailyCompletion[]; studyLogs: StudyLog[]; deliveryShifts: DeliveryShift[]; expenses: Expense[]; financialRecords: FinancialRecord[]; financialGoals: FinancialGoal[]; categoryBudgets: CategoryBudget[]; onFinance: () => void; weeklySummary: WeeklyProgressSummary; previousWeeklySummary: WeeklyProgressSummary }) {
  return <>
    <PageTitle eyebrow="Evolução" title="Seu progresso continua" subtitle="Acompanhe a rotina, os treinos, os estudos e o dinheiro por mês ou por ano." />

    <ProgressDashboard planning={planning} today={today} snapshots={snapshots} completions={completions} studyLogs={studyLogs} deliveryShifts={deliveryShifts} expenses={expenses} financialRecords={financialRecords} financialGoals={financialGoals} categoryBudgets={categoryBudgets} onFinance={onFinance} />

    <section className="dashboard-existing-progress" aria-labelledby="existing-progress-title">
      <div className="section-heading"><div><p className="eyebrow">Semana atual</p><h2 id="existing-progress-title">Progresso semanal</h2><p className="section-description">Leitura separada do dashboard mensal e anual.</p></div></div>

      <WeeklyProgressCard summary={weeklySummary} previous={previousWeeklySummary} />

      <div className="info-card"><strong>Uma leitura honesta</strong><p>Dados incompletos não permitem concluir que uma mudança de saúde ou renda ocorreu. Observe tendências e leve decisões clínicas ou financeiras importantes a profissionais habilitados.</p></div>
    </section>
  </>
}
