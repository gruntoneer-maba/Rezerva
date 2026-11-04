const { test, after } = require('node:test');
const assert = require('node:assert');
const { openApp, closeBrowser, qty, setQty, sendTo } = require('./helpers');
after(closeBrowser);

test('two phones: replace, then concurrent changes merge without loss', async () => {
  const A = await openApp(), B = await openApp();
  await setQty(A.page, 'i49', 60);
  await sendTo(A, B, 'replace');
  assert.strictEqual(qty(await B.saved(), 'i49'), 60);
  await setQty(A.page, 'i49', 58);   // A eats 2
  await setQty(B.page, 'i49', 57);   // B eats 3
  await sendTo(B, A, 'merge');
  assert.strictEqual(qty(await A.saved(), 'i49'), 55);
  await sendTo(A, B, 'merge');
  assert.strictEqual(qty(await B.saved(), 'i49'), 55);
  await sendTo(A, B, 'merge');       // merging twice changes nothing
  assert.strictEqual(qty(await B.saved(), 'i49'), 55);
  await A.ctx.close(); await B.ctx.close();
});

test('QR sync carries the whole payload', async () => {
  const A = await openApp(), B = await openApp();
  await setQty(A.page, 'i41', 33);
  await A.page.click('#gear'); await A.page.evaluate(() => { window.__calls = []; }); await A.page.click('[data-show-qr]'); await A.page.waitForTimeout(400);
  const frames = (await A.page.evaluate(() => window.__calls.filter(c => c[0] === 'qr').map(c => c[1])));
  const parts = {}; let n = 0; for (const f of frames) { const p = f.split('|'); parts[+p[2]] = p.slice(4).join('|'); n = +p[3]; }
  assert.ok(n >= 1 && Object.keys(parts).length === n, 'all frames shown');
  const payload = Array.from({ length: n }, (_, i) => parts[i + 1]).join('');
  await B.page.evaluate(p => window.onSyncData(p), payload); await B.page.waitForTimeout(300);
  await B.page.click('[data-in-replace]'); await B.page.click('#yes');
  assert.strictEqual(qty(await B.saved(), 'i41'), 33);
  await A.ctx.close(); await B.ctx.close();
});

test('grab bag ticks from both phones are kept; family plan newest wins', async () => {
  const A = await openApp(), B = await openApp();
  await A.page.click('[data-tab=guide]'); await A.page.click('[data-open-sub=bags]'); await A.page.click('[data-bags-setup]');
  await A.page.locator('details[data-bag-acc]').first().evaluate(d => d.open = true);
  await A.page.locator('[data-bag-tick]').nth(0).check();
  await A.page.click('[data-sub-back]'); await A.page.click('[data-open-sub=fam]'); await A.page.fill('#ff-meetNear', 'Gate');
  await sendTo(A, B, 'replace');
  for (const P of [A, B]) { await P.page.click('[data-tab=guide]'); await P.page.click('[data-open-sub=bags]'); await P.page.locator('details[data-bag-acc]').first().evaluate(d => d.open = true); }
  await A.page.locator('[data-bag-tick]').nth(1).check();
  await B.page.locator('[data-bag-tick]').nth(2).check();
  await B.page.click('[data-sub-back]'); await B.page.click('[data-open-sub=fam]'); await B.page.fill('#ff-meetNear', 'Church');
  await sendTo(B, A, 'merge');
  const s = await A.saved();
  const bag = Object.values(s.bags).sort((x, y) => x.o - y.o)[0];
  const on = Object.keys(bag.have).filter(k => Array.isArray(bag.have[k]) ? bag.have[k][0] : bag.have[k]);
  assert.strictEqual(on.length, 3);
  assert.strictEqual(s.fam.meetNear, 'Church');
  await A.ctx.close(); await B.ctx.close();
});

test('import rejects junk and accepts an old version-1 backup', async () => {
  const A = await openApp();
  await A.page.evaluate(() => window.onImportData('not json'));
  assert.strictEqual(await A.page.locator('[data-in-merge]').count(), 0);
  const v1 = { v: 1, items: { i41: { cur: 7 } }, settings: { people: 3, days: 90, kcal: 1500 } };
  await A.page.evaluate(t => window.onImportData(t), JSON.stringify(v1));
  await A.page.click('[data-in-replace]'); await A.page.click('#yes');
  const s = await A.saved();
  assert.strictEqual(qty(s, 'i41'), 7);
  assert.strictEqual(s.settings.adults, 3);
  assert.deepStrictEqual(A.errors, []);
  await A.ctx.close();
});
