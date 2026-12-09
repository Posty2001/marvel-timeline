#!/usr/bin/env python3
"""Genera l'anteprima del Centro Approvazione Ritratti (solo grafica, NESSUNA immagine reale) dai risultati della sonda.
Uso: python3 tools/image_resolver_preview.py <sonda_risultati.json> <out.html>"""
import json, sys, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ris = json.load(open(sys.argv[1]))
assets = json.load(open(R + '/data/atlante/assets.json'))['asset']
FONTE = {'commons': 'Wikidata · Commons', 'enwiki-locale': 'Wikipedia · locale'}
voci = []
for r in ris:
    m = r['migliore'] or {}
    voci.append({'id': r['id'], 'nome': r['nome'], 'uni': (r['universo'] or 'ND').replace('uni-', ''), 'cat': r['strato'], 'stato': r['stato'],
                 'score': m.get('score', 0) if r['stato'] != 'nessuna' else 0, 'fonte': FONTE.get(m.get('fonte_file'), '—'),
                 'lic': m.get('classe_licenza') or '—', 'amb': r['ambigua'], 'dup': len(r.get('duplicato_con') or []),
                 'cand': [{'q': c['qid'], 'l': c.get('label', ''), 's': c['score'], 'f': c.get('file'), 'lic': c.get('classe_licenza'), 'b': c.get('bloccanti', [])[:2]} for c in r['candidati'][:3]]})
for a in assets[:3]:
    voci.append({'id': a['entita'], 'nome': a['nome'], 'uni': 'esistente', 'cat': 'principali', 'stato': 'approvata-esistente', 'score': 1, 'fonte': 'Ritratto privato', 'lic': 'locale', 'amb': False, 'dup': 0, 'cand': []})
html = open(R + '/tools/image_resolver_preview_tpl.html', encoding='utf-8').read().replace('/*__DATA__*/[]', json.dumps(voci, ensure_ascii=False))
open(sys.argv[2], 'w', encoding='utf-8').write(html)
print('ok', len(voci), 'voci,', len(html) // 1024, 'KB')
