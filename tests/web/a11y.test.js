// Screen readers: every button, link and field has a name, on every view, sub-page and sheet.
const { test, after } = require('node:test');
const assert = require('node:assert');
const { openApp, closeBrowser } = require('./helpers');
after(closeBrowser);

// Controls with no accessible name (aria-label, title, a <label>, or visible text).
const unnamed = p => p.evaluate(() => {
  const bad = [];
  const name = el => (el.getAttribute('aria-label') || el.getAttribute('title') ||
    (el.getAttribute('aria-labelledby') && (document.getElementById(el.getAttribute('aria-labelledby')) || {}).textContent) || el.textContent || '').trim();
  document.querySelectorAll('button, a[href], [role=button]').forEach(el => { if (!name(el)) bad.push(el.outerHTML.slice(0, 120)); });
  document.querySelectorAll('input:not([type=hidden]), select, textarea').forEach(el => {
    const lab = el.id && document.querySelector('label[for="' + el.id + '"]');
    if (!lab && !el.closest('label') && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')) bad.push(el.outerHTML.slice(0, 120));
  });
  return bad;
});

test('every control has a name for a screen reader', async () => {
  for (const mode of ['android', 'windows']) {
    const a = await openApp({ mode, width: mode === 'windows' ? 1366 : 420, height: mode === 'windows' ? 705 : 860 });
    const p = a.page, found = {};
    const scan = async where => { for (const x of await unnamed(p)) found[x] = where; };
    const closeSheet = () => p.click('.sheet [data-close]').catch(() => {});
    for (const t of ['home', 'stock', 'meds', 'rations', 'monthly', 'guide']) { await p.click(`[data-tab=${t}]`); await scan(t); }
    await p.click('[data-tab=stock]'); await p.click('[data-item="i49"]'); await scan('item sheet'); await closeSheet();
    await p.click('.fab'); await scan('add item'); await closeSheet();
    await p.click('[data-tab=meds]'); await p.click('[data-add-med]'); await scan('medicine sheet'); await closeSheet();
    await p.click('[data-tab=home]'); await p.click('.phaserow'); await scan('phase sheet'); await closeSheet();
    await p.click('#gear'); await scan('settings');
    await p.click('[data-tab=home]'); await p.click('.hhgear'); await scan('welcome 1'); await p.click('[data-wl="2"]'); await scan('welcome 2'); await p.click('[data-wl-save]'); await scan('welcome 3'); await closeSheet();
    await p.click('[data-tab=guide]'); const subs = await p.$$eval('[data-open-sub]', b => [...new Set(b.map(x => x.dataset.openSub))]);
    for (const s of subs) { await p.click('[data-tab=guide]'); await p.click(`[data-open-sub="${s}"]`); await scan('guide ' + s); }
    await p.click('#helpbtn'); await scan('manual');
    await p.click('[data-tab=home]'); await p.click('.embig'); await scan('emergency pick'); await p.click('[data-em-go="power"]'); await scan('emergency');
    await p.click('[data-em-end]'); await p.click('.sheet .btn.danger').catch(() => {});
    assert.deepStrictEqual(found, {}, mode + ': controls without a name');
    assert.deepStrictEqual(a.errors, []);
    await a.ctx.close();
  }
});
