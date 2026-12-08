/* Rezerva for Windows: a desktop window around the same web app the phones use (www/, copied from
   app/src/main/assets/www at build time). This file is the Windows side of the bridge the page calls
   as window.AndroidBridge: saving, files, leaflets, printing, the sync QR code and the backup.
   Nothing is sent over the internet; links open in the normal browser. */
'use strict';
const { app, BrowserWindow, ipcMain, dialog, shell, safeStorage, powerSaveBlocker, Notification, Menu, screen, session } = require('electron');
const { pathToFileURL } = require('url');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');
const QRCode = require('qrcode');
const { createStore, installId, safeName } = require('./lib/store');
const { createBackup, restore, fileName } = require('./lib/backup');
const reminders = require('./lib/reminders');
const rzb = require('./lib/rzb');
const winstate = require('./lib/winstate');

const MAX_IMPORT = 400 * 1024 * 1024, MAX_LEAF = 50 * 1024 * 1024;
let win = null, store, bk, leafDir, dataDir, pendingRestore = null, keepAwake = null, flushed = false, blurAt = 0;

// Automated tests run the installed app with a separate data folder.
if (process.env.RZ_DATA_DIR) app.setPath('userData', process.env.RZ_DATA_DIR);
const firstInstance = app.requestSingleInstanceLock();
if (!firstInstance) app.quit();
app.setAppUserModelId('ie.rezerva.app');   // needed for Windows notifications

const q = v => JSON.stringify(v === undefined ? null : v);
function js(code) { if (win && !win.isDestroyed()) win.webContents.executeJavaScript(code, true).catch(() => {}); }

// Only files the app itself made are opened with their Windows program: never a program, script or shortcut
// that arrived inside a backup.
const VIEWABLE = /\.(pdf|png|jpe?g|webp|gif|heic|heif|bmp)$/i;

/** Calls from anything other than the app's own page (its www folder) are ignored. */
let WWW_URL = '';
function fromApp(e) {
  try { const u = (e.senderFrame && e.senderFrame.url) || ''; return !!WWW_URL && u.toLowerCase().startsWith(WWW_URL.toLowerCase()); } catch (x) { return false; }
}

function openExternal(url) {
  try { const u = new URL(url); if (['https:', 'http:', 'mailto:', 'tel:'].includes(u.protocol)) shell.openExternal(url); } catch (e) {}
}

function mimeOf(f) {
  const e = path.extname(f).toLowerCase();
  return e === '.pdf' ? 'application/pdf' : e === '.png' ? 'image/png' : e === '.jpg' || e === '.jpeg' ? 'image/jpeg' : e === '.webp' ? 'image/webp' : 'application/octet-stream';
}

// ---------- Windows Hello (face, fingerprint or PIN) before the backup password is shown or printed ----------
const HELLO = `
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Security.Credentials.UI.UserConsentVerifier,Windows.Security.Credentials.UI,ContentType=WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0]
function Await($op, [Type]$t) { $task = $asTask.MakeGenericMethod($t).Invoke($null, @($op)); $task.Wait(-1) | Out-Null; $task.Result }
$a = Await ([Windows.Security.Credentials.UI.UserConsentVerifier]::CheckAvailabilityAsync()) ([Windows.Security.Credentials.UI.UserConsentVerifierAvailability])
if ($a -ne 'Available') { Write-Output "NA:$a"; exit }
$r = Await ([Windows.Security.Credentials.UI.UserConsentVerifier]::RequestVerificationAsync($env:RZ_REASON)) ([Windows.Security.Credentials.UI.UserConsentVerificationResult])
Write-Output "R:$r"`;

