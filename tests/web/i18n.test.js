const { test, after } = require('node:test');
const assert = require('node:assert');
const { openApp, closeBrowser } = require('./helpers');
after(closeBrowser);

// English words that must not appear on screen in other languages (proper names and units excluded).
const EN = ['Stock', 'Monthly', 'Guide', 'Add item', 'Rations', 'Medicines', 'Expiry', 'Settings', 'Household', 'Merge', 'Be ready', 'Skills', 'Grab bags', 'Family plan',
  'Maintenance', 'Done today', 'Emergency mode', 'Start emergency', 'Battery', 'Torch', 'Light and signals', 'Power cut', 'Your supplies', 'Search', 'User manual', 'Contents', 'Back'];

for (const lang of ['ga', 'ro', 'pl', 'uk']) {
  test(`no English left on screen in ${lang}`, async () => {
    const a = await openApp({ width: 360 });
    await a.page.selectOption('#langsel', lang);
    const seen = new Set();
    const grab = async tag => { const t = await a.page.evaluate(() => document.body.innerText); EN.forEach(w => { if (new RegExp('\\b' + w + '\\b').test(t)) seen.add(tag + ': ' + w); }); };
    for (const t of ['home', 'stock', 'meds', 'rations', 'monthly', 'guide']) { await a.page.click(`[data-tab=${t}]`); await a.page.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true)); await grab(t); }
    await a.page.click('#gear'); await grab('settings');
    await a.page.click('#helpbtn'); await grab('help'); await a.page.click('#helpbtn');
    await a.page.click('[data-tab=guide]');
    for (const sub of ['skills', 'scen', 'bags', 'fam', 'maint', 'print']) { await a.page.click(`[data-open-sub=${sub}]`); await grab(sub); await a.page.click('[data-sub-back]'); }
    await a.page.click('[data-tab=home]'); await a.page.click('.embig'); await a.page.click('[data-em-go=power]'); await a.page.waitForTimeout(800);
    await a.page.evaluate(() => { const c = document.querySelector('.sheet [data-close]'); if (c) c.click(); });
    await grab('emergency');
    // Deliberate English in the manual: the Shortcuts action is named "Start emergency mode" on every
    // iPhone, and iOS has no Irish, so the Irish manual names the iPhone's "Settings" app in English.
    const allowed = ['help: Start emergency', 'help: Settings'];
    assert.deepStrictEqual([...seen].filter(x => !(allowed.includes(x) && (x !== 'help: Settings' || lang === 'ga'))), []);
    assert.ok(await a.page.evaluate(() => document.documentElement.scrollWidth) <= 360);
    assert.deepStrictEqual(a.errors, []);
    await a.ctx.close();
  });
}
