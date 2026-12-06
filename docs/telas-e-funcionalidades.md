# Telas e funcionalidades do Ritmo

Este mapa define onde cada ação começa e onde seu resultado é consultado. O menu organiza os destinos **por nível de uso**, do registro diário às ferramentas avançadas, com Ajustes como destino global. Todas as telas usam a mesma aplicação e o mesmo armazenamento local. Uma tela pode mostrar dados de outra funcionalidade, mas o cadastro continua no destino indicado abaixo.

| Nível | Quando usar | Destinos |
| --- | --- | --- |
| Dia a dia | Todo dia: fazer e registrar | Hoje · Semana · Treinos · Estudos · Delivery · Nutrição · Financeiro |
| Acompanhar | Semana e mês: ver como está indo | Progresso · Análises financeiras |
| Planejar | De vez em quando: metas e planos | Planejamento financeiro · Plano alimentar · Plano de 30 dias |
| Avançado | Raramente | Patrimônio · Ferramentas financeiras |

| Destino | Ações próprias | Leitura principal | Fonte persistida |
| --- | --- | --- | --- |
| Dia a dia > Hoje | Escolher ritmo, salvar checagem, concluir ou pular uma atividade, expandir o dia e abrir orientações | Próxima atividade, três próximos itens e progresso semanal comparado à semana anterior | `settings`, `checkIns`, `dailySnapshots`, `completions` |
| Dia a dia > Semana | Buscar por título ou categoria, escolher um dia e abrir a atividade prevista; preparar marmitas e cuidar da casa nos checklists de sábado e domingo | Agenda semanal filtrável | `settings`, `completions` |
| Dia a dia > Treinos | Abrir sessão A, B ou Muay Thai; avançar, repetir ou voltar uma semana do plano | Semana e sessões do treino | `settings` |
| Dia a dia > Estudos | Registrar ou editar estudo | Estudos recentes | `studyLogs` |
| Dia a dia > Delivery | Registrar ou editar turno de delivery | Turnos recentes e estimativas | `deliveryShifts` |
| Dia a dia > Nutrição | Registrar ou atualizar peso, cintura e refeições | Resumo dos últimos 7 dias completos comparado aos 7 anteriores, histórico e guia de medida; sem cálculo automático de calorias | `bodyMeasurements`, `mealLogs`; leitura de snapshots, conclusões e movimentos financeiros existentes |
| Dia a dia > Financeiro | Registrar entrada, saída, valor a receber ou a pagar; receber, pagar, editar e excluir | Resumo do período, alertas e histórico | `expenses`, `financialRecords` |
| Acompanhar > Progresso | Escolher categoria e período do dashboard | Dashboard mensal/anual e progresso semanal | Leitura das fontes existentes |
| Acompanhar > Análises financeiras | — | Comparações, projeção, delivery e análise do período | Leitura das fontes financeiras |
| Planejar > Planejamento financeiro | Administrar metas, orçamentos, recorrências e parcelas | Progresso das metas e consumo do orçamento | `financialGoals`, `categoryBudgets` e dados de planejamento |
| Planejar > Plano alimentar | — | Objetivo de déficit de 20% em calibração, refeições práticas, compras para 7 dias e como ajustar | Leitura de `bodyMeasurements` |
| Planejar > Plano de 30 dias | Marcar etapas do plano inicial | Passos concluídos por etapa | `progress` |
| Avançado > Patrimônio | Cadastrar contas e transferências | Posição patrimonial | Dados de planejamento |
| Avançado > Ferramentas financeiras | Fechamento mensal, simulador e exportações CSV, Excel e PDF | Resultados das ferramentas | Leitura das fontes financeiras |
| Ajustes | Alterar aparência, atividades e horários; configurar e testar lembrete diário; exportar ou importar backup; apagar dados mediante confirmação | Preferências e armazenamento local | `settings`, repositório de backup e `localStorage` somente para o lembrete |

As cinco partes do Financeiro (Financeiro, Análises, Planejamento, Patrimônio e Ferramentas) são destinos do menu exibidos pela mesma tela; a barra "Áreas do Financeiro" dentro dela leva aos mesmos destinos e mantém filtros e formulários abertos.

