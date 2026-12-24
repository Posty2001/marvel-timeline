#!/usr/bin/env python3
"""Audit (sola lettura) di identità/varianti/continuità e completezza delle voci dell'Atlante (curate + archivio esteso).
Non modifica alcun dato: produce docs/consolidamento/a3_audit_identita.json. Uso: python3 tools/a3_audit_identita.py [--scrivi]"""
import json, glob, sys, collections, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
ix = json.load(open(R/'atlante2/data/index.json')); st = json.load(open(R/'atlante2/data/db/stub.json'))
UNI = set(ix['meta']['universi']) | set(st.get('uni', {}))
BYI = {v['i']: v for v in ix['voci']}
recs = []
for f in sorted(glob.glob(str(R/'atlante2/data/db/n/*.json'))): recs += [r for r in json.load(open(f)) if r.get('lv')]
out = {'curate': len(ix['voci']), 'db_stub': len(st['r']), 'db_record': len(recs)}
tipo = collections.Counter((r['t'], r['lv']) for r in recs); out['db_tipo_livello'] = {'%s/%s' % k: v for k, v in sorted(tipo.items())}
def campi(r):
    f = r.get('f') or {}; n = sum(1 for k in f if f[k]); n += bool(r.get('dz')) + bool(r.get('ip')) + bool(r.get('al')) + bool(r.get('d')) + bool(r.get('vd'))
    return n
out['db_senza_campi_oltre_nome'] = sum(1 for r in recs if campi(r) == 0)
out['db_con_solo_descrizione_o_poco'] = sum(1 for r in recs if 0 < campi(r) <= 2)
out['db_senza_continuita'] = [r['i'] for r in recs if r['t'] in ('identita', 'variante') and not (r.get('u') and r['u'] in UNI)][:400]
out['db_senza_continuita_n'] = sum(1 for r in recs if r['t'] in ('identita', 'variante') and not (r.get('u') and r['u'] in UNI))
out['db_vd_orfano'] = [r['i'] for r in recs if r.get('vd') and r['vd'] not in BYI and r['vd'] not in {x[0] for x in st['r']}]
# stesso QID Wikidata su più id (possibile doppione o fusione): segnalato, MAI unificato
q = collections.defaultdict(list)
for r in recs:
    if r.get('wd'): q[r['wd']].append((r['i'], r.get('u')))
out['qid_su_piu_id'] = {k: v for k, v in q.items() if len(v) > 1 and len({u for _, u in v}) < len(v)}
out['qid_su_piu_id_n'] = len(out['qid_su_piu_id']); out['qid_su_piu_id'] = dict(list(out['qid_su_piu_id'].items())[:60])
# curate: identità senza universo
out['curate_senza_universo'] = [v['i'] for v in ix['voci'] if v['t'] == 'p' and not v.get('u')]
# stesso nome in curate e db nella stessa continuità
nm = collections.defaultdict(list)
for v in ix['voci']:
    if v['t'] == 'p' and v.get('u'): nm[(v['n'].lower(), v['u'])].append(v['i'])
for r in st['r']:
    if r[2] == 'p' and r[3]: nm[(r[1].lower(), r[3])].append(r[0])
out['stesso_nome_stessa_continuita'] = {'%s|%s' % k: v for k, v in nm.items() if len(v) > 1}
out['stesso_nome_stessa_continuita_n'] = len(out['stesso_nome_stessa_continuita']); out['stesso_nome_stessa_continuita'] = dict(list(out['stesso_nome_stessa_continuita'].items())[:60])
print(json.dumps({k: (v if not isinstance(v, (list, dict)) or len(v) < 12 else '[%d]' % len(v)) for k, v in out.items()}, ensure_ascii=False, indent=1))
if '--scrivi' in sys.argv:
    (R/'docs/consolidamento/a3_audit_identita.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
