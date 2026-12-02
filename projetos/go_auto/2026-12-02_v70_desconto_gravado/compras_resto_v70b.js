// Devolução, cancelamento, receção direta + conta a pagar, todos os ecrãs de COMPRAS (réplica local).
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const B = 'http://127.0.0.1:8860';
const Q = '/tmp/claude-0/-home-claude/bd1b60d6-1992-5974-8dfe-863a0d654882/scratchpad/q.php';
const db = sql => execSync(`php ${Q} ${JSON.stringify(sql)}`).toString().split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l));
const ok = (nome, cond, info = '') => console.log(cond ? 'PASSA' : 'FALHA', '|', nome, '|', info);
const txt = p => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
const erro = async p => { const t = await txt(p); return (t.match(/SQLSTATE.{0,200}|Fatal error.{0,200}|Warning:.{0,150}|Undefined .{0,120}|Erro .{0,160}|Permissão negada|Class .{0,60} not found/) || [''])[0]; };
const modal = p => p.evaluate(() => { const m = document.querySelector('.bootbox.modal.show, .modal.show'); return m ? m.innerText.replace(/\s+/g, ' ').slice(0, 300) : ''; });
const fechar = async p => { for (let k = 0; k < 3; k++) { const b = await p.$('.bootbox.modal.show .btn, .modal.show .modal-footer .btn'); if (!b) break; await b.click(); await p.waitForTimeout(500); } };
const vals = (p, n) => p.evaluate(n => [...document.querySelectorAll(`[name="${n}"]`)].map(e => e.value), n);
const saldo = pr => +(db(`SELECT COALESCE(SUM(quantidade_fisica),0) q FROM saldo_stock WHERE cad_produtos_id=${pr} AND armazens_id=7`)[0]?.q ?? 0);
const [REC] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1500, height: 950 } })).newPage(); const js = []; p.on('pageerror', e => js.push(String(e)));
  await p.goto(B + '/app/', { waitUntil: 'networkidle' });
  await p.fill('#u', 'dono@exemplo.pt'); await p.fill('#p', 'Teste1234'); await p.click('#enter'); await p.waitForTimeout(3000);

  // A) Devolução de 1 un do 205 (danificado, nota de crédito)
  const s205 = saldo(205);
  await p.goto(B + `/index.php?class=DevolucaoFornecedorForm&method=onShow&key=${REC}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(2000);
  const nomesQtd = await p.evaluate(() => [...document.querySelectorAll('input[name^=qtd_]')].map(e => e.name + ':' + (e.closest('tr')?.innerText || '').replace(/\s+/g, ' ').slice(0, 60)));
  console.log('linhas devolução:', nomesQtd.join(' || '));
  const i205 = nomesQtd.findIndex(x => /Pastilhas/.test(x));
  await p.fill(`input[name=qtd_${i205 < 0 ? 1 : i205}]`, '1');
  await p.check('input[name=motivo][value=DANIFICADO]').catch(() => {}); await p.check('input[name=tratamento][value=CREDITO]').catch(() => {});
  await p.click('#adianti_right_panel button:has-text("Gravar"), button:has-text("Registar"), button:has-text("Gravar")'); await p.waitForTimeout(3000);
  const md = await modal(p); if (md) { console.log('MODAL devolução:', md); await fechar(p); }
  ok('Devolução grava e tira 1 un do stock (205)', saldo(205) === s205 - 1, `${s205}→${saldo(205)} · ${await erro(p)}`);
  const dev = db('SELECT id, tratamento, valor_total FROM devolucao_fornecedor ORDER BY id DESC LIMIT 1')[0];
  ok('Devolução registada (nota de crédito)', dev && dev.tratamento === 'CREDITO', JSON.stringify(dev));
  const pdfDev = await p.evaluate(async id => (await (await fetch(`engine.php?class=DevolucaoFornecedorDocument&method=onGenerate&static=1&key=${id}`)).text()).slice(0, 300), dev?.id || 0);
  ok('PDF da devolução gera sem erro', !/Fatal|SQLSTATE|Exception/.test(pdfDev), pdfDev.replace(/\s+/g, ' ').slice(0, 120));

  // B) Cancelar uma encomenda nova (rascunho)
  await p.goto(B + '/index.php?class=OredmComprasCotacaoForm&method=onShow', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const s = document.querySelector('select[name=pessoa_id]'); $(s).val('239').trigger('change'); const pr = document.querySelector('select[name="ordem_compras_item_oredm_compras_cotacao_cad_produtos_id[]"]'); $(pr).val('206').trigger('change'); });
  await p.waitForTimeout(1500);
  await p.locator('[name="ordem_compras_item_oredm_compras_cotacao_preco_unit[]"]').first().fill('4'); await p.keyboard.press('Tab'); await p.waitForTimeout(1000);
  await p.locator('[name="ordem_compras_item_oredm_compras_cotacao_quantidade_encomenda[]"]').first().fill('10'); await p.keyboard.press('Tab'); await p.waitForTimeout(1500);
  ok('Encomenda manual: artigo com IVA 6% (% e totais)', (await vals(p, 'ordem_compras_item_oredm_compras_cotacao_perc_iva[]'))[0] === '6,00' && (await vals(p, 'total_com_iva_encomenda'))[0] === '42,40', (await vals(p, 'ordem_compras_item_oredm_compras_cotacao_perc_iva[]')).join() + ' ' + (await vals(p, 'total_com_iva_encomenda')).join());
  await p.click('button:has-text("Gravar")'); await p.waitForTimeout(3000); await fechar(p);
  const enc2 = db('SELECT id, valor_total FROM oredm_compras_cotacao ORDER BY id DESC LIMIT 1')[0];
  ok('Encomenda manual gravada (40 sem IVA)', +enc2.valor_total === 40, JSON.stringify(enc2));
  await p.goto(B + '/index.php?class=ComprasPainelDia&method=onShow', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  const canc = await p.$(`a[href*="onCancelar"][href*="key=${enc2.id}"]`);
  if (canc) { await canc.click(); await p.waitForTimeout(1500); const q = await modal(p); console.log('MODAL cancelar:', q); const sim = await p.$('.modal.show .btn-primary, .bootbox.modal.show .btn-primary, .modal.show button:has-text("Sim")'); if (sim) { await sim.click(); await p.waitForTimeout(2500); } await fechar(p); }
  ok('Cancelar encomenda', db(`SELECT estado FROM oredm_compras_cotacao WHERE id=${enc2.id}`)[0]?.estado === 'CANCELADA', JSON.stringify(db(`SELECT estado FROM oredm_compras_cotacao WHERE id=${enc2.id}`)[0]));

  // C) Receção direta (sem encomenda) + conta a pagar
  const s206 = saldo(206);
  await p.goto(B + '/index.php?class=ComprasPainelDia&method=onShow', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  await p.click('button:has-text("Receção de mercadoria")'); await p.waitForTimeout(2500);
  await p.evaluate(() => { const a = document.querySelector('select[name=armazem]'); $(a).val('7').trigger('change'); const f = document.querySelector('select[name=pessoa_id]'); $(f).val('239').trigger('change'); });
  await p.fill('input[name=fatura_numero]', 'FT DIRETA/1');
  await p.evaluate(() => { const s = document.querySelector('select[name="mov_stock_recepcao_mercadoria_cad_produtos_id[]"]'); $(s).val('206').trigger('change'); });
  await p.waitForTimeout(2000);
  const q = p.locator('[name="mov_stock_recepcao_mercadoria_quantidade_fisica[]"]').first(); await q.fill('5'); await q.press('Tab'); await p.waitForTimeout(2000);
  ok('Receção direta (v70b): ao escolher o artigo não vem preço (só IVA 6%)', (await vals(p, 'mov_stock_recepcao_mercadoria_valor_unitario[]'))[0] === '' && (await vals(p, 'mov_stock_recepcao_mercadoria_cad_produtos_impostos_compras_id[]'))[0] === '6,00', (await vals(p, 'mov_stock_recepcao_mercadoria_cad_produtos_impostos_compras_id[]'))[0]);
  await p.click('button:has-text("Gravar")'); await p.waitForTimeout(3000);
  const avisoSemPreco = await p.evaluate(() => document.body.innerText);
  ok('Receção direta sem preço: não grava e pede o preço da fatura', /Escreva o preço da fatura/.test(avisoSemPreco) && saldo(206) === s206, saldo(206) + ' ' + s206);
  await p.evaluate(() => { document.querySelectorAll('.modal .btn, .swal2-confirm, div[role=dialog] button').forEach(b => { if (/OK/i.test(b.innerText)) b.click(); }); }); await p.waitForTimeout(800);
  const pvd = p.locator('[name="mov_stock_recepcao_mercadoria_recepcao_mercadoria_pv[]"]').first(); await pvd.fill('4,00'); await pvd.press('Tab'); await p.waitForTimeout(2000);
  ok('Receção direta: preço escrito 4,00, IVA 6% → total 21,20', (await vals(p, 'valor_tota_compra'))[0] === '21,20', [(await vals(p, 'mov_stock_recepcao_mercadoria_valor_unitario[]'))[0], (await vals(p, 'mov_stock_recepcao_mercadoria_cad_produtos_impostos_compras_id[]'))[0], (await vals(p, 'valor_total_iva'))[0], (await vals(p, 'valor_tota_compra'))[0]].join(' | '));
  await p.click('button:has-text("Gravar")'); await p.waitForTimeout(5000);
  ok('Receção direta: stock +5 (206)', saldo(206) === s206 + 5, `${s206}→${saldo(206)} ${await erro(p)}`);
  ok('Receção direta: abre «Gerar conta a pagar» com 21,20', (await vals(p, 'valor_total'))[0] === '21,20', (await vals(p, 'valor_total')).join());
  await p.evaluate(() => { const set = (n, v) => { const s = document.querySelector(`select[name=${n}]`); if (s) $(s).val(v).trigger('change'); }; set('conta_tipo', '1'); set('conta_grupo', '1'); set('forma_pagamento', '3'); set('conta_classificacao', '1'); const d = document.querySelector('input[name=primeiro_vencimento]'); d.value = '15/12/2026'; });
  await p.click('button:has-text("Gerar")'); await p.waitForTimeout(2500); const mg = await modal(p); if (mg) { console.log('MODAL:', mg); await fechar(p); }
  await p.click('button:has-text("Gravar")'); await p.waitForTimeout(3000); await fechar(p);
  const rd = db('SELECT id FROM recepcao_mercadoria ORDER BY id DESC LIMIT 1')[0];
  const cid = db(`SELECT COUNT(*) n, ROUND(SUM(ci.valor),2) s FROM conta_item ci JOIN ordem_compra oc ON oc.id = ci.compra_item_id WHERE oc.recepcao_mercadoria_id=${rd.id}`)[0];
  ok('Receção direta: conta a pagar 21,20 criada', cid.n == 1 && +cid.s === 21.2, JSON.stringify(cid));

  // D) Todos os ecrãs de COMPRAS abrem sem erro
  const ecras = ['ComprasPainelDia', 'ListaComprasList', 'ListaComprasForm', 'OredmComprasCotacaoList', 'OredmComprasCotacaoForm', 'RecepcaoMercadoriaList', 'RecepcaoMercadoriaForm', 'DevolucaoFornecedorList', 'FornecedoresQualidadeDashboard', 'ComprasAnaliseDashboard', 'CadastroDeFornecedoresList', 'CadastroTransportadoresList', 'PagarContaItemList', 'StockSaldosList', 'StockMovimentosList', 'StockPainelDia'];
  for (const e of ecras) {
    await p.goto(B + `/index.php?class=${e}&method=onShow`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
    const er = await erro(p); const m = await modal(p);
    ok(`Ecrã ${e} abre`, !er && !/Erro|error/i.test(m), er || m); if (m) await fechar(p);
  }
  // fichas e PDFs
  const extra = [[`RecepcaoMercadoriaFormView&method=onShow&key=${REC}`, 'Consultar receção'], [`RecepcaoMercadoriaForm&method=onEdit&key=${REC}`, 'Editar receção'], [`OredmComprasCotacaoFormView&method=onShow&key=${db('SELECT MAX(id) m FROM oredm_compras_cotacao')[0].m}`, 'Consultar encomenda'], [`ListaComprasFormView&method=onShow&key=${db('SELECT MAX(id) m FROM lista_compras')[0].m}`, 'Consultar cotação'], [`ListaComprasForm&method=onEdit&key=${db('SELECT MAX(id) m FROM lista_compras')[0].m}`, 'Editar cotação']];
  for (const [u, n] of extra) { await p.goto(B + '/index.php?class=' + u, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200); const er = await erro(p); ok(`${n} abre`, !er, er); }
  const pdfCot = await p.evaluate(async id => (await (await fetch(`engine.php?class=ListaComprasDocument&method=onGenerate&static=1&key=${id}`)).text()).slice(0, 300), db('SELECT MAX(id) m FROM lista_compras')[0].m);
  ok('PDF da cotação gera sem erro', !/Fatal|SQLSTATE|Exception/.test(pdfCot), pdfCot.replace(/\s+/g, ' ').slice(0, 120));
  // editar a receção 1 e gravar sem mudar: o stock NÃO pode duplicar
  const s204 = saldo(204);
  await p.goto(B + `/index.php?class=RecepcaoMercadoriaForm&method=onEdit&key=${REC}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(2000);
  ok('Editar receção: % IVA aparece', (await vals(p, 'mov_stock_recepcao_mercadoria_cad_produtos_impostos_compras_id[]')).filter(Boolean).every(v => v === '23,00'), (await vals(p, 'mov_stock_recepcao_mercadoria_cad_produtos_impostos_compras_id[]')).join());
  await p.click('button:has-text("Gravar")'); await p.waitForTimeout(4000); await fechar(p);
  ok('Gravar a receção outra vez não duplica o stock', saldo(204) === s204, `${s204}→${saldo(204)} ${await erro(p)}`);
  console.log('JS:', js); await b.close();
})().catch(e => { console.log('ERRO NO TESTE:', e.message); process.exit(1); });
