// Adding your own item: suggestions from the grocery catalogue fill in category, phase, container, size and unit.
const { test, after } = require('node:test');
const assert = require('node:assert');
const { openApp, closeBrowser } = require('./helpers');
after(closeBrowser);

async function newItem(page, text) {
  await page.click('[data-tab=stock]'); await page.click('[data-add-item]');
  await page.fill('#f-name', text);
}
const saved = page => page.evaluate(() => JSON.parse(window.__disk));

test('typing "tomato p" suggests tomato paste and fills in phase, container, size, unit and kcal', async () => {
  const a = await openApp();
  await newItem(a.page, 'tomato p');
  const sug = a.page.locator('#f-sugg [data-sug]');
  assert.match(await sug.first().textContent(), /Tomato paste.*Phase 2.*jar · 200 g/);
  await sug.first().click();
  assert.strictEqual(await a.page.inputValue('#f-name'), 'Tomato paste');
  assert.strictEqual(await a.page.inputValue('#f-cat'), 'cook');
  assert.strictEqual(await a.page.inputValue('#f-ph'), '2');
  assert.strictEqual(await a.page.inputValue('#f-ct'), 'jar');
  assert.strictEqual(await a.page.inputValue('#f-sz'), '200');
  assert.strictEqual(await a.page.inputValue('#f-mu'), 'g');
  assert.strictEqual(await a.page.inputValue('#f-k'), '164');
  // A bigger jar recalculates the calories; the stock list shows the container and size.
  await a.page.fill('#f-sz', '500'); assert.strictEqual(await a.page.inputValue('#f-k'), '410');
  await a.page.selectOption('#f-ph', '1');
  await a.page.click('.sheet [data-close]');
  await a.page.waitForTimeout(400);
  const c = (await saved(a.page)).custom[0];
  assert.deepStrictEqual([c.ct, c.sz, c.mu, c.ph, c.cg, c.cat], ['jar', 500, 'g', 1, 'g01', 'cook']);
  assert.match(await a.page.textContent('#stocklist'), /Tomato paste[\s\S]*jar · 500 g/);
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('an item already in the plan is offered instead of a duplicate', async () => {
  const a = await openApp();
  await newItem(a.page, 'rice');
  const have = a.page.locator('#f-sugg [data-sug-item]');
  assert.ok(await have.count() >= 1);
  assert.match(await a.page.textContent('#f-sugg'), /Already on your list[\s\S]*White rice/);
  await a.page.click('#f-sugg [data-sug-item="i41"]');
  assert.match(await a.page.textContent('.sheet h2'), /White rice/);
  await a.page.waitForTimeout(400);
  assert.ok((await saved(a.page)).custom.every(c => c.del), 'the blank item that was started is dropped');
  await a.ctx.close();
});

test('choosing a container without a suggestion suggests its measuring unit', async () => {
  const a = await openApp();
  await newItem(a.page, 'Elderflower cordial');
  await a.page.selectOption('#f-ct', 'bottle');
  assert.strictEqual(await a.page.inputValue('#f-mu'), 'ml');
  await a.page.fill('#f-sz', '750');
  await a.page.click('.sheet [data-close]');
  assert.match(await a.page.textContent('#stocklist'), /Elderflower cordial[\s\S]*bottle · 750 ml/);
  await a.ctx.close();
});

test('suggestions work in the phone\'s language, built in and from a pack', async () => {
  const a = await openApp();
  await a.page.click('#gear'); await a.page.selectOption('#langsel', 'ro');
  await newItem(a.page, 'pasta de tom');
  assert.match(await a.page.textContent('#f-sugg'), /Pastă de tomate.*borcan · 200 g/);
  await a.page.click('.sheet [data-close]');
  await a.page.click('#gear'); await a.page.selectOption('#langsel', 'de'); await a.page.waitForTimeout(300);
  await newItem(a.page, 'Tomatenm');
  assert.match(await a.page.textContent('#f-sugg'), /Tomatenmark.*Glas · 200 g/);
  await a.page.click('#f-sugg [data-sug]');
  assert.strictEqual(await a.page.inputValue('#f-name'), 'Tomatenmark');
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});
