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

Regra: o que não foi verificado é erro. Etapa ausente, projeto sem testes, teste pulado ou código que nenhuma stack verifica deixam o gate vermelho.

- **Node:** exige os scripts `format:check`, `lint`, `test` e, com TypeScript, `typecheck`. O CI instala com npm; para pnpm ou yarn, ajuste o workflow.
- **Java:** exige o `spotless-maven-plugin` e roda `mvnw verify`. O CI usa Java 21.
- **Python:** exige `ruff`, `mypy` e `pytest`. O CI instala por `uv.lock` ou `requirements*.txt`.
- **Outra linguagem, ou projeto em subpasta:** o gate falha até você adicionar o suporte:
  1. Em `scripts/check.mjs`, inclua em `STACKS` o arquivo que identifica a linguagem, as extensões e os comandos.
  2. Em `.github/workflows/ci.yml`, instale as ferramentas dela.
- **Exceção consciente** (ex.: JS de terceiros num projeto Java): registre em `IGNORED`, no `scripts/check.mjs`, com o motivo.

## Proteger a main

O GitHub não copia essa configuração para os projetos criados pelo template. Em cada um: **Settings → Rules → Rulesets → New branch ruleset**, com alvo na branch padrão:

- exigir pull request (com aprovação de Code Owner, se houver mais de uma pessoa)
- exigir os checks `gate` e `segredos`
- bloquear push forçado e exclusão

Em repositório privado, isso exige plano pago.

## Limites

- Gate verde quer dizer que tudo rodou e passou, não que o sistema está certo. Um teste que confere a coisa errada também passa: por isso existem os critérios da spec, o revisor e a sua revisão.
- O CI só barra o merge se a `main` estiver protegida.
- O hook de comandos é uma lista negra e pode ser contornado. Para isolamento de verdade, use o sandbox do Claude Code (macOS, Linux e WSL2) ou um container.
- Não há revisor de IA no CI: ele tem custo e exige chave.

Ao mudar um hook, rode `node --test scripts/harness.test.mjs`.
