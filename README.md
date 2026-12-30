# harness-template

Base pronta para projetos feitos com agente de código (Claude Code): regras, permissões, hooks, gate, skills e CI já configurados. Serve para Java (Maven), Node e Python.

## Como usar

1. Clique em **Use this template → Create a new repository** e clone o novo repositório.
2. Abra o Claude Code na pasta e rode `/iniciar`.
3. Rode `/spec <ideia>`, depois `/implementar <item>` e `/abre-pr`.
4. Proteja a `main` (abaixo).

Requisitos: Node 22 ou mais novo, mesmo em projetos Java e Python, porque os hooks e o gate rodam nele. `gh` é opcional.

## O que vem pronto

| Peça | Onde | O que faz |
| --- | --- | --- |
| Regras | `AGENTS.md` (`CLAUDE.md` aponta para ele) | Comandos, convenções e proibições |
| Permissões | `.claude/settings.json` | Libera a rotina, pergunta em push e instalação, bloqueia segredos |
| Hooks | `.claude/hooks/` | Barra comando perigoso, formata a cada edição, roda o gate antes de encerrar |
| Gate | `scripts/check.mjs` | Detecta a stack e roda formatação, lint, tipos e testes |
| Skills | `.claude/skills/` | `/iniciar`, `/spec`, `/implementar`, `/abre-pr` |
| Revisor | `.claude/agents/revisor.md` | Lê o diff com contexto limpo, sem poder editar |
| Documentos | `docs/` | Modelos de spec, plano e ADR |
| GitHub | `.github/` | CI com o mesmo gate, busca de segredos, modelos de PR e issue, CODEOWNERS |

## O gate por stack

- **Node:** scripts `format:check`, `lint` e `typecheck`, se existirem, e `test`, obrigatório. O CI instala com npm; para pnpm ou yarn, ajuste o workflow.
- **Java:** `mvnw verify`, mais a formatação se o `spotless-maven-plugin` estiver no `pom.xml`. O CI usa Java 21.
- **Python:** `ruff` e `pytest`, mais o `mypy` se estiver configurado. O CI instala por `uv.lock` ou `requirements*.txt`.

## Proteger a main

O GitHub não copia essa configuração para os projetos criados pelo template. Em cada um: **Settings → Rules → Rulesets → New branch ruleset**, com alvo na branch padrão:

- exigir pull request (com aprovação de Code Owner, se houver mais de uma pessoa)
- exigir os checks `gate` e `segredos`
- bloquear push forçado e exclusão

Em repositório privado, isso exige plano pago.

## Limites

- O hook de comandos é uma lista negra e pode ser contornado. Para isolamento de verdade, use o sandbox do Claude Code (macOS, Linux e WSL2) ou um container.
- Não há revisor de IA no CI: ele tem custo e exige chave.

Ao mudar um hook, rode `node --test scripts/harness.test.mjs`.
