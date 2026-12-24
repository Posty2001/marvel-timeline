#!/usr/bin/env python3
"""G1.7 — sincronizza «Scontro tattico» (arcade/draft/tattico/) dalle sorgenti in docs/arcade/g16/.
Copia combat.js e il componente carta; genera roster120.json (TUTTI i 120 combattenti, statistiche G1.5 INVARIATE) e kits120.json (kit G1.7).
Il roster pilota a 12 resta in roster12.json solo per le prove storiche. Nessuna immagine nuova."""
import json, shutil, sys, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
G = R / 'docs/arcade/g16'; D = R / 'arcade/draft/tattico'
PILOTI = "spider-man-peter-parker hulk iron-man thor captain-america doctor-doom magneto doctor-strange thanos knull galactus deadpool".split()
KEYS = ('id', 'name', 'group', 'universe', 'stats', 'power', 'tier', 'cls', 'clsName', 'ideal', 'ab', 'abDesc')
def main():
    ro = json.load(open(G / 'data/roster_g15.json'))
    out = []
    for r in ro:
        o = {k: r[k] for k in KEYS}
        for k in ('version', 'base'):
            if r.get(k): o[k] = r[k]
        out.append(o)
        if not (R / 'arcade/assets/draft_portraits' / (r['id'] + '.webp')).exists(): sys.exit('ritratto mancante ' + r['id'])
    if len(out) != 120: sys.exit('attesi 120 combattenti, trovati %d' % len(out))
    D.mkdir(parents=True, exist_ok=True)
    (D / 'roster120.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
    by = {r['id']: r for r in out}
    (D / 'roster12.json').write_text(json.dumps([by[i] for i in PILOTI], ensure_ascii=False, indent=1))
    shutil.copy(G / 'data/kits120.json', D / 'kits120.json')
    shutil.copy(G / 'combat/combat.js', D / 'combat.js'); shutil.copy(G / 'cards/tva-card.js', D / 'tva-card.js'); shutil.copy(G / 'cards/tva-card.css', D / 'tva-card.css')
    print('ok: 120 combattenti + kit, file copiati in', D.relative_to(R))
main()
