const { test, after } = require('node:test');
const assert = require('node:assert');
const { openApp, closeBrowser, setQty } = require('./helpers');
after(closeBrowser);

test('iOS bridge: data saves through WebKit and reloads', async () => {
  const a = await openApp({ mode: 'ios' });
  await setQty(a.page, 'i49', 12);
  await a.page.waitForTimeout(400);
  const calls = await a.page.evaluate(() => window.__calls.map(c => c[0]));
  assert.ok(calls.includes('save'));
  await a.page.reload();
  await a.page.click('[data-tab=stock]');
  assert.match(await a.page.textContent('[data-item=i49] .sub .t'), /^12 /);
  await a.page.click('#gear');
  assert.match(await a.page.textContent('[data-send-file]'), /AirDrop/);
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('iOS emergency mode: Low Power Mode steps and Shortcut', async () => {
  const a = await openApp({ mode: 'ios' });
  await a.page.click('.embig'); await a.page.click('[data-em-go=power]'); await a.page.waitForTimeout(500);
  assert.ok(await a.page.locator('[data-open-shortcuts]').count(), 'shows the iPhone steps');
  await a.page.click('[data-shortcut-flag="1"]'); await a.page.click('[data-run-shortcut]');
  const calls = await a.page.evaluate(() => window.__calls.filter(c => c[0] === 'openUrl').map(c => c[1]));
  assert.ok(calls.includes('shortcuts://run-shortcut?name=Rezerva%20Emergency'));
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});
