---
name: iniciar
description: Preenche o template num projeto novo - AGENTS.md, CODEOWNERS e gate. Uso - /iniciar
disable-model-invocation: true
---

Prepare este repositório, recém-criado a partir do template. Não escreva código do produto.

1. Leia `AGENTS.md`, `README.md` e o que já existir de código.
2. Pergunte, uma coisa por vez e só o que não der para descobrir: nome e objetivo em uma frase, stack, como rodar localmente.
3. Mostre o que vai mudar e **pare até eu confirmar**.
4. Preencha o `AGENTS.md`: troque cada `<...>` e apague a linha de aviso do template e as seções que ficarem vazias. Mantenha-o curto.
5. Ajuste o dono em `.github/CODEOWNERS` e troque o `README.md` pelo do projeto.
6. Se a stack já existe, confira o que o gate precisa:
   - Node: scripts `format`, `format:check`, `lint`, `test` e, com TypeScript, `typecheck` no `package.json`.
   - Java: Maven Wrapper e `spotless-maven-plugin`.
   - Python: `ruff`, `mypy` (configurado) e `pytest` nas dependências de desenvolvimento.
   - Outra linguagem: adicione-a em `STACKS`, no `scripts/check.mjs`, e no CI.
   Peça minha autorização antes de instalar qualquer dependência.
7. Rode `node --test scripts/harness.test.mjs` e `node scripts/check.mjs` e mostre a saída.
8. Lembre-me de proteger a `main`: a proteção não vem com o template. O passo a passo está no README do template.
