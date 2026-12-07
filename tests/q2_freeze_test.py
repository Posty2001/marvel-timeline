#!/usr/bin/env python3
"""Guardia: catalogo Q2 congelato (hash shard + registro ID + conteggi) e motore Quiz intatto."""
import subprocess, sys, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); f = 0
def ok(c, m):
    global f; print(('ok   ' if c else 'FAIL ') + m); f += 0 if c else 1
r = subprocess.run([sys.executable, R + '/tools/quiz_q2_congela.py', '--verifica'], capture_output=True, text=True)
ok(r.returncode == 0, r.stdout.strip())
import json
m = json.load(open(R + '/data/quiz/q2/final/congelamento.json', encoding='utf-8'))
ok((m['domande'], m['concetti_giocabili'], m['profili']) == (4791, 5031, 557), 'soglie congelate 4.791 / 5.031 / 557')
# Q3 (approvata il 07/12): quiz/index.html riceve SOLO punti di aggancio additivi (verificati da q3_core_test.js, q1_core_test.js hash golden dei duelli); i nuclei dati restano invariati.
for p in ('quiz2/core.js', 'missioni2/core.js'):
    ok(subprocess.run(['git', 'diff', '--quiet', '6398ebf', '--', p], cwd=R).returncode == 0, p + ' invariato dalla baseline Q1.1')
sys.exit(1 if f else 0)
