/* Rezerva for Windows: expiry reminders, the same rules and wording as Android's Reminders.java.
   On a PC they can only appear while Rezerva is open, so the app checks when it starts and every hour. */
'use strict';

function t(lang, en, ro, pl, uk, ga) { return { ro, pl, uk, ga }[lang] || en; }
/** A text the page saved for the chosen language (state "nt", any language), {n} filled in; else the fallback. */
function nt(st, key, fallback, n) {
  const v = st && st.nt && typeof st.nt[key] === 'string' ? st.nt[key] : '';
  return v ? v.split('{n}').join(String(n == null ? '' : n)) : fallback;
}
function dayNumber(y, m, d) { return Math.round(Date.UTC(y, m - 1, d, 12) / 86400000); }

/** Returns { title, lines, keep } for what needs attention, or null; `sent` is the keys already shown. */
function check(stateJson, sent, now = new Date()) {
  let st; try { st = JSON.parse(stateJson); } catch (e) { return null; }
  const lang = st.lang || 'en', r = (st.settings && st.settings.remind) || {};
  if (r.on === false) return null;
  const a = r.d1 == null ? 30 : r.d1, b = r.d2 == null ? 7 : r.d2, d1 = Math.max(a, b), d2 = Math.min(a, b);
  const list = Array.isArray(st.remindList) ? st.remindList : [];
  const today = dayNumber(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const keep = new Set(), lines = []; let expired = 0;
  for (const it of list) {
    const p = String(it.exp || '').split('-').map(Number);
    if (p.length !== 3 || p.some(isNaN)) continue;
    const left = dayNumber(p[0], p[1], p[2]) - today, task = it.kind === 'task';
    let stage;
    if (task) { if (left > 0) continue; stage = 'x'; }
    else if (left < 0) stage = 'x'; else if (left <= d2) stage = '2'; else if (left <= d1) stage = '1'; else continue;
    const base = it.id + '|' + it.exp + '|';
    for (const k of ['1', '2', 'x']) if (sent.has(base + k)) keep.add(base + k);
    const key = base + stage; keep.add(key);
    if (sent.has(key)) continue;
    let when;
    if (task) when = nt(st, 'check', t(lang, 'check due', 'verificare scadentă', 'czas na kontrolę', 'час перевірити', 'seiceáil le déanamh'));
    else if (left < 0) { when = nt(st, 'expired', t(lang, 'expired', 'expirat', 'po terminie', 'прострочено', 'as dáta')); expired++; }
    else if (left === 0) when = nt(st, 'today', t(lang, 'expires today', 'expiră azi', 'traci ważność dziś', 'спливає сьогодні', 'ag dul as dáta inniu'));
    else when = nt(st, 'inDays', t(lang, 'expires in ' + left + ' days', 'expiră în ' + left + ' zile', 'za ' + left + ' dni', 'через ' + left + ' дн.', 'as dáta i gceann ' + left + ' lá'), left);
    lines.push(it.name + ' — ' + when);
  }
  if (!lines.length) return { title: null, lines, keep };
  const n = lines.length;
  let title = n === 1 ? nt(st, 'one', t(lang, '1 item needs attention', '1 articol necesită atenție', 'Wymaga uwagi: 1', 'Потребує уваги: 1', 'Tá aird ag teastáil ó 1 mhír'))
    : nt(st, 'many', t(lang, n + ' items need attention', n + ' articole necesită atenție', 'Wymaga uwagi: ' + n, 'Потребують уваги: ' + n, 'Tá aird ag teastáil ó ' + n + ' mhír'), n);
  if (expired > 0) title += nt(st, 'expN', t(lang, ' · ' + expired + ' expired', ' · ' + expired + ' expirate', ' · po terminie: ' + expired, ' · прострочено: ' + expired, ' · as dáta: ' + expired), expired);
  return { title, lines, keep };
}

function testText(lang, stateJson) {
  let st = null; try { st = JSON.parse(stateJson || 'null'); } catch (e) {}
  return nt(st, 'test', t(lang, 'This is how expiry reminders will look.', 'Așa vor arăta mementourile de expirare.', 'Tak będą wyglądać przypomnienia o ważności.', 'Так виглядатимуть нагадування про терміни.', 'Seo mar a bheidh meabhrúcháin dáta éaga.'));
}

module.exports = { check, testText };
