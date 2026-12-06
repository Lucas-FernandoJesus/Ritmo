# Ritmo

🇺🇸 [English](#-english) · 🇧🇷 [Português](#-português)

## 🇺🇸 English

**Ritmo** is a local-first Progressive Web App (PWA) I built to plan and track my daily routine on my phone. It works offline, needs no account or server, and stores everything in the browser with IndexedDB.

The repository also includes instructions and reusable skills for AI coding agents (`AGENTS.md` and `.agents/skills/`), covering UI/UX, Playwright testing, Muay Thai coaching and nutrition.

### Features

- **Routine:** today's and the week's activities, study log and automatic progress tracking, with Normal, Reduced and Minimum modes
- **Health:** training plans (Muay Thai technique and strength training) and a nutrition screen
- **Work & money:** personal finance with income, expenses, receivables, budgets, goals and projections
- JSON backup and restore
- Installable on Android and iPhone

### Tech stack

React · TypeScript · Vite · IndexedDB · Service Worker (PWA) · Vitest · Playwright · Oxlint · GitHub Actions + GitHub Pages

### Quality

The CI pipeline (`.github/workflows/pages.yml`) runs lint, unit tests, type checking, build and end-to-end browser tests before every deployment to GitHub Pages.

### How to run

```bash
cd app-rotina
npm ci
npm run dev
```

See the [app README](app-rotina/README.md) (Portuguese) for tests, build, backup and deployment.

## 🇧🇷 Português

O **Ritmo** é um aplicativo web progressivo (PWA) *local-first* que criei para planejar e acompanhar minha rotina pelo celular. Funciona offline, sem conta nem servidor, e grava tudo no navegador com IndexedDB.

O repositório também traz instruções e *skills* reutilizáveis para agentes de IA (`AGENTS.md` e `.agents/skills/`), cobrindo UI/UX, testes com Playwright, Muay Thai e nutrição.

### Funcionalidades

- **Rotina:** atividades do dia e da semana, registro de estudos e progresso automático, com modos Normal, Reduzido e Mínimo
- **Saúde:** planos de treino (técnica de Muay Thai e fortalecimento) e tela de nutrição
- **Trabalho e dinheiro:** financeiro pessoal com entradas, saídas, valores a receber, orçamentos, metas e projeções
- Backup e restauração em JSON
- Instalável no Android e no iPhone

### Estrutura

| Pasta | Conteúdo |
|---|---|
| [`app-rotina/`](app-rotina/) | PWA, dependências, código-fonte, testes e instruções de execução/publicação |
| [`docs/estrutura.md`](docs/estrutura.md) | Mapa dos arquivos, responsabilidades e critérios de organização |
| [`docs/telas-e-funcionalidades.md`](docs/telas-e-funcionalidades.md) | Menu por nível de uso e destino de cada ação |
| [`GLOSSARY.md`](GLOSSARY.md) | Termos da rotina, registros e Financeiro |
| [`docs/financeiro.md`](docs/financeiro.md) | Arquitetura, persistência e regras do Financeiro |
| [`docs/design-system/ritmo/`](docs/design-system/ritmo/) | Identidade visual atual e arquivos históricos de referência |
| [`docs/muay-thai/`](docs/muay-thai/) | [Pesquisa e plano](docs/muay-thai/pesquisa-e-plano.md), [inventário dos vídeos](docs/muay-thai/inventario.md) e [fichas das aulas](docs/muay-thai/fichas.md) |
| [`.agents/skills/README.md`](.agents/skills/README.md) | Índice das skills usadas no desenvolvimento; instruções, recursos, licenças e manifesto de integridade |
| `.github/workflows/` | Validação e publicação da aplicação no GitHub Pages |

### Como executar

```bash
cd app-rotina
npm ci
npm run dev
```

Para testes, build, backup e publicação, consulte o [README da aplicação](app-rotina/README.md).

---

**Lucas Fernando de Jesus** · [LinkedIn](https://www.linkedin.com/in/lucas-fernando-jesus) · [GitHub](https://github.com/Lucas-FernandoJesus)
