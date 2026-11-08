const { test, after } = require('node:test');
const assert = require('node:assert');
const { openApp, closeBrowser } = require('./helpers');
after(closeBrowser);

test('help button opens the manual at the section for the current screen', async () => {
  const a = await openApp();
  await a.page.click('[data-tab=stock]'); await a.page.click('#helpbtn');
  const top = await a.page.evaluate(() => document.getElementById('m-stock').getBoundingClientRect().top);
  const head = await a.page.evaluate(() => document.querySelector('.top').offsetHeight);
  assert.ok(top >= head - 2 && top < head + 40, `section starts just below the header (${top} vs ${head})`);
  await a.page.evaluate(() => window.appBack());
  assert.strictEqual(await a.page.getAttribute('[data-tab=stock]', 'aria-current'), 'page');
  await a.ctx.close();
});

test('skills, checklists, grab bags, family plan, maintenance and print', async () => {
  const a = await openApp();
  await a.page.click('[data-tab=guide]');
  await a.page.click('[data-open-sub=skills]'); await a.page.fill('#sq', 'bleach');
  assert.ok(await a.page.locator('#sklist details').count() >= 1);
  await a.page.click('[data-sub-back]');
  await a.page.click('[data-open-sub=scen]'); await a.page.click('[data-scen=power]');
  await a.page.locator('[data-scen-tick]').nth(0).check(); await a.page.locator('[data-scen-tick]').nth(1).check();
  assert.match(await a.page.textContent('#scencount'), /2/);
  await a.page.click('[data-sub-back]'); await a.page.click('[data-sub-back]');
  await a.page.click('[data-open-sub=bags]'); await a.page.click('[data-bags-setup]');
  assert.strictEqual(await a.page.locator('details[data-bag-acc]').count(), 5);
  await a.page.click('[data-sub-back]');
  await a.page.click('[data-open-sub=fam]'); await a.page.fill('#fc-n-0', 'Aunt Ana'); await a.page.fill('#fc-p-0', '087 123 4567');
  await a.page.click('[data-sub-back]');
  await a.page.click('[data-open-sub=maint]'); await a.page.click('[data-maint-done=water]');
  const s = await a.saved();
  const task = s.remindList.find(r => r.kind === 'task');
  assert.ok(task && /^\d{4}-\d{2}-\d{2}$/.test(task.exp), 'maintenance reminder scheduled');
  await a.page.click('[data-sub-back]'); await a.page.click('[data-open-sub=print]'); await a.page.click('[data-print]');
  const html = await a.page.evaluate(() => window.__printed || '');
  assert.ok(html.includes('Aunt Ana') && html.includes('087 123 4567'));
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('medicines: dose is only what the user typed, reminders include expiry', async () => {
  const a = await openApp();
  await a.page.click('[data-tab=meds]'); await a.page.click('[data-add-med]');
  await a.page.fill('#m-name', 'Paracetamol'); await a.page.fill('#m-qty', '20');
  await a.page.fill('#m-exp', '2027-01-31'); await a.page.dispatchEvent('#m-exp', 'change');
  await a.page.click('[data-close]');
  const text = await a.page.evaluate(() => document.getElementById('main').innerText);
  assert.ok(!/\b\d+\s?mg every\b/i.test(text), 'no suggested dosing');
  const s = await a.saved();
  assert.ok(s.remindList.some(r => r.exp === '2027-01-31'));
  await a.ctx.close();
});

test('emergency mode: start, tools, Back keeps it on, end restores', async () => {
  const a = await openApp();
  await a.page.click('.embig'); await a.page.click('[data-em-go=power]'); await a.page.waitForTimeout(500);
  assert.ok(await a.page.locator('.sheet [data-saver]').count(), 'suggests battery saver when off');
  await a.page.click('.sheet [data-saver]');
  let calls = await a.page.evaluate(() => window.__calls.map(c => c[0]));
  assert.ok(calls.includes('openBatterySaver') && calls.includes('setBrightness') && calls.includes('emNotify'));
  assert.strictEqual(await a.page.getAttribute('html', 'data-theme'), 'dark');
  assert.strictEqual((await a.saved()).remindList.length, 0, 'reminders paused');
  await a.page.click('[data-tool=torch]');
  assert.strictEqual(await a.page.getAttribute('[data-tool=torch]', 'aria-pressed'), 'true');
  await a.page.click('[data-tab=stock]');
  assert.strictEqual(await a.page.evaluate(() => window.appBack()), true);
  assert.strictEqual(await a.page.getAttribute('[data-tab=em]', 'aria-current'), 'page');
  assert.strictEqual(await a.page.evaluate(() => window.appBack()), true, 'first Back on Emergency only explains');
  assert.strictEqual(await a.page.evaluate(() => window.appBack()), 'bg', 'second Back minimises, never closes');
  assert.ok(await a.page.evaluate(() => document.documentElement.classList.contains('em-on')));
  await a.page.evaluate(() => window.onEmShortcut('flood'));
  assert.strictEqual((await a.saved()).em.type, 'flood');
  await a.page.click('[data-em-end]'); await a.page.click('#yes');
  assert.strictEqual(await a.page.getAttribute('html', 'data-theme'), null);
  calls = await a.page.evaluate(() => window.__calls.slice(-4).map(c => c.join(':')));
  assert.ok(calls.includes('torch:false') && calls.includes('setBrightness:-1'));
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('Phase panel groups items by category, explains the colours and the amounts', async () => {
  const a = await openApp();
  await a.page.click('[data-phase="1"]');
  const groups = await a.page.$$eval('[data-phase-sheet] [data-group]', g => g.map(x => x.dataset.group));
  assert.strictEqual(groups[0], 'water'); assert.strictEqual(groups[1], 'food');
  assert.ok(groups.includes('tools'), groups.join(','));
  const head = await a.page.textContent('[data-group="water"] h3');
  assert.match(head, /Water & hydration/);
  const food = await a.page.textContent('[data-group="food"]');
  assert.match(food, /lasts your household about 14 days/, 'no-cook food: 138,160 kcal / 10,000 kcal a day');
  assert.match(food, /7–14 days/);
  // Legend: three colours, each explained.
  await a.page.click('[data-phase-sheet] [data-legend] summary');
  assert.strictEqual(await a.page.locator('[data-phase-sheet] [data-legend] dd').count(), 3);
  assert.match(await a.page.textContent('[data-phase-sheet] [data-legend]'), /Keep cool and rotate/);
  // Sealed water: why only 60 L, worked out for the household (5 people × 3 L × 180 days).
  await a.page.click('[data-group="water"] [data-item="i19"]');
  await a.page.click('[data-why] summary');
  const why = await a.page.textContent('[data-why]');
  assert.match(why, /60 L lasts your household about 4 days/);
  assert.match(why, /needs 2,700 L/); assert.match(why, /300 L, about 20 days/);
  assert.match(await a.page.textContent('.info'), /Storage colour/);
  await a.page.click('[data-close]');
  await a.page.click('[data-group="food"] [data-item="i10"]');
  const pb = await a.page.textContent('[data-why]');
  assert.match(pb, /biggest single source of calories/);
  assert.match(pb, /4.5 kg gives about 26,460 kcal: 13 person-days, or 2.6 days/);
  await a.page.click('[data-close]'); await a.page.click('[data-phase-sheet] [data-close]');
  // Fewer people: the same reasons, smaller numbers.
  await a.page.click('#gear'); await a.page.fill('#s-adults', '2'); await a.page.dispatchEvent('#s-adults', 'change');
  // No-cook food follows people, not plan length: 2 adults → 45 × 2/5 = 18 bars, for 180 or 365 days.
  await a.page.fill('#s-days', '365'); await a.page.dispatchEvent('#s-days', 'change');
  await a.page.click('[data-tab=stock]');
  assert.match(await a.page.textContent('[data-item="i05"]'), /\/ 18 bar/);
  await a.page.click('#gear'); await a.page.fill('#s-days', '180'); await a.page.dispatchEvent('#s-days', 'change');
  await a.page.click('[data-tab=guide]');
  await a.page.click('details.acc:has([data-water-why]) summary');
  assert.match(await a.page.textContent('[data-water-why]'), /needs 1,080 L/);
  // Stock page has the legend too, and Romanian is translated.
  await a.page.selectOption('#langsel', 'ro'); await a.page.click('[data-tab=stock]');
  assert.match(await a.page.textContent('[data-legend] summary'), /Ce înseamnă culorile/);
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('Home: tapping a phase lists its items, and closing an item returns to the list', async () => {
  const a = await openApp();
  await a.page.click('[data-phase="1"]');
  const n = await a.page.locator('[data-phase-sheet] [data-item]').count();
  assert.ok(n > 5, `phase 1 lists its items (${n})`);
  const ids = await a.page.$$eval('[data-phase-sheet] [data-item]', b => b.map(x => x.dataset.item));
  await a.page.click(`[data-phase-sheet] [data-item="${ids[0]}"]`);
  assert.ok(await a.page.locator('#f-cur').count(), 'item opens');
  await a.page.click('[data-close]');
  assert.ok(await a.page.locator('[data-phase-sheet]').count(), 'back on the phase list');
  await a.page.click('[data-phase-sheet] [data-close]');
  assert.strictEqual(await a.page.locator('[data-phase-sheet]').count(), 0);
  await a.page.click('[data-phase="2"]'); await a.page.click('[data-phase-stock]');
  assert.strictEqual(await a.page.inputValue('#sort'), 'phase');
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('skill cards show step pictures with captions in every language, and print them', async () => {
  const a = await openApp();
  const ids = await a.page.evaluate(() => Object.keys(window.FIGS));
  assert.strictEqual(ids.length, 15);
  for (const lang of ['en', 'ga', 'ro', 'pl', 'uk']) {
    await a.page.selectOption('#langsel', lang);
    // Every frame points at a step that exists in this language's card.
    const bad = await a.page.evaluate(() => { const out = []; const P = window.PREP[document.documentElement.lang] || window.PREP.en;
      Object.keys(window.FIGS).forEach(id => { let card; P.skills.forEach(s => s.cards.forEach(c => { if (c.id === id) card = c; }));
        if (!card) { out.push(id + ': no card'); return; }
        const items = card.b.split('\n').filter(l => /^(\d+\. |- )/.test(l));
        window.FIGS[id].forEach((f, i) => f.s.forEach(n => { if (!items[n - 1]) out.push(id + ' #' + i + ' step ' + n); })); });
      return out; });
    assert.deepStrictEqual(bad, [], lang);
  }
  await a.page.selectOption('#langsel', 'en');
  await a.page.click('[data-tab=guide]'); await a.page.click('[data-open-sub=skills]'); await a.page.click('[data-skill=aid]');
  await a.page.click('#sk-aid-cpr summary');
  const fig = '#sk-aid-cpr .figs';
  assert.match(await a.page.textContent(fig + ' figcaption'), /^2\. Kneel beside them/);
  assert.ok(await a.page.$eval(fig + ' [data-fig-step="-1"]', b => b.disabled), 'no previous on the first picture');
  await a.page.click(fig + ' [data-fig-step="1"]');
  assert.match(await a.page.textContent(fig + ' figcaption'), /^3\. Push hard and fast/);
  await a.page.click(fig + ' [data-fig-step="1"]');
  assert.ok(await a.page.$eval(fig + ' [data-fig-step="1"]', b => b.disabled), 'no next on the last picture');
  assert.match(await a.page.getAttribute(fig + ' [role=img]', 'aria-label'), /defibrillator/);
  // Swipe right goes back one picture.
  const box = await a.page.locator(fig).boundingBox();
  await a.page.evaluate(({ sel, x, y }) => { const el = document.querySelector(sel);
    const t = (type, cx) => el.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target: el, clientX: cx, clientY: y })], changedTouches: [new Touch({ identifier: 1, target: el, clientX: cx, clientY: y })] }));
    t('touchstart', x); t('touchend', x + 120); }, { sel: fig + ' figcaption', x: box.x + 60, y: box.y + 60 });
  assert.match(await a.page.textContent(fig + ' figcaption'), /^3\./);
  // Paper copy carries the pictures with real colours.
  await a.page.click('[data-tab=guide]'); await a.page.click('[data-open-sub=print]');
  await a.page.check('[data-print-sel=skills]'); await a.page.click('[data-print]');
  const html = await a.page.evaluate(() => window.__printed || '');
  assert.strictEqual((html.match(/<svg viewBox/g) || []).length, 34, 'all pictures on paper');
  assert.ok(!/var\(--/.test(html.split('</style>')[0]), 'print styles use real colours');
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('grab bags estimate their weight and warn when too heavy for the person carrying them', async () => {
  const a = await openApp();
  await a.page.click('#gear'); await a.page.fill('#s-adults', '2'); await a.page.dispatchEvent('#s-adults', 'change');
  await a.page.fill('#s-children', '1'); await a.page.dispatchEvent('#s-children', 'change');
  await a.page.click('[data-tab=guide]'); await a.page.click('[data-open-sub=bags]'); await a.page.click('[data-bags-setup]');
  const w = () => a.page.$$eval('[data-bag-weight]', x => x.map(e => e.textContent));
  let t = await w();
  assert.strictEqual(t.length, 3);
  // First bag carries the shared items too: 1 kg bag + 7.07 kg personal + 2.85 kg shared.
  assert.match(t[0], /^About 10.9 kg when complete/); assert.match(t[0], /about 15 kg \(20% of 75 kg/); assert.match(t[0], /should manage/);
  assert.match(t[1], /^About 8.1 kg/);
  // The third person is a child: 10% of 30 kg.
  assert.match(t[2], /about 3 kg \(10% of 30 kg/); assert.match(t[2], /about 5.1 kg too heavy/);
  const id = await a.page.$$eval('[data-bag-acc]', x => x[2].dataset.bagAcc);
  await a.page.click(`[data-bag-acc="${id}"] summary`);
  await a.page.fill(`[data-bag-bw="${id}"]`, '45'); await a.page.dispatchEvent(`[data-bag-bw="${id}"]`, 'change');
  assert.match((await w())[2], /about 4.5 kg \(10% of 45 kg/);
  await a.page.selectOption(`[data-bag-who="${id}"]`, 'a');
  assert.match((await w())[2], /about 9 kg \(20% of 45 kg/);
  await a.page.check(`[data-bag-tick="${id}|water"]`);
  assert.match((await w())[2], /3.5 kg packed so far/);
  const s = await a.saved();
  assert.strictEqual(s.bags[id].who, 'a'); assert.strictEqual(s.bags[id].bw, 45);
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('Stock has the grab bag items too, and finds every bag checklist item', async () => {
  const a = await openApp({ fresh: true });
  await a.page.click('[data-wl="2"]'); await a.page.click('[data-wl-save]'); await a.page.click('[data-welcome="3"] [data-close]');
  await a.page.click('[data-tab=stock]');
  // Default household (2 adults, 2 children, 1 pet): 98 + 8 bag items + 3 pet items.
  assert.strictEqual(await a.page.locator('#stocklist [data-item]').count(), 109);
  await a.page.click('[data-search-open]');
  const find = async q => { await a.page.fill('#q', q); return a.page.$$eval('#stocklist [data-item]', x => x.map(e => e.dataset.item)); };
  assert.deepStrictEqual(await find('notebook'), ['i105']);
  assert.ok((await find('whistle')).includes('i88'));
  assert.deepStrictEqual(await find('pass the time'), ['i109']);
  assert.ok((await find('foil blanket')).includes('i106'));
  // Every item on the grab bag checklist leads to something in Stock (baby items need a baby).
  const missing = await a.page.evaluate(() => window.PREP.en.bag.filter(b => b.s !== 'b').map(b => b.t));
  for (const t of missing) assert.ok((await find(t.slice(0, 14).toLowerCase())).length > 0, t);
  // Rucksacks: one per person.
  await find('rucksack');
  assert.match(await a.page.textContent('[data-item="i104"]'), /\/ 4 unit/);
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('"All items" in Stock lists every item, including ones not needed or hidden', async () => {
  const a = await openApp({ fresh: true });
  await a.page.click('[data-wl="2"]'); await a.page.click('[data-wl-save]'); await a.page.click('[data-welcome="3"] [data-close]');
  await a.page.click('[data-tab=stock]');
  const count = () => a.page.locator('#stocklist [data-item]').count();
  assert.match(await a.page.textContent('[data-filter="every"]'), /All items\s*115/);
  assert.match(await a.page.textContent('[data-filter="all"]'), /Household\s*109/);
  await a.page.click('[data-filter="every"]');
  assert.strictEqual(await count(), 115);
  assert.match(await a.page.textContent('[data-item="i100"]'), /Not for your household/, 'nappies: no baby');
  await a.page.click('[data-item="i88"]'); await a.page.click('[data-del-item]'); await a.page.click('.sheet .btn.danger');
  await a.page.click('[data-filter="every"]').catch(() => {});
  assert.strictEqual(await count(), 115);
  assert.match(await a.page.textContent('[data-item="i88"]'), /Hidden/);
  await a.page.click('[data-filter="all"]');
  assert.strictEqual(await count(), 108);
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});
