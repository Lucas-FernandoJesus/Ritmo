# Pesquisa e plano de exercícios de Muay Thai do Ritmo

Pesquisa: 25–26/09/2026. Estado: **proposta de conteúdo, sem implementação na aplicação**. Documentos de apoio: [inventário integral](./inventario.md) e [fichas das aulas verificadas](./fichas.md).

## 1. Contexto real do projeto

O Ritmo é uma PWA pessoal de rotina, local e utilizável offline. O treino matinal de Muay Thai previsto em [`03_treino_muay_thai_matinal.txt`](../rotina/03_treino_muay_thai_matinal.txt) ocorre segunda e quarta, 06h20–06h40, com sexta opcional. O objetivo atual é técnica, movimentação e condicionamento em sessões curtas.

**Premissa do plano:** o usuário está liberado para todas as modalidades; impacto e potência que envolvem o braço esquerdo progridem de forma gradual, e dor é o principal sinal para interromper ou regredir.

O plano atualmente codificado ainda diz que o escopo da liberação para golpes repetidos no saco, impacto, carga e rotação **não está documentado**. Essa pendência específica não deve ser confundida com a alta geral. Até que o usuário esclareça esse escopo, este documento descreve o plano de sombra sem contato que já existe no Ritmo; não afirma que houve proibição médica de impacto. A versão atual da aplicação mostra a condição “sem impacto no saco até liberação específica” em [`src/data.ts`](../../app-rotina/src/data.ts) e em [`src/training-plan.ts`](../../app-rotina/src/training-plan.ts). Se o usuário confirmar que a alta já abrangia impacto e saco, revisar esses textos e o planejamento com essa informação.

### Recursos existentes

- Atividades `muay-mon` e `muay-fri` na agenda; guias por atividade, modos normal/reduzido/mínimo e plano de 24 semanas em seis blocos de quatro semanas.
- O plano define rounds e recuperação por bloco: semanas 1–4, 3 × 1 min e 1 min de recuperação; semanas 5–8, 4 × 1 min; semanas 9–12, 4 × 75 s; semanas 13–24, 4 × 90 s, com recuperação específica por bloco. A quarta semana de cada bloco é de consolidação.
- Há conclusão da **atividade/sessão**, não um catálogo de técnicas, pré-requisitos por técnica, vínculo de vídeo por exercício ou registro de domínio de cada habilidade. A seleção da semana é local e manual.
- Os guias ficam embutidos no app para acesso offline; vídeos do YouTube exigem rede. Ver [README da aplicação](../../app-rotina/README.md), [tipos](../../app-rotina/src/types.ts) e [plano](../../app-rotina/src/training-plan.ts).

## 2. Cobertura e método

As quatro playlists somaram **157 posições e 142 vídeos distintos**. O vídeo adicional, de Sean Fagan, não está nelas e eleva o total a **143 vídeos distintos**. São **15 posições duplicadas**. Em **110 vídeos** foi possível obter e examinar texto de transcrição ou legendas do player em pontos distribuídos pela aula. Em **21**, a página abriu, mas não forneceu legenda utilizável; em **12**, a reprodução estava indisponível. Cada caso está marcado no [inventário](./inventario.md), inclusive os duplicados.

“Conteúdo verificado” significa conteúdo falado conferido em transcrição/legenda, **não visualização integral do vídeo**. Trechos visuais da primeira aula da playlist 1 foram conferidos. Legendas automáticas e traduções podem errar termos. Onde a técnica depende de detalhe visual não confirmado, este plano evita instrução biomecânica específica. Títulos e descrições não foram usados como substituto de conteúdo para os 33 vídeos limitados.

### Skills e ferramentas: registro para retomada

- A [skill local `youtube-research`](../../.agents/skills/youtube-research/SKILL.md) preserva o fluxo de inventário, verificação de conteúdo e atualização destes documentos no repositório. Ela não instala ferramentas nem transcreve áudio por si só.
- `youtube-report` **não transcreve**. Recebe texto de transcrição já disponível e produz um relatório Markdown **por vídeo**, no formato `Highlights` / `Video Details`. Poderia ser usada para fichas narrativas individuais, mas não recuperaria legendas ausentes nem substitui esta síntese integrada.
- `youtube-transcribe` é a skill de transcrição de áudio via `yt-dlp`, `ffmpeg` e API de ASR. Na máquina desta pesquisa, faltavam `yt-dlp`, `ffmpeg` e `ASR_API_KEY`; nenhuma ferramenta adicional foi instalada.
- As páginas, posições, durações e legendas disponíveis foram obtidas pelo navegador/Playwright. Os metadados individuais complementaram títulos truncados na playlist. **Não afirmar que os 33 casos S/I foram transcritos.**
- Em outra máquina, a disponibilidade pode mudar. Reavaliar primeiro os casos S/I do inventário, sem tratar o título como análise de aula. Não ampliar automaticamente para outras playlists.

