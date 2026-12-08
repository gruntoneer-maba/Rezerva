/* Rezerva for Windows: the app data on disk, the same rules as the phones.
   state.json is written to a temporary file and renamed, the previous version is kept as state.json.bak,
   and if neither can be read the page is told (READ_ERROR) instead of starting empty. No Electron here,
   so it is tested with plain Node. */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const READ_ERROR = '\u0000READ_ERROR';

function readValid(file) {
  try {
    const t = fs.readFileSync(file, 'utf8');
    if (!t) return null;
    JSON.parse(t);
    return t;
  } catch (e) {
    return e.code === 'ENOENT' ? null : undefined;  // undefined: there, but unreadable
  }
}

function createStore(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const main = path.join(dir, 'state.json'), bak = main + '.bak', tmp = main + '.tmp';
  return {
    dir,
    /** The saved JSON, null when nothing was ever saved, or READ_ERROR when the data exists but can't be read. */
    read() {
      const a = readValid(main);
      if (a) return a;
      const b = readValid(bak);
      if (b) return b;
      return a === undefined || b === undefined ? READ_ERROR : null;
    },
    write(json) {
      JSON.parse(json);  // never replace good data with something broken
      fs.writeFileSync(tmp, json, 'utf8');
      try { if (fs.existsSync(main)) fs.copyFileSync(main, bak); } catch (e) { /* keep going: the new data matters more */ }
      fs.renameSync(tmp, main);
    }
  };
}

/** A random id for this installation, kept outside the app data (like the phones' no-backup folder). */
function installId(dir) {
  const f = path.join(dir, 'install.id');
  try { const v = fs.readFileSync(f, 'utf8').trim(); if (/^[a-z0-9]{8,40}$/.test(v)) return v; } catch (e) {}
  const v = crypto.randomBytes(12).toString('hex');
  try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f, v); } catch (e) {}
  return v;
}

const SAFE_NAME = /^[A-Za-z0-9._-]{1,120}$/;
// Leaflets are photos or PDFs (".bin" for an unknown type saved earlier). Anything else, such as .exe, .lnk,
// .bat or .html arriving in a backup file, is refused: opening a leaflet hands it to Windows to open.
const LEAF_EXT = /\.(pdf|png|jpe?g|webp|gif|heic|heif|bin)$/i;
function safeName(n) { return typeof n === 'string' && SAFE_NAME.test(n) && !n.startsWith('.') && !n.endsWith('.part') && LEAF_EXT.test(n); }

module.exports = { createStore, installId, READ_ERROR, safeName };
