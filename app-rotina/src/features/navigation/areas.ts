// IDs antigos ('registros', 'progresso', 'financeiro'…) são mantidos para não quebrar atalhos e testes.
export type Destination =
  | 'hoje' | 'semana' | 'treinos' | 'estudos' | 'registros' | 'nutricao' | 'financeiro'
  | 'progresso' | 'financas-analises'
  | 'financas-planejamento' | 'nutricao-plano' | 'plano-30-dias'
  | 'financas-patrimonio' | 'financas-ferramentas'
  | 'ajustes'

// O menu organiza os destinos por nível de uso: do registro diário às ferramentas avançadas.
export const areas = [
  {
    id: 'dia-a-dia',
    label: 'Dia a dia',
    destinations: [
      { id: 'hoje', label: 'Hoje' },
      { id: 'semana', label: 'Semana' },
      { id: 'treinos', label: 'Treinos' },
      { id: 'estudos', label: 'Estudos' },
      { id: 'registros', label: 'Delivery' },
      { id: 'nutricao', label: 'Nutrição' },
      { id: 'financeiro', label: 'Financeiro' },
    ],
  },
  {
    id: 'acompanhar',
    label: 'Acompanhar',
    destinations: [
      { id: 'progresso', label: 'Progresso' },
      { id: 'financas-analises', label: 'Análises financeiras' },
    ],
  },
  {
    id: 'planejar',
    label: 'Planejar',
    destinations: [
      { id: 'financas-planejamento', label: 'Planejamento financeiro' },
      { id: 'nutricao-plano', label: 'Plano alimentar' },
      { id: 'plano-30-dias', label: 'Plano de 30 dias' },
    ],
  },
  {
    id: 'avancado',
    label: 'Avançado',
    destinations: [
      { id: 'financas-patrimonio', label: 'Patrimônio' },
      { id: 'financas-ferramentas', label: 'Ferramentas financeiras' },
    ],
  },
] as const satisfies readonly { id: string; label: string; destinations: readonly { id: Destination; label: string }[] }[]

export const settingsDestination = { id: 'ajustes', label: 'Ajustes' } as const

export function areaFor(destination: Destination) {
  return areas.find((area) => area.destinations.some((item) => item.id === destination))
}

// Partes do Financeiro: cada uma é um destino do menu, todas exibidas pela mesma tela.
export type FinanceArea = 'overview' | 'planning' | 'wealth' | 'analysis' | 'tools'

export const financeDestinations = {
  overview: 'financeiro',
  analysis: 'financas-analises',
  planning: 'financas-planejamento',
  wealth: 'financas-patrimonio',
  tools: 'financas-ferramentas',
} as const satisfies Record<FinanceArea, Destination>

export function financeAreaFor(destination: Destination): FinanceArea | null {
  const entry = Object.entries(financeDestinations).find(([, id]) => id === destination)
  return entry ? entry[0] as FinanceArea : null
}
