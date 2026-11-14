"""Builds the language packs app/src/main/assets/www/lang/<code>.js and checks every translation against English.

A pack is made of three files per language:
  docs/i18n/<code>.json        on-screen texts (ui), Windows wording (win), item explanations (why), item, phase,
                               month and recipe texts (text, keyed by the English), and meta (name, locale, units,
                               month names). The English source is docs/i18n/en.json (node tools/i18n_export.js).
  docs/content/prep_<code>.md  skills, emergency checklists, grab bag and maintenance lists (as prep_en.md).
  docs/manual/manual_<code>.md the user manual (as manual_en.md).

Checks: every English key is translated (and nothing extra), placeholders like {n} are kept, numbers match,
lists have the same length, and the skills and manual have the same structure and numbers as English.
Run from the repo root: python3 tools/build_lang.py [code ...]   (no codes = every pack that has a json file)
"""
import collections, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import build_prep  # noqa: E402  (parse + check for the skills file)

BUILTIN = {'en', 'ga', 'ro', 'pl', 'uk'}
OUT = os.path.join(ROOT, 'app/src/main/assets/www/lang')
META_KEYS = {'name', 'locale', 'short', 'L', 'kcal', 'months', 'monthsShort'}


def norm_digits(t):
    """Numbers in a text, ignoring thousands separators ("2 000", "2.000", "2,000" all count as 2000)."""
    t = re.sub(r'(?<=\d)[\s  .,\'’](?=\d{3}\b)', '', t)
    return collections.Counter(re.findall(r'\d+', t))


def ph(t):
    return collections.Counter(re.findall(r'\{\w+\}', t))


def check_value(path, a, b, bad, numbers=True):
    if isinstance(a, str):
        if not isinstance(b, str): return bad(path, 'should be text')
        if a and not b.strip(): return bad(path, 'is empty')
        if ph(a) != ph(b): bad(path, 'placeholders', dict(ph(a)), '->', dict(ph(b)))
        if numbers and norm_digits(a) != norm_digits(b):
            bad(path, 'numbers', dict(norm_digits(a) - norm_digits(b)), '->', dict(norm_digits(b) - norm_digits(a)))
    elif isinstance(a, list):
        if not isinstance(b, list) or len(a) != len(b): return bad(path, 'list length')
        for i, (x, y) in enumerate(zip(a, b)): check_value(f'{path}[{i}]', x, y, bad, numbers)
    elif isinstance(a, dict):
        if not isinstance(b, dict): return bad(path, 'should be an object')
        miss = [k for k in a if k not in b]; extra = [k for k in b if k not in a]
        if miss: bad(path, 'missing', miss[:12], '...' if len(miss) > 12 else '')
        if extra: bad(path, 'not in English', extra[:12])
        for k in a:
            if k in b: check_value(f'{path}.{k}', a[k], b[k], bad, numbers)


def parse_manual(fn):
    secs, cur = [], None
    for line in open(fn, encoding='utf-8'):
        line = line.rstrip('\n')
        m = re.match(r'^## (\w+) \| (.*)$', line)
        if m: cur = {'id': m[1], 't': m[2], 'b': []}; secs.append(cur); continue
        if cur is not None: cur['b'].append(line)
    return secs


def manual_stats(lines):
    return dict(h3=sum(l.startswith('### ') for l in lines), bul=sum(l.startswith('- ') for l in lines),
                num=sum(bool(re.match(r'^\d+\. ', l)) for l in lines), blank=lines.count(''),
                digits=norm_digits(' '.join(re.sub(r'^\d+\. ', '', l) for l in lines)))