/** Resolves true when confirmed, or when Windows Hello isn't set up on this PC (like a phone with no screen lock). */
function confirmIdentity(reason) {
  return new Promise(resolve => {
    if (process.platform !== 'win32') return resolve(true);
    const ps = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
    execFile(ps, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', HELLO],
      { env: Object.assign({}, process.env, { RZ_REASON: reason || 'Rezerva' }), windowsHide: true, timeout: 120000 },
      (err, out) => {
        const s = String(out || '').trim();
        if (s.startsWith('R:')) return resolve(s === 'R:Verified');
        // Not set up on this PC (no Hello, no PIN): the signed-in Windows user is the check, like a phone with no
        // screen lock. Any other failure (PowerShell blocked, the prompt timed out) does not reveal the password.
        resolve(!err && s.startsWith('NA:'));
      });
  });
}

// ---------- synchronous calls (the page waits for the answer) ----------
const SYNC = {
  load: () => store.read(),
  save: j => { store.write(j); return true; },
  version: () => app.getVersion(),
  installId: () => installId(dataDir),
  qr: t => {
    try {
      const m = QRCode.create(String(t), { errorCorrectionLevel: 'L' }).modules;
      let s = m.size + ':';
      for (let y = 0; y < m.size; y++) for (let x = 0; x < m.size; x++) s += m.get(y, x) ? '1' : '0';
      return s;
    } catch (e) { return '0:'; }
  },
  backupStatus: () => bk.status(),
  backupSetPassword: p => bk.setPassword(p),
  backupForget: () => { bk.forget(); return true; }
};
ipcMain.on('rz-sync', (e, cmd, args) => {
  if (!fromApp(e) || !Object.prototype.hasOwnProperty.call(SYNC, cmd)) { e.returnValue = null; return; }
  try { e.returnValue = SYNC[cmd](...(Array.isArray(args) ? args : [])); }
  catch (x) { e.returnValue = { error: String(x && x.message || x) }; }
});

// ---------- asynchronous calls (the page hears back through window.on… callbacks) ----------
async function runBackup(state, leaf, copy) {
  try {
    const data = bk.build(state, leaf);
    if (copy) {
      const r = await dialog.showSaveDialog(win, { defaultPath: fileName(), filters: [{ name: 'Rezerva backup', extensions: ['rzb'] }] });
      if (r.canceled || !r.filePath) return js('window.onBackupDone && window.onBackupDone(false, null, true, 0)');
      fs.writeFileSync(r.filePath, data);
      return js(`window.onBackupDone && window.onBackupDone(true, null, true, ${data.length})`);
    }
    const size = bk.writeToFolder(data);
    bk.record(size, null);
    js(`window.onBackupDone && window.onBackupDone(true, null, false, ${size})`);
  } catch (e) {
    const msg = String(e && e.message || e);
    if (!copy) bk.record(0, msg);
    js(`window.onBackupDone && window.onBackupDone(false, ${q(msg)}, ${!!copy}, 0)`);
  }
}

function receive(file) {
  let b;
  try { if (fs.statSync(file).size > MAX_IMPORT) throw new Error('too large'); b = fs.readFileSync(file); } catch (e) { return js('window.onImportData && window.onImportData("")'); }
  if (b.subarray(0, 4).toString() === 'RZB1') { pendingRestore = b; return js('window.onBackupLocked && window.onBackupLocked()'); }
  js(`window.onImportData && window.onImportData(${q(b.toString('utf8'))})`);
}

async function printHtml(html) {
  const p = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true, javascript: false } });
  const tmp = path.join(app.getPath('temp'), 'rezerva-print-' + Date.now() + '.html');
  fs.writeFileSync(tmp, html, 'utf8');
  try {
    await p.loadFile(tmp);
    await new Promise(res => p.webContents.print({ silent: false, printBackground: true }, () => res()));
  } finally {
    p.destroy();
    fs.unlink(tmp, () => {});
  }
}

