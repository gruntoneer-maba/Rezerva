const { test, after } = require('node:test');
const assert = require('node:assert');
const { openApp, closeBrowser } = require('./helpers');
after(closeBrowser);

// Every place a user (or an imported file) can put text gets this payload. If any of it is
// rendered as HTML instead of text, window.__xss is set.
const X = '"><img src=x onerror="window.__xss=(window.__xss||0)+1"><script>window.__xss=1</script>\'';
function evilState() {
  const ts = Date.now();
  return {
    v: 2, dev: 'aaaaaa', hh: 'hhhhhhhhhhhh', lang: 'en', setTs: 1,
    items: { i49: { inc: { aaaaaa: 5 }, dec: {}, f: { memo: [X, ts], exp: ['2026-11-10', ts] } } },
    custom: [{ ts, id: 'c1', cat: 'tools', n: { en: X }, t: 1, u: { en: X }, p: 0, k: 0, ph: 1, pr: 3, sh: 'yellow', loc: X, st: X, no: X, va: X, tm: X }],
    meds: { m1: { id: 'm1', ts, name: X, strength: X, person: X, dose: X, notes: X, qty: 3, perDay: 1, exp: '2026-12-01', form: 'tablet' } },
    health: { allergies: X, gp: X, pharmacy: X, ts },
    fam: { ts, contacts: [{ n: X, p: X, r: X }], meetNear: X, meetFar: X, kids: X, eircode: X, mprn: X, gprn: X, stopcock: X, gasvalve: X, fuse: X, others: X, pets: X, notes: X },
    bags: { b1: { id: 'b1', name: X, o: 1, ts, have: { water: [1, ts] } } },
    plan: {}, hid: {}, leaf: { m1: [{ f: X, m: 'application/pdf', n: X }] }
  };
}

async function visitEverything(page) {
  for (const t of ['home', 'stock', 'meds', 'rations', 'monthly', 'guide']) await page.click(`[data-tab=${t}]`);
  await page.click('[data-tab=stock]'); await page.click('[data-item=c1]'); await page.click('[data-close]');
  await page.click('[data-item=i49]'); await page.click('[data-close]');
  await page.click('[data-tab=meds]'); await page.click('[data-med=m1]'); await page.click('[data-close]');
  await page.click('[data-edit-health]'); await page.evaluate(() => { const c = document.querySelector('[data-close]'); if (c) c.click(); });
  await page.click('[data-tab=guide]');
  for (const sub of ['bags', 'fam', 'print']) { await page.click(`[data-open-sub=${sub}]`); await page.click('[data-sub-back]'); }
  await page.click('[data-open-sub=bags]'); await page.locator('details[data-bag-acc]').first().evaluate(d => d.open = true); await page.click('[data-sub-back]');
  await page.click('[data-tab=home]'); await page.click('.embig'); await page.click('[data-em-go=evac]'); await page.waitForTimeout(800);
  await page.evaluate(() => { const c = document.querySelector('.sheet [data-close]'); if (c) c.click(); });
  await page.click('[data-em-pick]'); await page.click('[data-em-go=flood]');
}

test('user text is never run as HTML (saved data)', async () => {
  const a = await openApp({ store: evilState() });
  await visitEverything(a.page);
  await a.page.click('[data-tab=guide]'); await a.page.click('[data-open-sub=print]');
  await a.page.check('[data-print-sel=skills]'); await a.page.click('[data-print]');
  const html = await a.page.evaluate(() => window.__printed);
  await a.page.waitForTimeout(300);
  assert.strictEqual(await a.page.evaluate(() => window.__xss), undefined, 'payload executed in app');
  const p2 = await a.ctx.newPage(); await p2.setContent(html); await p2.waitForTimeout(300);
  assert.strictEqual(await p2.evaluate(() => window.__xss), undefined, 'payload executed in printout');
  await a.ctx.close();
});

test('user text is never run as HTML (imported sync file)', async () => {
  const a = await openApp();
  const s = evilState(); s.hh = 'otherhousehold';
  await a.page.evaluate(t => window.onImportData(t), JSON.stringify(s));
  await a.page.click('[data-in-merge]');
  await visitEverything(a.page);
  await a.page.waitForTimeout(300);
  assert.strictEqual(await a.page.evaluate(() => window.__xss), undefined);
  await a.ctx.close();
});
