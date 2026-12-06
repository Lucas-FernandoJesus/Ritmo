import type { ThirtyDayProgress } from '../../../core/types'
import { summarizePlanProgress } from '../../../core/routine'
import { PageTitle } from '../../../components/FormPrimitives'
import { progressPlan } from '../../routine/data'

export function ThirtyDayPlanView({ progress, onToggle }: { progress: ThirtyDayProgress[]; onToggle: (item: ThirtyDayProgress) => Promise<void> }) {
  const { completedIds: completed, total, completedCount, percentage } = summarizePlanProgress(progress, progressPlan)
  return <>
    <PageTitle eyebrow="Planejar" title="Plano de 30 dias" subtitle="Os primeiros passos para firmar a rotina. Marque o que já fez, na ordem que fizer sentido." />

    <section className="dashboard-existing-progress" aria-labelledby="thirty-day-plan-title">
      <div className="section-heading progress-plan-heading"><div><h2 id="thirty-day-plan-title">Plano inicial de 30 dias</h2><p className="section-description">Fica separado do percentual da rotina; os registros anteriores foram preservados.</p></div></div>
      <section className="progress-summary"><div><strong>{completedCount} de {total} passos registrados</strong><span>Continue de onde fizer sentido.</span></div><div className="progress-track" role="progressbar" aria-label="Passos do plano concluídos" aria-valuenow={completedCount} aria-valuemin={0} aria-valuemax={total}><span style={{ width: `${percentage}%` }} /></div></section>
      <div className="progress-weeks">{progressPlan.map((planWeek) => { const weekDone = planWeek.items.filter((_, index) => completed.has(`week-${planWeek.week}-${index}`)).length; return <section className="progress-card" key={planWeek.week}><header><span>Etapa {planWeek.week}</span><strong>{planWeek.title}</strong><small>{weekDone} de {planWeek.items.length}</small></header>{planWeek.items.map((text, index) => { const id = `week-${planWeek.week}-${index}`; const done = completed.has(id); return <label className="checklist-row" key={id}><input type="checkbox" checked={done} onChange={() => onToggle({ id, week: planWeek.week, item: text, state: done ? 'pending' : 'done', completedAt: done ? undefined : new Date().toISOString() })} /><span>{text}</span></label> })}</section> })}</div>
    </section>
  </>
}
