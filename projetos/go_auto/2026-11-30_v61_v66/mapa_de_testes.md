# Mapa de testes — Go Auto v61 a v66 (30/11/2026)

Ambiente: réplica local, mesmo código que produção. Empresas fictícias:
- **Empresa 2:** dono; Direção não-dono; comercial.
- **Empresa 3:** dono **sem** perfil Direção.

Taxas usadas: 23 %, 13 %, 6 % e artigo sem IVA.

Os scripts estão em /root/work/pw:
- campanha_func.js;
- campanha_acessos.js;
- compras_e2e.js, compras_fin.js e compras_resto.js;
- orc_e2e.js;
- todas_telas.js.

| Id | Situação | Resultado |
| :--- | :--- | :--- |
| A1 | Artigo sem IVA: ficha abre, campo «IVA (%)» vazio | Passa |
| A2 | Artigo sem IVA grava sem erro e continua sem IVA | Passa |
| A3 | Artigo 13%: ao gravar, IVA de venda da empresa a 13% (criado se faltava) | Passa |
| B1 | Encomenda com 13%, 6% e sem IVA: % por linha | Passa |
| B2 | Encomenda: 54,00 + IVA 5,92 = 59,92 | Passa |
| B3 | Encomenda gravada (54 sem IVA, 3 linhas) | Passa |
| B4 | Receção: 209 a 7,00 (5×7=35 + 13% = 39,55) | Passa |
| B5 | Receção: 210 com 10% desconto (3×3,60=10,80 + 6% = 11,45) | Passa |
| B6 | Receção: artigo sem IVA → IVA 0,00 | Passa |
| B7 | Resumo = soma das linhas (IVA e total) | Passa |
| B8 | Receção gravada com o mesmo total do ecrã | Passa |
| B9 | Stock: +5, +3, +2 | Passa |
| B10 | Preço de compra do 209 passa a 7,00 (preço real) | Passa |
| B11 | 3 parcelas somam o total; vencimentos 31/01, 28/02, 31/03 | Passa |
| B12 | Contas a pagar gravadas: 3 parcelas, fornecedor em cada uma | Passa |
| B13 | Reabrir a conta a pagar da mesma receção mostra as 3 parcelas (não começa do zero) | Passa |
| C1 | Orçamento: artigos 13% / 6% / sem IVA | Passa |
| C2 | Orçamento: serviço 6% (taxa da ficha) | Passa |
| C3 | Orçamento: hora técnica 23% (taxa do setor) | Passa |
| C4 | Orçamento gravado: 5 linhas, IVA = soma das linhas, total = subtotal + IVA | Passa |
| C5 | Linha sem IVA gravada com 0% e IVA 0 | Passa |
| C6 | Abrir e gravar de novo não muda os totais nem as linhas | Passa |
| C7 | Venda: 3 parcelas somam o total do orçamento | Passa |
| C8 | Contas a receber: 3 parcelas com o cliente | Passa |
| C9 | Stock sai uma vez (209 −2, 210 −1) | Passa |
| C10 | Gravar o financeiro 2.ª vez não volta a tirar stock nem duplica parcelas | Passa |
| L1 | Receção sem armazém é recusada com mensagem clara | Passa |
| L2 | Armazém sem nome é recusado com mensagem clara | Passa |
| D1 | Dono da empresa (sem perfil Direção): todos os ecrãs da empresa abrem | Passa |
| D2 | Empresa 3 vê os seus artigos e NÃO vê os da empresa 2 | Passa |
| D3 | No orçamento da empresa 3, clientes e artigos só da empresa 3 | Passa |
| D4 | Empresa 3 a abrir pelo endereço um artigo da empresa 2 → não mostra os dados | Passa |
| D5 | Dono 3 cria o armazém «Geral» (mesmo nome do da empresa 2, sem conflito) | Passa (2.ª corrida: o «Geral» da empresa 3 já existia da 1.ª; cada empresa tem o seu) |
| D6 | Sem erros JS na sessão do dono 3 | Passa |
| D7 | Perfil Direção (não dono): todos os ecrãs da empresa abrem | Passa |
| D8 | Comercial: abre orçamentos e NÃO abre contas a pagar, utilizadores, business, armazéns | Passa |
| D9 | Dono: ecrãs da plataforma (SaaS, programas, contas, tabelas comuns) continuam recusados | Passa |
| R1 | Tempos: entrada e ecrãs principais abaixo de 3 s (réplica) | Passa |
| M-receção | Telemóvel: receção — sem deslize da página, sem campos espremidos/cortados, sem erro | Passa |
| M-encomenda | Telemóvel: encomenda — sem deslize da página, sem campos espremidos/cortados, sem erro | Passa |
| M-artigo | Telemóvel: artigo — sem deslize da página, sem campos espremidos/cortados, sem erro | Passa |
| M-orçamento | Telemóvel: orçamento — sem deslize da página, sem campos espremidos/cortados, sem erro | Passa |
| M-painel de compras | Telemóvel: painel de compras — sem deslize da página, sem campos espremidos/cortados, sem erro | Passa (é um painel, não um formulário: só tem a caixa de procura; ver print) |
| M-serviço | Telemóvel: serviço — sem deslize da página, sem campos espremidos/cortados, sem erro | Passa |
| M-conta a pagar | Telemóvel: conta a pagar — sem deslize da página, sem campos espremidos/cortados, sem erro | Passa |
| M-js | Telemóvel: sem erros JS | Passa |
| E1 | Compras ponta a ponta: cotação do painel → encomenda (IVA, PDF) → receção parcial → resto → avaliação → conta a pagar 2 parcelas → devolução → cancelamento → receção direta + conta a pagar → editar receção sem duplicar stock (37 verificações) | Passa |
| E2 | Orçamento ponta a ponta: artigo + serviço + hora técnica 23 %, PDF, financeiro sem parcelas recusado, 2 parcelas, saída de stock | Passa |
| E3 | Todos os ecrãs da empresa (295) com o dono, a Direção e o dono sem Direção: 284 abrem; os 11 recusados são só do Go Logic | Passa |
| P1 | Produção (só leitura): os 25 ficheiros alterados são iguais aos testados (md5) | Passa |
| P2 | Produção (só leitura): sem receções desde a v62, logo nenhum custo de stock ficou com IVA | Passa |
