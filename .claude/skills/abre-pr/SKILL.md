---
name: abre-pr
description: Confere o diff, roda o gate e abre um PR em rascunho. Uso - /abre-pr
disable-model-invocation: true
---

Chamar esta skill autoriza o push da branch atual e a abertura de um PR em rascunho. Não autoriza merge, push na `main` nem push forçado.

1. Pare se estiver na `main` ou se houver alteração sem commit.
2. Rode `node scripts/check.mjs`. Se falhar, mostre a saída e pare.
3. Leia o diff contra a `main`: algum arquivo fora da tarefa, segredo ou teste enfraquecido? Se sim, mostre e pare.
4. Faça push da branch.
5. Preencha `.github/pull_request_template.md`. Deixe a autorrevisão desmarcada: quem marca é a pessoa dona do PR.
6. Abra com `gh pr create --draft`. Sem o `gh`, me entregue o link de comparação e o texto pronto.
