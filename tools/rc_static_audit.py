#!/usr/bin/env python3
"""Audit statico della Release Candidate (Consegna F): sola lettura, nessuna rete.
Controlla i file RUNTIME (allowlist del packaging): CSP, SRI, sink pericolosi, segreti, riferimenti a produzione/Firestore."""
import json, re, sys, os, glob
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
al=json.load(open(R+'/tools/release_allowlist.json'))
inc=al.get('include',[]) if isinstance(al,dict) else []
def files():
    out=[]
    for p in inc:
        f=os.path.join(R,p.replace('/**',''))
        if os.path.isdir(f):
            for d,_,fs in os.walk(f):
                for n in fs:
                    if n.endswith(('.html','.js','.css','.mjs')) and '/data/' not in d+'/' : out.append(os.path.join(d,n))
        elif os.path.isfile(f) and f.endswith(('.html','.js','.css')): out.append(f)
    return sorted(set(out))
F=[f for f in files() if '/vendor/' not in f and '/tests/' not in f and '/arcade/escape/' not in f and '/arcade/time-crisis/' not in f]  # escluse dal deploy (D-ARC-1)
res={}; bad=0
def add(k,v): res.setdefault(k,[]).append(v)
SEC=re.compile(r'(AIza[0-9A-Za-z_\-]{30,}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY)')
for f in F:
    s=open(f,errors='ignore').read(); rel=os.path.relpath(f,R)
    for m in SEC.finditer(s):
        if m.group(0).startswith('AIza') and rel=='index.html': add('info_apiKey_web_Firebase_pubblica_per_progetto','legacy marvel-timeline: la sicurezza è nelle regole, non nella chiave')
        else: add('segreto?',rel+': '+m.group(0)[:12]+'…')
    if re.search(r'\beval\s*\(',s): add('eval',rel)
    if re.search(r'new Function\s*\(',s): add('new Function',rel)
    if 'firestore.googleapis' in s or 'getFirestore' in s: add('firestore',rel)
    for m in re.finditer(r'<a [^>]*target="_blank"[^>]*>',s):
        if 'noopener' not in m.group(0): add('target_blank_senza_noopener',rel)
    if rel.endswith('.html'):
        for m in re.finditer(r'<script[^>]+src="(https?://[^"]+)"[^>]*>',s):
            if 'integrity=' not in m.group(0): add('script_esterno_senza_SRI',rel+' '+m.group(1))
        if '<meta http-equiv="Content-Security-Policy"' not in s and 'index.html' in rel: add('csp_assente',rel)
        if re.search(r'http://(?!127\.0\.0\.1|localhost|www\.w3\.org)',s): add('http_non_sicuro',rel)
ih=sum(len(re.findall(r'\.innerHTML\s*=',open(f,errors='ignore').read())) for f in F)
sec=json.dumps(res,indent=1,ensure_ascii=False)
print('file runtime esaminati:',len(F),'| assegnazioni innerHTML (guardate da ca_innerhtml_guard):',ih)
fr=[f for f in F if '/friends3/' in f]
prj=set(re.findall(r'projectId["\']?\s*[:=]\s*["\']([\w-]+)',''.join(open(f,errors='ignore').read() for f in fr)))
print('projectId in friends3:',sorted(prj))
if prj-{'tva-friends-test'}: add('friends3_non_solo_TEST',sorted(prj))
sec=json.dumps(res,indent=1,ensure_ascii=False)
print(sec if res else 'nessuna anomalia')
sys.exit(1 if any(k in res for k in ('segreto?','eval','new Function','firestore','script_esterno_senza_SRI','csp_assente','friends3_non_solo_TEST')) else 0)
