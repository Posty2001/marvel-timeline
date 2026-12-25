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
def app_shard():
    m = {}
    for f in glob.glob(R + 'd/*.json'):
        for k, v in json.load(open(f)).items():
            if v.get('app'): m[k] = v['app']
    return m
def canon_rec(i):
    for f in glob.glob('data/atlante/espansione/canon/*.jsonl'):
        for l in open(f):
            if '"id": "%s"' % i in l:
                r = json.loads(l)
                if r.get('id') == i: return r
    return None
def titoli_opere(app):
    T = {}
    for v in app.values():
        for a in v: T.setdefault(a[0], a[1])
    return T
def dirette(ov, app):
    """AT1.3d - apparizioni di una squadra da FONTE DIRETTA gia' presente nel database: l'elenco `apparizioni_narrativa` della voce MCU Wiki della squadra (fatti, CC BY-SA 3.0).
    Abbinamento titolo->opera dell'app: uguaglianza normalizzata; in sua assenza, il titolo dell'app che inizia col titolo della fonte (es. «I Am Groot» -> «I Am Groot shorts»), dichiarato."""
    out = {}; T = titoli_opere(app)
    for org, cfg in (ov.get('dirette') or {}).items():
        r = canon_rec(org); src = ((r or {}).get('fatti') or {}).get(cfg['campo']) or []
        righe = {}
        for t in src:
            n = re.sub(r'^the ', '', nn(t)); ex = [k for k, v in T.items() if re.sub(r'^the ', '', nn(v)) == n]
            pre = [] if ex else [k for k, v in T.items() if re.sub(r'^the ', '', nn(v)).startswith(n + ' ')]
            nota = "Fonte diretta della squadra: elenco apparizioni della voce MCU Wiki (fatti, CC BY-SA 3.0)."
            if '(photo)' in t.lower(): nota += " Nella fonte e' indicata come apparizione in fotografia."
            if pre: nota += " Titolo della fonte: «%s» (abbinato per inizio titolo)." % t
            for k in (ex or pre[:1]): righe.setdefault(k, [k, T[k], nota])
        out[org] = [righe[k] for k in sorted(righe)]
    return out
def derivate(ov, app):
    """Apparizioni di una squadra dedotte SOLO da fatti documentati: l'opera porta il nome della squadra nel titolo e vi compare almeno un'identità membro con quell'apparizione. Mai aggiunte opere senza questo doppio riscontro."""
    out = {}
    for org, cfg in (ov.get('derivate') or {}).items():
        gia = {a[0] for a in app.get(org, [])} | {a[0] for a in ov['app'].get(org, [])}; righe = {}
        for m in cfg['membri']:
            for a in app.get(m, []):
                if cfg['titolo'].lower() in (a[1] or '').lower() and a[0] not in gia: righe.setdefault(a[0], [a[0], a[1], '', []])[3].append(m)
        out[org] = [[n, t, 'Dedotta dal titolo e dalle apparizioni documentate dei membri (%d): non da una fonte propria della squadra.' % len(ms)] for n, t, _, ms in sorted(righe.values())]
    return out
def costruisci():
    ov, ids = carica()
    fam, dubbi = famiglie(ids, set(ov['alias']))
    for k in ov['hub']: fam.pop(k, None)
    fam.pop('hubf-kang', None)
    hub = dict(fam); hub.update(ov['hub'])
    appfin = {k: list(v) for k, v in ov['app'].items()}
    app = app_shard(); dd = dirette(ov, app)
    for k, v in dd.items():
        gia = {a[0] for a in appfin.get(k, [])} | {a[0] for a in app.get(k, [])}; appfin[k] = appfin.get(k, []) + [a for a in v if a[0] not in gia]
    ov2 = json.loads(json.dumps(ov)); ov2['app'] = {k: list(v) + dd.get(k, []) for k, v in ov['app'].items()}
    for k in dd: ov2['app'].setdefault(k, list(dd[k]))
    for k, v in derivate(ov2, app).items(): appfin[k] = appfin.get(k, []) + v
    campi = json.loads(json.dumps(ov['campi']))
    for i, d in (ov.get('ospiti') or {}).items(): campi.setdefault(i, {})['ospite'] = ' '.join('N°%s — %s.' % (n, t) for n, t in sorted(d.items()))
    return {'v': 1, 'alias': ov['alias'], 'tipo': ov['tipo'], 'campi': campi, 'nome': ov['nome'], 'app': appfin, 'hub': hub, 'omonimie_escluse': dubbi}, ids, ov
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
