/* Plan 180 — offline household emergency plan. Runs in the Android WebView shell or any browser. */
(function () {
'use strict';
var D = window.PLAN_DATA;
var NB = window.AndroidBridge || null;
var STORE_KEY = 'plan180_state_v1';

/* ---------- i18n ---------- */
var T = {
 en: {
  sub:'180 days · household plan', home:'Home', stock:'Stock', monthly:'Monthly', guide:'Guide', settings:'Settings',
  foodDays:'Food in stock', waterDays:'Water in stock', days:'days', of:'of', target:'target', planKcal:'Full list would cover',
  itemsOk:'Fully stocked', toBuy:'To buy', out:'Out', expired:'Expired', expSoon:'Expiring soon', expiry:'Expiry',
  noAlerts:'Nothing expired or expiring in the next {n} days.', setDates:'{n} stocked items have no best-before date yet.',
  thisMonth:'This month', monthN:'Month {n}', bought:'bought', spent:'Spent', planned:'Planned', budget:'Budget',
  money:'Money', fullCost:'Full plan cost', remainCost:'Still to buy (est.)', monthlySpent:'Spent via monthly plan',
  phases:'Progress by phase', phase:'Phase', byCat:'By category', open:'Open',
  search:'Search items', all:'All', ok:'OK', buy:'Buy', soon:'Expiring', sortCat:'By category', sortPrio:'By priority', sortPhase:'By phase', sortExp:'By expiry', sortShelf:'By shelf life',
  noItems:'No items match.', add:'Add item', current:'In stock', targetQty:'Target', unitPrice:'Unit price (€)', kcalUnit:'kcal per unit',
  bestBefore:'Earliest best-before / expiry', clear:'Clear', setTarget:'Fill to target', memo:'Your notes', done:'Done',
  location:'Store in', storage:'Storage', validity:'Typical shelf life', temp:'Ideal storage', shelf:'Shelf-life class', notes:'Notes', priority:'Priority',
  pr1:'Critical', pr2:'High', pr3:'Medium', pr4:'Low', red:'Short life / cooler storage', yellow:'Medium life', green:'Long life',
  daysLeft:'{n} d left', daysAgo:'expired {n} d ago', today:'expires today', lineTotal:'Line total at target',
  name:'Name', unit:'Unit', category:'Category', del:'Delete item', delQ:'Delete this item?', cancel:'Cancel', confirm:'Delete',
  hide:'Remove from my list', restoreHidden:'Restore removed items ({n})',
  monthPlanTitle:'€{b}/month buying plan', planIntro:'A first-year starter plan within the monthly limit. Ticking a line adds it to your stock.',
  paid:'Paid €', addedStock:'Added {q} {u} to stock', removedStock:'Removed {q} {u} from stock', overBudget:'over budget',
  budgetTable:'Budget check', mth:'Month', unspent:'Unspent', cumul:'Running', planSpend:'Planned', actual:'Actual',
  phasesT:'Purchase phases', waterT:'Water plan', storeT:'Storage & safety', limitsT:'Important limitations', sourcesT:'Sources',
  spend:'Spend', check:'Check', waterNeed:'Drinking water per day', water180:'Drinking water for {d} days', waterStored:'Water you hold now', waterGap:'Still needed for {d} days',
  waterHow:'Counted from your stock: filled 20 L and 10 L containers plus sealed bottled water.',
  lang:'Language', household:'Household', people:'Adults', planDays:'Planning days', kcalDay:'kcal per adult per day', waterPP:'Drinking water L/person/day',
  monthlyPlan:'Monthly plan', monthBudget:'Monthly limit (€)', startMonth:'Plan starts in',
  reminders:'Expiry reminders', remindOn:'Notify me before items expire', first:'First warning (days before)', second:'Second warning (days before)', hour:'Check daily at (hour)',
  testNotif:'Send a test notification', testSent:'Test notification sent', notifBrowser:'Notifications work in the installed Android app.',
  data:'Your data', exportB:'Export backup', importB:'Import backup', exportCsv:'Export stock list (CSV)', reset:'Reset all data', resetQ:'Erase all stock, dates and monthly ticks?', resetDone:'All data reset',
  exported:'Backup saved', imported:'Backup restored', importBad:'That file is not a Plan 180 backup.', saveFail:'Could not save: {e}',
  about:'Prices are planning estimates from the original spreadsheet. Calories are approximate. Always follow labels and official guidance.',
  sample:'', cats:{med:'Medical',nocook:'No-cook food',cook:'Cooking food',water:'Water',warm:'Warmth & shelter',power:'Power & comms',fuel:'Cooking & fuel',san:'Sanitation',tools:'Tools & safety'},
  newItem:'New item', custom:'Your item', remaining:'remaining'
 },
 ro: {
  sub:'180 de zile · plan pentru gospodărie', home:'Acasă', stock:'Stoc', monthly:'Lunar', guide:'Ghid', settings:'Setări',
  foodDays:'Hrană în stoc', waterDays:'Apă în stoc', days:'zile', of:'din', target:'țintă', planKcal:'Lista completă ar acoperi',
  itemsOk:'Stoc complet', toBuy:'De cumpărat', out:'Epuizate', expired:'Expirate', expSoon:'Expiră curând', expiry:'Expirare',
  noAlerts:'Nimic expirat sau care expiră în următoarele {n} zile.', setDates:'{n} articole din stoc nu au încă dată de expirare.',
  thisMonth:'Luna aceasta', monthN:'Luna {n}', bought:'cumpărate', spent:'Cheltuit', planned:'Planificat', budget:'Buget',
  money:'Bani', fullCost:'Cost total plan', remainCost:'Rămas de cumpărat (estimat)', monthlySpent:'Cheltuit prin planul lunar',
  phases:'Progres pe etape', phase:'Etapa', byCat:'Pe categorii', open:'Deschide',
  search:'Caută articole', all:'Toate', ok:'OK', buy:'De cumpărat', soon:'Expiră', sortCat:'Pe categorii', sortPrio:'După prioritate', sortPhase:'După etapă', sortExp:'După expirare', sortShelf:'După durabilitate',
  noItems:'Niciun articol găsit.', add:'Adaugă articol', current:'În stoc', targetQty:'Țintă', unitPrice:'Preț unitar (€)', kcalUnit:'kcal pe unitate',
  bestBefore:'Cea mai apropiată dată de expirare', clear:'Șterge', setTarget:'Completează la țintă', memo:'Notițele tale', done:'Gata',
  location:'Loc de depozitare', storage:'Depozitare', validity:'Valabilitate tipică', temp:'Depozitare optimă', shelf:'Clasă de durabilitate', notes:'Note', priority:'Prioritate',
  pr1:'Critică', pr2:'Ridicată', pr3:'Medie', pr4:'Scăzută', red:'Durată scurtă / depozitare mai rece', yellow:'Durată medie', green:'Durată lungă',
  daysLeft:'{n} z rămase', daysAgo:'expirat de {n} z', today:'expiră azi', lineTotal:'Total la țintă',
  name:'Denumire', unit:'Unitate', category:'Categorie', del:'Șterge articolul', delQ:'Ștergi acest articol?', cancel:'Anulează', confirm:'Șterge',
  hide:'Elimină din lista mea', restoreHidden:'Restabilește articolele eliminate ({n})',
  monthPlanTitle:'Plan de achiziții de {b} €/lună', planIntro:'Un plan de început pentru primul an, în limita lunară. Bifarea unei poziții o adaugă în stoc.',
  paid:'Plătit €', addedStock:'Adăugat {q} {u} în stoc', removedStock:'Scăzut {q} {u} din stoc', overBudget:'peste buget',
  budgetTable:'Verificare buget', mth:'Luna', unspent:'Necheltuit', cumul:'Cumulat', planSpend:'Planificat', actual:'Real',
  phasesT:'Etape de achiziție', waterT:'Plan pentru apă', storeT:'Depozitare și siguranță', limitsT:'Limitări importante', sourcesT:'Surse',
  spend:'Cheltuieli', check:'Punct de control', waterNeed:'Apă potabilă pe zi', water180:'Apă potabilă pentru {d} zile', waterStored:'Apă pe care o ai acum', waterGap:'Necesar rămas pentru {d} zile',
  waterHow:'Calculat din stoc: recipiente de 20 L și 10 L umplute plus apă îmbuteliată sigilată.',
  lang:'Limba', household:'Gospodărie', people:'Adulți', planDays:'Zile de planificare', kcalDay:'kcal pe adult pe zi', waterPP:'Apă potabilă L/persoană/zi',
  monthlyPlan:'Plan lunar', monthBudget:'Limită lunară (€)', startMonth:'Planul începe în',
  reminders:'Mementouri de expirare', remindOn:'Anunță-mă înainte să expire articolele', first:'Primul avertisment (zile înainte)', second:'Al doilea avertisment (zile înainte)', hour:'Verificare zilnică la (ora)',
  testNotif:'Trimite o notificare de test', testSent:'Notificare de test trimisă', notifBrowser:'Notificările funcționează în aplicația Android instalată.',
  data:'Datele tale', exportB:'Exportă copia de siguranță', importB:'Importă copia de siguranță', exportCsv:'Exportă lista de stoc (CSV)', reset:'Resetează toate datele', resetQ:'Ștergi tot stocul, datele și bifele lunare?', resetDone:'Toate datele au fost resetate',
  exported:'Copia de siguranță a fost salvată', imported:'Copia de siguranță a fost restaurată', importBad:'Fișierul nu este o copie Plan 180.', saveFail:'Nu s-a putut salva: {e}',
  about:'Prețurile sunt estimări din foaia de calcul originală. Caloriile sunt aproximative. Respectați întotdeauna etichetele și recomandările oficiale.',
  sample:'', cats:{med:'Medical',nocook:'Alimente fără gătire',cook:'Alimente pentru gătit',water:'Apă',warm:'Căldură și adăpost',power:'Energie și comunicații',fuel:'Gătit și combustibil',san:'Igienă și salubritate',tools:'Unelte și siguranță'},
  newItem:'Articol nou', custom:'Articolul tău', remaining:'rămas'
 }
};
var CAT_ORDER = ['water','med','nocook','cook','fuel','san','power','warm','tools'];

/* ---------- state ---------- */
function ym(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function defaults() {
  return { v: 1, lang: (navigator.language || 'en').toLowerCase().indexOf('ro') === 0 ? 'ro' : 'en',
    settings: { people: 5, days: 180, kcal: 2000, waterL: 3, budget: 100, planStart: ym(new Date()), remind: { on: true, d1: 30, d2: 7, hour: 9 } },
    items: {}, custom: [], hidden: [], plan: {}, ui: { tab: 'home', filter: 'all', sort: 'cat', month: 0 } };
}
var S = load();
function load() {
  var raw = null;
  try { raw = NB ? NB.load() : localStorage.getItem(STORE_KEY); } catch (e) { raw = null; }
  var s = defaults();
  if (raw) { try { s = merge(s, JSON.parse(raw)); } catch (e) {} }
  return s;
}
function merge(base, o) {
  if (!o || typeof o !== 'object') return base;
  ['lang', 'items', 'custom', 'hidden', 'plan'].forEach(function (k) { if (o[k] !== undefined) base[k] = o[k]; });
  if (o.settings) { Object.keys(o.settings).forEach(function (k) { if (k !== 'remind') base.settings[k] = o.settings[k]; });
    if (o.settings.remind) Object.keys(o.settings.remind).forEach(function (k) { base.settings.remind[k] = o.settings.remind[k]; }); }
  if (o.ui) Object.keys(o.ui).forEach(function (k) { base.ui[k] = o.ui[k]; });
  return base;
}
var saveTimer = null;
function save(now) {
  clearTimeout(saveTimer);
  var go = function () {
    S.remindList = allItems().filter(function (it) { return it.exp && it.cur > 0; })
      .map(function (it) { return { id: it.id, name: L(it.n), exp: it.exp }; });
    var json = JSON.stringify(S);
    try { if (NB) NB.save(json); else localStorage.setItem(STORE_KEY, json); }
    catch (e) { toast(tr('saveFail', { e: e.message || e })); }
  };
  if (now) go(); else saveTimer = setTimeout(go, 250);
}
window.addEventListener('pagehide', function () { save(true); });
document.addEventListener('visibilitychange', function () { if (document.hidden) save(true); });

/* ---------- helpers ---------- */
function L(o) { return o == null ? '' : typeof o === 'string' ? o : (o[S.lang] || o.en || ''); }
function tr(k, vars) { var s = T[S.lang][k]; if (s == null) s = T.en[k] || k; if (vars) Object.keys(vars).forEach(function (v) { s = s.split('{' + v + '}').join(vars[v]); }); return s; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function loc() { return S.lang === 'ro' ? 'ro-RO' : 'en-IE'; }
function nfmt(n, d) { return Number(n || 0).toLocaleString(loc(), { maximumFractionDigits: d == null ? 1 : d }); }
function eur(n, d) { return '€' + Number(n || 0).toLocaleString(loc(), { minimumFractionDigits: d == null ? 0 : d, maximumFractionDigits: d == null ? 0 : d }); }
function num(v, f) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : (f == null ? 0 : f); }
function round(n) { return Math.round(n * 1000) / 1000; }
function today0() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
function daysTo(iso) { if (!iso) return null; var p = iso.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]); return Math.round((d - today0()) / 86400000); }
function fmtDate(iso) { if (!iso) return ''; var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' }); }
function monthLabel(i, long) { var p = S.settings.planStart.split('-'); var d = new Date(+p[0], +p[1] - 1 + i, 1); return d.toLocaleDateString(loc(), long ? { month: 'long', year: 'numeric' } : { month: 'short' }); }
function currentMonthIndex() { var p = S.settings.planStart.split('-'); var n = new Date(); return (n.getFullYear() - +p[0]) * 12 + (n.getMonth() - (+p[1] - 1)); }
var BASE = {}; D.items.forEach(function (it) { BASE[it.id] = it; });
function getItem(id) {
  var b = BASE[id] || S.custom.filter(function (c) { return c.id === id; })[0]; if (!b) return null;
  var o = S.items[id] || {};
  return { id: id, base: b, custom: !BASE[id], cat: b.cat, n: b.n, u: b.u, ph: b.ph, pr: b.pr, sh: b.sh, loc: b.loc, st: b.st, no: b.no, va: b.va, tm: b.tm,
    t: o.t != null ? o.t : b.t, p: o.p != null ? o.p : b.p, k: o.k != null ? o.k : b.k, cur: o.cur || 0, exp: o.exp || '', memo: o.memo || '' };
}
function allItems() {
  var ids = D.items.map(function (i) { return i.id; }).filter(function (id) { return S.hidden.indexOf(id) < 0; }).concat(S.custom.map(function (c) { return c.id; }));
  return ids.map(getItem).filter(Boolean);
}
function setField(id, k, v) { var o = S.items[id] || (S.items[id] = {}); o[k] = v; save(); }
function status(it) { return it.cur >= it.t ? 'ok' : it.cur <= 0 ? 'out' : 'buy'; }
function expState(it) { var d = daysTo(it.exp); if (d == null || it.cur <= 0) return null; if (d < 0) return 'exp'; if (d <= S.settings.remind.d1) return 'soon'; return 'date'; }
function idByName(en) { var f = D.items.filter(function (i) { return i.n.en === en; })[0]; return f ? f.id : null; }
var WATER = [[idByName('Food-grade 20 L water containers'), 20], [idByName('Food-grade 10 L water containers'), 10], [idByName('Commercial sealed drinking water'), 1]];

function totals() {
  var s = S.settings, items = allItems(), r = { ok: 0, buy: 0, out: 0, exp: 0, soon: 0, nodate: 0, kcal: 0, kcalPlan: 0, cost: 0, remain: 0, n: items.length };
  items.forEach(function (it) {
    r[status(it)]++;
    var e = expState(it); if (e === 'exp') r.exp++; else if (e === 'soon') r.soon++;
    if (it.cur > 0 && !it.exp && (it.cat === 'nocook' || it.cat === 'cook' || it.cat === 'med' || it.cat === 'water')) r.nodate++;
    r.kcal += it.cur * it.k; r.kcalPlan += it.t * it.k; r.cost += it.t * it.p; r.remain += Math.max(0, it.t - it.cur) * it.p;
  });
  var perDay = s.people * s.kcal; r.foodDays = perDay ? r.kcal / perDay : 0; r.planDays = perDay ? r.kcalPlan / perDay : 0;
  r.waterL = WATER.reduce(function (a, w) { if (!w[0] || S.hidden.indexOf(w[0]) >= 0) return a; return a + getItem(w[0]).cur * w[1]; }, 0);
  r.waterDays = s.people * s.waterL ? r.waterL / (s.people * s.waterL) : 0;
  r.spent = 0; Object.keys(S.plan).forEach(function (k) { var p = S.plan[k]; if (p.done) r.spent += num(p.cost); });
  return r;
}

/* ---------- UI shell ---------- */
var ICONS = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  stock: '<path d="M4 7.5 12 3.5l8 4v9l-8 4-8-4z"/><path d="M4 7.5l8 4 8-4M12 11.5v9"/>',
  monthly: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="m8.5 14.5 2.2 2.2 4.6-4.6"/>',
  guide: '<path d="M4 5.5c2.5-1 5-1 8 1 3-2 5.5-2 8-1v13c-2.5-1-5-1-8 1-3-2-5.5-2-8-1z"/><path d="M12 6.5v13"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
};
var TABS = ['home', 'stock', 'monthly', 'guide', 'settings'];
var $main = document.getElementById('main'), $layer = document.getElementById('layer');
function renderTabs() {
  document.getElementById('tabs').innerHTML = TABS.map(function (t) {
    return '<button data-tab="' + t + '"' + (S.ui.tab === t ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24">' + ICONS[t] + '</svg><span>' + tr(t) + '</span></button>';
  }).join('');
}
function render() {
  document.documentElement.lang = S.lang;
  document.getElementById('appSub').textContent = tr('sub');
  ['en', 'ro'].forEach(function (l) { document.getElementById('lang-' + l).setAttribute('aria-pressed', S.lang === l); });
  renderTabs();
  var y = window.scrollY;
  $main.innerHTML = '<div class="view">' + VIEWS[S.ui.tab]() + '</div>';
  if (S.ui.tab === 'stock') { var q = document.getElementById('q'); if (q && stockQuery) { q.value = stockQuery; } }
  return y;
}
function go(tab) { S.ui.tab = tab; save(); render(); window.scrollTo(0, 0); }
function rerender() { var y = window.scrollY; render(); window.scrollTo(0, y); }

/* ---------- Home ---------- */
var VIEWS = {};
VIEWS.home = function () {
  var t = totals(), s = S.settings;
  var fd = Math.floor(t.foodDays), wd = Math.floor(t.waterDays);
  var h = '<div class="gauges">' +
    gauge(tr('foodDays'), fd, Math.min(1, t.foodDays / s.days), 'acc', tr('planKcal') + ' ' + nfmt(Math.floor(t.planDays), 0) + ' ' + tr('days')) +
    gauge(tr('waterDays'), wd, Math.min(1, t.waterDays / s.days), '', nfmt(t.waterL, 0) + ' L · ' + s.people + ' × ' + nfmt(s.waterL) + ' L/' + (S.lang === 'ro' ? 'zi' : 'day')) +
    '</div>';
  h += '<section class="card"><div class="statrow">' +
    stat('ok', t.ok + '<small class="muted small"> / ' + t.n + '</small>', tr('itemsOk')) + stat('warn', t.buy, tr('toBuy')) + stat('bad', t.out, tr('out')) +
    '</div><div class="bar ok" style="margin-top:12px"><i style="width:' + (t.n ? (t.ok / t.n * 100) : 0) + '%"></i></div></section>';
  // alerts
  var al = allItems().filter(function (it) { var e = expState(it); return e === 'exp' || e === 'soon'; })
    .sort(function (a, b) { return a.exp < b.exp ? -1 : 1; });
  h += '<section class="card"><div class="sec-title"><h2>' + tr('expiry') + '</h2>' + (al.length ? '<button class="link" data-go-filter="soon">' + tr('open') + '</button>' : '') + '</div>';
  if (!al.length) h += '<p class="muted small" style="margin:8px 0 0">' + tr('noAlerts', { n: s.remind.d1 }) + '</p>';
  else h += '<div class="alist" style="margin-top:6px">' + al.slice(0, 6).map(function (it) {
    return '<button class="arow" data-item="' + it.id + '"><span class="shelf ' + it.sh + '"></span><span class="nm">' + esc(L(it.n)) + '<span>' + nfmt(it.cur) + ' ' + esc(L(it.u)) + ' · ' + fmtDate(it.exp) + '</span></span>' + expPill(it) + '</button>';
  }).join('') + '</div>';
  if (t.nodate) h += '<p class="muted small" style="margin:8px 0 0">' + tr('setDates', { n: t.nodate }) + '</p>';
  h += '</section>';
  // this month
  var mi = Math.max(0, Math.min(11, currentMonthIndex())), m = D.months[mi], ms = monthStats(mi);
  h += '<section class="card"><div class="sec-title"><div><div class="eyebrow">' + tr('thisMonth') + ' · ' + tr('monthN', { n: mi + 1 }) + ' · ' + monthLabel(mi, true) + '</div><h2 style="margin-top:4px">' + esc(L(m.title)) + '</h2></div>' +
    '<button class="link" data-go-month="' + mi + '">' + tr('open') + '</button></div>' +
    '<dl class="kv" style="margin:12px 0 8px"><dt>' + ms.done + ' / ' + m.lines.length + ' ' + tr('bought') + '</dt><dd>' + eur(ms.spent, 2) + ' / ' + eur(s.budget) + '</dd></dl>' +
    '<div class="bar acc"><i style="width:' + Math.min(100, ms.spent / s.budget * 100) + '%"></i></div></section>';
  // money
  h += '<section class="card"><h2>' + tr('money') + '</h2><dl class="kv" style="margin:10px 0 0">' +
    '<dt>' + tr('fullCost') + '</dt><dd>' + eur(t.cost) + '</dd><dt>' + tr('remainCost') + '</dt><dd>' + eur(t.remain) + '</dd><dt>' + tr('monthlySpent') + '</dt><dd>' + eur(t.spent, 2) + '</dd></dl></section>';
  // phases
  var ph = {}; allItems().forEach(function (it) { var p = ph[it.ph] || (ph[it.ph] = { n: 0, ok: 0 }); p.n++; if (status(it) === 'ok') p.ok++; });
  h += '<section class="card"><h2>' + tr('phases') + '</h2><div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">' +
    Object.keys(ph).sort().map(function (k) { var p = ph[k]; return '<div><dl class="kv" style="margin:0 0 4px"><dt>' + tr('phase') + ' ' + k + '</dt><dd>' + p.ok + ' / ' + p.n + '</dd></dl><div class="bar ok"><i style="width:' + (p.ok / p.n * 100) + '%"></i></div></div>'; }).join('') +
    '</div></section>';
  h += '<p class="muted small" style="margin:0">' + esc(tr('about')) + '</p>';
  return h;
};
function gauge(label, big, frac, cls, foot) {
  return '<div class="gauge"><div class="eyebrow">' + label + '</div><div class="big num">' + nfmt(big, 0) + '<small>/ ' + S.settings.days + ' ' + tr('days') + '</small></div>' +
    '<div class="bar ' + cls + '"><i style="width:' + (frac * 100) + '%"></i></div><div class="muted small">' + foot + '</div></div>';
}
function stat(cls, v, l) { return '<div class="stat ' + cls + '"><b class="num">' + v + '</b><span class="muted small">' + l + '</span></div>'; }
function expPill(it) {
  var e = expState(it); if (!e) return ''; var d = daysTo(it.exp);
  if (e === 'exp') return '<span class="pill exp">' + tr('daysAgo', { n: -d }) + '</span>';
  if (e === 'soon') return '<span class="pill soon">' + (d === 0 ? tr('today') : tr('daysLeft', { n: d })) + '</span>';
  return '';
}

/* ---------- Stock ---------- */
var stockQuery = '';
VIEWS.stock = function () {
  var items = allItems(), counts = { all: items.length, buy: 0, out: 0, ok: 0, soon: 0, exp: 0 };
  items.forEach(function (it) { counts[status(it)]++; var e = expState(it); if (e === 'soon') counts.soon++; if (e === 'exp') counts.exp++; });
  var F = [['all', tr('all')], ['buy', tr('buy')], ['out', tr('out')], ['ok', tr('ok')], ['soon', tr('soon')], ['exp', tr('expired')]];
  var h = '<div class="tools"><div class="search"><input id="q" type="search" placeholder="' + tr('search') + '" aria-label="' + tr('search') + '" autocomplete="off">' +
    '<select id="sort" aria-label="Sort">' + [['cat', 'sortCat'], ['prio', 'sortPrio'], ['phase', 'sortPhase'], ['exp', 'sortExp'], ['shelf', 'sortShelf']].map(function (o) {
      return '<option value="' + o[0] + '"' + (S.ui.sort === o[0] ? ' selected' : '') + '>' + tr(o[1]) + '</option>'; }).join('') + '</select></div>' +
    '<div class="chips">' + F.map(function (f) { return '<button class="chip" data-filter="' + f[0] + '" aria-pressed="' + (S.ui.filter === f[0]) + '">' + f[1] + '<b>' + counts[f[0]] + '</b></button>'; }).join('') + '</div></div>';
  h += '<div id="stocklist">' + stockList() + '</div>';
  if (S.hidden.length) h += '<button class="btn" data-restore-hidden>' + tr('restoreHidden', { n: S.hidden.length }) + '</button>';
  h += '<button class="fab" data-add-item><svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' + tr('add') + '</button>';
  return h;
};
function stockList() {
  var q = stockQuery.trim().toLowerCase(), f = S.ui.filter;
  var items = allItems().filter(function (it) {
    if (q && (L(it.n) + ' ' + it.n.en + ' ' + it.n.ro + ' ' + L(it.loc)).toLowerCase().indexOf(q) < 0) return false;
    if (f === 'all') return true; if (f === 'soon' || f === 'exp') return expState(it) === f; return status(it) === f;
  });
  if (!items.length) return '<div class="list"><div class="empty">' + tr('noItems') + '</div></div>';
  var sort = S.ui.sort, groups = [];
  var shelfRank = { red: 0, yellow: 1, green: 2 };
  if (sort === 'cat') {
    var cats = CAT_ORDER.concat(items.map(function (i) { return i.cat; }).filter(function (c, i, a) { return CAT_ORDER.indexOf(c) < 0 && a.indexOf(c) === i; }));
    cats.forEach(function (c) { var g = items.filter(function (i) { return i.cat === c; }); if (g.length) groups.push([catName(c), g.sort(function (a, b) { return a.pr - b.pr || L(a.n).localeCompare(L(b.n)); })]); });
  } else if (sort === 'prio') {
    [1, 2, 3, 4].forEach(function (p) { var g = items.filter(function (i) { return i.pr === p; }); if (g.length) groups.push([tr('pr' + p), g]); });
  } else if (sort === 'phase') {
    [1, 2, 3, 4, 5, 6].forEach(function (p) { var g = items.filter(function (i) { return i.ph === p; }); if (g.length) groups.push([tr('phase') + ' ' + p, g]); });
  } else if (sort === 'shelf') {
    ['red', 'yellow', 'green'].forEach(function (p) { var g = items.filter(function (i) { return i.sh === p; }); if (g.length) groups.push([tr(p), g]); });
  } else {
    groups.push(['', items.slice().sort(function (a, b) { var ea = a.exp && a.cur > 0 ? a.exp : '9999', eb = b.exp && b.cur > 0 ? b.exp : '9999'; return ea < eb ? -1 : ea > eb ? 1 : a.pr - b.pr; })]);
  }
  return groups.map(function (g) {
    return '<div class="group">' + (g[0] ? '<h3><span>' + esc(g[0]) + '</span><span class="num">' + g[1].length + '</span></h3>' : '') + '<div class="list">' + g[1].map(rowHtml).join('') + '</div></div>';
  }).join('');
}
function catName(c) { return T[S.lang].cats[c] || T.en.cats[c] || c; }
function rowHtml(it) {
  var st = status(it), frac = it.t ? Math.min(1, it.cur / it.t) : 0;
  var datePill = it.exp && it.cur > 0 ? (expPill(it) || '<span class="pill date">' + fmtDate(it.exp) + '</span>') : '';
  return '<button class="row" data-item="' + it.id + '"><span class="shelf ' + it.sh + '" title="' + esc(tr(it.sh)) + '"></span><span class="nm">' + esc(L(it.n)) + '</span>' +
    '<span class="right">' + datePill + '<span class="pill ' + st + '">' + tr(st === 'buy' ? 'buy' : st) + '</span></span>' +
    '<span class="sub"><span class="bar ' + (st === 'ok' ? 'ok' : 'acc') + '"><i style="width:' + (frac * 100) + '%"></i></span><span class="t num">' + nfmt(it.cur) + ' / ' + nfmt(it.t) + ' ' + esc(L(it.u)) + (L(it.loc) ? ' · ' + esc(L(it.loc)) : '') + '</span></span></button>';
}

/* ---------- Item sheet ---------- */
var openId = null;
function openSheet(html) { $layer.innerHTML = '<div class="scrim" data-close-scrim><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>' + html + '</div></div>'; document.body.style.overflow = 'hidden'; }
function closeSheet() { $layer.innerHTML = ''; openId = null; document.body.style.overflow = ''; rerender(); }
function itemSheet(id) {
  var it = getItem(id); if (!it) return; openId = id;
  var b = it.base, info = [];
  function add(k, v) { if (v) info.push('<dt>' + tr(k) + '</dt><dd>' + esc(v) + '</dd>'); }
  add('location', L(it.loc)); add('storage', L(it.st)); add('validity', L(it.va)); add('temp', L(it.tm)); add('notes', L(it.no));
  var h = '<div><div class="eyebrow">' + esc(catName(it.cat)) + (it.custom ? ' · ' + tr('custom') : '') + '</div>' +
    (it.custom ? '<input class="input" id="f-name" value="' + esc(L(it.n)) + '" aria-label="' + tr('name') + '" style="margin-top:6px;font:600 20px/1.2 var(--f-display)">' : '<h2 style="margin-top:4px">' + esc(L(it.n)) + '</h2>') + '</div>' +
    '<div class="tags"><span class="pill ' + status(it) + '" id="f-status">' + tr(status(it)) + '</span><span class="pill date">' + tr('priority') + ': ' + tr('pr' + it.pr) + '</span><span class="pill date">' + tr('phase') + ' ' + it.ph + '</span>' +
    '<span class="pill date"><span class="shelf ' + it.sh + '"></span>' + tr(it.sh) + '</span></div>' +
    '<div class="field"><span class="flabel">' + tr('current') + ' (' + esc(L(it.u)) + ') · ' + tr('target') + ' ' + nfmt(it.t) + '</span>' +
    '<div class="stepper"><button data-step="-1" aria-label="−1">−</button><input id="f-cur" inputmode="decimal" class="num" value="' + it.cur + '" aria-label="' + tr('current') + '"><button data-step="1" aria-label="+1">+</button></div>' +
    '<div class="btns" style="margin-top:4px"><button class="btn" data-fill-target>' + tr('setTarget') + '</button></div></div>' +
    '<div class="field"><label for="f-exp">' + tr('bestBefore') + '</label><div style="display:flex;gap:8px"><input class="input" type="date" id="f-exp" value="' + esc(it.exp) + '"><button class="btn" data-clear-exp>' + tr('clear') + '</button></div></div>' +
    '<div class="grid2"><div class="field"><label for="f-t">' + tr('targetQty') + '</label><input class="input num" id="f-t" inputmode="decimal" value="' + it.t + '"></div>' +
    '<div class="field"><label for="f-p">' + tr('unitPrice') + '</label><input class="input num" id="f-p" inputmode="decimal" value="' + it.p + '"></div>' +
    '<div class="field"><label for="f-k">' + tr('kcalUnit') + '</label><input class="input num" id="f-k" inputmode="decimal" value="' + it.k + '"></div>' +
    '<div class="field"><span class="flabel">' + tr('lineTotal') + '</span><div class="input num" id="f-line" style="background:transparent">' + eur(it.t * it.p, 2) + '</div></div></div>';
  if (it.custom) h += '<div class="grid2"><div class="field"><label for="f-unit">' + tr('unit') + '</label><input class="input" id="f-unit" value="' + esc(L(it.u)) + '"></div>' +
    '<div class="field"><label for="f-cat">' + tr('category') + '</label><select class="input" id="f-cat">' + CAT_ORDER.map(function (c) { return '<option value="' + c + '"' + (c === it.cat ? ' selected' : '') + '>' + esc(catName(c)) + '</option>'; }).join('') + '</select></div></div>';
  h += '<div class="field"><label for="f-memo">' + tr('memo') + '</label><textarea class="input" id="f-memo" rows="2">' + esc(it.memo) + '</textarea></div>';
  if (info.length) h += '<dl class="info">' + info.join('') + '</dl>';
  h += '<div class="btns" style="justify-content:space-between"><button class="btn danger" data-del-item>' + (it.custom ? tr('del') : tr('hide')) + '</button><button class="btn primary" data-close>' + tr('done') + '</button></div>';
  openSheet(h);
}
function sheetUpdateDerived() {
  var it = getItem(openId); if (!it) return;
  var s = document.getElementById('f-status'); if (s) { s.className = 'pill ' + status(it); s.textContent = tr(status(it)); }
  var l = document.getElementById('f-line'); if (l) l.textContent = eur(it.t * it.p, 2);
}
function addItem() {
  var id = 'c' + Date.now().toString(36);
  S.custom.push({ id: id, cat: 'tools', n: { en: tr('newItem'), ro: tr('newItem') }, t: 1, u: { en: 'unit', ro: 'bucată' }, p: 0, k: 0, ph: 1, pr: 3, sh: 'yellow', loc: '', st: '', no: '', va: '', tm: '' });
  save(); itemSheet(id);
  setTimeout(function () { var n = document.getElementById('f-name'); if (n) { n.focus(); n.select(); } }, 50);
}

/* ---------- Monthly ---------- */
function monthStats(i) {
  var m = D.months[i], r = { planned: 0, spent: 0, done: 0 };
  m.lines.forEach(function (ln, j) { var c = ln.q * priceFor(ln); r.planned += c; var p = S.plan[i + ':' + j]; if (p && p.done) { r.done++; r.spent += num(p.cost); } });
  return r;
}
function priceFor(ln) { return ln.p; }
VIEWS.monthly = function () {
  var s = S.settings, cur = currentMonthIndex(), sel = S.ui.month;
  var h = '<div><div class="eyebrow">' + tr('monthPlanTitle', { b: s.budget }) + '</div><p class="muted small" style="margin:4px 0 0">' + tr('planIntro') + '</p></div>';
  h += '<div class="months">' + D.months.map(function (m, i) { var st = monthStats(i);
    return '<button class="mbtn' + (i === cur ? ' now' : '') + (st.done === m.lines.length ? ' done' : '') + '" data-month="' + i + '" aria-pressed="' + (i === sel) + '"><b>' + (i + 1) + '</b><span>' + monthLabel(i) + '</span></button>'; }).join('') + '</div>';
  var m = D.months[sel], st = monthStats(sel);
  h += '<section class="card"><div class="mhead"><div style="min-width:0"><div class="eyebrow">' + tr('monthN', { n: sel + 1 }) + ' · ' + monthLabel(sel, true) + '</div><h2 style="margin-top:4px">' + esc(L(m.title)) + '</h2></div>' +
    '<div class="budget num' + (st.spent > s.budget ? ' neg' : '') + '">' + eur(st.spent, 2) + '<small>' + tr('planned') + ' ' + eur(st.planned, 2) + ' · ' + tr('budget') + ' ' + eur(s.budget) + '</small></div></div>' +
    '<div style="margin-top:10px">' + m.lines.map(function (ln, j) {
      var it = getItem(ln.id), key = sel + ':' + j, p = S.plan[key] || {}, done = !!p.done, cost = ln.q * ln.p;
      var name = it ? L(it.n) : ln.id, unit = it ? L(it.u) : '';
      return '<div class="line' + (done ? ' done' : '') + '"><button class="chk" data-tick="' + key + '" aria-pressed="' + done + '" aria-label="' + esc(name) + '"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></button>' +
        '<span class="lname">' + esc(name) + '</span><span class="cost">' + eur(done ? num(p.cost) : cost, 2) + '</span>' +
        '<span class="lsub"><span class="num">' + nfmt(ln.q) + ' ' + esc(unit) + ' × ' + eur(ln.p, 2) + '</span>' +
        (done ? '<span class="paid"><label for="paid-' + key.replace(':', '-') + '">' + tr('paid') + '</label><input id="paid-' + key.replace(':', '-') + '" class="num" inputmode="decimal" data-paid="' + key + '" value="' + num(p.cost) + '"></span>' : '') + '</span></div>';
    }).join('') + '</div>' +
    (m.note ? '<div class="note" style="margin-top:6px">' + esc(L(m.note)) + '</div>' : '') + '</section>';
  // budget table
  var run = 0, rows = D.months.map(function (mm, i) { var x = monthStats(i), used = x.done ? x.spent : 0, left = s.budget - (x.done ? x.spent : x.planned); run += left;
    return '<tr' + (i === cur ? ' class="cur"' : '') + '><td>' + (i + 1) + ' · ' + monthLabel(i) + '</td><td>' + eur(x.planned, 2) + '</td><td>' + (x.done ? eur(x.spent, 2) : '—') + '</td><td class="' + (run < 0 ? 'neg' : '') + '">' + eur(run, 2) + '</td></tr>'; }).join('');
  h += '<section class="card"><h2>' + tr('budgetTable') + '</h2><div class="scrollx" style="margin-top:8px"><table class="tb"><thead><tr><th>' + tr('mth') + '</th><th>' + tr('planSpend') + '</th><th>' + tr('actual') + '</th><th>' + tr('cumul') + ' ' + tr('unspent').toLowerCase() + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<div class="note info" style="margin-top:12px">' + esc(L(D.text.budgetRule)) + '</div><div class="note" style="margin-top:8px">' + esc(L(D.text.gaps)) + '</div></section>';
  return h;
};
function tick(key) {
  var parts = key.split(':'), i = +parts[0], j = +parts[1], ln = D.months[i].lines[j], p = S.plan[key] || (S.plan[key] = {});
  var it = getItem(ln.id);
  if (!p.done) {
    p.done = true; p.cost = round(ln.q * ln.p); p.at = new Date().toISOString().slice(0, 10);
    if (it) { setField(it.id, 'cur', round(it.cur + ln.q)); p.added = ln.q; toast(tr('addedStock', { q: nfmt(ln.q), u: L(it.u) })); }
  } else {
    p.done = false;
    if (it && p.added) { setField(it.id, 'cur', round(Math.max(0, it.cur - p.added))); toast(tr('removedStock', { q: nfmt(p.added), u: L(it.u) })); }
    p.added = 0;
  }
  save(); rerender();
}

/* ---------- Guide ---------- */
VIEWS.guide = function () {
  var s = S.settings, t = totals(), need = s.people * s.waterL, need180 = need * s.days;
  var h = acc('phasesT', D.phases.map(function (p, i) {
    return '<div class="phase"><span class="pn">' + (i + 1) + '</span><h3>' + esc(L(p.goal)) + ' <span class="muted small">· ' + esc(L(p.name).replace(/^\d\s*•\s*/, '')) + '</span></h3>' +
      '<p>' + esc(L(p.buy)) + '</p><p class="muted small">' + tr('spend') + ': ' + esc(p.spend) + '</p><p class="small"><b>' + tr('check') + ':</b> ' + esc(L(p.check)) + '</p></div>'; }).join(''), true);
  h += acc('waterT', '<dl class="kv"><dt>' + tr('waterNeed') + '</dt><dd>' + nfmt(need) + ' L</dd><dt>' + tr('water180', { d: s.days }) + '</dt><dd>' + nfmt(need180, 0) + ' L</dd>' +
    '<dt>' + tr('waterStored') + '</dt><dd>' + nfmt(t.waterL, 0) + ' L · ' + nfmt(Math.floor(t.waterDays), 0) + ' ' + tr('days') + '</dd><dt>' + tr('waterGap', { d: s.days }) + '</dt><dd>' + nfmt(Math.max(0, need180 - t.waterL), 0) + ' L</dd></dl>' +
    '<p class="muted small" style="margin:0">' + tr('waterHow') + '</p>' + D.water.map(info).join(''));
  h += acc('storeT', D.instr.map(info).join(''));
  h += acc('limitsT', '<div class="note">' + esc(L(D.text.limits)) + '</div>');
  h += acc('sourcesT', D.sources.map(function (x) { return '<div class="ginfo"><h3>' + (x.url ? '<a href="' + esc(x.url) + '" target="_blank" rel="noopener" data-ext>' + esc(L(x.t)) + '</a>' : esc(L(x.t))) + '</h3><p class="muted small">' + esc(L(x.d)) + '</p></div>'; }).join(''));
  return h;
};
function acc(k, body, open) { return '<details class="acc"' + (open ? ' open' : '') + '><summary><h2>' + tr(k) + '</h2></summary><div class="accbody">' + body + '</div></details>'; }
function info(x) { return '<div class="ginfo"><h3>' + esc(L(x.t)) + '</h3><p>' + esc(L(x.d)) + '</p></div>'; }

/* ---------- Settings ---------- */
VIEWS.settings = function () {
  var s = S.settings, r = s.remind;
  function nf(id, k, v, step) { return '<div class="field"><label for="' + id + '">' + tr(k) + '</label><input class="input num" id="' + id + '" inputmode="decimal" data-set="' + id + '" value="' + v + '"></div>'; }
  var h = '<section class="card" style="display:flex;flex-direction:column;gap:12px"><h2>' + tr('household') + '</h2><div class="grid2">' +
    nf('s-people', 'people', s.people) + nf('s-days', 'planDays', s.days) + nf('s-kcal', 'kcalDay', s.kcal) + nf('s-water', 'waterPP', s.waterL) + '</div></section>';
  h += '<section class="card" style="display:flex;flex-direction:column;gap:12px"><h2>' + tr('monthlyPlan') + '</h2><div class="grid2">' + nf('s-budget', 'monthBudget', s.budget) +
    '<div class="field"><label for="s-start">' + tr('startMonth') + '</label><input class="input" type="month" id="s-start" data-set="s-start" value="' + s.planStart + '"></div></div></section>';
  h += '<section class="card" style="display:flex;flex-direction:column;gap:12px"><h2>' + tr('reminders') + '</h2>' +
    '<label class="switch" for="s-ron"><span>' + tr('remindOn') + '</span><input type="checkbox" id="s-ron" data-set="s-ron"' + (r.on ? ' checked' : '') + '></label>' +
    '<div class="grid2">' + nf('s-d1', 'first', r.d1) + nf('s-d2', 'second', r.d2) + nf('s-hour', 'hour', r.hour) + '</div>' +
    (NB ? '<div class="btns"><button class="btn" data-test-notif>' + tr('testNotif') + '</button></div>' : '<p class="muted small" style="margin:0">' + tr('notifBrowser') + '</p>') + '</section>';
  h += '<section class="card" style="display:flex;flex-direction:column;gap:12px"><h2>' + tr('data') + '</h2><div class="btns">' +
    '<button class="btn primary" data-export>' + tr('exportB') + '</button><button class="btn" data-import>' + tr('importB') + '</button><button class="btn" data-csv>' + tr('exportCsv') + '</button></div>' +
    '<div class="btns"><button class="btn danger" data-reset>' + tr('reset') + '</button></div><input type="file" id="filein" accept=".json,application/json" hidden></section>';
  h += '<p class="muted small" style="margin:0">' + esc(tr('about')) + '</p>';
  return h;
};
function applySetting(id, el) {
  var s = S.settings, r = s.remind, v = el.type === 'checkbox' ? el.checked : el.value, reschedule = false;
  switch (id) {
    case 's-people': s.people = Math.max(1, Math.round(num(v, 5))); break;
    case 's-days': s.days = Math.max(1, Math.round(num(v, 180))); break;
    case 's-kcal': s.kcal = Math.max(1, num(v, 2000)); break;
    case 's-water': s.waterL = Math.max(0.1, num(v, 3)); break;
    case 's-budget': s.budget = Math.max(1, num(v, 100)); break;
    case 's-start': if (/^\d{4}-\d{2}$/.test(v)) s.planStart = v; break;
    case 's-ron': r.on = !!v; reschedule = true; break;
    case 's-d1': r.d1 = Math.max(0, Math.round(num(v, 30))); break;
    case 's-d2': r.d2 = Math.max(0, Math.round(num(v, 7))); break;
    case 's-hour': r.hour = Math.min(23, Math.max(0, Math.round(num(v, 9)))); reschedule = true; break;
  }
  save(true);
  if (reschedule && NB) try { NB.schedule(r.hour, r.on); } catch (e) {}
}

/* ---------- backup / csv ---------- */
function stamp() { return new Date().toISOString().slice(0, 10); }
function exportFile(name, mime, text, okMsg) {
  if (NB) { pendingExportMsg = okMsg; NB.exportFile(name, mime, text); return; }
  try { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); if (okMsg) toast(okMsg); }
  catch (e) { toast(String(e)); }
}
var pendingExportMsg = null;
window.onExportDone = function (ok, err) { if (ok) toast(pendingExportMsg || 'OK'); else if (err) toast(err); pendingExportMsg = null; };
window.onImportData = function (text) {
  try { var o = JSON.parse(text); if (!o || o.v !== 1 || !o.settings || !o.items) throw 0;
    var keepTab = S.ui.tab; S = merge(defaults(), o); S.ui.tab = keepTab; save(true); render(); toast(tr('imported'));
    if (NB) try { NB.schedule(S.settings.remind.hour, S.settings.remind.on); } catch (e) {}
  } catch (e) { toast(tr('importBad')); }
};
function csv() {
  var head = ['Category', 'Item', 'Current', 'Target', 'Unit', 'Status', 'Best before', 'Unit price EUR', 'To buy', 'Cost to buy EUR', 'kcal/unit', 'Location', 'Notes'];
  var rows = allItems().map(function (it) { var tb = Math.max(0, it.t - it.cur);
    return [catName(it.cat), L(it.n), it.cur, it.t, L(it.u), status(it).toUpperCase(), it.exp, it.p, tb, round(tb * it.p), it.k, L(it.loc), it.memo]; });
  return '﻿' + [head].concat(rows).map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n;]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n');
}

