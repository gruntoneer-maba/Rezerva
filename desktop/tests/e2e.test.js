// End-to-end tests of the installed Windows app, run on a Windows machine by build-windows.yml after a
// silent install: the real Rezerva.exe is started with Playwright, file dialogs and the printer are stood in
// for, and the results are checked on disk. Set REZERVA_EXE to the app to test.
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path');
const { _electron: electron } = require('playwright');
const rzb = require('../lib/rzb');

const EXE = process.env.REZERVA_EXE;
const DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'rezerva-data-'));
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'rezerva-work-'));
const PW = 'tea in the bunker 7';
let app, page;

async function start() {
  app = await electron.launch({ executablePath: EXE, env: Object.assign({}, process.env, { RZ_DATA_DIR: DATA }), timeout: 60000 });
  page = await app.firstWindow();
  await page.waitForSelector('nav.tabs', { timeout: 30000 });
  // Stand-ins for the parts a person would click in Windows itself.
  await app.evaluate(({ app: a }) => {
    global.__printed = 0;
    a.on('browser-window-created', (e, w) => { w.webContents.print = (o, cb) => { global.__printed++; cb(true, ''); }; });
  });
}
const openDialogReturns = p => app.evaluate(({ dialog }, x) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [x] }); }, p);
const saveDialogReturns = p => app.evaluate(({ dialog }, x) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: x }); }, p);
const toSettings = async () => { if (await page.getAttribute('#gear', 'aria-current') !== 'page') await page.click('#gear'); await page.waitForSelector('#backup'); };
const waitFor = async (fn, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await fn()) return true; await new Promise(r => setTimeout(r, 250)); } return false; };

before(async () => { assert.ok(EXE && fs.existsSync(EXE), 'REZERVA_EXE must point at Rezerva.exe'); await start(); });
after(async () => { if (app) await app.close().catch(() => {}); });

test('starts with the welcome screens and the Windows bridge', async () => {
  assert.strictEqual(await page.title(), 'Rezerva');
  assert.match(await page.textContent('[data-welcome="1"]'), /Welcome to Rezerva/);
  assert.strictEqual(await page.evaluate(() => window.RZ_PLATFORM), 'windows');
  assert.match(await page.evaluate(() => window.AndroidBridge.version()), /^1\.0\.\d+$/);
  const qr = await page.evaluate(() => window.AndroidBridge.qrMatrix('hello'));
  assert.match(qr, /^21:[01]{441}$/, 'a version 1 QR code');
  assert.ok(await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].isMaximized()), 'opens maximised the first time');
  await page.click('[data-wl="2"]'); await page.fill('#w-adults', '3'); await page.click('[data-wl-save]'); await page.click('[data-welcome="3"] [data-close]');
});

test('data is saved to disk and survives a restart', async () => {
  await page.click('[data-tab=stock]');
  await page.click('[data-item="i49"]'); await page.fill('#f-cur', '7'); await page.dispatchEvent('#f-cur', 'change'); await page.click('.sheet [data-close]');
  await app.close();
  const saved = JSON.parse(fs.readFileSync(path.join(DATA, 'state.json'), 'utf8'));
  assert.strictEqual(saved.settings.adults, 3);
  await start();
  assert.strictEqual(await page.$('[data-welcome]'), null, 'no welcome the second time');
  await page.click('[data-tab=stock]');
  assert.match(await page.textContent('[data-item="i49"] .sub .t'), /^7 /);
  // A picture of the real window for the build record (builds-windows branch).
  await page.screenshot({ path: path.join(__dirname, '..', '..', 'windows-screen.png') }).catch(() => {});
});

test('a leaflet PDF is copied into the app', async () => {
  const pdf = path.join(WORK, 'leaflet.pdf'); fs.writeFileSync(pdf, '%PDF-1.4\n% test\n');
  await openDialogReturns(pdf);
  await page.evaluate(() => { window.__leaf = null; const o = window.onLeafletAdded; window.onLeafletAdded = function (m, f, t) { window.__leaf = [m, f, t]; }; window.AndroidBridge.pickLeaflet('m1', 'file'); });
  assert.ok(await waitFor(() => page.evaluate(() => !!window.__leaf)));
  const [, f, mime] = await page.evaluate(() => window.__leaf);
  assert.strictEqual(mime, 'application/pdf');
  assert.ok(fs.existsSync(path.join(DATA, 'leaflets', f)));
});

