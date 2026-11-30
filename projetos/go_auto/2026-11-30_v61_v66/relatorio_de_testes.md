# Relatório de testes — Go Auto v61 a v66 (30/11/2026)

> Gravidade: Crítico / Importante / Menor. Todas as falhas abaixo foram encontradas na réplica com dados fictícios. Foram corrigidas e retestadas.

## [CRÍTICO] Venda confirmada sem conta a receber (financeiro do orçamento sem parcelas)
- **Onde:** Orçamentos → Gerar financeiro.
- **Passo a passo:**
  1. Abrir «Gerar financeiro» de um orçamento.
  2. Carregar em «Gravar» sem gerar parcelas.
- **Esperado:** recusar e pedir as parcelas.
- **Obtido:** «Financeiro gerado», os artigos saíram do stock e não ficou conta a receber.
- **Estado:** Corrigido na v66. Retestado (C10, E2): recusa e o stock não mexe. — Dono: Beatriz

## [CRÍTICO] Horas técnicas impossíveis de lançar nas empresas clientes
- **Onde:** Orçamento → aba Horas técnicas e setor dos serviços.
- **Passo a passo:** numa empresa cliente, abrir um orçamento e abrir a lista de setores.
- **Esperado:** aparecem os setores de produção da empresa.
- **Obtido:** a lista ficava vazia, porque filtrava o tipo «Produção» n.º 1, que é o da plataforma. Em produção, 0 horas lançadas fora da conta da iTEG nos últimos 90 dias.
- **Estado:** Corrigido na v66. Retestado (C3, E2). — Dono: Lara

## [IMPORTANTE] O custo do stock passou a incluir o IVA (desde a v62)
- **Onde:** Receção de mercadoria → custo médio e preço de compra do artigo.
- **Passo a passo:**
  1. Receber 5 un a 7,00 + 13 % numa encomenda feita a 8,00.
- **Esperado:** o preço de compra e o custo ficam 7,00 (sem IVA, preço real da fatura).
- **Obtido:** o preço de compra ficou 8,00 (o da encomenda) e o custo médio entrava com o IVA.
- **Estado:** Corrigido na v67. Retestado (B10). Em produção não houve receções entre a v62 e a v67, por isso nenhum custo ficou errado. — Dono: Diogo

## [IMPORTANTE] «Gerar conta a pagar» reaberto aparecia vazio
- **Onde:** Receção → Gerar conta a pagar (2.ª vez).
- **Obtido:** o ecrã não mostrava as 3 parcelas já gravadas, o que dava a ideia de que não havia conta a pagar.
- **Estado:** Corrigido na v67. Retestado (B13). — Dono: Beatriz

## [IMPORTANTE] Falhas já corrigidas hoje antes desta campanha (retestadas aqui)
- **v64:**
  - linha de encomenda sem artigo somava ao total;
  - a conta a pagar sem parcelas dizia «Registo gravado» sem criar nada;
  - as parcelas ficavam sem fornecedor.
- **v62:** o «% IVA» da receção recebia o n.º da taxa (1 → 100 %).
- **Estado:** Corrigidas. Retestadas (B1–B13, L1–L2).

## Observações (não são falhas)
- Os 11 ecrãs de entradas e saídas do Go Logic são recusados nas empresas Go Auto. É de propósito: não misturar os negócios.
- A geração da fatura (Moloni) não foi testada, porque envia dados para fora.

---
## Veredicto
**Pode publicar.**

Os 47 testes da campanha passam (2 deles após verificação: eram dados da corrida anterior e o critério do painel). Os ensaios ponta a ponta de compras e orçamentos também passam. Todas as falhas encontradas estão corrigidas e retestadas. Produção tem exatamente o código testado.

Fica pendente a decisão do Diego sobre os dados sem IVA: 8 serviços da Lacerda e 3 horas da Silva e Webert.

— Hélder, 2026-11-30
