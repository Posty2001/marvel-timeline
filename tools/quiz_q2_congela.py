#!/usr/bin/env python3
"""Q2 — congelamento del catalogo (manifest con hash). Il catalogo Q2 è FERMO: ogni modifica passa dalla manutenzione incrementale
(docs/QUIZ_Q2_MANUTENZIONE_INCREMENTALE.md) e ri-congela con --scrivi registrando motivo e data nel registro `storia`.
Uso: python3 tools/quiz_q2_congela.py --verifica | --scrivi "motivo"   (ID mai riutilizzati; riduzioni solo via RITIRA con motivo)."""
import json, glob, hashlib, os, sys, datetime
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); M = R + '/data/quiz/q2/final/congelamento.json'
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def stato():
    sh = {os.path.basename(f): sha(f) for f in sorted(glob.glob(R + '/quiz2/data/q2/*.json'))}
    qs = []
    for f in glob.glob(R + '/quiz2/data/q2/[A-Z]*.json'):
        if not f.endswith('profili.json'): qs += json.load(open(f, encoding='utf-8'))['q']
    c = json.load(open(R + '/data/quiz/q2/concetti.json', encoding='utf-8'))
    reg = json.load(open(R + '/data/quiz/q2/registro_id.json', encoding='utf-8'))
    return dict(shard=sh, domande=len(qs), concetti_giocabili=c['giocabili_distinti'], profili=c['profili_catalogo'],
                registro_id=sha(R + '/data/quiz/q2/registro_id.json'), id_emessi=len(reg), ids_attivi=sorted(q['id'] for q in qs))
def main():
    s = stato()
    if '--scrivi' in sys.argv:
        mot = sys.argv[sys.argv.index('--scrivi') + 1] if len(sys.argv) > sys.argv.index('--scrivi') + 1 else 'congelamento'
        old = json.load(open(M, encoding='utf-8')) if os.path.exists(M) else {'storia': []}
        s['ids_attivi_sha'] = hashlib.sha256('\n'.join(s.pop('ids_attivi')).encode()).hexdigest()
        s['storia'] = old.get('storia', []) + [dict(data=datetime.date.today().isoformat(), motivo=mot, domande=s['domande'], concetti_giocabili=s['concetti_giocabili'], profili=s['profili'])]
        s['regola'] = 'catalogo congelato: modifiche solo via manutenzione incrementale; ID immutabili; nessuna riduzione senza RITIRA motivato'
        json.dump(s, open(M, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('congelato', s['domande'], s['concetti_giocabili'], s['profili']); return 0
    f = json.load(open(M, encoding='utf-8')); err = []
    if s['shard'] != f['shard']: err += ['shard modificati: ' + ', '.join(k for k in set(s['shard']) | set(f['shard']) if s['shard'].get(k) != f['shard'].get(k))]
    if s['registro_id'] != f['registro_id']: err.append('registro_id modificato')
    for k in ('domande', 'concetti_giocabili', 'profili'):
        if s[k] != f[k]: err.append('%s %s != %s' % (k, s[k], f[k]))
    print('FAIL ' + '; '.join(err) if err else 'ok congelamento: %d domande, %d concetti giocabili, %d profili, hash coerenti' % (s['domande'], s['concetti_giocabili'], s['profili']))
    return 1 if err else 0
sys.exit(main())
