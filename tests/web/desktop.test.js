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
  const decrypt = b => { const c = crypto.createDecipheriv('aes-256-gcm', key, b.subarray(0, 12), { authTagLength: 16 }); c.setAuthTag(b.subarray(b.length - 16)); return Buffer.concat([c.update(b.subarray(12, b.length - 16)), c.final()]).toString('utf8'); };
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

test('backup: a doctored file asking for billions of key rounds is refused at once, like on the phones', () => {
  const b = rzb.seal(rzb.pack([['state.json', Buffer.from('{}')]]), 'a good password', 1000);
  assert.strictEqual(rzb.unpack(rzb.open(b, 'a good password'))[0][0], 'state.json');
  for (const it of [0xFFFFFFFF, rzb.MAX_ITERATIONS + 1, 999]) {
    const x = Buffer.from(b); x.writeUInt32BE(it, 4);
    const t = Date.now();
    assert.throws(() => rzb.open(x, 'a good password'), /format/);
    assert.ok(Date.now() - t < 1000);
  }
  assert.throws(() => rzb.open(Buffer.from('RZB1'), 'x'), /format/, 'too short');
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
  // Any other language: the texts the page saved ("nt") are used, with the numbers filled in.
  st.lang = 'fr'; st.nt = { many: '{n} articles à vérifier', expN: ' · {n} périmé', inDays: 'périme dans {n} jours', expired: 'périmé', test: 'Voici un rappel.' };
  const fr = reminders.check(JSON.stringify(st), new Set(), new Date(2026, 1, 25, 10));
  assert.strictEqual(fr.title, '2 articles à vérifier · 1 périmé');
  assert.deepStrictEqual(fr.lines, ['Bottled water — périme dans 8 jours', 'Nuts — périmé']);
  assert.strictEqual(reminders.testText('fr', JSON.stringify(st)), 'Voici un rappel.');
  assert.strictEqual(reminders.testText('ro', '\u0000READ_ERROR'), 'Așa vor arăta mementourile de expirare.', 'unreadable data: built-in text');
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
  // No torch on a PC: no Torch or SOS light buttons, and the note explains the two tools that are there.
  assert.strictEqual(await a.page.$('[data-tool=torch]'), null); assert.strictEqual(await a.page.$('[data-tool=sos]'), null);
  assert.ok(await a.page.$('[data-tool=sound]') && await a.page.$('[data-tool=screen]'));
  assert.match(txt, /Screen light turns the whole screen into a white lamp/);
  assert.ok(!/can't use a torch/.test(txt));
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
});

test('the page on Windows says "this computer", the phones say "this phone"', async () => {
  const a = await openApp({ mode: 'windows', fresh: true });
  assert.match(await a.page.textContent('[data-welcome="1"]'), /Everything stays on this computer\./);
  await a.page.click('[data-wl="2"]'); await a.page.click('[data-wl-save]');
  assert.match(await a.page.textContent('[data-welcome="3"]'), /Click the settings button at the top of the window/);
  await a.page.click('[data-welcome="3"] [data-close]');
  await a.page.click('#gear');
  const st = await a.page.textContent('main');
  assert.match(st, /Sync with your phones/); assert.match(st, /Household code [A-Z0-9]+ · this computer [A-Z0-9]+/, 'household code line');
  assert.match(st, /Your data stays on this computer/);
  assert.ok(!/this phone|Android app/.test(st), 'no phone wording in Settings on a PC');
  await a.page.click('[data-tab=meds]');
  assert.match(await a.page.textContent('main'), /leaflet saved on this computer/);
  await a.page.click('[data-tab=guide]'); await a.page.click('[data-open-sub=fam]');
  assert.match(await a.page.textContent('main'), /It stays on this computer/);
  for (const l of ['ro', 'pl', 'uk', 'ga']) {
    await a.page.selectOption('#langsel', l);
    if (await a.page.getAttribute('#gear', 'aria-current') !== 'page') await a.page.click('#gear');
    const t = await a.page.textContent('main');
    assert.ok(!/telefon|телефон|fón|fhón|phone/i.test(t.replace(/\(name and phone\)|telefon\)|телефон\)|guthán\)/g, '')) || /cu telefoanele|z telefonami|з телефонами|le do chuid fón/.test(t), l + ': no "this phone" wording');
    assert.match(t, /acest computer|tym komputerze|цей комп’ютер|an ríomhaire seo/, l + ': computer wording');
  }
  assert.deepStrictEqual(a.errors, []);
  await a.ctx.close();
  const b = await openApp({ mode: 'android', fresh: true });
  assert.match(await b.page.textContent('[data-welcome="1"]'), /Everything stays on this phone\./);
  await b.ctx.close();
});

