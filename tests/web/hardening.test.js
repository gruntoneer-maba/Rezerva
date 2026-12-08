// Security hardening checks that need no browser: backup files from strangers, leaflet names,
// and the shape of the Android / iPhone / Windows code that guards the bridge.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const rzb = require('../../desktop/lib/rzb');
const { safeName } = require('../../desktop/lib/store');
const { restore } = require('../../desktop/lib/backup');

const ROOT = path.join(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('backup: new files use 600 000 PBKDF2 rounds; files made with 210 000 still open', () => {
  const plain = rzb.pack([['state.json', Buffer.from('{"v":2}')]]);
  assert.strictEqual(rzb.seal(plain, 'long enough pw').readUInt32BE(4), 600000);
  const old = rzb.seal(plain, 'long enough pw', 210000);
  assert.ok(rzb.open(old, 'long enough pw').equals(plain));
});

test('backup: a crafted round count is refused before any key work (no hang)', () => {
  const f = rzb.seal(rzb.pack([['state.json', Buffer.from('{}')]]), 'long enough pw', 1000);
  for (const it of [0, 999, 5000001, 0xFFFFFFFF]) {
    const b = Buffer.from(f); b.writeUInt32BE(it >>> 0, 4);
    const t = Date.now();
    assert.throws(() => rzb.open(b, 'long enough pw'), /format/);
    assert.ok(Date.now() - t < 1000);
  }
  assert.throws(() => rzb.open(Buffer.from('RZB1'), 'x'), /format/);
});

test('backup: a truncated or lying container is refused, not read past its end', () => {
  const good = rzb.pack([['state.json', Buffer.from('{}')]]);
  assert.throws(() => rzb.unpack(good.subarray(0, good.length - 1)), /truncated/);
  const lie = Buffer.from(good); lie.writeUInt32BE(0x7FFFFFFF, 4 + 2 + 'state.json'.length);
  assert.throws(() => rzb.unpack(lie), /truncated/);
  assert.throws(() => rzb.unpack(Buffer.from('nope')), /container/);
});

test('leaflets: only plain photo/PDF names; programs, shortcuts and pages are refused', () => {
  for (const ok of ['m1-1700000000000.pdf', 'a.JPG', 'x_y-1.jpeg', 'p.png', 'p.webp', 'p.heic', 'old.bin']) assert.ok(safeName(ok), ok);
  for (const bad of ['evil.exe', 'run.bat', 'x.lnk', 'page.html', 'a.hta', 'a.js', 'a.pdf.exe', '../a.pdf', 'a/b.pdf', '.hidden.pdf', 'a.pdf.part', '', null, 'a'.repeat(118) + '.pdf'])
    assert.ok(!safeName(bad), String(bad));
});

test('restore: dangerous leaflet entries in a backup are skipped, the rest is restored', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'rzh-')), leaf = path.join(d, 'leaflets');
  const pdf = Buffer.from('%PDF-1.7\n' + crypto.randomBytes(20).toString('hex'));
  const f = rzb.seal(rzb.pack([['state.json', Buffer.from('{"v":2}')], ['leaflets/ok.pdf', pdf], ['leaflets/evil.exe', Buffer.from('MZ')], ['leaflets/../x.pdf', pdf]]), 'long enough pw', 1000);
  const [state, names] = restore(f, 'long enough pw', leaf);
  assert.strictEqual(state, '{"v":2}');
  assert.deepStrictEqual(JSON.parse(names), ['ok.pdf']);
  assert.deepStrictEqual(fs.readdirSync(leaf), ['ok.pdf']);
  assert.ok(!fs.existsSync(path.join(d, 'x.pdf')));
});

test('Android: no file:// intake, safe external links, leaflet names checked', () => {
  const m = read('app/src/main/AndroidManifest.xml'), a = read('app/src/main/java/ie/rezerva/app/MainActivity.java');
  assert.ok(!/android:scheme="file"/.test(m), 'file:// VIEW intents are not accepted');
  assert.ok(!/android:name="android.permission.INTERNET"/.test(m), 'the app stays offline');
  assert.match(a, /if \(!isForeignContentUri\(uri\)\) return;/);
  assert.match(a, /if \(!isSafeExternal\(u\)\) return;/);
  assert.match(a, /setAllowFileAccess\(false\)/);
  assert.match(a, /setAllowContentAccess\(false\)/);
  assert.ok((a.match(/isSafeLeafletName\(file\)/g) || []).length >= 2, 'open and delete check the name');
  assert.match(read('app/src/main/java/ie/rezerva/app/BackupManager.java'), /static boolean isLeafletName/);
});

test('iPhone: only the bundled page may use the bridge or load; external links limited', () => {
  const w = read('ios/Rezerva/WebViewController.swift');
  assert.match(w, /message\.frameInfo\.isMainFrame, let page = message\.frameInfo\.request\.url, WebViewController\.isAppPage\(page\)/);
  assert.match(w, /guard frame\.isMainFrame, let page = frame\.request\.url, WebViewController\.isAppPage\(page\)/);
  assert.match(w, /decisionHandler\(WebViewController\.isAppPage\(url\) \? \.allow : \.cancel\)/);
  assert.match(w, /navigationAction\.request\.url, WebViewController\.isSafeExternal\(url\) \{ UIApplication\.shared\.open\(url\) \}/);
  assert.match(w, /URL\(string: str\(0\)\), WebViewController\.isSafeExternal\(url\)/);
  assert.match(read('ios/Rezerva/BackupCodec.swift'), /iterations: UInt32 = 600_000/);
});

test('Windows: bridge only for the app window, Hello never fails open, web permissions refused', () => {
  const mjs = read('desktop/main.js'), pkg = JSON.parse(read('desktop/package.json'));
  assert.match(mjs, /if \(!trusted\(e\) \|\| !Object\.prototype\.hasOwnProperty\.call\(SYNC, cmd\)\)/);
  assert.match(mjs, /if \(!trusted\(e\) \|\| !Object\.prototype\.hasOwnProperty\.call\(ASYNC, cmd\)\)/);
  assert.match(mjs, /resolve\(!err && s\.startsWith\('NA:'\)\)/);
  assert.match(mjs, /setPermissionRequestHandler\(\(wc, perm, cb\) => cb\(false\)\)/);
  assert.match(mjs, /contextIsolation: true, nodeIntegration: false, sandbox: true/);
  assert.strictEqual(pkg.build.electronFuses.runAsNode, false);
  assert.strictEqual(pkg.build.electronFuses.enableNodeOptionsEnvironmentVariable, false);
});
