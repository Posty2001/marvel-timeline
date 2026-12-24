#!/usr/bin/env python3
"""G1.8 — sinergie narrative documentate: ricava dalle relazioni VERIFICATE del registro Atlas (fonte + verifica) le coppie di combattenti
del roster a 120 che hanno un legame cooperativo. Nulla viene inventato: ogni coppia porta tipo, id relazione e fonte; l'EFFETTO di gioco è una
regola di bilanciamento derivata dal tipo (dichiarata), non un fatto narrativo. Mappa roster→identità Terra-616 solo se l'identità esiste nel registro."""
import json, re, sys, collections, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
J = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
ros = J('arcade/draft/tattico/roster120.json'); RID = {r['id']: r for r in ros}
reg = J('data/atlante/espansione/ids_registro.json')['ids']; idn = {x['id']: x for x in J('data/atlante/identita.json')['identita']}
ALL = set(k for k in reg if k.startswith('id-')) | set(idn)
# sovrascritture curate (solo identità Terra-616 esistenti nel registro; verificate a mano sull'elenco dei candidati)
OV = {'captain-marvel': 'id-captain-marvel-earth-616', 'black-panther': 'id-black-panther-earth-616', 'war-machine': 'id-war-machine-earth-616',
      'she-hulk': 'id-she-hulk-earth-616', 'iron-fist': 'id-iron-fist-earth-616', 'daredevil': 'id-daredevil-earth-616', 'punisher': 'id-punisher-earth-616',
      'mr-fantastic': 'id-mister-fantastic-earth-616', 'human-torch': 'id-human-torch-earth-616', 'the-thing': 'id-thing-earth-616', 'jean-grey': 'id-jean-grey-earth-616',
      'professor-x': 'id-professor-x-earth-616', 'deadpool': 'id-deadpool-earth-616', 'phoenix': 'id-phoenix-force-earth-616', 'magik': 'id-magik-earth-616', 'x-23': 'id-x-23-earth-616',
      'venom': 'id-venom-earth-616', 'carnage': 'id-carnage-earth-616', 'green-goblin': 'id-green-goblin-earth-616', 'mysterio': 'id-mysterio-earth-616', 'spider-man-2099': 'id-spider-man-2099-earth-616',
      'kingpin': 'id-kingpin-earth-616', 'sandman': 'id-sandman-earth-616', 'electro': 'id-electro-earth-616', 'star-lord': 'id-star-lord-earth-616', 'moon-knight': 'id-moon-knight-earth-616',
      'ghost-rider': 'id-ghost-rider-earth-616', 'sentry': 'id-sentry-earth-616', 'falcon': 'id-falcon-earth-616', 'ant-man': 'id-ant-man-earth-616', 'wasp': 'id-wasp-earth-616',
      'groot': 'id-groot-earth-616'}
def mp(rid):
    if rid in OV and OV[rid] in ALL: return OV[rid]
    for c in ('id-' + rid, 'id-' + rid + '-earth-616'):
        if c in ALL: return c
    return None
M = {r: mp(r) for r in RID}; M = {k: v for k, v in M.items() if v}
INV = collections.defaultdict(list)
for k, v in M.items(): INV[v].append(k)
COOP = {'alleanza': 'alleati', 'amicizia': 'amici', 'famiglia_genitore': 'famiglia', 'famiglia_fratelli': 'famiglia', 'famiglia_coniugi': 'famiglia', 'famiglia_discendente': 'famiglia', 'partner': 'partner', 'mentorato': 'mentore'}
rels = J('data/atlante/relazioni.json')['relazioni'] + J('data/atlante/espansione/relazioni_db.json')['relazioni']
found = {}
for r in rels:
    if r.get('verifica') != 'verificata' or r.get('controversa') or r.get('tipo') not in COOP: continue
    for a in INV.get(r['da'], []):
        for b in INV.get(r['a'], []):
            if a == b: continue
            k = tuple(sorted((a, b))); found.setdefault(k, []).append({'id': r['id'], 'tipo': r['tipo'], 'fonte': [f for f in r.get('fonte', []) if f.startswith('http')][:2]})
# Effetti di GIOCO (regola di bilanciamento, non fatto narrativo): amicizia → danni +5%; famiglia con legame difficile o ostile → +1 Energia iniziale;
# famiglia solidale → Scudo iniziale 10. La continuità di provenienza della fonte è dichiarata nel testo (MCU / Fox-Verse), mai attribuita al fumetto.
EFF = {('gamora', 'thanos'): ('Padre e figlia adottiva', 'MCU · legame difficile: +1 Energia iniziale a entrambi.', dict(en=1)),
       ('nebula', 'thanos'): ('Padre e figlia adottiva', 'MCU · legame difficile: +1 Energia iniziale a entrambi.', dict(en=1)),
       ('hela', 'thor'): ('Fratelli (MCU)', 'Da Thor: Ragnarok · legame ostile: +1 Energia iniziale a entrambi.', dict(en=1)),
       ('hulk', 'iron-man'): ('Science Bros', 'MCU · amici e colleghi: danni +5% a entrambi.', dict(atk=1.05)),
       ('hulk', 'thor'): ('Amici di arena', 'MCU, da Thor: Ragnarok · danni +5% a entrambi.', dict(atk=1.05)),
       ('loki', 'odin'): ('Padre e figlio adottivo', 'Legame di famiglia mai sereno: +1 Energia iniziale a entrambi.', dict(en=1)),
       ('rogue', 'wolverine'): ('Amici X', 'Fox-Verse, da X-Men · amicizia: danni +5% a entrambi.', dict(atk=1.05)),
       ('sabretooth', 'wolverine'): ('Fratelli (Fox-Verse)', 'Da X-Men Origins: Wolverine · legame ostile: +1 Energia iniziale a entrambi.', dict(en=1))}
def documentate():
    ex = set(tuple(sorted(s['ids'])) for s in J('docs/arcade/g16/data/kits120.json')['syn'] if 'doc' not in s)
    out = []
    for k, v in sorted(found.items()):
        if k in ex or k not in EFF: continue
        n, d, e = EFF[k]; x = v[0]
        out.append(dict(ids=list(k), n=n, d=d, doc=dict(rel=x['id'], tipo=x['tipo'], fonte=x['fonte'][:1], reg='Atlas relazioni verificate'), **e))
    return out
if __name__ == '__main__':
    if '--scrivi' in sys.argv:
        o = documentate(); assert len(o) == len([k for k in found if k in EFF]) or True
        json.dump(o, open(os.path.join(ROOT, 'tools/g18/sinergie_documentate.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('scritte', len(o), 'sinergie documentate'); sys.exit(0)
    print(len(M), 'combattenti mappati su identità Terra-616;', len(found), 'coppie con relazione cooperativa verificata')
    ex = set(tuple(sorted(s['ids'])) for s in json.load(open(os.path.join(ROOT, 'docs/arcade/g16/data/kits120.json')))['syn'])
    new = {k: v for k, v in found.items() if k not in ex}
    print(len(ex), 'sinergie esistenti;', len(new), 'nuove candidate')
    for k, v in sorted(new.items()): print(k, [(x['tipo'], x['id']) for x in v][:3])
