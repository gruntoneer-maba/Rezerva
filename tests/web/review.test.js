// Regression tests for the issues found in the independent code review.
const { test, after } = require('node:test');
const assert = require('node:assert');
const { openApp, closeBrowser, qty, setQty } = require('./helpers');
after(closeBrowser);

const X = '"><img src=x onerror="window.__xss=1">';

test('crafted ids, enums and numbers in an import cannot inject HTML', async () => {
  const a = await openApp();
  const ts = Date.now();
  const evil = {
    v: 2, hh: 'other', dev: X, items: { i49: { inc: { [X]: 3 }, dec: {}, f: { t: [X, ts], p: [X, ts], k: [X, ts], exp: [X, ts] } } },
    custom: [{ ts, id: 'c' + X, cat: X, n: { en: 'ok' }, t: X, u: 'u', p: 1, k: 1, ph: X, pr: X, sh: X }, { ts, id: 'c2', cat: X, n: 'fine', t: 1, u: 'u', p: 1, k: 1, ph: X, pr: X, sh: X }],
    meds: { ['m' + X]: { name: 'a' }, m2: { name: 'b', form: X, qty: X, qtyAt: X, perDay: 1, exp: X } },
    bags: { ['b' + X]: { name: 'x', have: {} }, b2: { name: 'y', o: X, have: { [X]: [1, ts] } } },
    plan: { [X]: { done: true, cost: X } }, settings: { adults: X, planStart: X, days: X }, setTs: ts, maint: { water: { last: X } }
  };
  await a.page.evaluate(t => window.onImportData(t), JSON.stringify(evil));
  await a.page.click('[data-in-merge]');
  for (const t of ['home', 'stock', 'meds', 'rations', 'monthly', 'guide']) await a.page.click(`[data-tab=${t}]`);
  await a.page.click('[data-tab=stock]'); await a.page.click('[data-item=c2]'); await a.page.click('[data-close]');
  await a.page.click('[data-tab=meds]'); await a.page.click('[data-med=m2]'); await a.page.click('[data-close]');
  await a.page.click('[data-tab=guide]'); await a.page.click('[data-open-sub=bags]'); await a.page.click('[data-sub-back]');
  await a.page.click('#gear');
  await a.page.waitForTimeout(300);
  assert.strictEqual(await a.page.evaluate(() => window.__xss), undefined);
  const s = await a.saved();
  assert.ok(Object.keys(s.meds).every(k => /^[A-Za-z0-9_-]+$/.test(k)), 'bad ids dropped');
  assert.ok(Number.isFinite(s.settings.adults) && /^\d{4}-\d{2}$/.test(s.settings.planStart));
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('script injected into the page is blocked by the content security policy', async () => {
  const a = await openApp();
  await a.page.evaluate(() => { document.getElementById('main').innerHTML += '<img src=x onerror="window.__xss=1"><script>window.__xss=2</script>'; });
  await a.page.waitForTimeout(300);
  assert.strictEqual(await a.page.evaluate(() => window.__xss), undefined);
  await a.ctx.close();
});

test('unreadable saved data is never overwritten until the user decides', async () => {
  const a = await openApp({ store: '{"v":2, broken' });
  assert.ok(await a.page.locator('[data-start-fresh]').count(), 'explains the problem');
  await a.page.waitForTimeout(400);
  assert.strictEqual(await a.page.evaluate(() => window.__disk), '{"v":2, broken', 'file left untouched');
  await a.page.click('[data-start-fresh]');
  await a.page.waitForTimeout(300);
  assert.strictEqual(JSON.parse(await a.page.evaluate(() => window.__disk)).v, 2, 'saved after the user chose');
  await a.ctx.close();
});

test('emergency mode survives the app being closed and reopened', async () => {
  const a = await openApp();
  await a.page.click('.embig'); await a.page.click('[data-em-go=flood]'); await a.page.waitForTimeout(600);
  await a.page.evaluate(() => window.appFlush());
  await a.page.reload();
  assert.strictEqual(await a.page.getAttribute('html', 'data-theme'), 'dark');
  assert.strictEqual(await a.page.getAttribute('[data-tab=em]', 'aria-current'), 'page');
  await a.ctx.close();
});

test('Replace gives this phone a new sync id; a restored backup on a new install does too', async () => {
  const A = await openApp(), B = await openApp();
  const devB = (await B.saved()).dev;
  await setQty(A.page, 'i49', 10);
  await A.page.click('#gear'); await A.page.click('[data-send-file]');
  await B.page.evaluate(t => window.onImportData(t), await A.page.evaluate(() => window.__shared));
  await B.page.click('[data-in-replace]'); await B.page.click('#yes');
  const s = await B.saved();
  assert.notStrictEqual(s.dev, devB); assert.notStrictEqual(s.dev, (await A.saved()).dev);
  assert.strictEqual(qty(s, 'i49'), 10);
  // the same data opened by a different installation (as after restoring a phone backup)
  const C = await openApp({ store: Object.assign({}, s, { inst: 'old-install' }), installId: 'new-install' });
  const sc = await C.saved();
  assert.notStrictEqual(sc.dev, s.dev, 'restored copy gets its own sync id');
  assert.strictEqual(sc.inst, 'new-install');
  assert.strictEqual(qty(sc, 'i49'), 10, 'stock unchanged');
  // first run after upgrading on the same phone keeps its id
  const D = await openApp({ store: Object.assign({}, s, { inst: undefined }), installId: 'x1' });
  assert.strictEqual((await D.saved()).dev, s.dev);
  await A.ctx.close(); await B.ctx.close(); await C.ctx.close(); await D.ctx.close();
});

test('stock list CSV neutralises spreadsheet formulas', async () => {
  const a = await openApp();
  await a.page.click('[data-tab=stock]'); await a.page.click('[data-item=i49]'); await a.page.fill('#f-memo', '=HYPERLINK("http://x")'); await a.page.click('[data-close]');
  await a.page.click('#gear'); await a.page.click('[data-csv]');
  const csv = await a.page.evaluate(() => window.__exported || '');
  assert.ok(csv.includes("'=HYPERLINK"), 'formula prefixed');
  await a.ctx.close();
});

test('a QR payload that cannot be decoded shows a message instead of failing silently', async () => {
  const a = await openApp();
  await a.page.evaluate(() => window.onSyncData('Z@@@not-base64'));
  await a.page.waitForTimeout(300);
  assert.ok(await a.page.locator('#toast:not([hidden])').count());
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});