const ASYNC = {
  openUrl: u => openExternal(u),
  async export(name, mime, content) {
    const ext = path.extname(name).slice(1) || 'json';
    const r = await dialog.showSaveDialog(win, { defaultPath: name, filters: [{ name: ext.toUpperCase(), extensions: [ext] }] });
    if (r.canceled || !r.filePath) return js('window.onExportDone && window.onExportDone(false, null)');
    try { fs.writeFileSync(r.filePath, content, 'utf8'); js('window.onExportDone && window.onExportDone(true, null)'); }
    catch (e) { js(`window.onExportDone && window.onExportDone(false, ${q(String(e.message))})`); }
  },
  async import() {
    const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'Rezerva', extensions: ['json', 'rzb', 'txt'] }, { name: '*', extensions: ['*'] }] });
    if (!r.canceled && r.filePaths[0]) receive(r.filePaths[0]);
  },
  keepOn(on) {
    if (on && keepAwake == null) keepAwake = powerSaveBlocker.start('prevent-display-sleep');
    if (!on && keepAwake != null) { powerSaveBlocker.stop(keepAwake); keepAwake = null; }
  },
  async pickLeaflet(med, mode) {
    const filters = mode === 'photo' ? [{ name: 'Photo', extensions: ['jpg', 'jpeg', 'png', 'webp'] }] : [{ name: 'PDF / photo', extensions: ['pdf', 'jpg', 'jpeg', 'png', 'webp'] }];
    const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters });
    if (r.canceled || !r.filePaths[0]) return;
    try {
      const src = r.filePaths[0], mime = mimeOf(src);
      if (fs.statSync(src).size > MAX_LEAF) throw new Error('too large');
      const ext = mime === 'application/pdf' ? '.pdf' : mime === 'image/png' ? '.png' : mime.startsWith('image/') ? '.jpg' : '.bin';
      const name = String(med).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 40) + '-' + Date.now() + ext;
      fs.copyFileSync(src, path.join(leafDir, name));
      js(`window.onLeafletAdded && window.onLeafletAdded(${q(med)}, ${q(name)}, ${q(mime)})`);
    } catch (e) { js('window.onLeafletError && window.onLeafletError()'); }
  },
  async openLeaflet(f) {
    if (!safeName(f) || !VIEWABLE.test(f)) return js('window.onLeafletError && window.onLeafletError()');
    const err = await shell.openPath(path.join(leafDir, f));
    if (err) js('window.onLeafletError && window.onLeafletError()');
  },
  deleteLeaflet(f) { if (safeName(f)) fs.unlink(path.join(leafDir, f), () => {}); },
  print: html => printHtml(html).catch(() => {}),
  schedule: () => checkReminders(),
  test(lang) { if (Notification.isSupported()) new Notification({ title: 'Rezerva · test', body: reminders.testText(lang, store.read()) }).show(); },
  async backupFolder() {
    const r = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] });
    if (r.canceled || !r.filePaths[0]) return js('window.onBackupFolder && window.onBackupFolder(null)');
    js(`window.onBackupFolder && window.onBackupFolder(${q(bk.setFolder(r.filePaths[0]))})`);
  },
  backupRun: (s, l) => runBackup(s, l, false),
  backupCopy: (s, l) => runBackup(s, l, true),
  async backupReveal(reason, purpose) {
    const pw = bk.password();
    const ok = pw ? await confirmIdentity(reason) : false;
    js(`window.onBackupReveal && window.onBackupReveal(${q(ok ? pw : null)}, ${q(purpose)})`);
  },
  backupRestore(pw) {
    if (!pendingRestore) return js("window.onBackupRestoreFail && window.onBackupRestoreFail('format')");
    try {
      const [state, names] = restore(pendingRestore, pw, leafDir);
      pendingRestore = null;
      js(`window.onBackupRestored && window.onBackupRestored(${q(state)}, ${q(names)})`);
    } catch (e) {
      js(`window.onBackupRestoreFail && window.onBackupRestoreFail(${q(e.message === 'pw' ? 'pw' : 'format')})`);
    }
  },
  backupRestoreCancel() { pendingRestore = null; }
};
ipcMain.on('rz', (e, cmd, args) => {
  if (!fromApp(e) || !Object.prototype.hasOwnProperty.call(ASYNC, cmd)) return;
  Promise.resolve().then(() => ASYNC[cmd](...(Array.isArray(args) ? args : []))).catch(() => {});
});

