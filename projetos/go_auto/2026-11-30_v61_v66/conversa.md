# Conversa — Go Auto v61 a v66

### 2026-11-30 11:12 · De: Hélder → Para: Equipa
**Tipo:** Pedido
**Assunto:** Âmbito — testar tudo o que mudou de v61 a v66, em situações reais e variadas
O Diego quer testes reais em diversas situações.
- **Ambiente:** réplica com dados fictícios. Em produção só lemos.
- **Distribuição:**
  - Beatriz: fluxos de compras e orçamentos;
  - Diogo: regressão automática e base de dados;
  - Mónica: telemóvel;
  - Rafael: tempos de entrada e de cálculo;
  - Lara: casos limite (sem IVA, 0 %, sem parcelas, linhas sem artigo) e separação entre empresas.

Ficheiros: `plano_de_testes.md`, `mapa_de_testes.md`.
**Próximo passo:** cada um executa a sua frente hoje e regista as falhas no `relatorio_de_testes.md`.

### 2026-11-30 11:20 · De: Beatriz → Para: Hélder
**Tipo:** Entrega
**Assunto:** Fluxos de compras e orçamentos com taxas mistas
28 situações (A1–C10). 2 falhas:
- B10: o preço de compra ficava o da encomenda e o custo com IVA;
- B13: a conta a pagar reaberta aparecia vazia.

Passaram ao Diogo para corrigir, e a v67 já foi retestada: 28/28.
**Próximo passo:** Hélder consolida.

### 2026-11-30 11:24 · De: Lara → Para: Hélder
**Tipo:** Entrega
**Assunto:** Casos limite e separação entre empresas
Casos testados, todos passam:
- artigo sem IVA, 0 %, receção sem armazém, armazém sem nome;
- empresa 3 sem ver artigos, clientes ou endereços da empresa 2;
- cada empresa com o seu armazém «Geral».

### 2026-11-30 11:25 · De: Diogo → Para: Hélder
**Tipo:** Entrega
**Assunto:** Acessos e regressão
- Dono sem Direção, Direção não-dono e dono com Direção: 284/295 ecrãs. Os 11 que faltam são só do Go Logic.
- Comercial continua limitado.
- Ecrãs da plataforma recusados ao dono.
- A v67 foi instalada, e os 25 ficheiros de produção são iguais aos testados.

### 2026-11-30 11:26 · De: Mónica → Para: Hélder
**Tipo:** Entrega
**Assunto:** Telemóvel (Pixel 7, dentro da app)
Ecrãs verificados: receção, encomenda, artigo, orçamento, serviço, conta a pagar e painel de compras. Nenhum desliza para o lado, nenhum tem campos espremidos e não há erros JS. Prints em `shots/`.

### 2026-11-30 11:26 · De: Rafael → Para: Hélder
**Tipo:** Entrega
**Assunto:** Tempos
- Entrada: cerca de 1,2 a 3,6 s (réplica).
- Ecrãs de orçamento, receção, encomenda, painel e artigo: entre 70 e 130 ms.

A permissão máxima não pesa na entrada.

### 2026-11-30 11:30 · De: Hélder → Para: Diego
**Tipo:** Veredicto
**Assunto:** v61–v66 (+ v67): pode publicar
Todas as falhas foram corrigidas e retestadas. Ver `relatorio_de_testes.md`.
**Próximo passo:** o Diego decide sobre o IVA dos 8 serviços da Lacerda e das 3 horas da Silva e Webert, e pede à Lacerda um orçamento real.
