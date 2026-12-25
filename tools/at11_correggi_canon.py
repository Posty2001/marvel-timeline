#!/usr/bin/env python3
"""AT1.1 — Integrita' del database: separazione delle continuita' nei record canonici con lo STESSO ID.

Problema (causa radice): la stessa entita' Wikidata compare in ondate diverse (film MCU/Fox/serie, animazione, fumetti 616) con lo stesso ID.
Il runtime deduplica per ID e UNISCE interpreti/alias/fatti di continuita' diverse: un personaggio dei fumetti (Terra-616) riceveva
gli attori del Fox-Verse, o viceversa (es. Quicksilver = Evan Peters + Wikidata dei fumetti + Terra-616).

Regola (deterministica, nessun dato inventato):
  1. Conflitto = tipo 'identita' con >= 2 universi non nulli per lo stesso ID nei file canonici di ondata.
  2. Identita' primaria: l'universo del record dei fumetti (ondate W5/W6) se esiste; altrimenti il record con universo piu' antico. L'ID NON cambia.
  3. I record di un ALTRO universo diventano varianti: tipo 'variante', ID 'var-<nome>-<suffisso universo>', variante_di = ID primario,
     stato 'documentata-fonte-singola' (mai XP/completamenti, sempre dichiarata non verificata in modo indipendente). Mantengono interpreti, gruppi, fatti e fonti del proprio record.
  4. Se nello STESSO universo esiste gia' un'identita' con interprete in comune e >= 2 token di nome in comune, il record e' un duplicato: confluisce come alias (mai due voci).
  5. Gli interpreti dei record dei fumetti e dei record senza universo (liste a livello di voce Wikidata, valide per tutte le trasposizioni) NON restano sulla voce primaria dei fumetti.
Uso: python3 tools/at11_correggi_canon.py [--scrivi] [--json PERCORSO]   (senza --scrivi: simulazione, nessun file toccato; idempotente)."""
import json, re, sys, glob, pathlib, collections
R = pathlib.Path(__file__).resolve().parent.parent
CANON = R / 'data/atlante/espansione/canon'
COMICS_WAVES = ('w5', 'w6')


def stem(f): return pathlib.Path(f).stem
def onda(f): return stem(f).split('_')[0]
def toks(s): return {t for t in re.split(r'[^a-z0-9]+', (s or '').lower()) if len(t) > 2}


def carica():
    out = []
    for f in sorted(CANON.glob('w*_*.jsonl')):
        if 'arricchimenti' in f.name: continue
        rows = [json.loads(l) for l in f.read_text().splitlines() if l.strip()]
        out.append((f, rows))
    return out


def sfx(u):
    s = u[4:] if u.startswith('uni-') else u
    m = re.match(r'earth-\d+-(.+)$', s)
    return m.group(1) if m else s


def etichetta(nome_uni):
    e = (nome_uni or '').split('— ')[-1]
    return re.sub(r'\s*\(([^)]*)\)', r' \1', e).strip()