test('backup: folder, password, a sealed file with the data, password shown, restore', async () => {
  const folder = path.join(WORK, 'OneDrive', 'Rezerva'); fs.mkdirSync(folder, { recursive: true });
  await toSettings();
  await openDialogReturns(folder);
  await page.click('[data-bk-folder]');
  await page.waitForSelector('#bk-p1');
  await page.fill('#bk-p1', PW); await page.fill('#bk-p2', PW); await page.click('[data-bk-pwsave]');
  if (!(await waitFor(async () => !(await page.$('#bk-p1')), 5000))) {
    const why = await page.textContent('#bk-err').catch(() => '?');
    const enc = await app.evaluate(({ safeStorage }) => { try { return safeStorage.isEncryptionAvailable() + ' / ' + safeStorage.encryptString('x').length; } catch (e) { return 'error: ' + e.message; } });
    assert.fail('the password was not saved: "' + why + '"; Windows encryption: ' + enc);
  }
  assert.ok(await waitFor(() => fs.readdirSync(folder).some(n => n.endsWith('.rzb'))), 'a backup file appears');
  const file = path.join(folder, fs.readdirSync(folder).find(n => n.endsWith('.rzb')));
  const entries = rzb.unpack(rzb.open(fs.readFileSync(file), PW));
  assert.strictEqual(entries[0][0], 'state.json');
  assert.strictEqual(JSON.parse(entries[0][1]).settings.adults, 3);
  assert.ok(!fs.readFileSync(path.join(DATA, 'backup.pw')).includes(PW), 'password encrypted on disk');
  // No Windows Hello on the test machine, so the signed-in user is enough.
  await page.click('[data-bk-show]');
  await page.waitForSelector('.sheet .bkpw', { timeout: 60000 });
  assert.strictEqual((await page.textContent('.sheet .bkpw')).trim(), PW);
  await page.click('.sheet [data-close]');
  // Restore it.
  await openDialogReturns(file);
  await page.click('#sync [data-import]');
  await page.waitForSelector('#bk-rp');
  await page.fill('#bk-rp', 'wrong password'); await page.click('[data-bk-restore]');
  assert.ok(await waitFor(async () => /Wrong password/.test(await page.textContent('#bk-rerr'))));
  await page.fill('#bk-rp', PW); await page.click('[data-bk-restore]');
  await page.waitForSelector('[data-in-merge]');
  await page.click('[data-in-merge]');
  await page.waitForSelector('.sheet', { state: 'detached' });
});

test('export, and printing the family plan with the backup password', async () => {
  const out = path.join(WORK, 'export.json');
  await saveDialogReturns(out);
  await toSettings(); await page.click('[data-export]');
  assert.ok(await waitFor(() => fs.existsSync(out)));
  assert.strictEqual(JSON.parse(fs.readFileSync(out, 'utf8')).settings.adults, 3);
  await page.click('[data-tab=guide]'); await page.click('[data-open-sub=print]'); await page.click('[data-print]');
  assert.ok(await waitFor(() => app.evaluate(() => global.__printed > 0), 60000), 'the print window opened');
});

test('a leaflet that is not a document or picture is never opened', async () => {
  // A backup from someone else could carry a program named like a leaflet: Rezerva must not start it.
  fs.writeFileSync(path.join(DATA, 'leaflets', 'leaflet.bat'), '@echo off\r\nexit\r\n');
  fs.writeFileSync(path.join(DATA, 'leaflets', 'leaflet-ok.pdf'), '%PDF-1.4\n');
  await app.evaluate(({ shell }) => { global.__opened = []; shell.openPath = async p => { global.__opened.push(p); return ''; }; });
  await page.evaluate(() => { window.__lerr = 0; window.onLeafletError = () => { window.__lerr++; }; window.AndroidBridge.openLeaflet('leaflet.bat', 'application/pdf'); });
  assert.ok(await waitFor(() => page.evaluate(() => window.__lerr > 0)), 'refused with an error');
  await page.evaluate(() => window.AndroidBridge.openLeaflet('leaflet-ok.pdf', 'application/pdf'));
  assert.ok(await waitFor(() => app.evaluate(() => global.__opened.length > 0)));
  const opened = await app.evaluate(() => global.__opened);
  assert.deepStrictEqual(opened.map(p => path.basename(p)), ['leaflet-ok.pdf']);
});

test('a doctored backup asking for billions of key rounds is refused at once', async () => {
  const f = path.join(WORK, 'doctored.rzb');
  const b = rzb.seal(rzb.pack([['state.json', Buffer.from('{}')]]), PW, 1000);
  b.writeUInt32BE(0xFFFFFFFF, 4);
  fs.writeFileSync(f, b);
  await toSettings();
  await openDialogReturns(f);
  await page.click('#sync [data-import]');
  await page.waitForSelector('#bk-rp');
  await page.fill('#bk-rp', PW);
  const t = Date.now();
  await page.click('[data-bk-restore]');
  assert.ok(await waitFor(async () => (await page.textContent('#bk-rerr')).trim().length > 0, 10000), 'an error is shown');
  assert.ok(Date.now() - t < 10000, 'and the app did not freeze');
  await page.click('.sheet [data-close]').catch(() => {});
});

