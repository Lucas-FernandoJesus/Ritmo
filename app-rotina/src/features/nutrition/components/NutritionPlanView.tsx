import type { BodyMeasurement } from '../../../core/types'

const meals = [
  { name: 'Café da manhã', purpose: 'Depois do treino matinal', items: ['Ovos ou iogurte natural', 'Pão ou aveia', 'Uma fruta, se disponível'] },
  { name: 'Almoço', purpose: 'Marmita principal', items: ['Frango, ovos, peixe ou outra proteína acessível', 'Arroz; feijão ou lentilha se gostar', 'Legumes ou salada, mesmo separados'] },
  { name: 'Lanche', purpose: 'Conforme fome e intervalo até o jantar', items: ['Leite ou iogurte natural', 'Fruta ou aveia'] },
  { name: 'Jantar', purpose: 'Alternativa pronta para a noite cansativa', items: ['Marmita preparada ou ovos com pão', 'Feijão, lentilha ou outra proteína disponível', 'Legumes, salada ou fruta conforme a refeição'] },
] as const

const shoppingGroups = [
  { title: 'Proteína', items: ['Ovos', 'Frango ou outra opção acessível', 'Leite ou iogurte, se fizer parte da rotina'] },
  { title: 'Base das marmitas', items: ['Arroz', 'Feijão ou lentilha', 'Aveia, se útil para o café ou lanche'] },
  { title: 'Variedade e praticidade', items: ['Frutas pelo preço da semana', 'Legumes da estação', 'Verduras que durem até o preparo'] },
] as const

// Planejamento alimentar: meta em calibração, sugestões, compras e como ajustar.
export function NutritionPlanView({ measurements }: { measurements: readonly BodyMeasurement[] }) {
  const orderedMeasurements = [...measurements].sort((a, b) => b.localDate.localeCompare(a.localDate))

  return <div className="nutrition-view">
    <header className="page-title nutrition-title">
      <p className="eyebrow">Planejar · em calibração</p>
      <h1>Plano alimentar</h1>
      <p>Meta, refeições simples e compras que apoiam a perda de gordura com dois treinos de força e Muay Thai progressivo.</p>
    </header>

    <section className="nutrition-target" aria-labelledby="nutrition-target-title">
      <div className="nutrition-target-copy">
        <span className="nutrition-marker" aria-hidden="true">Meta escolhida</span>
        <h2 id="nutrition-target-title">Déficit de 20% em calibração</h2>
        <p>A referência é consumir cerca de 80% do gasto de manutenção real. Registre alimentação, bebidas, peso e recuperação por duas semanas para estimar esse gasto antes de definir calorias.</p>
      </div>
      <dl className="nutrition-numbers">
        <div><dt>Meta calórica individual</dt><dd>0,8 × gasto de manutenção</dd></div>
        <div><dt>{orderedMeasurements.length ? 'Último peso registrado' : 'Peso a confirmar na balança'}</dt><dd>{orderedMeasurements.length ? `${orderedMeasurements[0].weightKg.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg` : 'Sem registro'}</dd></div>
      </dl>
      <p className="nutrition-caveat">O percentual é uma intenção, não um déficit já medido. O peso isolado não revela seu gasto diário. Uma estimativa de peso não deve virar registro nem meta alimentar.</p>
    </section>

    <section className="nutrition-section" aria-labelledby="nutrition-plate-title">
      <div className="nutrition-heading">
        <div>
          <h2 id="nutrition-plate-title">Refeições simples para começar</h2>
          <p>Combine o que estiver disponível e ajuste as quantidades à fome, saciedade e treino. As porções ainda precisam ser calibradas para testar os 20%.</p>
        </div>
        <span>4 refeições</span>
      </div>
      <div className="meal-plan-grid">
        {meals.map((meal, index) => <article className="meal-plan" key={meal.name}>
          <div className="meal-order" aria-hidden="true">{index + 1}</div>
          <div>
            <h3>{meal.name}</h3>
            <p>{meal.purpose}</p>
            <ul>{meal.items.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </article>)}
      </div>
      <p className="nutrition-swap"><strong>Troca simples:</strong> alterne ovos, frango, peixe ou leguminosas conforme preço e preferência. Deixe uma opção de jantar pronta para evitar depender de pedidos por cansaço. Se faltar uma refeição, retome na próxima; não tente compensar ficando sem comer.</p>
      <p className="nutrition-swap"><strong>Doce após o almoço:</strong> você pode planejar uma sobremesa e registrá-la. Fruta, iogurte ou uma porção do doce que deseja são opções; não há necessidade de proibir ou compensar depois.</p>
      <p className="nutrition-swap"><strong>Bebidas:</strong> anote tipo, volume e frequência do refrigerante. Se tiver açúcar, trocar parte por água gradualmente pode ajudar na calibração, sem exigir que você corte o arroz.</p>
    </section>

    <section className="nutrition-section nutrition-shopping" aria-labelledby="nutrition-shopping-title">
      <div className="nutrition-heading">
        <div>
          <h2 id="nutrition-shopping-title">Compras para 7 dias</h2>
          <p>Escolha quantidades para os dias que pretende preparar e confira o custo real antes de comprometer todo o vale.</p>
        </div>
        <span>Lista piloto</span>
      </div>
      <div className="shopping-ledger">
        {shoppingGroups.map((group) => <div key={group.title}>
          <h3>{group.title}</h3>
          <ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>)}
      </div>
      <aside className="budget-note" aria-label="Regra para o vale-refeição">
        <strong>Proteja o essencial primeiro.</strong>
        <p>Separe o valor da higiene antes da compra. Com o restante, priorize ovos, frango, arroz, feijão e aveia; compre frutas e legumes pelo melhor preço da semana.</p>
      </aside>
    </section>

    <section className="nutrition-section nutrition-adjustment" aria-labelledby="nutrition-adjustment-title">
      <div className="nutrition-heading">
        <div>
        <h2 id="nutrition-adjustment-title">Como acompanhar e ajustar</h2>
          <p>Compare semanas equivalentes; uma pesagem ou refeição isolada não define a tendência.</p>
        </div>
      </div>
      <ol className="adjustment-steps">
        <li><strong>Confirme o ponto de partida.</strong><span>Registre o peso medido nas mesmas condições e a cintura uma vez por semana. Refeição recente pode alterar temporariamente a medida da barriga.</span></li>
        <li><strong>Observe a ingestão real.</strong><span>Por duas semanas, anote também quantidades aproximadas, bebidas, óleo do preparo e lanches. Este diário não estima calorias a partir das observações.</span></li>
        <li><strong>Calibre os 20%.</strong><span>Estime o gasto de manutenção a partir de atividade, ingestão observada e tendência de peso, depois use 0,8 × esse gasto como ponto de partida revisável; consulte nutricionista para um valor individual.</span></li>
        <li><strong>Proteja os treinos.</strong><span>Faça força terça e quinta e Muay Thai segunda e quarta; os trechos intensos só entram gradualmente dentro dos rounds. Observe fome, energia, sono e resposta do braço.</span></li>
        <li><strong>Revise com cuidado.</strong><span>Compare semanas equivalentes. Queda de desempenho, tontura, fome intensa ou recuperação ruim pedem reduzir a restrição e buscar avaliação profissional.</span></li>
      </ol>
    </section>

    <p className="nutrition-safety">Este plano é educativo e não substitui avaliação profissional. Dor, tontura, fraqueza persistente ou queda acentuada de desempenho são sinais para interromper o ajuste e procurar atendimento.</p>
  </div>
}
