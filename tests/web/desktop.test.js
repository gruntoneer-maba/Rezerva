// The Windows app's own code (desktop/lib): data on disk, the backup and the reminders. Plain Node, no Electron.
const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { createStore, installId, READ_ERROR } = require('../../desktop/lib/store');
const { createBackup, restore, KEEP } = require('../../desktop/lib/backup');
const reminders = require('../../desktop/lib/reminders');
const rzb = require('../../desktop/lib/rzb');
const { openApp, closeBrowser } = require('./helpers');
after(closeBrowser);

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rzw-'));

test('data: saved safely, previous copy kept, damage reported instead of starting empty', () => {
  const d = tmp(), st = createStore(d);
  assert.strictEqual(st.read(), null);
  st.write('{"v":2,"a":1}'); st.write('{"v":2,"a":2}');
  assert.strictEqual(st.read(), '{"v":2,"a":2}');
  assert.strictEqual(fs.readFileSync(path.join(d, 'state.json.bak'), 'utf8'), '{"v":2,"a":1}');
  assert.throws(() => st.write('{broken'));
  assert.strictEqual(st.read(), '{"v":2,"a":2}', 'a broken save never replaces good data');
  fs.writeFileSync(path.join(d, 'state.json'), '{half');
  assert.strictEqual(st.read(), '{"v":2,"a":1}', 'falls back to the previous copy');
  fs.writeFileSync(path.join(d, 'state.json.bak'), 'xx');
  assert.strictEqual(st.read(), READ_ERROR);
  assert.strictEqual(READ_ERROR, '\u0000READ_ERROR', 'the same marker the phones use');
  const id = installId(d); assert.match(id, /^[a-f0-9]{24}$/); assert.strictEqual(installId(d), id);
});

test('backup: same file as the phones, leaflets in, newest four kept, restore checks the password', () => {
  const d = tmp(), leaf = path.join(d, 'leaflets'), folder = path.join(d, 'OneDrive', 'Rezerva'); fs.mkdirSync(leaf); fs.mkdirSync(folder, { recursive: true });
  // Stand-in for Windows' per-user encryption.
  const key = crypto.randomBytes(32);
  const encrypt = s => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv); return Buffer.concat([iv, c.update(s, 'utf8'), c.final(), c.getAuthTag()]); };
  const decrypt = b => { const c = crypto.createDecipheriv('aes-256-gcm', key, b.subarray(0, 12)); c.setAuthTag(b.subarray(b.length - 16)); return Buffer.concat([c.update(b.subarray(12, b.length - 16)), c.final()]).toString('utf8'); };
  const bk = createBackup({ dir: d, leafDir: leaf, encrypt, decrypt });
  assert.deepStrictEqual(JSON.parse(bk.status()), { folder: null, pw: false, last: 0, size: 0, err: null });
  assert.strictEqual(bk.setPassword('short'), false);
  assert.ok(bk.setPassword('tea in the bunker'));
  assert.ok(!fs.readFileSync(path.join(d, 'backup.pw')).includes('tea'), 'the password is not stored as plain text');
  assert.strictEqual(bk.setFolder(folder), 'Rezerva');
  const photo = crypto.randomBytes(5000); fs.writeFileSync(path.join(leaf, 'm1-1.jpg'), photo);
  const data = bk.build('{"v":2,"meds":{}}', JSON.stringify(['m1-1.jpg', '../secret.txt', 'missing.pdf']));
  const e = rzb.unpack(rzb.open(data, 'tea in the bunker'));
  assert.deepStrictEqual(e.map(x => x[0]), ['state.json', 'leaflets/m1-1.jpg'], 'unsafe or missing names are left out');
  for (const day of ['2026-01-01', '2026-01-08', '2026-01-15', '2026-01-22', '2026-01-29']) fs.writeFileSync(path.join(folder, 'rezerva-backup-' + day + '.rzb'), 'old');
  fs.writeFileSync(path.join(folder, 'my notes.txt'), 'keep me');
  bk.writeToFolder(data); bk.record(data.length, null);
  const left = fs.readdirSync(folder).sort();
  assert.strictEqual(left.filter(n => n.endsWith('.rzb')).length, KEEP); assert.ok(left.includes('my notes.txt'));
  assert.ok(!left.includes('rezerva-backup-2026-01-01.rzb'));
  const st = JSON.parse(bk.status()); assert.strictEqual(st.size, data.length); assert.ok(st.last > 0); assert.strictEqual(st.folder, 'Rezerva');
  // Restore on another PC.
  const leaf2 = path.join(tmp(), 'leaflets');
  assert.throws(() => restore(data, 'wrong password', leaf2), /pw/);
  assert.throws(() => restore(Buffer.from('{"v":2}'), 'x', leaf2), /format/);
  const [state, names] = restore(data, 'tea in the bunker', leaf2);
  assert.strictEqual(state, '{"v":2,"meds":{}}'); assert.deepStrictEqual(JSON.parse(names), ['m1-1.jpg']);
  assert.ok(fs.readFileSync(path.join(leaf2, 'm1-1.jpg')).equals(photo));
  bk.forget(); assert.deepStrictEqual(JSON.parse(bk.status()).pw, false);
});

test('reminders: the same wording and stages as Android', () => {
  const st = { lang: 'en', settings: { remind: { on: true, d1: 30, d2: 7 } }, remindList: [
    { id: 'i19', name: 'Bottled water', exp: '2026-03-05' }, { id: 'i02', name: 'Nuts', exp: '2026-02-20' }, { id: 'i03', name: 'Milk', exp: '2026-06-01' }] };
  const r = reminders.check(JSON.stringify(st), new Set(), new Date(2026, 1, 25, 10));
  assert.strictEqual(r.title, '2 items need attention · 1 expired');
  assert.deepStrictEqual(r.lines, ['Bottled water — expires in 8 days', 'Nuts — expired']);
  const again = reminders.check(JSON.stringify(st), r.keep, new Date(2026, 1, 25, 18));
  assert.strictEqual(again.title, null, 'not shown twice');
  assert.strictEqual(reminders.check(JSON.stringify(st), r.keep, new Date(2026, 1, 26, 10)).lines[0], 'Bottled water — expires in 7 days', 'the last-week reminder comes once more');
  st.lang = 'ro'; assert.match(reminders.check(JSON.stringify(st), new Set(), new Date(2026, 1, 25)).title, /articole necesită atenție/);
});

test('the page on Windows: no camera scan, no battery card, Windows backup advice', async () => {
  const a = await openApp({ mode: 'windows' });
  await a.page.click('#gear');
  assert.strictEqual(await a.page.$('[data-scan-qr]'), null);
  assert.ok(await a.page.$('[data-show-qr]'));
  assert.match(await a.page.textContent('#sync'), /show the QR code for a phone to scan/);
  assert.match(await a.page.textContent('#backup'), /OneDrive, Google Drive for desktop/);
  await a.page.click('[data-tab=home]');
  await a.page.click('[data-em-pick]'); await a.page.click('[data-em-go="power"]');
  const txt = await a.page.textContent('main');
  assert.match(txt, /Light and signals/, 'emergency mode is on');
  assert.ok(!/Battery/.test(txt), 'no battery card on a PC');
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});
