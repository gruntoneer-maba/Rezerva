const { test, after } = require('node:test');
const assert = require('node:assert');
const { openApp, closeBrowser, qty, setQty } = require('./helpers');
after(closeBrowser);

test('loads offline with no errors and no network requests', async () => {
  const a = await openApp({ mode: 'browser' });
  for (const t of ['home', 'stock', 'meds', 'rations', 'monthly', 'guide']) await a.page.click(`[data-tab=${t}]`);
  await a.page.click('#gear');
  assert.deepStrictEqual(a.errors, []);
  assert.deepStrictEqual(a.requests.filter(u => !u.includes('fonts.googleapis.com')), []);
  await a.ctx.close();
});

test('stock edits are saved and survive a reload', async () => {
  const a = await openApp({ mode: 'browser' });
  await setQty(a.page, 'i49', 12);
  await a.reload();
  await a.page.click('[data-tab=stock]');
  const sub = await a.page.textContent('[data-item=i49] .sub .t');
  assert.match(sub, /^12 /);
  await a.ctx.close();
});

test('household settings scale targets (people x days)', async () => {
  const a = await openApp();
  const target = async id => { await a.page.click('[data-tab=stock]'); await a.page.click(`[data-item=${id}]`); const v = await a.page.inputValue('#f-t'); await a.page.click('[data-close]'); return +v; };
  const t1 = await target('i12'), n1 = await target('i49');
  await a.page.click('#gear'); await a.page.fill('#s-days', '360'); await a.page.dispatchEvent('#s-days', 'change');
  const t2 = await target('i12'), n2 = await target('i49');
  assert.ok(Math.abs(t2 - 2 * t1) <= 1, `food target should double: ${t1} -> ${t2}`);
  // Phase 1 no-cook food is sized for the first 14 days, so a longer plan doesn't change it.
  assert.strictEqual(n2, n1);
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('stock search: magnifier opens a focused box, filters, and closes', async () => {
  const a = await openApp();
  await a.page.click('[data-tab=stock]');
  assert.strictEqual(await a.page.locator('#q').count(), 0);
  await a.page.click('[data-search-open]');
  assert.strictEqual(await a.page.evaluate(() => document.activeElement.id), 'q');
  await a.page.keyboard.type('rice');
  assert.strictEqual(await a.page.locator('#stocklist .row').count(), 1);
  await a.page.click('[data-search-close]');
  assert.ok(await a.page.locator('#stocklist .row').count() > 50);
  assert.strictEqual(await a.page.locator('#sort').count(), 1);
  await a.ctx.close();
});

test('rations: take from stock and undo', async () => {
  const a = await openApp();
  for (const [id, v] of [['i41', 20], ['i49', 20], ['i44', 20]]) await setQty(a.page, id, v);
  await a.page.click('[data-tab=rations]');
  const before = await a.saved();
  const btn = a.page.locator('[data-use-recipe]').first();
  if (await btn.count()) {
    await btn.click();
    const mid = await a.saved();
    assert.notDeepStrictEqual(mid.items, before.items);
    await a.page.click('[data-toast-act]');
    const after = await a.saved();
    for (const id of ['i41', 'i49', 'i44']) assert.strictEqual(qty(after, id), qty(before, id));
  }
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('page never scrolls sideways at phone width', async () => {
  for (const lang of ['en', 'ga', 'uk']) {
    const a = await openApp({ width: 360 });
    await a.page.selectOption('#langsel', lang);
    for (const t of ['home', 'stock', 'meds', 'rations', 'monthly', 'guide']) {
      await a.page.click(`[data-tab=${t}]`);
      const sw = await a.page.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(sw <= 360, `${lang}/${t} scrollWidth ${sw}`);
    }
    await a.ctx.close();
  }
});

test('monthly plan follows the household and never asks for more than is left to buy', async () => {
  const a = await openApp();
  await a.page.click('#gear'); await a.page.fill('#s-adults', '1'); await a.page.dispatchEvent('#s-adults', 'change');
  await a.page.fill('#s-days', '365'); await a.page.dispatchEvent('#s-days', 'change');
  // Sealed water is a 4-day reserve: 1 adult × 3 L × 4 days = 12 L, whatever the plan length.
  await a.page.click('[data-tab=stock]');
  assert.match(await a.page.textContent('[data-item="i19"]'), /0 \/ 12 litre/);
  await a.page.click('[data-tab=monthly]'); await a.page.click('[data-month="0"]');
  const sealed = a.page.locator('.line', { hasText: 'Commercial sealed drinking water' });
  assert.match(await sealed.locator('.lsub').textContent(), /^12 litre/, 'month 1 asks for 12 L, not the 5-adult 60 L');
  await a.page.click('[data-month="4"]');
  const fruit = a.page.locator('.line', { hasText: 'Canned fruit' });
  assert.match(await fruit.locator('.lsub').textContent(), /^3 400g can/, '12 cans for 5 adults → 3 for 1 adult');
  await fruit.locator('[data-tick]').click();
  await a.page.click('[data-tab=stock]');
  assert.match(await a.page.textContent('[data-item="i22"]'), /3 \/ 3 400g can/, 'ticking adds what the line asked for');
  await setQty(a.page, 'i19', 12);
  await a.page.click('[data-tab=monthly]'); await a.page.click('[data-month="0"]');
  assert.match(await sealed.locator('.lsub').textContent(), /Already in stock/);
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('first start: welcome, household with the new defaults, and where to change it', async () => {
  const a = await openApp({ fresh: true });
  assert.match(await a.page.textContent('[data-welcome="1"]'), /Welcome to Rezerva/);
  assert.match(await a.page.textContent('[data-welcome="1"]'), /We hope the day you need this never comes/);
  await a.page.click('[data-wl="2"]');
  const val = id => a.page.inputValue('#' + id);
  assert.deepStrictEqual([await val('w-adults'), await val('w-children'), await val('w-babies'), await val('w-pets'), await val('w-days'), await val('w-water'), await val('w-ra'), await val('w-rc')],
    ['2', '2', '0', '1', '60', '2', '1500', '1500']);
  await a.page.fill('#w-pets', '2'); await a.page.fill('#w-days', '90');
  await a.page.click('[data-wl-save]');
  const t3 = await a.page.textContent('[data-welcome="3"]');
  assert.match(t3, /Change it any time/); assert.match(t3, /Household/);
  for (const w of ['People:', 'Pets:', 'Planning days:', 'Daily ration:', 'Water per person:']) assert.ok(t3.includes(w), w);
  await a.page.click('[data-welcome="3"] [data-close]');
  const s = await a.saved();
  assert.deepStrictEqual([s.settings.adults, s.settings.children, s.settings.pets, s.settings.days, s.settings.waterL, s.settings.rA], [2, 2, 2, 90, 2, 1500]);
  // Sealed water: 4 people × 2 L × 4 days.
  await a.page.click('[data-tab=stock]');
  assert.match(await a.page.textContent('[data-item="i19"]'), /\/ 32 litre/);
  // Next start: no welcome.
  await a.reload();
  assert.strictEqual(await a.page.$('[data-welcome]'), null);
  // The gear on the Home household card ("Set up household") brings the welcome screens back; so does Settings → Household.
  await a.page.click('[data-tab=home]');
  assert.match(await a.page.textContent('.hhcard'), /2 adults, 2 children, 0 babies, 2 pets · 90 planning days/);
  assert.strictEqual((await a.page.textContent('.hhgear')).trim(), 'Set up household');
  await a.page.click('.hhgear');
  assert.match(await a.page.textContent('[data-welcome="1"]'), /Welcome to Rezerva/);
  await a.page.click('.scrim', { position: { x: 5, y: 5 } });
  await a.page.click('#gear');
  await a.page.click('[data-wl-open]');
  assert.match(await a.page.textContent('[data-welcome="1"]'), /Welcome to Rezerva/);
  await a.page.click('[data-wl="2"]');
  assert.strictEqual(await a.page.inputValue('#w-days'), '90', 'the setup shows the household as it is now');
  await a.page.fill('#w-adults', '4'); await a.page.click('[data-wl-save]');
  await a.page.click('[data-welcome="3"] [data-close]');
  assert.strictEqual(await a.page.inputValue('#s-adults'), '4');
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('reset all data opens the welcome screens again, with the default household', async () => {
  const a = await openApp();
  await a.page.click('#gear'); await a.page.click('[data-reset]'); await a.page.click('.sheet .btn.danger');
  assert.match(await a.page.textContent('[data-welcome="1"]'), /Welcome to Rezerva/);
  await a.page.click('[data-wl="2"]');
  assert.strictEqual(await a.page.inputValue('#w-adults'), '2'); assert.strictEqual(await a.page.inputValue('#w-days'), '60');
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});
