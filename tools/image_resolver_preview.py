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
# voci DIMOSTRATIVE (simulate, marcate DEMO) per mostrare tutti i flussi anche quando la sonda reale produce poche proposte alte
reali = [r for r in ris if r['strato'] in ('principali', 'mcu', 'solo_fumetti')][:14]
sc = [(.97, 'proposta-alta', 0, 0), (.95, 'proposta-alta', 0, 0), (.93, 'proposta-alta', 0, 0), (.91, 'proposta-alta', 0, 0), (.9, 'proposta-alta', 0, 0), (.88, 'proposta-alta', 0, 0),
      (.86, 'proposta-alta', 0, 0), (.78, 'in-revisione', 1, 0), (.74, 'in-revisione', 0, 1), (.71, 'in-revisione', 1, 0), (.66, 'in-revisione', 0, 0), (.62, 'in-revisione', 0, 0), (0, 'nessuna', 0, 0), (0, 'nessuna', 0, 0)]
for r, (score, st, amb, dup) in zip(reali, sc):
    voci.append({'id': 'demo-' + r['id'], 'nome': r['nome'], 'uni': (r['universo'] or 'ND').replace('uni-', ''), 'cat': r['strato'], 'stato': st, 'score': score,
                 'fonte': 'Wikidata · Commons' if score else '—', 'lic': 'libera' if score else '—', 'amb': bool(amb), 'dup': dup, 'demo': True,
                 'cand': [{'q': 'Q000', 'l': r['nome'], 's': score, 'f': 'Esempio.jpg', 'lic': 'libera', 'b': []}, {'q': 'Q001', 'l': r['nome'] + ' (alt.)', 's': max(score - .12, 0), 'f': 'Alternativa.jpg', 'lic': 'libera', 'b': []}] if score else []})
for a in assets[:3]:
    voci.append({'id': a['entita'], 'nome': a['nome'], 'uni': 'esistente', 'cat': 'principali', 'stato': 'approvata-esistente', 'score': 1, 'fonte': 'Ritratto privato', 'lic': 'locale', 'amb': False, 'dup': 0, 'cand': []})
html = open(R + '/tools/image_resolver_preview_tpl.html', encoding='utf-8').read().replace('/*__DATA__*/[]', json.dumps(voci, ensure_ascii=False))
open(sys.argv[2], 'w', encoding='utf-8').write(html)
print('ok', len(voci), 'voci,', len(html) // 1024, 'KB')
