// v70 — Caso Lacerda (02/12): fatura com desconto e, a seguir, outra do mesmo artigo SEM desconto. Réplica, dados fictícios.
const { chromium } = require('playwright'); const { execSync } = require('child_process');
const B = 'http://127.0.0.1:8860', SH = process.argv[2] || '/tmp/';
const db = s => execSync(`php /tmp/claude-0/-home-claude/bd1b60d6-1992-5974-8dfe-863a0d654882/scratchpad/q.php "${s}" | tail -n +2`).toString().trim().split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l));
const R = []; const ok = (m, c, i = '') => { R.push(!!c); console.log(c ? 'PASSA' : 'FALHA', m, '|', String(i).slice(0, 200)); };
const PROD = process.env.PROD || '204';
async function linha(p, n, preco, desc) {
  await p.evaluate(pr => { const s = document.querySelector('[name="mov_stock_recepcao_mercadoria_cad_produtos_id[]"]'); s.value = pr; jQuery(s).trigger('change'); }, PROD);
  await p.waitForTimeout(2500);
  const antes = await p.evaluate(() => ({ orc: document.querySelector('[name="mov_stock_recepcao_mercadoria_valor_unitario[]"]').value, pv: document.querySelector('[name="mov_stock_recepcao_mercadoria_recepcao_mercadoria_pv[]"]').value }));
  const q = p.locator('[name="mov_stock_recepcao_mercadoria_quantidade_fisica[]"]').first(); await q.fill(String(n)); await q.press('Tab'); await p.waitForTimeout(1800);
  if (preco !== null) { const pv = p.locator('[name="mov_stock_recepcao_mercadoria_recepcao_mercadoria_pv[]"]').first(); await pv.fill(preco); await pv.press('Tab'); await p.waitForTimeout(1800); }
  if (desc !== null) { const d = p.locator('[name="mov_stock_recepcao_mercadoria_recepcao_mercadoria_desc_perc_unit[]"]').first(); await d.fill(desc); await d.press('Tab'); await p.waitForTimeout(1800); }
  const depois = await p.evaluate(() => ({ orc: document.querySelector('[name="mov_stock_recepcao_mercadoria_valor_unitario[]"]').value, pv: document.querySelector('[name="mov_stock_recepcao_mercadoria_recepcao_mercadoria_pv[]"]').value,
    desc: document.querySelector('[name="mov_stock_recepcao_mercadoria_recepcao_mercadoria_desc_perc_unit[]"]').value, total: document.querySelector('[name="mov_stock_recepcao_mercadoria_valor_total[]"]').value,
    merc: document.querySelector('[name=valor_total_produtos]')?.value, descT: document.querySelector('[name=tt_desc_financeiro]')?.value, iva: document.querySelector('[name=valor_total_iva]')?.value, fat: document.querySelector('[name=valor_tota_compra]')?.value }));
  return { antes, depois };
}
async function cabecalho(p, fatura) {
  await p.evaluate(() => { const s = document.querySelector('select[name=armazem]'); jQuery(s).val('7').trigger('change'); const f = document.querySelector('select[name=pessoa_id]'); jQuery(f).val('238').trigger('change'); });
  await p.fill('input[name=fatura_numero]', fatura); await p.waitForTimeout(600);
}
(async () => {
  execSync(`php /tmp/claude-0/-home-claude/bd1b60d6-1992-5974-8dfe-863a0d654882/scratchpad/q.php "UPDATE cad_produtos SET preco_compra = 8 WHERE id = ${PROD}"`);
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); const js = []; p.on('pageerror', e => js.push(String(e)));
  await p.goto(B + '/app/', { waitUntil: 'networkidle' }); await p.fill('#u', 'dono@exemplo.pt'); await p.fill('#p', 'Teste1234'); await p.click('#enter'); await p.waitForTimeout(2500);
  await p.goto(B + '/index.php', { waitUntil: 'networkidle' });
  // 1.ª fatura: 10 × 8,00 € com 50 % de desconto
  await p.goto(B + '/index.php?class=RecepcaoMercadoriaForm&method=onShow', { waitUntil: 'networkidle' }); await p.waitForTimeout(1800);
  await cabecalho(p, 'FT DESC/' + Date.now() % 100000);
  const f1 = await linha(p, 10, '8,00', '50');
  ok('1.ª fatura: ao escolher o artigo NÃO vem preço nem desconto (só IVA)', f1.antes.orc === '' && f1.antes.pv === '', JSON.stringify(f1.antes));
  ok('1.ª fatura: 10 × 8,00 − 50 % = 40,00 + IVA 9,20 = 49,20', f1.depois.total === '49,20' || f1.depois.fat === '49,20', JSON.stringify(f1.depois));
  await p.click('button:has-text("Gravar")'); await p.waitForTimeout(4500);
  const rec1 = db('SELECT id, valor_tota_compra, valor_total_iva, valor_total_produtos FROM recepcao_mercadoria ORDER BY id DESC LIMIT 1')[0];
  const pc1 = db(`SELECT preco_compra p, custo_medio c FROM cad_produtos WHERE id=${PROD}`)[0];
  ok('1.ª fatura gravada (49,20)', rec1 && Math.abs(+rec1.valor_tota_compra - 49.2) < 0.01, JSON.stringify(rec1));
  ok('Ficha do artigo: preço de compra continua 8,00 (o desconto foi só nesta fatura)', Math.abs(+pc1.p - 8) < 0.001, 'preco_compra=' + pc1.p + ' custo_medio=' + pc1.c);
  // 2.ª fatura: mesmo artigo, SEM desconto
  await p.goto(B + '/index.php?class=RecepcaoMercadoriaForm&method=onShow', { waitUntil: 'networkidle' }); await p.waitForTimeout(1800);
  await cabecalho(p, 'FT SEM/' + Date.now() % 100000);
  const f2a = await linha(p, 10, null, null);
  ok('2.ª fatura: ao escolher o artigo não vem preço nem o desconto da anterior', f2a.antes.orc === '' && f2a.antes.pv === '' && (f2a.depois.desc === '' || f2a.depois.desc === '0'), JSON.stringify(f2a.antes) + ' → ' + JSON.stringify(f2a.depois));
  const pv2 = p.locator('[name="mov_stock_recepcao_mercadoria_recepcao_mercadoria_pv[]"]').first(); await pv2.fill('8,00'); await pv2.press('Tab'); await p.waitForTimeout(1800);
  const f2 = { depois: await p.evaluate(() => ({ desc: document.querySelector('[name="mov_stock_recepcao_mercadoria_recepcao_mercadoria_desc_perc_unit[]"]').value, total: document.querySelector('[name="mov_stock_recepcao_mercadoria_valor_total[]"]').value, fat: document.querySelector('[name=valor_tota_compra]')?.value, iva: document.querySelector('[name="mov_stock_recepcao_mercadoria_cad_produtos_impostos_compras_id[]"]').value })) };
  ok('2.ª fatura: o IVA vem do artigo', f2.depois.iva === '23,00' || f2.depois.iva === '23', JSON.stringify(f2.depois));
  ok('2.ª fatura: 10 × 8,00 = 80,00 + IVA 18,40 = 98,40, sem desconto', f2.depois.fat === '98,40' && (f2.depois.desc === '' || f2.depois.desc === '0'), JSON.stringify(f2.depois));
  await p.screenshot({ path: SH + 'v70_2a_fatura.png', fullPage: false });
  await p.click('button:has-text("Gravar")'); await p.waitForTimeout(4500);
  const l2 = db(`SELECT m.valor_unitario vu, m.valor_total vt, r.valor_tota_compra t FROM mov_stock m JOIN recepcao_mercadoria r ON r.id = m.recepcao_mercadoria_id WHERE m.motivo_mov_id IS NOT NULL ORDER BY m.id DESC LIMIT 1`)[0];
  ok('2.ª fatura gravada: linha guarda 8,00 e total 98,40', l2 && Math.abs(+l2.vu - 8) < 0.001 && Math.abs(+l2.t - 98.4) < 0.01, JSON.stringify(l2));
  ok('Sem erros JS', js.length === 0, js.join(' | '));
  await b.close();
  console.log(R.every(Boolean) ? 'TUDO PASSA' : 'HÁ FALHAS');
})().catch(e => { console.log('ERRO NO TESTE', e.message); process.exit(1); });