def analizza():
    files = carica()
    uni = {}
    for f in sorted(CANON.glob('*.jsonl')):
        for l in f.read_text().splitlines():
            if l.strip():
                r = json.loads(l)
                if r.get('tipo') == 'universo': uni[r['id']] = r['nome']
    by = collections.defaultdict(list)
    for f, rows in files:
        for i, r in enumerate(rows): by[r['id']].append((f, i, r))
    esistenti = set(by)
    conflitti = {}
    for k, v in by.items():
        if v[0][2].get('tipo') != 'identita' and not any(r.get('tipo') == 'identita' for _, _, r in v): continue
        us = {r.get('universo') for _, _, r in v if r.get('universo')}
        if len(us) > 1: conflitti[k] = v
    # candidati duplicato: identita' di altri ID nello stesso universo
    per_uni = collections.defaultdict(list)
    for k, v in by.items():
        if k in conflitti: continue
        r = v[0][2]
        if r.get('tipo') == 'identita' and r.get('universo'): per_uni[r['universo']].append(r)
    piano = []
    for k, v in sorted(conflitti.items()):
        com = [x for x in v if onda(x[0]) in COMICS_WAVES and x[2].get('universo')]
        if com: P = com[0][2]['universo']
        else:
            P = next(x[2]['universo'] for x in v if x[2].get('universo'))
        owner = {}
        for f, i, r in v:
            if r.get('universo') and onda(f.name) not in COMICS_WAVES:
                for a in r.get('interpreti') or []: owner.setdefault(a, r['universo'])
        var = collections.OrderedDict()
        for f, i, r in v:
            u = r.get('universo')
            if u and u != P: var.setdefault(u, []).append((f, i, r))
        voci = []
        for u, rr in var.items():
            nomi = toks(rr[0][2]['nome']) | set().union(*[toks(a) for x in rr for a in x[2].get('alias', [])])
            ips = {a for x in rr for a in (x[2].get('interpreti') or []) if owner.get(a) == u}
            dup = [c for c in per_uni.get(u, []) if (set(c.get('interpreti') or []) & ips) and len((nomi & (toks(c['nome']) | set().union(*[toks(a) for a in c.get('alias', [])]))) ) >= 2]
            nome_u = etichetta(uni.get(u, u))
            core = re.sub(r'^(id|cos)-', '', k)
            voci.append({'universo': u, 'righe': [(str(x[0].name), x[1]) for x in rr], 'dup': [d['id'] for d in dup],
                         'nuovo_id': 'var-%s-%s' % (core, sfx(u)), 'nome': '%s (%s)' % (v[0][2]['nome'], nome_u), 'interpreti': sorted(ips)})
        piano.append({'id': k, 'primario': P, 'da_fumetti': bool(com), 'varianti': voci, 'righe_totali': len(v), 'proprietari': owner})
    return files, by, conflitti, piano, uni


def applica(files, by, piano, uni):
    mod = collections.defaultdict(dict)       # (file) -> {indice: nuova riga o None}
    extra = collections.defaultdict(list)     # file -> righe aggiunte
    log = []
    for p in piano:
        k = p['id']; v = by[k]
        # interpreti: restano solo sui record di ondata cinema/serie/animazione con universo (valido per quella continuita')
        tutti_ip = set()
        for f, i, r in v: tutti_ip |= set(r.get('interpreti') or [])
        tenuti = set()
        for var in p['varianti']: tenuti |= set(var['interpreti'])
        own = p['proprietari']
        for f, i, r in v:
            u = r.get('universo')
            if u == p['primario'] and onda(f.name) not in COMICS_WAVES and u:
                keep = [a for a in (r.get('interpreti') or []) if own.get(a) == u]
                tenuti |= set(keep)
                if keep != (r.get('interpreti') or []):
                    nr = dict(r); nr['interpreti'] = keep; mod[f][i] = nr
        persi = tutti_ip - tenuti
        for var in p['varianti']:
            rr = [x for x in v if x[2].get('universo') == var['universo']]
            base = dict(rr[0][2])
            if var['dup']:
                dest = var['dup'][0]
                log.append({'id': k, 'azione': 'duplicato-confluito', 'in': dest, 'universo': var['universo']})
                for f, i, r in rr: mod[f][i] = None
                # alias sul record esistente
                for f2, rows2 in files:
                    for j, r2 in enumerate(rows2):
                        if r2['id'] == dest and k != dest:
                            al = set(r2.get('alias', [])); al.add(v[0][2]['nome']); r2['alias'] = sorted(al); mod[f2].setdefault(j, r2)
                continue
            nr = dict(base)
            nr.update({'id': var['nuovo_id'], 'tipo': 'variante', 'nome': var['nome'], 'variante_di': k, 'livello': 'C', 'stato_verifica': 'documentata-fonte-singola',
                       'continuita_nota': 'Attribuzione alla continuità «%s» dal record cinematografico/televisivo/animato della stessa voce Wikidata del personaggio; non verificata da una seconda fonte indipendente; non conta per progressione e completamenti.' % etichetta(uni.get(var['universo'], var['universo'])),
                       'alias': sorted(set(base.get('alias', [])) | {v[0][2]['nome']}), 'interpreti': var['interpreti'], 'origine': base.get('origine', 'AT1.1')})
            nr['gruppi'] = sorted(set(sum([x[2].get('gruppi', []) for x in rr], [])))
            for key in ('categorie', 'wikipedia'):
                pass
            f0, i0 = rr[0][0], rr[0][1]
            mod[f0][i0] = nr
            for f, i, r in rr[1:]: mod[f][i] = None
            log.append({'id': k, 'azione': 'variante', 'nuovo_id': var['nuovo_id'], 'universo': var['universo'], 'interpreti': var['interpreti']})
        # pulizia interpreti sul primario / record senza universo / fumetti
        for f, i, r in v:
            u = r.get('universo')
            if i in mod[f] or f in ():
                continue
            if r.get('interpreti') and (u is None or onda(f.name) in COMICS_WAVES):
                nr = dict(r); nr['interpreti'] = []
                mod[f][i] = nr
                log.append({'id': k, 'azione': 'interpreti-rimossi-da-record-di-voce', 'file': f.name, 'interpreti': r['interpreti']})
        if persi - set(sum([[a for a in e.get('interpreti', [])] for e in log if e.get('id') == k and e.get('azione') == 'variante'], [])):
            log.append({'id': k, 'azione': 'ATTENZIONE-interpreti-non-ricollocati', 'interpreti': sorted(persi)})
    return mod, log


