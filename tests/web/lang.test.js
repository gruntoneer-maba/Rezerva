// Language packs: every language in the list has a pack (or is built in), loads, switches, survives a restart,
// and gives the phone its notification texts; months and units come from the pack.
const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { openApp, closeBrowser } = require('./helpers');
after(closeBrowser);

const WWW = path.join(__dirname, '../../app/src/main/assets/www');
const BUILTIN = ['en', 'ga', 'ro', 'pl', 'uk'];
const appSrc = fs.readFileSync(path.join(WWW, 'app.js'), 'utf8');
const codes = JSON.parse('[' + appSrc.match(/var LANGS = \[([\s\S]*?)\];/)[1].replace(/'/g, '"') + ']').map(l => l[0]);
const bootPacks = JSON.parse(fs.readFileSync(path.join(WWW, 'boot.js'), 'utf8').match(/var PACKS = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"'));
const packs = fs.existsSync(path.join(WWW, 'lang')) ? fs.readdirSync(path.join(WWW, 'lang')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)) : [];

test('the language list, the start-up loader and the pack files agree', () => {
  assert.deepStrictEqual([...bootPacks].sort(), codes.filter(c => !BUILTIN.includes(c)).sort(), 'boot.js knows every pack language');
  for (const c of packs) assert.ok(codes.includes(c), c + '.js is in the language list');
  for (const c of codes) {
    if (BUILTIN.includes(c)) continue;
    assert.ok(fs.existsSync(path.join(WWW, 'lang', c + '.js')), 'lang/' + c + '.js exists');
    assert.ok(fs.existsSync(path.join(__dirname, '../../docs/i18n', c + '.json')), 'docs/i18n/' + c + '.json exists');
  }
});

for (const c of packs) {
  test('language pack ' + c + ': switches, restarts in it, every page renders', async () => {
    const pk = (() => { const w = {}; new Function('window', fs.readFileSync(path.join(WWW, 'lang', c + '.js'), 'utf8'))(w); return w.RZ_PACKS[c]; })();
    const a = await openApp({ mode: 'android' }); const p = a.page;
    await p.selectOption('#langsel', c);
    await p.waitForFunction(x => document.documentElement.lang === x, c);
    assert.strictEqual(await p.textContent('#lcode'), pk.meta.short);
    assert.strictEqual(await p.textContent('#appSub'), pk.ui.sub);
    // Restart: boot.js loads the pack before the page starts.
    await a.reload();
    assert.strictEqual(await p.textContent('#appSub'), pk.ui.sub, 'still in the language after a restart');
    const disk = JSON.parse(await p.evaluate(() => window.__disk));
    assert.strictEqual(disk.lang, c);
    assert.strictEqual(disk.nt.many, pk.ui.nt_many, 'notification texts saved for the phone');
    // Every tab, the manual and the guide pages render.
    for (const t of ['home', 'stock', 'meds', 'rations', 'monthly', 'guide']) await p.click(`[data-tab=${t}]`);
    await p.click('[data-tab=stock]');
    assert.ok((await p.textContent('#stocklist')).includes(pk.text['Food-grade 20 L water containers']), 'item names');
    await p.click('[data-tab=monthly]');
    const mtxt = await p.textContent('main');
    assert.ok(pk.meta.months.some(m => mtxt.includes(m)) || pk.meta.monthsShort.some(m => mtxt.includes(m)), 'month names from the pack');
    await p.click('[data-tab=guide]');
    const subs = await p.$$eval('[data-open-sub]', b => [...new Set(b.map(x => x.dataset.openSub))]);
    for (const s of subs) { await p.click('[data-tab=guide]'); await p.click(`[data-open-sub="${s}"]`); }
    await p.click('#helpbtn');
    assert.ok((await p.textContent('main')).includes(pk.manual[0].t), 'manual in the language');
    assert.deepStrictEqual(a.errors, []);
    await a.ctx.close();
  });
}

// Font widths differ between machines (CI has wider fonts than phones), so the floor is the 8 px that fitTabs stops at.
test('every language: the bottom tab labels fit on a 360 px phone without cutting off', async () => {
  const a = await openApp({ mode: 'android', width: 360, height: 760 }); const p = a.page;
  const bad = [];
  for (const c of codes) {
    await p.selectOption('#langsel', c);
    await p.waitForFunction(x => document.documentElement.lang === x, c);
    await p.waitForTimeout(50);
    const r = await p.$$eval('#tabs button span', s => s.map(x => [x.textContent, x.scrollWidth - x.clientWidth, parseFloat(getComputedStyle(x).fontSize)]));
    for (const [t, over, fs] of r) if (over > 0 || fs < 8) bad.push(`${c}: "${t}" ${over}px over at ${fs}px`);
  }
  assert.deepStrictEqual(bad, []);
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});
