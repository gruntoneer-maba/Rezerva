// Shared helpers for the Rezerva web-app tests (run with: node --test tests/web).
// The app runs from file:// exactly as it does inside the Android/iOS WebView.
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const APP = 'file://' + path.resolve(__dirname, '../../app/src/main/assets/www/index.html');
const SHIM_SRC = fs.readFileSync(path.resolve(__dirname, '../../ios/Rezerva/WebViewController.swift'), 'utf8');
const IOS_SHIM = SHIM_SRC.match(/private static let shim = """([\s\S]*?)"""/)[1];

let browser;
async function getBrowser() { if (!browser) browser = await chromium.launch(); return browser; }
async function closeBrowser() { if (browser) { await browser.close(); browser = null; } }

/**
 * Opens the app.
 * mode: 'android' (stub AndroidBridge), 'ios' (real iOS shim + stubbed WebKit), 'browser' (no bridge).
 * store: optional initial saved state (object). battery: object returned by the battery bridge call.
 * fresh: true starts with nothing saved (first start: welcome screens and the default household).
 *   Otherwise a phone with the original reference household (5 adults, 2000 kcal, 3 L, 180 days) is used,
 *   which most tests' numbers are written for.
 */
async function openApp(opts = {}) {
  let { width = 390, height = 844, mode = 'android', store = null, fresh = false, locale = 'en-IE', battery = { level: 60, charging: false, saver: false }, torch = true, installId = null, bk = null } = opts;
  if (store == null && !fresh) store = { v: 2, settings: { adults: 5, children: 0, babies: 0, pets: 0, rA: 2000, rC: 1500, days: 180, waterL: 3 } };
  const b = await getBrowser();
  const ctx = await b.newContext({ viewport: { width, height }, locale });
  const page = await ctx.newPage();
  const errors = [], requests = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('dialog', d => { errors.push('dialog: ' + d.message()); d.dismiss(); });
  page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) requests.push(r.url()); });
  await page.addInitScript(({ mode, store, battery, torch, installId, bk }) => {
    // The phone's storage. reload() below carries it across page reloads.
    window.__calls = []; window.__disk = store == null ? null : typeof store === 'string' ? store : JSON.stringify(store);
    if (mode === 'browser' && window.__disk) { try { if (!localStorage.getItem('plan180_state_v1')) localStorage.setItem('plan180_state_v1', window.__disk); } catch (e) {} }
    const persist = j => { window.__disk = j; };
    const log = n => (...a) => { window.__calls.push([n].concat(a)); };
    // 'windows' is the desktop app: the same bridge as Android (simulated here) plus the platform marker.
    if (mode === 'windows') window.RZ_DESKTOP = { platform: 'windows' };
    if (mode === 'android' || mode === 'windows') {
      window.AndroidBridge = {
        load: () => window.__disk, save: persist, schedule: log('schedule'), version: () => '1.0-test',
        qrMatrix: t => { window.__calls.push(['qr', t]); return '21:' + '1'.repeat(441); }, scanQr: log('scanQr'), keepScreenOn: log('keepScreenOn'),
        shareFile: (n, m, c, t) => { window.__shared = c; window.__calls.push(['shareFile', n]); }, exportFile: (n, m, c) => { window.__exported = c; window.__calls.push(['exportFile', n]); },
        importFile: log('importFile'), testNotification: log('testNotification'), openUrl: log('openUrl'), pickLeaflet: log('pickLeaflet'), openLeaflet: log('openLeaflet'),
        deleteLeaflet: log('deleteLeaflet'), printHtml: (h) => { window.__printed = h; }, battery: () => JSON.stringify(battery), openBatterySaver: log('openBatterySaver'),
        hasTorch: () => torch, torch: log('torch'), installId: () => installId, setBrightness: log('setBrightness'), emNotify: log('emNotify'), setShortcuts: log('setShortcuts')
      };
      // Password-protected backup: the native side is simulated; tests call the window.onBackup* callbacks themselves.
      window.__bk = Object.assign({ folder: null, pw: null, last: 0, size: 0, err: null }, bk || {});
      Object.assign(window.AndroidBridge, {
        backupStatus: () => JSON.stringify({ folder: window.__bk.folder, pw: !!window.__bk.pw, last: window.__bk.last, size: window.__bk.size, err: window.__bk.err }),
        backupSetPassword: p => { if (p.length < 8) return false; window.__bk.pw = p; return true; },
        backupForget: () => { window.__bk.folder = null; window.__bk.pw = null; window.__calls.push(['backupForget']); },
        backupChooseFolder: log('backupChooseFolder'), backupRun: (st, lf) => { window.__bkState = st; window.__calls.push(['backupRun', lf]); },
        backupSaveCopy: (st, lf) => window.__calls.push(['backupSaveCopy', lf]), backupReveal: log('backupReveal'), backupRestore: log('backupRestore'), backupRestoreCancel: log('backupRestoreCancel')
      });
    }
    if (mode === 'ios') {
      window.webkit = { messageHandlers: { rz: { postMessage: m => { window.__calls.push([m.cmd].concat(m.args || [])); if (m.cmd === 'save') persist(m.args[0]); if (m.cmd === 'print') window.__printed = m.args[0]; } } } };
      window.prompt = (p, d) => {
        if (p === 'RZ:load') return window.__disk || ''; if (p === 'RZ:version') return '1.0 (1)'; if (p === 'RZ:qr') return '21:' + '0'.repeat(441);
        if (p === 'RZ:battery') return JSON.stringify(battery); if (p === 'RZ:hasTorch') return torch ? '1' : '0'; return null;
      };
    }
  }, { mode, store, battery, torch, installId, bk });
  if (mode === 'ios') await page.addInitScript(IOS_SHIM);
  await page.goto(APP);
  // Reopens the app with the same saved data (like closing and restarting it on the phone).
  const reload = async () => {
    const disk = await page.evaluate(() => { window.appFlush && window.appFlush(); return window.__disk; });
    // In browser mode the data is in localStorage, which Chromium can drop when a file:// page reloads.
    const ls = await page.evaluate(() => { try { return localStorage.getItem('plan180_state_v1'); } catch (e) { return null; } });
    await page.addInitScript(([d, l]) => { window.__disk = d; if (l) { try { localStorage.setItem('plan180_state_v1', l); } catch (e) {} } }, [disk, ls]);
    await page.reload();
  };
  return { page, ctx, errors, requests, reload, saved: () => page.evaluate(() => { window.appFlush && window.appFlush(); return window.__disk ? JSON.parse(window.__disk) : null; }) };
}

/** Current quantity of a stock item in saved state. */
function qty(state, id) { const o = (state.items || {})[id]; if (!o) return 0; let a = 0; for (const k in o.inc) a += o.inc[k]; for (const k in o.dec) a -= o.dec[k]; return Math.round(a * 1000) / 1000; }

async function setQty(page, id, v) { await page.click('[data-tab=stock]'); await page.click(`[data-item=${id}]`); await page.fill('#f-cur', String(v)); await page.click('[data-close]'); }

/** Sends this phone's data by "file" and imports it on the other one. */
async function sendTo(from, to, how) {
  if (!(await from.page.locator('[data-send-file]').count())) await from.page.click('#gear');
  await from.page.click('[data-send-file]');
  const file = await from.page.evaluate(() => window.__shared);
  await to.page.evaluate(t => window.onImportData(t), file);
  if (how === 'replace') { await to.page.click('[data-in-replace]'); await to.page.click('#yes'); } else await to.page.click('[data-in-merge]');
}

module.exports = { openApp, closeBrowser, qty, setQty, sendTo, APP };
