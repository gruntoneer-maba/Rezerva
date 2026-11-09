/* Remembers the window's size, position and whether it was maximised (window.json in the data folder).
   The first start opens maximised, so the app fills the screen. */
'use strict';
const fs = require('fs'), path = require('path');

/** Saved bounds if they are sane and at least partly on a screen that is still connected; otherwise null. */
function fitBounds(b, workAreas, min = { width: 360, height: 560 }) {
  if (!b || ![b.x, b.y, b.width, b.height].every(Number.isFinite)) return null;
  if (b.width < min.width || b.height < min.height) return null;
  const onScreen = (workAreas || []).some(a =>
    Math.min(b.x + b.width, a.x + a.width) - Math.max(b.x, a.x) >= 120 &&
    Math.min(b.y + b.height, a.y + a.height) - Math.max(b.y, a.y) >= 80);
  return onScreen ? { x: Math.round(b.x), y: Math.round(b.y), width: Math.round(b.width), height: Math.round(b.height) } : null;
}

function load(dir, workAreas) {
  let s = null;
  try { s = JSON.parse(fs.readFileSync(path.join(dir, 'window.json'), 'utf8')); } catch (e) {}
  if (!s || typeof s !== 'object') return { bounds: null, maximized: true };
  return { bounds: fitBounds(s.bounds, workAreas), maximized: s.maximized !== false };
}

function save(dir, state) {
  try { fs.writeFileSync(path.join(dir, 'window.json'), JSON.stringify({ bounds: state.bounds, maximized: !!state.maximized })); } catch (e) {}
}

module.exports = { fitBounds, load, save };