## Caminhos entre funcionalidades

- Uma atividade de treino em Hoje ou Semana abre a sessão correspondente em Treinos. A navegação de volta deve retornar de forma previsível.
- O resumo de Nutrição lê treinos planejados e concluídos, além dos gastos da categoria Alimentação, sem criar registros paralelos nessas áreas.
- Um estudo ou turno registrado pode oferecer a conclusão da atividade planejada relacionada, sem concluir automaticamente outra atividade.
- Turnos são cadastrados em Dia a dia > Delivery. Sua receita e seus custos alimentam a consulta no Financeiro; o histórico financeiro leva à edição do turno de origem.
- Novas saídas manuais são cadastradas pelo Financeiro. O atalho de despesa em Delivery abre a mesma ação, sem oferecer outro formulário.
- Checklists de preparo de marmitas e casa pertencem à Semana e aparecem ao selecionar domingo e sábado, respectivamente. Seus IDs e estados de conclusão existentes devem ser preservados ao mudar de lugar.
- O plano inicial de 30 dias fica em Planejar e permanece separado do percentual principal e dos períodos civis do Dashboard.
- Dados financeiros planejados não contam como realizados antes da confirmação. Transferência entre contas próprias não é entrada nem saída.
- Entrada e Saída são ações rápidas do menu e abrem o cadastro financeiro correspondente. Estudos e Delivery já são destinos diretos de suas áreas.
- O lembrete diário pede permissão somente após ação explícita, fica neste dispositivo e funciona enquanto o Ritmo estiver aberto. Ele não altera o IndexedDB nem o backup; a ação confirmada de apagar todos os dados remove também sua preferência local.

## Comportamentos

### Progresso automático

Ao abrir a aplicação, o Ritmo salva no IndexedDB um snapshot das atividades previstas de segunda a domingo e do modo aplicável. Mudanças de modo atualizam somente o dia atual e os dias seguintes; dias anteriores permanecem associados ao planejamento que estava registrado.

Atividades fixas e flexíveis contam como obrigatórias. Um dia é concluído quando todas elas estão marcadas como concluídas; atividades opcionais não bloqueiam e atividades puladas não contam. O indicador semanal soma os dias e as atividades obrigatórias de segunda-feira até hoje, sem antecipar os dias futuros, e compara o mesmo trecho da semana anterior quando há histórico. O plano inicial de 30 dias e a semana do treino continuam manuais.

Registros de estudo, delivery e despesa podem oferecer a conclusão da atividade correspondente quando há um único vínculo aplicável. A confirmação é sempre explícita e uma atividade já concluída não é oferecida novamente.

### Consultar o treino do dia

Em **Hoje** ou **Semana**, a atividade de segunda/quarta abre o Muay Thai técnico, terça abre o fortalecimento A, quinta abre o fortalecimento B e sexta abre o Muay Thai leve opcional. A aba **Treinos** reúne esses quatro acessos e a escolha manual da semana do plano; **Progresso** mostra o andamento semanal e o checklist de 30 dias. O botão de retorno e o Voltar do navegador devolvem à tela anterior. Os endereços `?treino=A`, `?treino=B`, `?treino=muay-mon` e `?treino=muay-fri` também abrem as sessões diretamente.

O condicionamento mais intenso usa os rounds já previstos de Muay Thai: adaptação técnica nas semanas 1–4, no máximo uma manhã condicional nas semanas 5–7 e até duas nas semanas seguintes quando a recuperação e a técnica permitirem. As semanas de consolidação e a sexta opcional continuam leves. Os treinos A e B não são substituídos pelo cardio.

