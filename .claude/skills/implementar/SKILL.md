---
name: implementar
description: Implementa um item de docs/plan.md, lendo sozinho AGENTS.md, plano, critérios e ADRs, com teste antes do código. Uso - /implementar <número do item>
argument-hint: <número do item do plano>
disable-model-invocation: true
---

Implemente só este item do plano: $ARGUMENTS

O número do item basta: descubra o resto nos documentos, sem pedir que eu repita. Sem número, mostre o próximo item pendente e pergunte se é esse.

1. **Ler, nesta ordem e antes de qualquer proposta:**
   - `AGENTS.md`: regras, comandos e armadilhas.
   - `docs/plan.md`: o item, os critérios que ele cobre e se depende de item ainda pendente.
   - `docs/spec.md`: o texto completo desses critérios, os requisitos não funcionais e "Fora do escopo".
   - `docs/adr/`: os ADRs aceitos ligados a esses critérios ou à área que vai mudar. Ignore os substituídos.
   - O código e os testes que o item toca.

   Depois mostre um resumo curto: item, cada critério com o texto da spec, ADRs que valem e o que está fora do escopo. É assim que eu confiro que você leu.

   Pergunte e pare se faltar um arquivo, o item não existir, um critério não estiver na spec, houver `[NEEDS CLARIFICATION]` nele ou os documentos se contradisserem. Não preencha a lacuna por conta própria.
2. **Planejar:** mostre arquivos afetados, testes novos e riscos. Se passar de cerca de 400 linhas, proponha dividir. **Pare e espere meu ok.**
3. **Branch:** com a árvore limpa, crie uma branch a partir da `main` atualizada.
4. **Testes:** ao menos um por critério, com o número no nome. Rode e mostre que falham pelo motivo certo.
5. **Código:** o mínimo para passar, sem alterar os testes do passo 4. Se um teste estiver errado, explique antes de mudar.
6. **Gate:** rode `node scripts/check.mjs` e mostre a saída real.
7. **Revisão:** chame o subagente `revisor` com o item, os critérios e o diff. Corrija o que proceder e rode o gate de novo.
8. **Encerrar:** marque o item no plano, faça commits pequenos e diga o que mudou, o que ficou de fora e como testar à mão. Não faça push: isso é do `/abre-pr`.
