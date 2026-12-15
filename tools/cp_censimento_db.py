#!/usr/bin/env python3
"""CP0 — censimento SOLA LETTURA dei dati DISTRIBUITI (runtime) vs canonici vs staging. Uso: python3 tools/cp_censimento_db.py [--json out]"""
import json, glob, collections, subprocess, sys, re
J = lambda p: json.load(open(p, encoding='utf-8'))
build = re.search(r'name="tva-build" content="([^"]+)"', open('index.html', encoding='utf-8').read(0 + 400000)).group(1)
ix = J('atlante2/data/index.json'); H = ix['voci']; dbm = J('atlante2/data/db/meta.json'); stub = J('atlante2/data/db/stub.json'); rel = J('atlante2/data/db/rel.json')
hc = collections.Counter(x['t'] + x['k'] for x in H)
canon = json.loads(subprocess.check_output([sys.executable, 'tools/db_conteggi.py']))
st = collections.Counter(); sn = 0
for f in glob.glob('data/atlante/espansione/staging/*.jsonl'):
    for l in open(f, encoding='utf-8'):
        if l.strip():
            try: x = json.loads(l)
            except Exception: continue
            sn += 1; st[x.get('tipo') or x.get('categoria') or 'n/d'] += 1
rs = J('data/atlante/relazioni.json')['conteggi']; rdb = canon['relazioni_db']
mm_core = len(J('miss-minutes/knowledge/core.json')['records']); mm_db = len(J('miss-minutes/knowledge/atlas_db.json')['records'])
qd = sum(len(J(f)['q']) for f in glob.glob('quiz2/data/q2/*.json') if 'q' in J(f)); qp = len(J('quiz2/data/q2/profili.json')['profili'])
tp = dbm['tipi']
out = {
 'build': build, 'metodo': 'lettura diretta dei file distribuiti (atlante2/data, miss-minutes/knowledge, quiz2/data/q2) + tools/db_conteggi.py (canon) + conteggio righe staging (solo repository)',
 'runtime': {'voci_totali': len(H) + dbm['nuove'], 'storiche_index': len(H), 'nuove_db': dbm['nuove'], 'arricchite': dbm['arricchite'],
   'storiche_per_tipo_kind': dict(hc), 'db_per_tipo': tp, 'persone_ui': hc['pi'] + hc['pc'] + hc['pv'] + tp['identita'] + tp['variante'] + tp['entita-cosmica'],
   'universi_ui': len(ix['meta']['universi']) + len(stub['uni']), 'universi_storici': len(ix['meta']['universi']), 'universi_db': len(stub['uni'])},
 'canonico': {'voci': canon['voci_canoniche'], 'per_categoria': canon['per_categoria'], 'per_livello': canon['per_livello'], 'stati': canon['stati_verifica']},
 'staging': {'righe_totali_non_deduplicate': sn, 'per_tipo': dict(st.most_common())},
 'relazioni': {'narrative_db': rdb['narrative'], 'verificate_db': rdb['verificate'], 'narrative_storiche': rs['per_classe']['narrativa'],
   'verificate_storiche_narrative': canon['relazioni_storiche']['narrative_verificate'], 'documentate_totali': rdb['narrative'] + rs['per_classe']['narrativa'],
   'verificate_totali': rdb['verificate'] + canon['relazioni_storiche']['narrative_verificate'], 'editoriali_escluse': rs['per_classe']['editoriale'], 'controparti': rs['per_classe']['controparte']},
 'miss_minutes': {'core': mm_core, 'atlas_db': mm_db, 'schede_totali': mm_core + mm_db},
 'quiz': {'domande': qd, 'profili': qp},
}
print(json.dumps(out, ensure_ascii=False, indent=1))
if '--json' in sys.argv: json.dump(out, open(sys.argv[sys.argv.index('--json') + 1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