test('window: opens maximised the first time, then as it was left, never off-screen', () => {
  const winstate = require('../../desktop/lib/winstate');
  const d = tmp(), screens = [{ x: 0, y: 0, width: 1920, height: 1040 }];
  assert.deepStrictEqual(winstate.load(d, screens), { bounds: null, maximized: true });
  winstate.save(d, { bounds: { x: 100, y: 80, width: 1200, height: 760 }, maximized: false });
  assert.deepStrictEqual(winstate.load(d, screens), { bounds: { x: 100, y: 80, width: 1200, height: 760 }, maximized: false });
  // A second monitor that has since been unplugged: back to the default size.
  winstate.save(d, { bounds: { x: 2400, y: 100, width: 1200, height: 760 }, maximized: false });
  assert.strictEqual(winstate.load(d, screens).bounds, null);
  assert.strictEqual(winstate.fitBounds({ x: 0, y: 0, width: 100, height: 100 }, screens), null, 'too small');
  fs.writeFileSync(path.join(d, 'window.json'), '{oops');
  assert.deepStrictEqual(winstate.load(d, screens), { bounds: null, maximized: true });
});

test('the page on a computer screen fills the window: sidebar, cards side by side, dialogs in the middle', async () => {
  // Three PC sizes, an iPad in landscape (11-inch and 12.9-inch), then Android tablets in landscape.
  for (const [w, h, mode] of [[1920, 1040], [1366, 705], [1280, 680], [1180, 820, 'ios'], [1366, 1024, 'ios'], [1280, 800, 'android'], [1024, 768, 'android']]) {
    const a = await openApp({ mode: mode || 'windows', width: w, height: h });
    const p = a.page;
    const nav = await p.$eval('nav.tabs', n => { const r = n.getBoundingClientRect(); return { x: r.x, w: r.width, h: r.height }; });
    assert.ok(nav.x === 0 && nav.w < 300 && nav.h === h, `sidebar at ${w}×${h}: ${JSON.stringify(nav)}`);
    const main = await p.$eval('main', m => m.getBoundingClientRect().width);
    assert.ok(main > w - 340, `content uses the width at ${w}: ${main}`);
    // Home cards in more than one column.
    const xs = await p.$$eval('.v-home > section.card', s => [...new Set(s.map(c => Math.round(c.getBoundingClientRect().x)))]);
    assert.ok(xs.length >= 2, `home cards side by side at ${w}: ${xs}`);
    // Stock rows side by side.
    await p.click('[data-tab=stock]');
    const rx = await p.$$eval('#stocklist .row', r => [...new Set(r.slice(0, 6).map(c => Math.round(c.getBoundingClientRect().x)))]);
    assert.ok(rx.length >= 2, `stock rows side by side at ${w}: ${rx}`);
    assert.strictEqual(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'no sideways scrolling');
    // An item opens as a centred dialog, not a sheet from the bottom.
    await p.click('#stocklist .row');
    const sh = await p.$eval('.sheet', s => { const r = s.getBoundingClientRect(); return { top: r.top, bottom: innerHeight - r.bottom }; });
    assert.ok(sh.top > 10 && sh.bottom > 10, `dialog in the middle at ${w}: ${JSON.stringify(sh)}`);
    await p.click('.sheet [data-close]');
    for (const t of ['meds', 'rations', 'monthly', 'guide']) {
      await p.click(`[data-tab=${t}]`);
      assert.strictEqual(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `no sideways scrolling on ${t} at ${w}`);
    }
    await p.click('#gear'); await p.click('#helpbtn');
    assert.deepStrictEqual(a.errors, []);
    await a.ctx.close();
  }
  // A narrow window, upright tablets, and phones (also turned sideways) keep the phone layout with the bar at the bottom.
  for (const [mode, w] of [['windows', 900], ['android', 800], ['android', 960], ['android', 412], ['ios', 834], ['ios', 430]]) {
    const a = await openApp({ mode, width: w, height: 800 });
    const nav = await a.page.$eval('nav.tabs', n => { const r = n.getBoundingClientRect(); return { y: r.y, w: r.width }; });
    assert.ok(nav.w === w && nav.y > 600, `${mode} at ${w}: bottom bar ${JSON.stringify(nav)}`);
    await a.ctx.close();
  }
});
