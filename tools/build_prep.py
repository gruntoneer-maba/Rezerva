"""Build app/src/main/assets/www/prep.js from docs/content/prep_<lang>.md and check that every
translation has the same structure, ids and numbers as English. Run: python3 tools/build_prep.py"""
import re, json, os, sys, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ['en', 'ga', 'ro', 'pl', 'uk']

def parse(lg):
    d = {'skills': [], 'scen': [], 'bag': [], 'maint': [], 'src': []}
    mode = None; cur = None; card = None; grp = None
    for ln in open(os.path.join(ROOT, 'docs/content', f'prep_{lg}.md'), encoding='utf-8'):
        ln = ln.rstrip('\n')
        m = re.match(r'^@(\w+)(?: (\w+) \| (.*))?$', ln)
        if m:
            mode = m[1]; card = None; grp = None
            if mode == 'skill': cur = {'id': m[2], 't': m[3], 'cards': []}; d['skills'].append(cur)
            elif mode == 'scen': cur = {'id': m[2], 't': m[3], 'g': []}; d['scen'].append(cur)
            continue
        if mode == 'skill':
            m = re.match(r'^## ([\w-]+) \| (.*)$', ln)
            if m: card = {'id': m[1], 't': m[2], 'b': []}; cur['cards'].append(card); continue
            if card is not None: card['b'].append(ln)
        elif mode == 'scen':
            if ln.startswith('### '): grp = {'h': ln[4:], 'i': []}; cur['g'].append(grp); continue
            if ln.startswith('- '):
                if grp is None: grp = {'h': '', 'i': []}; cur['g'].append(grp)
                grp['i'].append(ln[2:])
        elif mode in ('bag', 'maint'):
            if ln.startswith('- '):
                a, b, c = [x.strip() for x in ln[2:].split('|', 2)]
                d[mode].append({'id': a, ('s' if mode == 'bag' else 'd'): (b if mode == 'bag' else int(b)), 't': c})
        elif mode == 'src':
            if ln.startswith('- '):
                t, u = [x.strip() for x in ln[2:].rsplit('|', 1)]
                d['src'].append({'t': t, 'u': u})
    for s in d['skills']:
        for c in s['cards']: c['b'] = '\n'.join(c['b']).strip()
    return d

def digits(t): return collections.Counter(re.findall(r'\d+', re.sub(r'(?m)^\d+\. ', '', t)))
def shape(t): return [l[:2] if l[:2] in ('- ', '! ', '##') else ('1.' if re.match(r'^\d+\. ', l) else ('' if not l else 'p')) for l in t.split('\n')]

def check(lg, en, d):
    """Compares one translation with English: same skills, cards, checklists and lists, same line shapes and numbers.
    Returns the problems found (an empty list when it matches)."""
    out = []
    def bad(*a): out.append(' '.join(str(x) for x in (lg,) + a))
    if [s['id'] for s in d['skills']] != [s['id'] for s in en['skills']]: bad('skill ids differ'); return out
    for a, b in zip(en['skills'], d['skills']):
        if [c['id'] for c in a['cards']] != [c['id'] for c in b['cards']]: bad('card ids', a['id']); continue
        for x, y in zip(a['cards'], b['cards']):
            if shape(x['b']) != shape(y['b']): bad('shape', x['id'], shape(x['b']), shape(y['b']))
            if digits(x['t'] + ' ' + x['b']) != digits(y['t'] + ' ' + y['b']): bad('digits', x['id'], digits(x['t']+x['b']) - digits(y['t']+y['b']), digits(y['t']+y['b']) - digits(x['t']+x['b']))
    if [s['id'] for s in d['scen']] != [s['id'] for s in en['scen']]: bad('scen ids')
    for a, b in zip(en['scen'], d['scen']):
        if [len(g['i']) for g in a['g']] != [len(g['i']) for g in b['g']]: bad('scen shape', a['id'])
        for ga, gb in zip(a['g'], b['g']):
            for x, y in zip(ga['i'], gb['i']):
                if digits(x) != digits(y): bad('scen digits', a['id'], x, '|', y)
    for k in ('bag', 'maint'):
        if [(x['id'], x.get('s'), x.get('d')) for x in en[k]] != [(x['id'], x.get('s'), x.get('d')) for x in d[k]]: bad(k, 'ids/fields differ')
        for x, y in zip(en[k], d[k]):
            if digits(x['t']) != digits(y['t']): bad(k, 'digits', x['id'])
    return out

def main():
    data = {}; ok = True
    for lg in LANGS:
        p = os.path.join(ROOT, 'docs/content', f'prep_{lg}.md')
        if not os.path.exists(p): print('missing', lg); continue
        data[lg] = parse(lg)
    en = data['en']
    for lg, d in data.items():
        if lg == 'en': continue
        for x in check(lg, en, d): ok = False; print(x)
    src = en.pop('src')
    for lg in data: data[lg].pop('src', None)
    js = '/* Rezerva preparedness content - generated from docs/content/prep_*.md by tools/build_prep.py */\nwindow.PREP=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\nwindow.PREP_SRC=' + json.dumps(src, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(ROOT, 'app/src/main/assets/www/prep.js'), 'w', encoding='utf-8').write(js)
    print('prep.js', len(js), 'bytes;', ', '.join(data), '; OK' if ok else '; ISSUES')
    s = en['skills']; print(len(s), 'skills', sum(len(x['cards']) for x in s), 'cards;', len(en['scen']), 'checklists;', len(en['bag']), 'bag items;', len(en['maint']), 'tasks')
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    main()