def build(code, en_json, en_prep, en_manual):
    probs = []
    def bad(*a): probs.append(code + ' ' + ' '.join(str(x) for x in a))
    p = json.load(open(os.path.join(ROOT, 'docs/i18n', f'{code}.json'), encoding='utf-8'))
    meta = p.get('meta', {})
    if set(meta) != META_KEYS: bad('meta keys', sorted(set(meta) ^ META_KEYS))
    for k in ('months', 'monthsShort'):
        if not (isinstance(meta.get(k), list) and len(meta[k]) == 12 and all(isinstance(x, str) and x for x in meta[k])): bad('meta', k, 'needs 12 names')
    # English keys with empty values ("sample", "_end") are placeholders and need no translation.
    ui_en = {k: v for k, v in en_json['ui'].items() if v != ''}
    ui = {k: v for k, v in p.get('ui', {}).items() if k in ui_en or v != ''}
    check_value('ui', ui_en, ui, bad)
    check_value('win', en_json['win'], p.get('win', {}), bad)
    check_value('why', en_json['why'], p.get('why', {}), bad)
    check_value('text', en_json['text'], p.get('text', {}), bad)
    prep_fn = os.path.join(ROOT, 'docs/content', f'prep_{code}.md')
    man_fn = os.path.join(ROOT, 'docs/manual', f'manual_{code}.md')
    prep = manual = None
    if not os.path.exists(prep_fn): bad('missing', prep_fn)
    else:
        prep = build_prep.parse(code); prep.pop('src', None)
        probs += build_prep.check(code, en_prep, prep)
    if not os.path.exists(man_fn): bad('missing', man_fn)
    else:
        manual = parse_manual(man_fn)
        if [s['id'] for s in manual] != [s['id'] for s in en_manual]: bad('manual section ids differ')
        else:
            for a, b in zip(en_manual, manual):
                sa, sb = manual_stats(a['b']), manual_stats(b['b'])
                for k in sa:
                    if sa[k] != sb[k]: bad('manual', a['id'], k, sa[k] if k != 'digits' else dict(sa[k] - sb[k]), '->', sb[k] if k != 'digits' else dict(sb[k] - sa[k]))
        for s in manual: s['b'] = '\n'.join(s['b']).strip()
    pack = {'code': code, 'meta': meta, 'ui': p.get('ui', {}), 'win': p.get('win', {}), 'why': p.get('why', {}),
            'text': p.get('text', {}), 'prep': prep, 'manual': manual}
    os.makedirs(OUT, exist_ok=True)
    js = ('/* Rezerva language pack: ' + meta.get('name', code) + '. Generated by tools/build_lang.py from docs/i18n/' + code +
          '.json, docs/content/prep_' + code + '.md and docs/manual/manual_' + code + '.md. */\n'
          '(window.RZ_PACKS = window.RZ_PACKS || {})[' + json.dumps(code) + '] = ' +
          json.dumps(pack, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(os.path.join(OUT, f'{code}.js'), 'w', encoding='utf-8').write(js)
    return probs, len(js.encode('utf-8'))


BUILTIN_NAMES = {'en': 'English', 'ga': 'Gaeilge', 'ro': 'Română', 'pl': 'Polski', 'uk': 'Українська'}


def sync_lists(names):
    """Writes the language list in app.js (LANGS) and the start-up loader's list (boot.js) from the languages that
    have a pack, so only finished languages are offered. Order: English, Irish, then by name (Latin script first,
    then Greek, then Cyrillic)."""
    import unicodedata
    def key(c):
        n = names[c]; ch = n[0]
        grp = 2 if '\u0400' <= ch <= '\u04ff' else 1 if '\u0370' <= ch <= '\u03ff' else 0
        return (grp, ''.join(x for x in unicodedata.normalize('NFKD', n.casefold()) if not unicodedata.combining(x)))
    rest = sorted((c for c in names if c not in ('en', 'ga')), key=key)
    order = ['en', 'ga'] + rest
    items = ', '.join("['%s', '%s']" % (c, names[c].replace("'", "\\'")) for c in order)
    app = os.path.join(ROOT, 'app/src/main/assets/www/app.js'); s = open(app, encoding='utf-8').read()
    s2 = re.sub(r'var LANGS = \[[\s\S]*?\];', lambda m: 'var LANGS = [' + items + '];', s, count=1)
    if s2 != s: open(app, 'w', encoding='utf-8').write(s2)
    boot = os.path.join(ROOT, 'app/src/main/assets/www/boot.js'); b = open(boot, encoding='utf-8').read()
    packs = ', '.join("'%s'" % c for c in order if c not in BUILTIN)
    b2 = re.sub(r'var PACKS = \[[\s\S]*?\];', lambda m: 'var PACKS = [' + packs + '];', b, count=1)
    if b2 != b: open(boot, 'w', encoding='utf-8').write(b2)
    return order


def main(argv):
    subprocess.run(['node', os.path.join(ROOT, 'tools/i18n_export.js')], check=True, stdout=subprocess.DEVNULL)
    en_json = json.load(open(os.path.join(ROOT, 'docs/i18n/en.json'), encoding='utf-8'))
    en_prep = build_prep.parse('en'); en_prep.pop('src', None)
    en_manual = parse_manual(os.path.join(ROOT, 'docs/manual/manual_en.md'))
    codes = argv or sorted(f[:-5] for f in os.listdir(os.path.join(ROOT, 'docs/i18n')) if f.endswith('.json') and f[:-5] not in BUILTIN)
    all_ok = True
    names = dict(BUILTIN_NAMES)
    for f in os.listdir(os.path.join(ROOT, 'docs/i18n')):
        c = f[:-5]
        if f.endswith('.json') and c not in BUILTIN: names[c] = json.load(open(os.path.join(ROOT, 'docs/i18n', f), encoding='utf-8')).get('meta', {}).get('name', c)
    print('languages:', ' '.join(sync_lists(names)))
    for f in os.listdir(OUT) if os.path.isdir(OUT) else []:
        if f.endswith('.js') and f[:-3] not in names: os.remove(os.path.join(OUT, f)); print('removed', f)
    for code in codes:
        probs, size = build(code, en_json, en_prep, en_manual)
        print(f'lang/{code}.js {size // 1024} KB', 'OK' if not probs else f'{len(probs)} ISSUES')
        for x in probs[:60]: print('  ' + x)
        all_ok = all_ok and not probs
    return 0 if all_ok else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
