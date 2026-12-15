#!/usr/bin/env python3
"""CP0/Consegna A — censimento SOLA LETTURA dei sink HTML (innerHTML/outerHTML/insertAdjacentHTML/document.write).
Non modifica nulla. Classi euristiche (NON sostituiscono la revisione manuale):
  S  = letterale senza interpolazione (nessun dato dinamico)
  X  = interpolazione, ma ogni identificatore passa per un escaper noto (esc/escape/escHtml/esc2/h/sane/safe/txt)
  D  = interpolazione con identificatori non filtrati -> DA REVISIONARE (origine del dato da accertare)
Uso: python3 tools/cp_innerhtml_census.py [--json out.json]"""
import re, sys, json, os
ROOTS = ['index.html','sw.js','quiz','arcade','atlante2','tessera2','missioni2','friends3','miss-minutes','assets']
SKIP = ('vendor','node_modules','/data/','tests','knowledge','.min.js')
SINK = re.compile(r'(\.innerHTML\s*\+?=|\.outerHTML\s*=|insertAdjacentHTML\s*\(|document\.write(ln)?\s*\()')
ESC = re.compile(r'\b(esc|escape|escHtml|escapeHtml|esc2|escA|h|sane|safe|txt|enc|encodeURIComponent|Number|String\(|\|\s*0)\b')
def stmt(src, pos):
    # estrae fino a ';' a livello 0 (max 1500 car.)
    d=0; i=pos; q=None
    while i<min(len(src),pos+1500):
        c=src[i]
        if q:
            if c=='\\': i+=2; continue
            if c==q: q=None
        elif c in '"\'`': q=c
        elif c in '([{': d+=1
        elif c in ')]}': d-=1
        elif c==';' and d<=0: break
        i+=1
    return src[pos:i]
def files():
    for r in ROOTS:
        if os.path.isfile(r): yield r
        else:
            for dp,dn,fn in os.walk(r):
                if any(s in dp+'/' for s in SKIP): continue
                for f in fn:
                    if f.endswith(('.js','.html','.mjs')) and not f.endswith('.min.js'): yield os.path.join(dp,f)
out=[]; tot={'S':0,'X':0,'D':0}; per={}
for f in files():
    try: src=open(f,encoding='utf-8',errors='ignore').read()
    except Exception: continue
    for m in SINK.finditer(src):
        s=stmt(src,m.end()); line=src.count('\n',0,m.start())+1
        rhs=s.strip()
        if re.fullmatch(r'''(["'])(?:(?!\1)[^\\\n]|\\.)*\1\s*''',rhs) or rhs in ('""',"''") : cl='S'
        elif '${' not in rhs and '+' not in rhs and not re.search(r'[A-Za-z_$][\w$]*\s*\(',rhs) and re.fullmatch(r'''\s*(["'`]).*\1\s*''',rhs,re.S): cl='S'
        else:
            dyn = ('${' in rhs) or ('+' in rhs) or re.search(r'[A-Za-z_$][\w$.]*\s*\(',rhs)
            cl = 'X' if (dyn and ESC.search(rhs)) else ('D' if dyn else 'S')
        tot[cl]+=1; per.setdefault(f,{'S':0,'X':0,'D':0})[cl]+=1
        if cl=='D': out.append({'file':f,'line':line,'sink':m.group(1).strip(),'rhs':rhs[:140].replace('\n',' ')})
print('TOTALE', tot, 'sink =', sum(tot.values()))
for f,v in sorted(per.items(), key=lambda kv:-kv[1]['D']): 
    if v['D']: print(f"{f:55s} S={v['S']:3d} X={v['X']:3d} D={v['D']:3d}")
if '--json' in sys.argv:
    json.dump({'totali':tot,'per_file':per,'da_revisionare':out}, open(sys.argv[sys.argv.index('--json')+1],'w'), ensure_ascii=False, indent=1)
