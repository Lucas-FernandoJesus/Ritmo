# Ritmo

PWA local-first para acompanhar uma rotina pessoal no celular. Funciona sem conta ou servidor, grava em IndexedDB e pode ser usada offline depois da primeira visita.

[Visão geral do repositório](../README.md).

## Organização do código

`src/features/` agrupa Financeiro, Dashboard, rotina e treinos com seus testes. `src/core/` contém modelos e regras compartilhadas; `src/infrastructure/` concentra persistência e serviço offline; `src/components/` mantém componentes reutilizáveis. Consulte o [mapa completo de pastas](../docs/estrutura.md) e o [sistema visual](../docs/design-system/ritmo/MASTER.md).

## Executar

```bash
npm ci
npm run dev
```

Para validar e gerar a versão de produção:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run preview -- --host
```

Abra o endereço exibido pelo Vite. Em `localhost`, a instalação pode ser testada no próprio computador pelo menu **Instalar app** do navegador.

Para executar os testes no Edge instalado, sem baixar o Chromium do Playwright:

```bash
npm run test:e2e -- --config=playwright.edge.config.ts --workers=2
```

`node scripts/visual-review.mjs` executa essa mesma suíte e gera as capturas em `test-results/`, sem exigir um navegador aberto manualmente.

## Publicar no GitHub Pages e instalar no celular

O fluxo em `.github/workflows/pages.yml` executa lint, testes unitários, checagem de tipos, build e testes de navegador em PRs para `main` e em alterações na branch `main`. A publicação de `dist` só começa depois dessas verificações. Depois de enviar este código para um repositório GitHub, abra **Settings → Pages → Build and deployment → Source** e escolha **GitHub Actions**. O endereço será `https://USUARIO.github.io/REPOSITORIO/` para um repositório comum, ou `https://USUARIO.github.io/` para um repositório com esse nome. O build detecta automaticamente esses dois formatos. Se usar domínio próprio na raiz, defina a variável de repositório `RITMO_BASE_PATH` como `/` em **Settings → Secrets and variables → Actions → Variables**.

Abra o endereço publicado no navegador do celular **com internet uma vez** e aguarde o carregamento. No Android, use o menu do Chrome → **Instalar app**. No iPhone, use o Safari → **Compartilhar** → **Adicionar à Tela de Início**. Antes de depender do modo offline, abra o ícone instalado uma vez e teste com o modo avião ativado. Depois da instalação e do cache inicial, as telas e os registros locais funcionam sem rede. Atualizações do aplicativo exigem uma nova conexão. A primeira instalação exige HTTPS; um endereço HTTP da rede local não oferece a mesma instalação offline.

Os dados ficam no IndexedDB do navegador de cada aparelho: não são enviados ao GitHub e não sincronizam automaticamente. Apagar os dados do navegador pode removê-los. Faça backups JSON regularmente. O site e os arquivos publicados pelo GitHub Pages são públicos; não inclua backups ou informações pessoais no repositório.

## Backup

Em **Ajustes**, selecione **Exportar backup JSON**. Guarde o arquivo fora do aparelho. A tela mostra a última exportação registrada neste aparelho e lembra de exportar novamente após 30 dias. Esse registro local não confirma que o arquivo foi guardado em segurança. Para restaurar, use **Importar backup JSON**: o app valida o formato e a versão e mostra uma prévia com a data e a quantidade de registros por categoria. Confira o arquivo antes de selecionar **Substituir dados por este backup**; **Cancelar importação** mantém os dados atuais. A confirmação substitui todos os dados deste aparelho, inclusive esvaziando coleções ausentes no arquivo. Exportação e importação aceitam arquivos de até 10 MB. Backups novos incluem os snapshots diários usados no progresso semanal, enquanto backups antigos sem esse campo continuam aceitos.

## Funcionamento das telas

O destino de cada ação, a navegação, o progresso automático, os treinos e as fontes de dados estão no [mapa de telas e funcionalidades](../docs/telas-e-funcionalidades.md). As regras do Financeiro estão em [Financeiro do Ritmo](../docs/financeiro.md) e a identidade visual em [Sistema de interface](../docs/design-system/ritmo/MASTER.md).
