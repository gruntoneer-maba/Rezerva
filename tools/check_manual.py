import re,sys,collections,os
D=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'docs','manual')
def parse(fn):
    secs=[];cur=None
    for line in open(fn,encoding='utf-8'):
        line=line.rstrip('\n')
        m=re.match(r'^## (\w+) \| (.*)$',line)
        if m: cur={'id':m[1],'title':m[2],'lines':[]};secs.append(cur);continue
        cur['lines'].append(line)
    return secs
def stats(s):
    L=s['lines']
    return dict(h3=sum(l.startswith('### ') for l in L),bul=sum(l.startswith('- ') for l in L),
      num=sum(bool(re.match(r'^\d+\. ',l)) for l in L),
      digits=sorted(re.findall(r'\d+',' '.join(re.sub(r'^\d+\. ','',l) for l in L))))
en=parse(os.path.join(D,'manual_en.md'))
ok=True
for lg in ['ro','pl','uk','ga']:
    o=parse(os.path.join(D,f'manual_{lg}.md'))
    if [s['id'] for s in o]!=[s['id'] for s in en]: print(lg,'ids differ');ok=False;continue
    for a,b in zip(en,o):
        sa,sb=stats(a),stats(b)
        for k in sa:
            if sa[k]!=sb[k]: print(lg,a['id'],k,sa[k] if k!='digits' else collections.Counter(sa[k])-collections.Counter(sb[k]),'|',sb[k] if k!='digits' else collections.Counter(sb[k])-collections.Counter(sa[k]));ok=False
        if b['lines'].count('')!=a['lines'].count(''): print(lg,a['id'],'blank lines',a['lines'].count(''),b['lines'].count(''))
print('OK' if ok else 'ISSUES')
