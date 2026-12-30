---
name: implementar
description: Implementa um item de docs/plan.md, com teste antes do código. Uso - /implementar <número do item>
argument-hint: <número do item do plano>
disable-model-invocation: true
---

Implemente só este item do plano: $ARGUMENTS

1. **Ler:** ache o item em `docs/plan.md` e leia os critérios dele em `docs/spec.md` e os ADRs ligados. Se não achar o item, ou houver `[NEEDS CLARIFICATION]` nele, pergunte e pare.
2. **Planejar:** mostre arquivos afetados, testes novos e riscos. Se passar de cerca de 400 linhas, proponha dividir. **Pare e espere meu ok.**
3. **Branch:** com a árvore limpa, crie uma branch a partir da `main` atualizada.
4. **Testes:** ao menos um por critério, com o número no nome. Rode e mostre que falham pelo motivo certo.
5. **Código:** o mínimo para passar, sem alterar os testes do passo 4. Se um teste estiver errado, explique antes de mudar.
6. **Gate:** rode `node scripts/check.mjs` e mostre a saída real.
7. **Revisão:** chame o subagente `revisor` com o item, os critérios e o diff. Corrija o que proceder e rode o gate de novo.
8. **Encerrar:** marque o item no plano, faça commits pequenos e diga o que mudou, o que ficou de fora e como testar à mão. Não faça push: isso é do `/abre-pr`.
