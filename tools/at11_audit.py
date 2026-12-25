#!/usr/bin/env python3
"""AT1.1 — Audit di integrita' del database (SOLA LETTURA). Uso: python3 tools/at11_audit.py [--scrivi] [--verifica]
Produce docs/consolidamento/at11_audit.json: conflitti di continuita' residui, 120 combattenti del Draft, omonimi (risolti/da disambiguare/possibili duplicati),
interpreti su identita' dei fumetti, schede incomplete (base del piano di arricchimento). --verifica: esce 1 se restano conflitti di continuita' tra identita'."""
import json, glob, re, sys, collections, pathlib, unicodedata
R = pathlib.Path(__file__).resolve().parent.parent
def norm(s): return re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()).strip()
def carica():
    recs = {}
    for f in glob.glob(str(R / 'atlante2/data/db/n/*.json')):
        for r in json.load(open(f)):
            if r['t'] != 'x': recs[r['i']] = r
    stub = {r[0]: r[1] for r in json.load(open(R / 'atlante2/data/db/stub.json'))['r']}
    cur = {i['id']: i for i in json.load(open(R / 'data/atlante/identita.json'))['identita']}
    return recs, cur, stub
def main():
    recs, cur, stub = carica()
    sys.path.insert(0, str(R / 'tools')); import at11_correggi_canon as C
    _, _, _, piano, _ = C.analizza()
    # conflitti residui: per tipo
    by = collections.defaultdict(list)
    for f in sorted((R / 'data/atlante/espansione/canon').glob('w*_*.jsonl')):
        if 'arricchimenti' in f.name: continue
        for l in f.read_text().splitlines():
            if l.strip(): r = json.loads(l); by[r['id']].append(r)
    res = collections.defaultdict(list)
    for k, v in by.items():
        us = {r.get('universo') for r in v if r.get('universo')}
        if len(us) > 1: res[v[0]['tipo']].append(k)
    # draft 120
    pm = json.load(open(R / 'data/draft/portrait_map.json'))
    draft = []; problemi = []
    usati = collections.Counter(v['atlante_id'] for v in pm['voci'].values() if v['atlante_id'])
    for k, v in pm['voci'].items():
        t = v['atlante_id']; r = recs.get(t); c = cur.get(t)
        u = (r or {}).get('u') or (c or {}).get('universo'); ip = (r or {}).get('ip') or []
        fl = []
        if t and not (r or c): fl.append('id-assente')
        if t and u != 'uni-earth-616': fl.append('continuita-non-616:%s' % u)
        if t and ip and not v['variante']: fl.append('interpreti-su-identita-fumetti(%d)' % len(ip))
        if t and not (set(norm(v['nome']).split()) & set(norm((r or {}).get('n') or (c or {}).get('nome') or '').split())) and not v['variante']: fl.append('nome-diverso')
        if t and usati[t] > 1: fl.append('id-condiviso')
        if v['classe'] != 'esatta-616': fl.append('classe:' + v['classe'])
        draft.append({'draft': k, 'nome': v['nome'], 'classe': v['classe'], 'atlante_id': t, 'ponte': v['ponte'], 'universo': u, 'flag': fl})
        if fl and not all(x.startswith('interpreti-su') for x in fl): problemi.append((k, fl))
    # omonimi
    gru = collections.defaultdict(list)
    for i, r in recs.items():
        if r['t'] in ('identita',) and r.get('u'): gru[(norm(r['n']), r['u'])].append(r)
    omon = []
    for (n, u), mem in gru.items():
        if len({m.get('wd') or m['i'] for m in mem}) < 2: continue
        ds = {m['i']: (stub.get(m['i']) if stub.get(m['i']) != m['n'] else None) for m in mem}
        comuni = set.intersection(*[{norm(a) for a in m.get('al', [])} - {norm(m['n'])} for m in mem])
        omon.append({'nome': n, 'universo': u, 'membri': [m['i'] for m in mem], 'descrittori': ds, 'risolto': all(ds.values()), 'possibile_duplicato': sorted(comuni)})
    # interpreti su identita' dei fumetti
    ipc = [i for i, r in recs.items() if r['t'] == 'identita' and re.match(r'^uni-earth-\d+$', r.get('u') or '') and r.get('ip')]
    # completezza (base del piano di arricchimento)
    comp = collections.Counter(); prior = []
    ridd = {x['draft'] for x in draft}
    for i, r in recs.items():
        if r['t'] not in ('identita', 'variante'): continue
        n = len([1 for x in (r.get('f') or {}).values() if x]) + (1 if r.get('d') else 0) + (1 if r.get('al') else 0) + (1 if r.get('ip') else 0)
        comp['0-1' if n <= 1 else '2-3' if n <= 3 else '4+'] += 1
    draft_inc = [d['atlante_id'] for d in draft if d['atlante_id'] in recs and len([1 for x in (recs[d['atlante_id']].get('f') or {}).values() if x]) < 3]
    out = {'schema': 'at11-audit/1', 'conflitti_identita_corretti': len(piano) + sum(1 for _ in ()), 'conflitti_residui_per_tipo': {k: len(v) for k, v in res.items()}, 'conflitti_residui_non_identita': {k: sorted(v)[:200] for k, v in res.items()},
           'identita_senza_universo': sum(1 for r in recs.values() if r['t'] == 'identita' and not r.get('u')),
           'draft': {'conteggi': pm['conteggi'], 'voci': draft, 'problemi': problemi}, 'omonimi': omon,
           'interpreti_su_identita_fumetti': len(ipc), 'completezza': dict(comp), 'draft_con_pochi_campi': draft_inc}
    if '--scrivi' in sys.argv: (R / 'docs/consolidamento/at11_audit.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
    print('conflitti identita residui:', res.get('identita', []) and len(res['identita']) or 0, '| altri tipi:', {k: len(v) for k, v in res.items() if k != 'identita'})
    print('draft:', pm['conteggi'], '| problemi non-interpreti:', len(problemi))
    print('omonimi gruppi:', len(omon), '| risolti:', sum(o['risolto'] for o in omon), '| possibili duplicati:', sum(1 for o in omon if o['possibile_duplicato']))
    print('identita dei fumetti con interpreti (rietichettati):', len(ipc), '| completezza:', dict(comp), '| draft con <3 campi:', len(draft_inc))
    return 1 if ('--verifica' in sys.argv and res.get('identita')) else 0
if __name__ == '__main__': sys.exit(main())
