// The password-protected backup screens. The phone side (folder, Keystore, file) is simulated by the test bridge;
// the file format itself is tested in backup-format.test.js.
const { test, after } = require('node:test');
const assert = require('node:assert');
const { openApp, closeBrowser } = require('./helpers');
after(closeBrowser);
const calls = (a, n) => a.page.evaluate(n => window.__calls.filter(c => c[0] === n), n);

test('set up: choose a folder, set a password, first backup with every leaflet', async () => {
  const store = { v: 2, lang: 'en', leaf: { m1: [{ f: 'm1-1.jpg', m: 'image/jpeg', n: 'Photo 1' }, { f: 'm1-2.pdf', m: 'application/pdf', n: 'PDF 2' }] } };
  const a = await openApp({ store });
  await a.page.click('#gear');
  const card = '#backup';
  assert.match(await a.page.textContent(card), /Automatic backup/);
  assert.match(await a.page.textContent(card), /Google Drive can't be chosen/);
  await a.page.click('[data-bk-folder]');
  assert.strictEqual((await calls(a, 'backupChooseFolder')).length, 1);
  await a.page.evaluate(() => { window.__bk.folder = 'Rezerva backups'; window.onBackupFolder('Rezerva backups'); });
  // No password yet: the password sheet opens, with the warning.
  assert.match(await a.page.textContent('.sheet'), /If this password is forgotten, the backup can't be opened/);
  await a.page.fill('#bk-p1', 'short'); await a.page.fill('#bk-p2', 'short'); await a.page.click('[data-bk-pwsave]');
  assert.match(await a.page.textContent('#bk-err'), /at least 8/);
  await a.page.fill('#bk-p1', 'tea in the bunker'); await a.page.fill('#bk-p2', 'tea in the bunkr'); await a.page.click('[data-bk-pwsave]');
  assert.match(await a.page.textContent('#bk-err'), /different/);
  await a.page.check('#bk-vis'); assert.strictEqual(await a.page.getAttribute('#bk-p1', 'type'), 'text');
  await a.page.fill('#bk-p2', 'tea in the bunker'); await a.page.click('[data-bk-pwsave]');
  assert.strictEqual(await a.page.evaluate(() => window.__bk.pw), 'tea in the bunker');
  const run = await calls(a, 'backupRun');
  assert.strictEqual(run.length, 1, 'first backup straight away');
  assert.deepStrictEqual(JSON.parse(run[0][1]), ['m1-1.jpg', 'm1-2.pdf']);
  const st = JSON.parse(await a.page.evaluate(() => window.__bkState));
  assert.ok(st.items && st.leaf && st.leaf.m1, 'the whole app data goes in');
  assert.match(await a.page.textContent(card), /Backing up/);
  await a.page.evaluate(() => { window.__bk.last = Date.now(); window.__bk.size = 3456789; window.onBackupDone(true, null, false, 3456789); });
  assert.match(await a.page.textContent('#toast'), /Backup saved \(3.3 MB\)/);
  assert.match(await a.page.textContent(card), /Rezerva backups/); assert.match(await a.page.textContent(card), /3.3 MB/);
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('weekly: a backup runs by itself when the last one is a week old', async () => {
  const a = await openApp({ bk: { folder: 'F', pw: 'tea in the bunker', last: Date.now() - 8 * 86400000 } });
  await a.page.waitForFunction(() => window.__calls.some(c => c[0] === 'backupRun'), null, { timeout: 8000 });
  await a.page.evaluate(() => window.onBackupDone(true, null, false, 1000));
  assert.ok(!/Backup saved/.test(await a.page.textContent('#toast').catch(() => '')), 'the weekly backup is quiet');
  await a.ctx.close();
  const b = await openApp({ bk: { folder: 'F', pw: 'tea in the bunker', last: Date.now() - 2 * 86400000 } });
  await b.page.waitForTimeout(4600);
  assert.strictEqual((await calls(b, 'backupRun')).length, 0, 'not again within the week');
  await b.ctx.close();
});

test('password shown only after the phone confirms it, and printed on the family plan', async () => {
  const a = await openApp({ bk: { folder: 'Docs', pw: 'tea in the bunker', last: Date.now() } });
  await a.page.click('#gear'); await a.page.click('[data-bk-show]');
  const rv = await calls(a, 'backupReveal');
  assert.deepStrictEqual(rv[0].slice(1), ['Show the backup password', 'show']);
  await a.page.evaluate(() => window.onBackupReveal(null, 'show'));
  assert.match(await a.page.textContent('#toast'), /stays hidden/);
  await a.page.evaluate(() => window.onBackupReveal('tea in the bunker', 'show'));
  assert.match(await a.page.textContent('.sheet'), /tea in the bunker/);
  await a.page.click('.sheet [data-close]');
  await a.page.click('[data-tab=guide]'); await a.page.click('[data-open-sub=print]'); await a.page.click('[data-print]');
  assert.deepStrictEqual((await calls(a, 'backupReveal'))[1].slice(1), ['Print the backup password on the family plan', 'print']);
  await a.page.evaluate(() => window.onBackupReveal('tea in the bunker', 'print'));
  let html = await a.page.evaluate(() => window.__printed);
  assert.match(html, /Backup password<\/dt><dd><b[^>]*>tea in the bunker<\/b>/); assert.match(html, /Docs/); assert.match(html, /Keep this page private/);
  // Not confirmed: the page still prints, without the password.
  await a.page.click('[data-print]'); await a.page.evaluate(() => window.onBackupReveal(null, 'print'));
  html = await a.page.evaluate(() => window.__printed);
  assert.ok(!html.includes('tea in the bunker')); assert.match(html, /Not printed/);
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('restore: password asked, wrong password explained, leaflets come back with the data', async () => {
  const a = await openApp();
  await a.page.evaluate(() => window.onBackupLocked());
  assert.match(await a.page.textContent('.sheet'), /Password-protected backup/);
  await a.page.fill('#bk-rp', 'wrong one'); await a.page.click('[data-bk-restore]');
  assert.deepStrictEqual((await calls(a, 'backupRestore'))[0].slice(1), ['wrong one']);
  await a.page.evaluate(() => window.onBackupRestoreFail('pw'));
  assert.match(await a.page.textContent('#bk-rerr'), /Wrong password/);
  const backup = { v: 2, hh: 'abc123', dev: 'dev1', items: {}, meds: { m1: { id: 'm1', name: 'Insulin', ts: 5 } }, leaf: { m1: [{ f: 'm1-1.jpg', m: 'image/jpeg', n: 'Photo 1' }, { f: 'gone.jpg', m: 'image/jpeg', n: 'x' }] } };
  await a.page.evaluate(b => window.onBackupRestored(JSON.stringify(b), JSON.stringify(['m1-1.jpg'])), backup);
  await a.page.click('[data-in-replace]'); await a.page.click('.sheet .btn.danger');
  const s = await a.saved();
  assert.strictEqual(s.meds.m1.name, 'Insulin');
  assert.deepStrictEqual(s.leaf.m1.map(x => x.f), ['m1-1.jpg'], 'only leaflets that were in the file');
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('turn off forgets the folder and password; in a browser the card is hidden', async () => {
  const a = await openApp({ bk: { folder: 'F', pw: 'tea in the bunker', last: Date.now() } });
  await a.page.click('#gear'); await a.page.click('[data-bk-off]'); await a.page.click('.sheet .btn.danger');
  assert.strictEqual((await calls(a, 'backupForget')).length, 1);
  assert.match(await a.page.textContent('#backup'), /To start, choose a folder/);
  await a.ctx.close();
  const b = await openApp({ mode: 'browser' });
  await b.page.click('#gear');
  assert.strictEqual(await b.page.$('#backup'), null);
  await b.ctx.close();
});