/* ---------- confirm + toast ---------- */
function confirmSheet(q, label, fn) {
  openSheet('<h2>' + esc(q) + '</h2><div class="btns" style="justify-content:flex-end"><button class="btn" data-close>' + tr('cancel') + '</button><button class="btn danger" id="yes">' + esc(label) + '</button></div>');
  document.getElementById('yes').onclick = function () { fn(); };
}
var toastT;
function toast(msg) {
  var el = document.getElementById('toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 2600);
}

/* ---------- events ---------- */
document.addEventListener('click', function (e) {
  var el = e.target.closest('button,a,[data-close-scrim]'); if (!el) return;
  var d = el.dataset;
  if (d.closeScrim !== undefined) { if (e.target === el) closeSheet(); return; }
  if (d.ext !== undefined && NB) { e.preventDefault(); NB.openUrl(el.href); return; }
  if (d.tab) return go(d.tab);
  if (d.lang) { S.lang = d.lang; save(); if ($layer.innerHTML && openId) { var id = openId; render(); itemSheet(id); } else render(); return; }
  if (d.item) return itemSheet(d.item);
  if (d.filter) { S.ui.filter = d.filter; save(); document.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.filter === d.filter); }); document.getElementById('stocklist').innerHTML = stockList(); return; }
  if (d.goFilter) { S.ui.filter = d.goFilter; S.ui.sort = 'exp'; return go('stock'); }
  if (d.goMonth) { S.ui.month = +d.goMonth; return go('monthly'); }
  if (d.month) { S.ui.month = +d.month; save(); return rerender(); }
  if (d.tick) return tick(d.tick);
  if (d.addItem !== undefined) return addItem();
  if (d.restoreHidden !== undefined) { S.hidden = []; save(); return rerender(); }
  if (d.close !== undefined) return closeSheet();
  if (d.step) { var inp = document.getElementById('f-cur'), it = getItem(openId); var v = round(Math.max(0, num(inp.value) + (+d.step))); inp.value = v; setField(openId, 'cur', v); sheetUpdateDerived(); return; }
  if (d.fillTarget !== undefined) { var it2 = getItem(openId); document.getElementById('f-cur').value = it2.t; setField(openId, 'cur', it2.t); sheetUpdateDerived(); return; }
  if (d.clearExp !== undefined) { document.getElementById('f-exp').value = ''; setField(openId, 'exp', ''); return; }
  if (d.delItem !== undefined) { var it3 = getItem(openId), id3 = openId;
    return confirmSheet(it3.custom ? tr('delQ') : tr('hide') + '?', it3.custom ? tr('confirm') : tr('hide'), function () {
      if (it3.custom) S.custom = S.custom.filter(function (c) { return c.id !== id3; }); else S.hidden.push(id3);
      delete S.items[id3]; save(); closeSheet(); }); }
  if (d.testNotif !== undefined) { try { NB.testNotification(S.lang); toast(tr('testSent')); } catch (x) { toast(String(x)); } return; }
  if (d.export !== undefined) { save(true); return exportFile('plan180-backup-' + stamp() + '.json', 'application/json', JSON.stringify(S, null, 1), tr('exported')); }
  if (d.csv !== undefined) return exportFile('plan180-stock-' + stamp() + '.csv', 'text/csv', csv(), 'CSV ✓');
  if (d.import !== undefined) { if (NB) NB.importFile(); else document.getElementById('filein').click(); return; }
  if (d.reset !== undefined) return confirmSheet(tr('resetQ'), tr('reset'), function () { var l = S.lang; S = defaults(); S.lang = l; S.ui.tab = 'settings'; save(true); closeSheet(); toast(tr('resetDone')); if (NB) try { NB.schedule(S.settings.remind.hour, S.settings.remind.on); } catch (x) {} });
});
document.addEventListener('input', function (e) {
  var el = e.target;
  if (el.id === 'q') { stockQuery = el.value; document.getElementById('stocklist').innerHTML = stockList(); return; }
  if (!openId) return;
  if (el.id === 'f-cur') { setField(openId, 'cur', Math.max(0, num(el.value))); sheetUpdateDerived(); }
  else if (el.id === 'f-t') { setField(openId, 't', Math.max(0, num(el.value))); sheetUpdateDerived(); }
  else if (el.id === 'f-p') { setField(openId, 'p', Math.max(0, num(el.value))); sheetUpdateDerived(); }
  else if (el.id === 'f-k') { setField(openId, 'k', Math.max(0, num(el.value))); }
  else if (el.id === 'f-memo') { setField(openId, 'memo', el.value); }
  else if (el.id === 'f-name' || el.id === 'f-unit') { var c = S.custom.filter(function (x) { return x.id === openId; })[0]; if (c) { var k = el.id === 'f-name' ? 'n' : 'u'; c[k] = { en: el.value, ro: el.value }; save(); } }
});
document.addEventListener('change', function (e) {
  var el = e.target;
  if (el.id === 'sort') { S.ui.sort = el.value; save(); document.getElementById('stocklist').innerHTML = stockList(); return; }
  if (el.id === 'f-exp') { setField(openId, 'exp', el.value || ''); return; }
  if (el.id === 'f-cat') { var c = S.custom.filter(function (x) { return x.id === openId; })[0]; if (c) { c.cat = el.value; save(); } return; }
  if (el.dataset.set) { applySetting(el.dataset.set, el); return; }
  if (el.dataset.paid) { var p = S.plan[el.dataset.paid]; if (p) { p.cost = Math.max(0, num(el.value)); save(); rerender(); } return; }
  if (el.id === 'filein' && el.files[0]) { var fr = new FileReader(); fr.onload = function () { window.onImportData(fr.result); }; fr.readAsText(el.files[0]); el.value = ''; }
});
/* Android back button: returns true if handled */
window.appBack = function () {
  if ($layer.innerHTML) { closeSheet(); return true; }
  if (S.ui.tab !== 'home') { go('home'); return true; }
  return false;
};
window.appResume = function () { rerender(); };
window.appFlush = function () { save(true); };

/* ---------- boot ---------- */
if (S.ui.month == null || S.ui.month < 0 || S.ui.month > 11) S.ui.month = 0;
if (!S._booted) { var cm = currentMonthIndex(); if (cm >= 0 && cm < 12) S.ui.month = cm; }
render();
save(true);
if (NB) try { NB.schedule(S.settings.remind.hour, S.settings.remind.on); } catch (e) {}
})();
