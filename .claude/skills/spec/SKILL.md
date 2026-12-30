---
name: spec
description: Entrevista o dono do projeto e escreve docs/spec.md, os ADRs e docs/plan.md, sem código. Uso - /spec <ideia>
argument-hint: <ideia ou problema>
disable-model-invocation: true
---

Ideia: $ARGUMENTS

Não escreva código e não proponha features.

## 1. Entrevista

- Uma pergunta por vez, com opções quando fizer sentido, até 10 no total.
- Comece pelo problema (quem sofre, qual a dor, com que frequência, como resolve hoje, que número prova que resolveu).
- Depois, o que muda arquitetura ou modelo de dados.
- Para cada efeito colateral (envio, cobrança, job, webhook), pergunte: e se rodar duas vezes? E em paralelo?

## 2. Spec

Preencha `docs/spec.md`. Critérios numerados (CA-01...), com número ou resultado observável no lugar de adjetivo. Regras de data, dinheiro e permissão levam exemplo. O que eu não pedi vai para "Fora do escopo", com o motivo. Dúvida aberta vira `[NEEDS CLARIFICATION]`.

**Pare e espere minha aprovação.**

## 3. Decisões e plano

- Um ADR por decisão cara de reverter, a partir de `docs/adr/0000-modelo.md`, com 2 ou 3 opções reais e ao menos uma desvantagem.
- Preencha `docs/plan.md` com fatias verticais, uma por PR, cada uma ligada aos critérios que cobre. O primeiro PR só tem documentos.

Confira que todo critério aparece no plano e que nada no plano está fora da spec. Mostre o resultado e pare.