## 3. Síntese integrada

**Núcleo repetido entre os canais:** base, guarda, passos curtos para frente/trás/lados, pés sem cruzamento, equilíbrio, expiração, retorno à base e à guarda. É um único núcleo pedagógico com várias fontes, não quatro exercícios duplicados. Referências principais: [GMAU, trabalho de pés](https://www.youtube.com/watch?v=qHBYtdR4xHg), [Martial Spirit, sombra parte 1](https://www.youtube.com/watch?v=s3uW3XSOdvA), [Spring Sia, primeira aula](https://www.youtube.com/watch?v=BRJy0lhOKt4).

**Abordagens complementares:** a GMAU separa trabalho de pés, socos retos e teeps, mas passa cedo ao saco; a série de três aulas da Martial Spirit permite praticar fundamentos em sombra; Spring Sia usa marcadores no chão, ritmo e combinações **por camadas**, repetindo a parte conhecida antes de acrescentar outra; Sean Fagan enfatiza técnica controlada e retorno à base em uma aula de condicionamento, mas pressupõe repertório maior. Referências: [GMAU 1–3](https://www.youtube.com/watch?v=qHBYtdR4xHg), [Martial Spirit 1–3](https://www.youtube.com/watch?v=s3uW3XSOdvA), [Spring, camadas](https://www.youtube.com/watch?v=Cn5Z0bOhr1M), [adicional](https://www.youtube.com/watch?v=z37V3X6tPG4).

**Ordem sustentada pelo conjunto:** base/guarda → deslocamento sem cruzar os pés → equilíbrio/retorno → ação isolada (joelho, golpe reto leve ou teep) → duas ações em camadas → check e saída lateral/diagonal → sombra curta de 2–3 movimentos. Chute circular controlado é posterior ao domínio de base e equilíbrio. Clinch, padwork, parceiro, saco, fintas complexas, saltos e giros têm pré-requisitos e contexto diferentes; não viram automaticamente um exercício solo.

“Iniciante” no título não garante baixa complexidade. A [aula completa da Martial Spirit](https://www.youtube.com/watch?v=cYYf9-_hwyU) chega a cotovelo, clinch e combinações extensas; a [aula completa de Spring Sia](https://www.youtube.com/watch?v=l97xUvqzYJM) usa cinco rounds de três minutos e combinações de vários golpes. A duração e o conteúdo integral dessas aulas não foram adotados como dose do Ritmo. Há comentários de lutas e bastidores na playlist 2, que não são aulas guiadas.

As [fichas das aulas verificadas](./fichas.md) registram o conteúdo observado por vídeo e a pertinência para o Ritmo.

## 4. Plano progressivo proposto

**Origem das doses:** os tempos e rounds abaixo vêm do plano já existente no Ritmo, **não** de uma prescrição atribuída aos instrutores. Cada exercício ocupa uma **parte** de um round da sessão, não cria um round adicional. Nos vídeos há exemplos de contagens e treinos longos; eles não foram transplantados. Salvo indicação específica, não há número fixo de repetições justificável para cada técnica. Critérios de avançar/repetir/regredir seguem os blocos de [`src/training-plan.ts`](../../app-rotina/src/training-plan.ts) e o documento matinal.

| Etapa e exercício | Objetivo / nível / pré-requisitos | Execução e dose no Ritmo | Progressão e erros comuns | Fundamentação |
|---|---|---|---|---|
| **1. Base, guarda e ritmo** — fonte + adaptação | Posição estável; fundamental; sem pré-requisito técnico. | Após aquecimento, pés com espaço confortável, joelhos destravados, mãos em guarda e pequenos ajustes de peso; parte de 1 round, sem contagem fixa. | Avançar mantendo equilíbrio sem rigidez. Observar pés próximos, joelhos travados, mãos baixas. | [Spring ~1–6 min](https://www.youtube.com/watch?v=BRJy0lhOKt4&t=60s), [Martial Spirit ~0–3 min](https://www.youtube.com/watch?v=s3uW3XSOdvA), [GMAU ~3:45 min](https://www.youtube.com/watch?v=qHBYtdR4xHg&t=225s). |
| **2. Quatro direções** — fonte + adaptação | Preservar a base ao deslocar-se; fundamental; requer 1. | Passo curto na direção e reajuste do outro pé; cruz de fita no chão opcional; parte de 1 round. | Não cruzar, arrastar ou aproximar demais os pés; manter olhar à frente. | [Martial Spirit ~1–5 min](https://www.youtube.com/watch?v=Jtc_bIUeycY&t=60s), [GMAU ~4–6 min](https://www.youtube.com/watch?v=qHBYtdR4xHg&t=240s), [Spring ~7–12 min](https://www.youtube.com/watch?v=BRJy0lhOKt4&t=420s). |
| **3. Entrar, sair e recuperar base** — adaptação | Perceber distância; fundamental; requer 1–2. | Aproximar-se de marcador sem tocá-lo, parar equilibrado e recuar; ritmo conversável dentro de 1 round. | Evitar passo grande, tronco inclinado e saída com pés cruzados. | [GMAU ~9:55–12 min](https://www.youtube.com/watch?v=qHBYtdR4xHg&t=595s), [Martial Spirit ~3–6 min](https://www.youtube.com/watch?v=s3uW3XSOdvA&t=180s). |
| **4. Joelhada no ar com retorno** — fonte + adaptação | Equilíbrio unilateral; fundamental/desenvolvimento; requer base. | Elevar joelho em amplitude confortável, baixar e reencontrar a base; alternar lados sem contato, sem contagem fixa. | Evitar queda do tronco, apoio instável e prender a respiração. | [Martial Spirit ~3–7 min](https://www.youtube.com/watch?v=QrcEYNzuZQg&t=180s), [Spring ~4–10 min](https://www.youtube.com/watch?v=h-f5Ijd1le4&t=240s). |
| **5. Golpe reto leve e volta à guarda** — adaptação condicionada | Coordenação de braço, passo e guarda; desenvolvimento; requer 1–3 e conforto do braço. | Um jab ou direto **leve no ar**, recolher e voltar à base; parte curta do round. Reduzir amplitude ou substituir por deslocamento se não confortável. | Evitar ombro tenso, mão que não volta à guarda e mudança de sintomas. | [Martial Spirit ~5–8 min](https://www.youtube.com/watch?v=s3uW3XSOdvA&t=300s), [GMAU ~4–7 min](https://www.youtube.com/watch?v=D4dRRozyYKQ&t=240s). |
| **6. Teep no ar e recuperação** — fonte + adaptação | Elevação, extensão e retorno em equilíbrio; desenvolvimento; requer 1–4. | Começar pela perna da frente em altura confortável, recolher e pousar na base; depois experimentar a de trás. Sem parede, saco ou alvo. | Evitar cair à frente/atrás, perder guarda ou não controlar o retorno. | [GMAU ~3:35–7 min](https://www.youtube.com/watch?v=wx8JZfwH3P0&t=215s), [Spring ~0–6 min](https://www.youtube.com/watch?v=w5B-32_Ql8c), [Martial Spirit ~8–11 min](https://www.youtube.com/watch?v=s3uW3XSOdvA&t=480s). |
| **7. Duas ações em camadas** — adaptação | Ligar ações conhecidas sem perder qualidade; desenvolvimento; requer duas ações isoladas estáveis. | Repetir “passo → base”; acrescentar “passo → jab leve → base” **ou** “passo → joelho no ar → base”. Uma adição por vez, dentro do round. | Não acelerar só para lembrar sequência; preservar guarda e passos. | [Spring ~8–20 e 40 min](https://www.youtube.com/watch?v=Cn5Z0bOhr1M&t=480s), [Martial Spirit, combinações básicas](https://www.youtube.com/watch?v=yZWOyDyIUUU). |
| **8. Check isolado e pouso** — adaptação sem contato | Equilíbrio em defesa; intermediário; requer base e equilíbrio dos itens 4/6. | Elevar perna em gesto de check, pousar com controle e voltar à base; sem colisão nem contra-ataque inicialmente. | Evitar inclinar demais, abandonar guarda ou combinar antes de pousar estável. | [Spring ~0–8 min](https://www.youtube.com/watch?v=A8um9fxAgko), [Spring, defesa ~0–4 min](https://www.youtube.com/watch?v=pkTgvKA87tE). |
| **9. Saída lateral/diagonal** — adaptação | Mudar direção após ação simples; intermediário; requer 2 e 7. | Uma ação conhecida, passo lateral/diagonal curto, base e pausa; depois variar para recuo. | Evitar passo excessivo, pés estreitos e tronco deixado para trás. | [Spring ~6–10 min](https://www.youtube.com/watch?v=APIjooz_ulY&t=360s), [Spring, direção e golpes](https://www.youtube.com/watch?v=FLvlGg7_2Vo). |
| **10. Chute circular controlado no ar** — adaptação posterior | Explorar passo/pivô e retorno; intermediário posterior; requer base, teep e saídas estáveis. | Apenas em bloco posterior e se apropriado: ensaio no ar em amplitude confortável, retorno à base; sem alvo ou potência. Requer revisão visual da demonstração para detalhar forma. | Não usar força como critério; observar apoio preso e perda de equilíbrio. | [Martial Spirit ~2–10 min](https://www.youtube.com/watch?v=66-DnUrbU0o&t=120s), [Spring ~4–9 min](https://www.youtube.com/watch?v=TUnlgE1zBCQ&t=240s), [GMAU](https://www.youtube.com/watch?v=4FbMDwmGges). |
| **11. Sombra curta pessoal** — adaptação | Combinar 2–3 habilidades conhecidas; combinação; requer itens escolhidos acima. | Ex.: “passo → joelho controlado → saída lateral”; repetir com volta à base e trocar **um** elemento por vez, nos rounds existentes. | Evitar sequência longa, mãos caídas e parada rígida entre ações. | [Spring, camadas](https://www.youtube.com/watch?v=Cn5Z0bOhr1M), [Martial Spirit, combinações](https://www.youtube.com/watch?v=yZWOyDyIUUU), [adicional](https://www.youtube.com/watch?v=z37V3X6tPG4). |
| **12. Revisão técnica leve** — adaptação | Demonstrar base, deslocamento e retorno sem novidade; consolidação; requer prática anterior. | Na quarta semana de cada bloco, menor volume e registro de dificuldade/recuperação. Sexta: revisão leve ou descanso segundo o plano existente. | Repetir/regredir conforme técnica, esforço e condição habitual do braço; não testar potência. | [Plano do Ritmo](../../app-rotina/src/training-plan.ts), [Spring ~40 min](https://www.youtube.com/watch?v=Cn5Z0bOhr1M&t=2400s). |

**Distribuição proposta, sem automatização:** semanas 1–4: 1–4; 5–8: consolidar 1–4 e, quando adequado, 5–7; 9–12: 7–9; 13–16: direções e possível 10; 17–20: 11 com rounds do bloco; 21–24: 11–12 e revisão. Esta ordem é uma **adaptação pedagógica do Ritmo**, não uma prescrição atribuída aos instrutores.

## 5. Integração futura, ainda não implementada

1. **Primeira etapa editorial:** decidir quais exercícios aparecem nos guias já existentes de cada bloco e manter as instruções essenciais offline. O documento matinal e o plano de 24 semanas continuam as fontes de dose e critérios.
2. **Se houver interesse em navegação por técnica:** catálogo com ID, nome, nível, pré-requisitos, instrução, alternativa reduzida, bloco, origem e link de trecho. Isso **não existe** hoje.
3. **Se houver interesse em progresso por habilidade:** registrar “pratiquei / confortável / repetir” separadamente da conclusão da sessão. O checklist atual não prova domínio técnico.
4. **Vídeos:** links externos como referência opcional; não depender do YouTube para que a instrução do app funcione offline. Diferenciar demonstração verificada, vídeo apenas catalogado e conteúdo não acessível.
5. **Antes de qualquer mudança nas condições de impacto:** confirmar o escopo com o usuário.

## 6. Pendências explícitas para outra máquina

- Reavaliar os **33 vídeos S/I** do inventário se novas formas de acesso estiverem disponíveis. São lacunas, não aulas analisadas.
- Conferir visualmente detalhes de demonstrações que a transcrição não resolve, especialmente chute circular, pivô e defesa; este plano evita pormenores não verificados.
- Se forem produzidas fichas com `youtube-report`, alimentá-la com uma transcrição já obtida e **não** chamar o resultado de transcrição original. A skill não resolve vídeos sem texto.
- Não foram salvas transcrições integrais neste repositório; os links, status, achados e trechos de referência necessários para retomar a pesquisa estão aqui. Não instalar dependências nem implementar conteúdo no app apenas por causa deste planejamento.
