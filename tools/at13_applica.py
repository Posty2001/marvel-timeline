#!/usr/bin/env python3
"""AT1.3b — genera l'overlay runtime dell'Atlante (atlante2/data/at13.json) da data/atlante/at13/overlay.json
e dalle famiglie di varianti documentate. Non modifica ID, ritratti, dati generati né salvataggi.
Uso: --scrivi | --verifica"""
import json, re, sys, glob, unicodedata, collections
R = 'atlante2/data/'
def nn(s):
    s = unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\([^)]*\)', ' ', s); return re.sub(r'[^a-z0-9]+', ' ', s).strip()
def carica():
    ov = json.load(open('data/atlante/at13/overlay.json'))
    ix = json.load(open(R + 'index.json')); st = json.load(open(R + 'db/stub.json'))
    ids = {v['i']: {'n': v['n'], 'u': v.get('u'), 't': v['t']} for v in ix['voci']}
    for r in st['r']:
        ids.setdefault(r[0], {'n': r[1], 'u': r[3], 't': r[2]})
    return ov, ids
def famiglie(ids, esclusi_alias):
    G = collections.defaultdict(list)
    for i, v in ids.items():
        if i in esclusi_alias: continue
        m = re.match(r'^var-(.+)-earth-[0-9a-z]+$', i)
        if m: G[m.group(1)].append(i)
    out, dubbi = {}, []
    for base, vs in sorted(G.items()):
        ident = [i for i in ids if (i == 'id-' + base or re.match(r'^id-' + re.escape(base) + r'-q\d+$', i)) and i not in esclusi_alias]
        us = [ids[i]['u'] for i in ident]
        if len(us) != len(set(us)):          # omonimi nella stessa continuità: mai riuniti
            dubbi.append(base); ident = []
        membri = ident + vs
        if len(membri) < 3: continue
        nome = re.sub(r'\s*\([^)]*\)\s*$', '', ids[vs[0]]['n']).strip()
        out['hubf-' + base] = {'n': nome, 'membri': membri}
    return out, dubbi
def costruisci():
    ov, ids = carica()
    fam, dubbi = famiglie(ids, set(ov['alias']))
    for k in ov['hub']: fam.pop(k, None)
    fam.pop('hubf-kang', None)
    hub = dict(fam); hub.update(ov['hub'])
    return {'v': 1, 'alias': ov['alias'], 'tipo': ov['tipo'], 'campi': ov['campi'], 'nome': ov['nome'], 'app': ov['app'], 'hub': hub, 'omonimie_escluse': dubbi}, ids, ov
def verifica(o, ids, ov):
    err = []
    for a, c in o['alias'].items():
        if a not in ids: err.append('alias sconosciuto ' + a)
        if c not in ids: err.append('canonico sconosciuto ' + c)
        if c in o['alias']: err.append('catena di alias ' + a + '>' + c)
        if a == c: err.append('alias su se stesso ' + a)
    for i in o['tipo']:
        if i not in ids: err.append('tipo su id sconosciuto ' + i)
    protetti = {'id-wolverine-x-men-97', 'id-reed-richards-illuminati', 'id-super-skrull', 'luo-avengers-compound'}
    for i in protetti:
        if i in o['tipo'] or i in o['alias'] or i in o['alias'].values(): err.append('falso positivo toccato ' + i)
    k = o['hub']['hubf-kang']
    for x in ('id-ravonna-renslayer', 'id-kangaroo'):
        if x in k['membri']: err.append('Kang include ' + x)
    for h, v in o['hub'].items():
        for m in v['membri']:
            if m not in ids: err.append('membro hub sconosciuto ' + h + ' ' + m)
            if m in o['alias']: err.append('membro hub e\' alias ' + m)
    # nessuna fusione su solo nome: gli alias devono stare nella stessa continuità, salvo correzioni dichiarate
    ecc = {'id-robert-downey-jr-dottor-destino'}
    for a, c in o['alias'].items():
        if a in ecc: continue
        if ids[a]['u'] != ids[c]['u']: err.append('alias tra continuità diverse ' + a + '>' + c)
    return err
if __name__ == '__main__':
    o, ids, ov = costruisci(); e = verifica(o, ids, ov)
    if e: print('ERRORI:\n' + '\n'.join(e)); sys.exit(1)
    if '--scrivi' in sys.argv:
        json.dump(o, open(R + 'at13.json', 'w'), ensure_ascii=False, separators=(',', ':'))
        print('scritto', R + 'at13.json', len(o['alias']), 'alias,', len(o['hub']), 'hub (omonimie escluse:', len(o['omonimie_escluse']), ')')
    else: print('ok', len(o['alias']), 'alias', len(o['hub']), 'hub')
