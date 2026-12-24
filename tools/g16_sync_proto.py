#!/usr/bin/env python3
"""G1.6 — sincronizza il prototipo «Scontro tattico» (arcade/draft/tattico/) dalle sorgenti di sviluppo in docs/arcade/g16/.
Copia combat.js e il componente carta; genera roster12.json (12 combattenti, statistiche G1.5 INVARIATE). Nessuna immagine nuova."""
import json, shutil, sys, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
G = R / 'docs/arcade/g16'; D = R / 'arcade/draft/tattico'
IDS = "spider-man-peter-parker hulk iron-man thor captain-america doctor-doom magneto doctor-strange thanos knull galactus deadpool".split()
def main():
    ro = {r['id']: r for r in json.load(open(G / 'data/roster_g15.json'))}
    out = []
    for i in IDS:
        r = ro[i]; out.append({k: r[k] for k in ('id', 'name', 'group', 'universe', 'stats', 'power', 'tier', 'cls', 'clsName', 'ideal', 'ab', 'abDesc')})
    D.mkdir(parents=True, exist_ok=True)
    (D / 'roster12.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
    shutil.copy(G / 'combat/combat.js', D / 'combat.js'); shutil.copy(G / 'cards/tva-card.js', D / 'tva-card.js'); shutil.copy(G / 'cards/tva-card.css', D / 'tva-card.css')
    for i in IDS:
        if not (R / 'arcade/assets/draft_portraits' / (i + '.webp')).exists(): sys.exit('ritratto mancante ' + i)
    print('ok: 12 combattenti, file copiati in', D.relative_to(R))
main()
