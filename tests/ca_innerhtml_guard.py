#!/usr/bin/env python3
"""Consegna A2 — guardia: nessun nuovo sink HTML dinamico (classe D del censimento) senza revisione registrata.
Uso: python3 tests/ca_innerhtml_guard.py  (exit 1 se compaiono sink D non rivisti o se i due sink corretti tornano non escapati)"""
import json, re, hashlib, subprocess, sys, os
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
subprocess.run([sys.executable, 'tools/cp_innerhtml_census.py', '--json', '/tmp/ca_ih.json'], check=True, capture_output=True)
d = json.load(open('/tmp/ca_ih.json'))
rev = {v['id'] for v in json.load(open('docs/consolidamento/evidenze/innerhtml_revisione.json'))['voci']}
def h(r): return hashlib.sha1((r['file'] + '|' + re.sub(r'\s+', ' ', r['rhs'])).encode()).hexdigest()[:12]
nuovi = [r for r in d['da_revisionare'] if h(r) not in rev]
ok = True
for r in nuovi:
    ok = False; print('FAIL sink dinamico non rivisto:', r['file'], r['line'])
src = open('index.html', encoding='utf-8').read()
for nome, cond in (('ricerca globale: query escapata', "Nessun risultato per &laquo;' + String(q).replace(" in src),
                   ('pannello UT: label/ref escapati', "_ca2e(label)" in src and "_ca2e(ref)" in src),
                   ('SDK classici locali con SRI', 'friends3/vendor/firebase/10.13.0/firebase-app-compat.js" integrity="sha384-' in src),
                   ('CSP senza gstatic in script-src', "script-src 'self' 'unsafe-inline';" in src),
                   ('CSP senza firestore.googleapis.com', 'firestore.googleapis.com' not in src.split('Content-Security-Policy')[1].split('>')[0])):
    print(('ok  ' if cond else 'FAIL'), nome); ok = ok and cond
print('sink D totali', len(d['da_revisionare']), '| rivisti', len(rev), '| nuovi', len(nuovi))
sys.exit(0 if ok else 1)
