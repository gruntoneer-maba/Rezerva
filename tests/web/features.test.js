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
