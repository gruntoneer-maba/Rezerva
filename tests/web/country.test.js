// Country: the household's country sets the emergency and utility numbers, the services in the skills and
// checklists, and the currency. Ireland is the reference and stays exactly as before.
const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { openApp, closeBrowser } = require('./helpers');
after(closeBrowser);

const WWW = path.join(__dirname, '../../app/src/main/assets/www');
const W = {}; new Function('window', fs.readFileSync(path.join(WWW, 'countries.js'), 'utf8'))(W);
const appSrc = fs.readFileSync(path.join(WWW, 'app.js'), 'utf8');
const langs = JSON.parse('[' + appSrc.match(/var LANGS = \[([\s\S]*?)\];/)[1].replace(/'/g, '"') + ']').map(l => l[0]);
const ph = s => (s.match(/\{\w+\}/g) || []).sort().join();

test('country data: every country has a currency, an emergency number and a rate; numbers are dialable', () => {
  const ISO = /^[A-Z]{3}$/, NUM = /^\d[\d ]*\d$|^\d$/;
  for (const [c, d] of Object.entries(W.RZ_COUNTRIES)) {
    assert.match(c, /^[A-Z]{2}$/);
    assert.match(d.cur, ISO, c + ' currency');
    if (d.cur !== 'EUR') assert.ok(d.fx > 0, c + ' needs an exchange rate');
    assert.ok(/(^|\/ )112( |$)/.test(d.em), c + ' lists 112');
    for (const k of ['police', 'amb', 'fire', 'poison', 'gas', 'power', 'water']) if (d[k]) assert.match(d[k], NUM, c + ' ' + k);
    for (const n of d.em.split(' / ')) assert.match(n, NUM, c + ' em');
  }
  assert.strictEqual(Object.keys(W.RZ_COUNTRIES).length, 34);
});

test('country wording exists in every language with the same placeholders', () => {
  const en = W.RZ_CTEXT.en;
  for (const l of langs) {
    const t = W.RZ_CTEXT[l]; assert.ok(t, 'country wording for ' + l);
    assert.deepStrictEqual(Object.keys(t).sort(), Object.keys(en).sort(), l + ' keys');
    for (const k of Object.keys(en)) { assert.ok(t[k].trim(), l + '.' + k); assert.strictEqual(ph(t[k]), ph(en[k]), l + '.' + k + ' placeholders'); }
  }
});

const disk = p => p.evaluate(() => JSON.parse(window.__disk));
async function setCountry(p, c) {
  await p.click('#gear'); await p.selectOption('#s-country', c);
  await p.waitForFunction(x => JSON.parse(window.__disk).settings.country === x, c);
}
async function setLang(p, c) { await p.selectOption('#langsel', c); await p.waitForFunction(x => document.documentElement.lang === x, c); }
/** Everything the Guide prints (family plan, checklists, skills) plus the manual. */
async function allText(p) {
  await p.click('[data-tab=guide]'); await p.click('[data-open-sub=print]');
  if (!(await p.isChecked('[data-print-sel=skills]'))) await p.check('[data-print-sel=skills]');
  await p.click('[data-print]');
  const printed = await p.evaluate(() => window.__printed || '');
  await p.click('#helpbtn');
  return printed + (await p.textContent('main'));
}
async function numbox(p) { await p.click('[data-tab=guide]'); await p.click('[data-open-sub=fam]'); return p.textContent('.numbox'); }

test('a new phone guesses the country from its region, and the welcome screen lets the household change it', async () => {
  const a = await openApp({ fresh: true, locale: 'de-AT' }); const p = a.page;
  await p.click('[data-wl="2"]');
  assert.strictEqual(await p.inputValue('#w-country'), 'AT');
  await p.selectOption('#w-country', 'PL');
  await p.click('[data-wl-save]');
  await p.waitForFunction(() => window.__disk && JSON.parse(window.__disk).settings.country === 'PL');
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('saved data from before countries existed stays Irish', async () => {
  const a = await openApp({ locale: 'de-DE' }); const p = a.page;
  await p.click('#gear');
  assert.strictEqual(await p.inputValue('#s-country'), 'IE');
  const t = await allText(p);
  for (const s of ['1800 372 999', '1800 20 50 50', 'Gas Networks Ireland', 'Uisce Éireann', 'Garda']) assert.ok(t.includes(s), s);
  await a.ctx.close();
});

test('Germany: no Irish numbers or services left in any language; gas falls back to 112; police 110 shown', async () => {
  const a = await openApp(); const p = a.page;
  await setCountry(p, 'DE');
  for (const l of langs) {
    await setLang(p, l);
    const t = await allText(p);
    for (const bad of ['1800', 'ESB Networks', 'Gas Networks Ireland', 'Uisce Éireann', 'powercheck.ie', 'water.ie', ' 999', 'Met Éireann', 'RTÉ', 'gov.ie', 'Eircode', 'eircode', 'MPRN', 'GPRN', 'Ordnance Survey', 'hpra', 'HPRA', 'Irish Red Cross', '12:30']) assert.ok(!t.includes(bad), l + ': ' + bad + ' … ' + t.slice(Math.max(0, t.indexOf(bad) - 80), t.indexOf(bad) + 40));
    assert.ok(!/\bGarda|\bGardy\b|Gardaí/.test(t), l + ': Garda');
  }
  await setLang(p, 'en');
  assert.match(await allText(p), /Call the emergency services on <b>(<a [^>]*>)?112/);
  const en = await allText(p);
  for (const s of ['adjusted to the food price level in your country', 'Due south: about 12:00 in winter and 13:00 in summer time (Berlin).', 'Know your exact address', 'Check DWD for weather warnings', 'Listen to local radio and ARD', 'bbk.bund.de', 'for example with the Red Cross', '1:50,000 topographic or hiking maps', 'BfArM (bfarm.de)'])
    assert.ok(en.includes(s), s);
  assert.match(await allText(p), /Report faults and outages to your electricity network operator\./);
  const box = await numbox(p);
  assert.match(box, /Police110/); assert.ok(!/1800/.test(box));
  assert.match(await p.textContent('main'), /Save your gas, power and water fault numbers/);
  // The household saves its gas network's number from the bill: the box and the skills use it.
  await p.fill('#ff-gasNo', '0800 2 4 0800');
  assert.match(await numbox(p), /Gas leak0800 2 4 0800/);
  assert.match(await allText(p), /Call your gas network’s emergency line on <b>\u2063?0800 2 4 0800/);
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('Poland: złoty with converted prices and budget; national lines; 999 is the ambulance so it stays', async () => {
  const fxPL = W.RZ_COUNTRIES.PL.fx * W.RZ_COUNTRIES.PL.pl / W.RZ_COUNTRIES.IE.pl;
  const a = await openApp(); const p = a.page;
  await setCountry(p, 'PL');
  assert.strictEqual(+(await p.inputValue('#s-budget')), Math.round(100 * fxPL * 100) / 100, 'budget shown in złoty');
  assert.match(await p.textContent('main'), /about 78% of Ireland’s/);
  await p.fill('#s-budget', '882.26'); await p.dispatchEvent('#s-budget', 'change');
  await p.waitForFunction(() => JSON.parse(window.__disk).settings.budget < 300);
  assert.ok(Math.abs((await disk(p)).settings.budget - 882.26 / fxPL) < 1e-6, 'kept in euro');
  await p.click('[data-tab=monthly]');
  assert.match(await p.textContent('main'), /zł/);
  const box = await numbox(p);
  for (const s of ['Ambulance999', 'Police997', 'Fire service998', 'Gas leak992', 'Power cut or fault991', 'Water supply994']) assert.ok(box.includes(s), s);
  assert.strictEqual(await p.$('#ff-gasNo'), null, 'no field for a number the country already has');
  assert.match(await allText(p), /112 or 999/);
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('Ireland is unchanged', async () => {
  const a = await openApp(); const p = a.page;
  const box = await numbox(p);
  for (const s of ['112 / 999', '1800 372 999', '1800 20 50 50', '1800 278 278']) assert.ok(box.includes(s), s);
  assert.strictEqual(await p.$('#ff-gasNo'), null);
  await p.click('[data-tab=monthly]');
  assert.match(await p.textContent('main'), /€/);
  await a.ctx.close();
});
