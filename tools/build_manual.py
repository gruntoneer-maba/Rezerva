"""Rebuild app/src/main/assets/www/manual.js from docs/manual/manual_<lang>.md.
Run from the repo root: python3 tools/build_manual.py"""
import re, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = {}
for lg in ['en', 'ga', 'ro', 'pl', 'uk']:
    secs, cur = [], None
    for line in open(os.path.join(ROOT, 'docs/manual', f'manual_{lg}.md'), encoding='utf-8'):
        line = line.rstrip('\n')
        m = re.match(r'^## (\w+) \| (.*)$', line)
        if m:
            cur = {'id': m[1], 't': m[2], 'b': []}; secs.append(cur); continue
        cur['b'].append(line)
    for s in secs: s['b'] = '\n'.join(s['b']).strip()
    out[lg] = secs
js = '/* Rezerva user manual - generated from docs/manual/manual_*.md by tools/build_manual.py */\nwindow.MANUAL=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(os.path.join(ROOT, 'app/src/main/assets/www/manual.js'), 'w', encoding='utf-8').write(js)
print('manual.js', len(js), 'bytes')
