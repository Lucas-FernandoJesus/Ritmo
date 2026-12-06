# Skills do Ritmo

Skills efetivamente usadas no desenvolvimento do Ritmo. Cada uma preserva seu próprio `SKILL.md`, recursos, scripts e licenças.

| Skill | Participação | Uso |
| --- | --- | --- |
| [frontend-design](frontend-design/SKILL.md) | Aplicada | Identidade visual e componentes |
| [ui-ux-pro-max](ui-ux-pro-max/SKILL.md) | Aplicada | UI/UX, React, acessibilidade, temas, gráficos e formulários |
| [playwright-cli](playwright-cli/SKILL.md) | Aplicada como orientação | Validação com a suíte Playwright/Edge existente |
| [muay-thai-professor](muay-thai-professor/SKILL.md) | Criada para o projeto | Conteúdo técnico, progressão e avaliação dos treinos de Muay Thai |
| [nutricionista-ritmo](nutricionista-ritmo/SKILL.md) | Criada para o projeto | Educação alimentar e planejamento integrado a rotina, treino e orçamento |

Skills apenas consultadas ou usadas em pesquisa fora do app foram removidas; continuam disponíveis no histórico do Git.

## Usar e manter

- Leia `.agents/skills/<nome>/SKILL.md` quando a tarefa corresponder à descrição. Não carregue todas as skills de uma vez.
- [manifest.json](manifest.json) registra origem, participação e SHA-256 de cada arquivo. O `skills-lock.json` na raiz conserva o registro da ferramenta de instalação.
- Ao atualizar uma skill, confira a origem e a licença e regenere seus hashes no manifesto.
- Cópias de skills não instalam suas ferramentas (por exemplo, `playwright-cli`).

## Verificar a coleção

Execute na raiz do repositório:

```bash
python -B .agents/skills/verify_collection.py
python -B .agents/skills/ui-ux-pro-max/scripts/search.py "keyboard focus" --domain ux
```

O verificador usa apenas a biblioteca padrão do Python e confere nomes, arquivos, hashes e links do índice.
