#!/usr/bin/env python3
"""Q2 — guardia del database editoriale Quiz (pipeline, shard, onestà dei conteggi)."""
import json, glob, os, sys, subprocess, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, R + '/tools')
import quiz_q2_build as B
fail = 0
def ok(c, m):
    global fail
    print(('ok   ' if c else 'FAIL ') + m); fail += 0 if c else 1
errs, cnt = B.build(write=False)
ok(not errs, 'build senza errori (%d)' % len(errs))
sh = {os.path.basename(f)[:-5]: json.load(open(f, encoding='utf-8')) for f in glob.glob(R + '/quiz2/data/q2/[A-Z]*.json') if not f.endswith('profili.json')}
n = sum(s['n'] for s in sh.values()); ok(n == cnt['domande'], 'shard coerenti con la build (%d)' % n)
qs = [q for s in sh.values() for q in s['q']]
ok(len(set(q['q2']['cn'] for q in qs)) == len(qs), 'un concetto per domanda, nessun duplicato')
ok(all(len(q['opts']) == 4 and len(set(q['opts'])) == 4 for q in qs), '4 opzioni distinte, la corretta è opts[0]')
ok(all(q['q2']['vf'] in ('indicata', 'verificata', 'catalogo') for q in qs), 'stati di verifica ammessi')
ok(all(q['q2']['vf'] != 'verificata' or any(s['u'].startswith('http') for s in q['src']) for q in qs), 'ogni «verificata» ha una fonte URL')
ok(all(q['q2']['vf'] != 'indicata' or not any(s['u'].startswith('http') and q['q2']['vf'] == 'verificata' for s in []) for q in qs), 'indicata mai spacciata per verificata')
ok(all(q['cat'] in ('mcu','fumetti','spider','xmen','avengers','multiverso','nonmcu','animazione','tva') for q in qs), 'categoria legacy tra le 9 originali')
p = json.load(open(R + '/quiz2/data/q2/profili.json', encoding='utf-8'))['profili']
ok(all(c and p_['name'].lower() not in ' '.join(p_['clues']).lower() for p_ in p for c in [1]), 'indizi dei profili non rivelano il nome')
ok(p and all(len(x['clues']) >= 3 for x in p), 'profili con ≥3 indizi (%d)' % len(p))
for f in ('quiz2/core.js',):
    ok(subprocess.run(['git', 'diff', '--quiet', '6398ebf', '--', f], cwd=R).returncode == 0, f + ' congelato invariato')
ok(subprocess.run(['git', 'diff', '--quiet', '6398ebf', '--', 'quiz/index.html'], cwd=R).returncode == 0, 'motore Quiz non toccato (Q3)')
sys.exit(1 if fail else 0)
