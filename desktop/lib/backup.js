/* Rezerva for Windows: the automatic, password-protected backup. Same .rzb file as the phones
   (see rzb.js): the app data plus every leaflet and photo, written to a folder the person chose
   (for example inside OneDrive or Google Drive for desktop). The newest four are kept.
   The password is stored encrypted for this Windows user (DPAPI, through Electron's safeStorage);
   encrypt/decrypt are passed in so this file can be tested without Electron. */
'use strict';
const fs = require('fs');
const path = require('path');
const rzb = require('./rzb');
const { safeName } = require('./store');

const PREFIX = 'rezerva-backup-', EXT = '.rzb', KEEP = 4;

function fileName(d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return PREFIX + d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + EXT;
}

function createBackup({ dir, leafDir, encrypt, decrypt }) {
  const prefsFile = path.join(dir, 'backup.json'), pwFile = path.join(dir, 'backup.pw');
  const prefs = () => { try { return JSON.parse(fs.readFileSync(prefsFile, 'utf8')) || {}; } catch (e) { return {}; } };
  const savePrefs = o => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(prefsFile + '.tmp', JSON.stringify(o)); fs.renameSync(prefsFile + '.tmp', prefsFile); };
  const folder = () => { const f = prefs().folder; try { return f && fs.statSync(f).isDirectory() ? f : null; } catch (e) { return null; } };

  const api = {
    status() {
      const p = prefs(), f = folder();
      return JSON.stringify({ folder: f ? path.basename(f) || f : null, pw: fs.existsSync(pwFile), last: p.last || 0, size: p.size || 0, err: p.err || null });
    },
    setFolder(f) { const p = prefs(); p.folder = f; delete p.err; savePrefs(p); return path.basename(f) || f; },
    folderPath: folder,
    forget() { savePrefs({}); try { fs.unlinkSync(pwFile); } catch (e) {} },
    setPassword(pw) {
      if (typeof pw !== 'string' || pw.length < 8 || pw.length > 200) return false;
      try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(pwFile + '.tmp', encrypt(pw)); fs.renameSync(pwFile + '.tmp', pwFile); return true; } catch (e) { return false; }
    },
    password() { try { return decrypt(fs.readFileSync(pwFile)); } catch (e) { return null; } },
    /** The sealed file: app data plus the listed leaflet files that exist. */
    build(stateJson, leafJson) {
      const pw = api.password(); if (!pw) throw new Error('password');
      const entries = [['state.json', Buffer.from(stateJson, 'utf8')]];
      let names = []; try { names = JSON.parse(leafJson || '[]'); } catch (e) {}
      for (const n of Array.isArray(names) ? names : []) {
        if (!safeName(n)) continue;
        const f = path.join(leafDir, n);
        try { if (fs.statSync(f).isFile()) entries.push(['leaflets/' + n, fs.readFileSync(f)]); } catch (e) {}
      }
      return rzb.seal(rzb.pack(entries), pw);
    },
    /** Writes today's backup into the folder, keeps the newest four, returns the size. */
    writeToFolder(data) {
      const f = folder(); if (!f) throw new Error('folder');
      const dest = path.join(f, fileName());
      fs.writeFileSync(dest + '.part', data); fs.renameSync(dest + '.part', dest);
      const ours = fs.readdirSync(f).filter(n => n.startsWith(PREFIX) && n.endsWith(EXT)).sort().reverse();
      for (const old of ours.slice(KEEP)) { try { fs.unlinkSync(path.join(f, old)); } catch (e) {} }
      return data.length;
    },
    record(size, err) {
      const p = prefs();
      if (err) p.err = String(err); else { p.last = Date.now(); p.size = size; delete p.err; }
      savePrefs(p);
    }
  };
  return api;
}

/** Opens a backup, puts its leaflets in leafDir and returns [state json, JSON array of leaflet names].
    Throws 'pw' for a wrong password or damaged file, 'format' for anything that isn't a backup. */
function restore(file, password, leafDir) {
  let plain;
  try { plain = rzb.open(file, password); } catch (e) { throw new Error(e.message !== 'format' && file.subarray(0, 4).toString() === 'RZB1' ? 'pw' : 'format'); }
  let entries; try { entries = rzb.unpack(plain); } catch (e) { throw new Error('format'); }
  let state = null; const names = [];
  fs.mkdirSync(leafDir, { recursive: true });
  for (const [name, data] of entries) {
    if (name === 'state.json') { state = data.toString('utf8'); continue; }
    if (!name.startsWith('leaflets/')) continue;
    const n = name.slice(9);
    if (!safeName(n)) continue;
    const f = path.join(leafDir, n);
    let size = -1; try { size = fs.statSync(f).size; } catch (e) {}
    if (size !== data.length) { try { fs.writeFileSync(f + '.part', data); fs.renameSync(f + '.part', f); } catch (e) { continue; } }
    names.push(n);
  }
  if (state == null) throw new Error('format');
  return [state, JSON.stringify(names)];
}

module.exports = { createBackup, restore, fileName, PREFIX, EXT, KEEP };
