#!/usr/bin/env python3
"""G1.6: esporta il roster G1.5 (dati reali di arcade/draft/index.html) in JSON per le anteprime. Sola lettura."""
import re,json,sys,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s=open(R+'/arcade/draft/index.html',encoding='utf-8').read()
d=json.loads(re.search(r'<script id="payload" type="application/json">(.*?)</script>',s,re.S).group(1))
rt=json.loads('{'+re.search(r'const RATINGS=\{(.*?)\n\},NAMES',s,re.S).group(1)+'}')
cat=json.loads(re.search(r'const CATALOG=(\{.*?\n\});',s,re.S).group(1))
eff={m.group(1):m.group(2) for m in re.finditer(r"^ (\w+):'(.*?)',?$",s[s.index('const EFFECTS'):s.index('const SCENARIOS')],re.M)}
NAMES=['','D','C','B','A','S','S+'];LABEL=['','Umano d’élite','Potenziato','Sovrumano','Superpotenza','Cosmico','Entità superiore']
def tier(p):return 1 if p<=25 else 2 if p<=40 else 3 if p<=57 else 4 if p<=76 else 5 if p<=90 else 6
ST=['power','intelligence','speed','durability','versatility'];ROLES=['avanguardia','stratega','ricognitore','difensore','specialista']
out=[]
for c in d['roster']:
    p=rt[c['id']];t=tier(p);st=c['stats']
    ideal=ROLES[max(range(5),key=lambda i:(st[ST[i]],-i))]
    a=cat[c['id']]
    out.append(dict(id=c['id'],name=c['name'],group=c['group'],universe=c['continuity'].split('/')[-1].split('(')[0].strip(),stats=st,power=p,tier=t,cls=NAMES[t],clsName=LABEL[t],ideal=ideal,ab=a['name'],kind=a['kind'],abDesc=eff[a['kind']],cap=c['cap'],lim=c['lim'],version=c['version'],base=c['base'],portrait='%s.webp'%c['id']))
os.makedirs(R+'/docs/arcade/g16/data',exist_ok=True)
json.dump(out,open(R+'/docs/arcade/g16/data/roster_g15.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
from collections import Counter
print(len(out),Counter(o['cls'] for o in out),Counter(o['kind'] for o in out))