def scrivi(files, mod):
    n = 0
    for f, rows in files:
        if f not in mod and not any(f == k for k in mod): continue
        m = mod.get(f)
        if not m: continue
        out = []
        for i, r in enumerate(rows):
            if i in m:
                if m[i] is None: continue
                out.append(m[i])
            else: out.append(r)
        f.write_text('\n'.join(json.dumps(r, ensure_ascii=False, sort_keys=True) for r in out) + '\n'); n += 1
    return n


def main():
    files, by, conflitti, piano, uni = analizza()
    mod, log = applica(files, by, piano, uni)
    nv = sum(1 for e in log if e['azione'] == 'variante'); nd = sum(1 for e in log if e['azione'] == 'duplicato-confluito')
    na = [e for e in log if e['azione'].startswith('ATTENZIONE')]
    print('conflitti identita (universi >=2): %d | varianti da creare: %d | duplicati confluiti: %d | interpreti non ricollocati: %d' % (len(piano), nv, nd, len(na)))
    if '--json' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--json') + 1]).write_text(json.dumps({'piano': piano, 'log': log}, ensure_ascii=False, indent=1))
    if '--scrivi' in sys.argv:
        print('file riscritti:', scrivi(files, mod))
        # registro append-only delle correzioni (ID primari corretti, varianti create, duplicati confluiti): serve a ponte Draft, audit e report
        reg_f = R / 'data/atlante/espansione/at11_registro.json'
        reg = json.loads(reg_f.read_text()) if reg_f.exists() else {'schema': 'at11/1', 'nota': 'Append-only. Correzioni AT1.1 di continuita\' sullo stesso ID.', 'voci': {}}
        for e in log:
            if e['azione'] == 'variante': reg['voci'].setdefault(e['id'], {}).setdefault('varianti', {})[e['nuovo_id']] = {'universo': e['universo'], 'interpreti': e['interpreti']}
            elif e['azione'] == 'duplicato-confluito': reg['voci'].setdefault(e['id'], {}).setdefault('confluiti', {})[e['in']] = e['universo']
        for p_ in piano: reg['voci'].setdefault(p_['id'], {})['universo_primario'] = p_['primario']
        reg_f.write_text(json.dumps(reg, ensure_ascii=False, indent=1, sort_keys=True) + '\n')
    return 0


if __name__ == '__main__': sys.exit(main())
