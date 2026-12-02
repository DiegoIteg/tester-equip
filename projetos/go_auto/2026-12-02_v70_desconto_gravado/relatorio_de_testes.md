# Relatório de testes — Go Auto v70 · «desconto que fica gravado» (Auto Lacerda Norte)
**Data:** 02/12/2026 · **Equipa:** Hélder (líder), Diogo (automático), Beatriz (funcional), Lara (dados) · **Ambiente:** réplica local com dados fictícios; produção só leitura

## 1. A queixa do cliente
«Dei entrada a uma fatura de compras (óleo a 8 €) com desconto; calculou tudo certo. A seguir lancei outra fatura do mesmo produto, sem desconto, e o sistema puxou o preço com desconto, como se tivesse ficado gravado.»

## 2. Simulação (réplica, artigo fictício «Filtro de óleo (teste)», preço de compra 8,00 €)
| Passo | Esperado | Obtido ANTES (v69) | Obtido DEPOIS (v70) |
|---|---|---|---|
| 1.ª fatura: 10 × 8,00 com 50 % de desconto | 40,00 + IVA 9,20 = 49,20 | 49,20 ✔ | 49,20 ✔ |
| Ficha do artigo depois de gravar | preço de compra 8,00 | **4,00 ✘** | 8,00 ✔ |
| 2.ª fatura do mesmo artigo, sem desconto | proposta 8,00 · total 98,40 | **proposta 4,00 · total 49,20 ✘** | 8,00 · 98,40 ✔ |
| Custo médio do stock | baixa com o desconto (custo real) | baixa ✔ | baixa ✔ (mantido) |

**Gravidade: Crítico** — o cliente lança compras com o preço errado sem dar por isso (metade do valor nas faturas da Lacerda, que trazem 50 % de desconto de fornecedor).

## 3. Causa
Na v67 (30/11) o «preço de compra» do artigo passou a ser gravado com o valor **líquido do desconto** da última fatura. Esse preço é o que o ecrã propõe na fatura seguinte («PVP Unit. orça.»), por isso o desconto de uma fatura passava para a outra.

## 4. Correção (v70)
- O preço de compra do artigo passa a ser o **preço da fatura antes do desconto, sem IVA** («PVP Unit»; vazio → o preço proposto).
- O desconto continua a contar no **custo médio do stock** (custo real), que é o que os relatórios e o inventário usam.
- Ficheiros: `RecepcaoMercadoriaForm.php`, `ComprasService.php`. Sem mudanças na base de dados.

## 5. Testes depois da correção
- Cenário da queixa (`desconto_gravado.js`): **7/7 passa**, 0 erros JS.
- Verificações unitárias: subida de preço (PVP 9 sem desconto → 9) ✔ · fatura 8 com 50 % → fica 8 ✔ · sem preço da fatura → usa o da linha ✔.
- Regressão de compras: `compras_e2e.js` (cotação → encomenda → receção parcial → stock → avaliação) passa até «Gerar parcelas»; `compras_resto.js` 30/30; `compras_fin.js` 4/5. As 2 falhas («Gerar parcelas» e o texto do aviso sem parcelas) **já existiam na v69** (testado com o código antigo: mesmo resultado) — o ecrã de contas a pagar passou a exigir «Grupo de contas»; não são da v70.

## 6. Produção (só leitura)
- Registo SQL: em 30/11 a Auto Lacerda Norte lançou ~40 faturas (quase todas com 50 % de desconto) e **apagou 30 receções às 19h05–19h08** (o próprio utilizador). Hoje só existe a receção 470.
- Mas o preço de compra ficou nos artigos: **61 artigos com o preço líquido** (ex.: JG Calços FR Citroën: PVP 35,10 → ficou 17,55).
- v70 **instalada** 02/12 15:52 (cópia `/home/goauto/backup_pack_v70_20261202_155247`, desfazer pronto); login 200, app 200, API sem sessão 401.
- Correção dos 61 preços **preparada e não aplicada** (`/root/diag_setores/corrigir_pc_v70.php`: mostra; `--aplicar` grava com cópia; `--desfazer` repõe). Precisa do «sim» do Diego.

## 7. Veredicto (Hélder)
**Pode usar.** A falha está corrigida e retestada. Fica pendente: repor os 61 preços (com «sim») e a Lacerda voltar a lançar as faturas que apagou.

## 8. v70b — regra do Diego (02/12, 16h45)
> «Ao cadastrar uma fatura, o preço de compra assim como os descontos jamais podem ser carregados: é o preço da hora. A única coisa que puxa é a descrição e o IVA. É assim que os sistemas funcionam.»

- Ao escolher o artigo numa fatura de compra **só vêm a descrição e o IVA**; «PVP Unit» e «% Desc.» ficam vazios para escrever.
- Linha com quantidade e **sem preço não grava** (aviso: «Escreva o preço da fatura…»), para não entrar stock a 0 €.
- A linha guarda o preço escrito (antes do desconto), para reabrir/editar certo; a ficha do artigo fica com esse último preço (referência para listas de compras).
- Receção a partir de uma **encomenda**: continua a trazer o preço combinado na encomenda (é o preço acordado com o fornecedor, não o da ficha).
- Testes: `desconto_gravado.js` 9/9 (inclui 2.ª fatura sem preço nem desconto da anterior e gravação 8,00 / 98,40); preço da ficha 5 → fatura a 8 → ficha 8 ✔; `compras_resto_v70b.js` receção direta 6/6 (sem preço é recusada; com 4,00 → 21,20 e conta a pagar); `compras_e2e.js` sem falhas novas.
- Instalada 02/12 16:57 (cópia `/home/goauto/backup_pack_v70b_20261202_165746`, desfazer pronto); login 200, app 200, API 401.
- Achado no caminho: o «PVP Unit» nunca chegava ao servidor (não é coluna do movimento e o modelo descartava-o); passa a ler-se do formulário linha a linha.
- Com esta regra, os 61 preços errados da Lacerda **já não entram nas faturas**; só afetam estimativas de listas de compras. A correção continua preparada e aguarda «sim».