A tela segue a semana e o modo Normal, Reduzido ou Mínimo salvos no aparelho. Cada movimento de fortalecimento mostra a prescrição do plano, um exemplo prático em português e um link individual que abre o YouTube em outra aba. As práticas de Muay Thai são opções dentro dos rounds existentes, com instruções adaptadas e trechos das aulas pesquisadas. As fontes de Muay tiveram conteúdo verbal verificado e alguns trechos de base, passos, joelhada, jab, teep, check e chute circular foram vistos por amostragem; combinações e saídas ainda dependem principalmente de transcrição. As instruções continuam disponíveis offline; os vídeos exigem conexão. Os catálogos ficam em `app-rotina/src/features/training/exercise-demos.ts` e `app-rotina/src/features/training/muay-exercises.ts`, com pesquisa e limitações documentadas em `docs/muay-thai/`.

### Fontes e destinos

| Fonte | Dados e telas |
|---|---|
| `app-rotina/src/features/routine/data.ts` | atividades padrão da rotina (Hoje, Semana e Progresso) |
| `docs/muay-thai/` | Inventário das quatro playlists, fichas das aulas verificadas e proposta pedagógica usada na tela de Muay Thai; parte do plano editorial permanece para revisão visual |

O campo `sourceFile` de cada atividade identifica o documento de planejamento de origem, mantido fora do repositório público. Backups antigos podem conservar apenas o nome do arquivo; os IDs das atividades permanecem iguais. A camada `repository.ts` concentra o acesso local para permitir uma implementação futura de sincronização sem reescrever as telas.

As instruções gerais exibidas ao tocar nas outras atividades ficam em `app-rotina/src/features/routine/activity-guides.ts`, incorporadas ao aplicativo para funcionar offline. A evolução dos exercícios durante 24 semanas fica estruturada em `app-rotina/src/features/training/training-plan.ts`; a semana atual é uma preferência local incluída no backup, sem substituir o checklist inicial de 30 dias. As descrições gerais dos movimentos do fortalecimento foram conferidas com orientações de [exercícios de força do NHS](https://www.nhs.uk/live-well/exercise/strength-exercises/), [exercícios em pé do University Hospitals Sussex NHS Foundation Trust](https://www.uhsussex.nhs.uk/resources/standing-exercises-2/), [fortalecimento do quadril do Cambridge University Hospitals NHS Foundation Trust](https://www.cuh.nhs.uk/patient-information/hip-strengthening-exercises/), [atividade física para adultos do CDC](https://www.cdc.gov/physical-activity-basics/guidelines/adults.html) e [recuperação de fraturas do antebraço da AAOS](https://orthoinfo.aaos.org/en/diseases--conditions/adult-forearm-fractures/); séries, progressões e critérios de segurança continuam alinhados ao documento de planejamento pessoal mantido fora do repositório.

A pesquisa de Muay Thai está em [docs/muay-thai/pesquisa-e-plano.md](muay-thai/pesquisa-e-plano.md). O [inventário](muay-thai/inventario.md) registra todas as posições e limitações de acesso, e as [fichas](muay-thai/fichas.md) preservam as observações por vídeo verificado. A tela de Muay usa práticas selecionadas dessa pesquisa; rounds, duração e limites continuam definidos pelo plano de 24 semanas.

## Critérios para mudanças nas telas

1. Cada ação de cadastro tem um destino principal e grava na fonte já existente. Outras telas podem oferecer atalhos para ela.
2. O repositório continua sendo o único acesso ao IndexedDB. A reorganização não altera schema, migrações, formatos de backup, IDs existentes ou cálculos de domínio.
3. O menu agrupa os destinos por nível de uso (Dia a dia, Acompanhar, Planejar e Avançado), com Ajustes global e duas ações rápidas financeiras. Conteúdo de consulta ou planejamento não volta para as telas de registro diário. A navegação local mostra somente os destinos do grupo atual, em uma linha rolável no celular; no celular, o botão Menu fica no cabeçalho.
4. A navegação por teclado, o retorno, a leitura offline, os temas Claro/Escuro e os estados vazios devem funcionar em 320 px e em telas maiores.
5. Cada extração de tela deve preservar comportamento observado em testes antes de alterar sua apresentação.

As regras financeiras detalhadas estão em [Financeiro do Ritmo](financeiro.md). A estrutura de código está em [Estrutura do Ritmo](estrutura.md), e os tokens visuais em [Sistema de interface](design-system/ritmo/MASTER.md).
