#!/usr/bin/env python3
"""G1.7 — genera data/kits120.json dai sorgenti (kit, sinergie, dossier). Verifica copertura sui 120 del roster."""
import json, sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent; R = HERE.parent.parent; sys.path.insert(0, str(HERE.parent))
from g17 import kits_a, kits_b, kits_c, kits_d, syn, pilots
PIL = "spider-man-peter-parker hulk iron-man thor captain-america doctor-doom magneto doctor-strange thanos knull galactus deadpool".split()
def main():
    ro = [r['id'] for r in json.load(open(R / 'docs/arcade/g16/data/roster_g15.json'))]
    kits = {}
    for m in (kits_a, kits_b, kits_c, kits_d):
        for i, v in m.K.items():
            assert i not in kits, 'duplicato ' + i; kits[i] = v
    miss = [i for i in ro if i not in kits and i not in PIL]; extra = [i for i in kits if i not in ro or i in PIL]
    assert not miss and not extra, (miss, extra)
    assert set(pilots.P) == set(PIL)
    ids = set(ro)
    for sy in syn.SYNERGIES:
        assert all(i in ids for i in sy['ids']), sy
    costadj = json.load(open(HERE / 'costadj.json')) if (HERE / 'costadj.json').exists() else {}
    out = dict(rev='4.1.0', kits=kits, pilots=pilots.P, syn=syn.SYNERGIES, costadj=costadj)
    (R / 'docs/arcade/g16/data/kits120.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
    print('ok: %d kit, %d dossier pilota, %d sinergie, %d aggiustamenti di costo' % (len(kits), len(pilots.P), len(syn.SYNERGIES), len(costadj)))
main()
