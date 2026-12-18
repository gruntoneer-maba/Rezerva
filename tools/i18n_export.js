/* Writes docs/i18n/en.json: every English text a language pack translates, taken from the app itself.
   Sections: ui (on-screen texts, notifications, scanner), win (Windows wording), why (item explanations),
   text (item, phase, month, recipe and grocery catalogue texts, keyed by the English). Run: node tools/i18n_export.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '..'), W = path.join(ROOT, 'app/src/main/assets/www/');
const any = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : any, apply: () => any, construct: () => any, set: () => true });
const ctx = { console: { log() {}, error() {}, warn() {} }, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, navigator: { language: 'en' },
  document: any, localStorage: { getItem: () => null, setItem() {} }, location: { hash: '' }, matchMedia: () => ({ matches: false, addEventListener() {} }),
  addEventListener() {}, Intl, Date, Math, JSON };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ['data.js', 'catalog.js', 'recipes.js', 'licenses.js', 'manual.js', 'prep.js', 'figs.js']) vm.runInContext(fs.readFileSync(W + f, 'utf8'), ctx, { filename: f });
const src = fs.readFileSync(W + 'app.js', 'utf8').replace("'use strict';",
  "'use strict'; window.__get = function () { return { T: T, WIN_STR: WIN_STR, WHY_ITEM: WHY_ITEM, LANGS: LANGS }; };");
try { vm.runInContext(src, ctx, { filename: 'app.js' }); } catch (e) { /* stops at the first screen; the tables are complete by then */ }
const G = ctx.__get();
const text = {};
(function walk(o) {
  if (Array.isArray(o)) return o.forEach(walk);
  if (!o || typeof o !== 'object') return;
  if (typeof o.en === 'string' && typeof o.ro === 'string') { text[o.en] = o.en; return; }
  Object.keys(o).forEach(k => walk(o[k]));
})([ctx.PLAN_DATA, ctx.PLAN_RECIPES, ctx.PLAN_CATALOG]);
const why = {}; Object.keys(G.WHY_ITEM).forEach(id => { why[id] = G.WHY_ITEM[id].en; });
const out = {
  meta: { name: 'English', locale: 'en-IE', short: 'EN', L: ' L', kcal: 'kcal',
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] },
  ui: JSON.parse(JSON.stringify(G.T.en)), win: JSON.parse(JSON.stringify(G.WIN_STR.en)), why, text };
fs.writeFileSync(path.join(ROOT, 'docs/i18n/en.json'), JSON.stringify(out, null, 1) + '\n');
console.log('docs/i18n/en.json:', Object.keys(out.ui).length, 'ui,', Object.keys(out.win).length, 'win,', Object.keys(why).length, 'why,', Object.keys(text).length, 'text');
console.log(JSON.stringify(G.LANGS.map(l => l[0])));