// ---------- expiry reminders while the app is open ----------
function checkReminders() {
  try {
    const s = store.read(); if (!s || s.charCodeAt(0) === 0) return;
    const f = path.join(dataDir, 'reminders.json');
    let sent = new Set(); try { sent = new Set(JSON.parse(fs.readFileSync(f, 'utf8'))); } catch (e) {}
    const r = reminders.check(s, sent);
    if (!r) return;
    fs.writeFileSync(f, JSON.stringify([...r.keep]));
    if (r.title && Notification.isSupported()) {
      const n = new Notification({ title: r.title, body: r.lines.slice(0, 6).join('\n') });
      n.on('click', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
      n.show();
    }
  } catch (e) {}
}

// ---------- the window ----------
function createWindow() {
  // Opens maximised the first time (the layout fills the screen); after that, as the person left it.
  const ws = winstate.load(dataDir, screen.getAllDisplays().map(d => d.workArea));
  const size = ws.bounds || { width: 1280, height: 800 };
  win = new BrowserWindow({
    ...size, show: false, minWidth: 360, minHeight: 560, title: 'Rezerva', backgroundColor: '#EDF0EC',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false }
  });
  if (ws.maximized) win.maximize();
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => { openExternal(url); return { action: 'deny' }; });
  // The window only ever shows the app's own page: anything else opens in the browser, or not at all.
  const stay = (e, url) => { if (!WWW_URL || !url.toLowerCase().startsWith(WWW_URL.toLowerCase())) { e.preventDefault(); if (!url.startsWith('file:')) openExternal(url); } };
  win.webContents.on('will-navigate', stay);
  win.webContents.on('will-redirect', stay);
  win.webContents.on('will-attach-webview', e => e.preventDefault());
  win.on('blur', () => { blurAt = Date.now(); });
  // Like opening the app again on a phone: refresh dates and run the weekly backup if it's due.
  win.on('focus', () => { if (blurAt && Date.now() - blurAt > 5 * 60000) js('window.appResume && window.appResume()'); });
  win.on('close', e => {
    if (!flushed) winstate.save(dataDir, { bounds: win.getNormalBounds(), maximized: win.isMaximized() });
    if (flushed) return;
    e.preventDefault();
    win.webContents.executeJavaScript('window.appFlush && window.appFlush()', true).catch(() => {}).finally(() => { flushed = true; win.close(); });
  });
  win.loadFile(path.join(__dirname, 'www', 'index.html'));
  WWW_URL = pathToFileURL(path.join(__dirname, 'www') + path.sep).href;
}

app.on('second-instance', (e, argv) => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
  const f = argv.find(a => /\.(rzb|json)$/i.test(a));
  if (f) receive(f);
});

app.whenReady().then(() => {
  if (!firstInstance) return;
  // The page never needs the camera, microphone, location or similar: refuse them all.
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
  dataDir = app.getPath('userData');
  store = createStore(dataDir);
  leafDir = path.join(dataDir, 'leaflets');
  fs.mkdirSync(leafDir, { recursive: true });
  bk = createBackup({ dir: dataDir, leafDir, encrypt: s => safeStorage.encryptString(s), decrypt: b => safeStorage.decryptString(b) });
  Menu.setApplicationMenu(null);
  createWindow();
  // A backup or data file opened with Rezerva (double-click in Explorer).
  const f = process.argv.slice(1).find(a => /\.(rzb|json)$/i.test(a));
  if (f) win.webContents.once('did-finish-load', () => setTimeout(() => receive(f), 800));
  setTimeout(checkReminders, 15000);
  setInterval(checkReminders, 3600000);
});
app.on('window-all-closed', () => { app.quit(); });

module.exports = { rzb };
