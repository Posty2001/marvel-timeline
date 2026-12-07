#!/usr/bin/env python3
"""R31 – riconciliazione domande emesse/ritirate/attive tra i commit di fine ciclo (registro ID append-only) e stati di verifica attivi.
Uso: python3 tools/quiz_r31_riconcilia.py > data/quiz/q2/r31/riconciliazione.tsv"""
import json, subprocess, collections, glob, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CM = [('R27', '13c3563'), ('R28', '0e3b952'), ('R29', '041bc28'), ('R30', '4fc7b05'), ('R31 (working tree)', None)]
def reg(c):
    if c is None: return json.load(open(R + '/data/quiz/q2/registro_id.json', encoding='utf-8'))
    return json.loads(subprocess.check_output(['git', '-C', R, 'show', '%s:data/quiz/q2/registro_id.json' % c]))
prev = None
print('ciclo\tcommit\temessi_cumulati\tattive\tritirate\temessi_nel_ciclo\tritirate_nel_ciclo')
for n, c in CM:
    r = reg(c); att = sum(1 for v in r.values() if v['stato'] == 'attiva'); ret = len(r) - att
    ne = len(r) - (len(prev) if prev else 0); nr = ret - (sum(1 for v in prev.values() if v['stato'] != 'attiva') if prev else 0)
    print('%s\t%s\t%d\t%d\t%d\t%s\t%s' % (n, c or '-', len(r), att, ret, ne if prev else '-', nr if prev else '-')); prev = r
st = collections.Counter(); 
for f in glob.glob(R + '/quiz2/data/q2/*.json'):
    x = json.load(open(f, encoding='utf-8'))
    if isinstance(x, dict):
        for q in x.get('q', []): st[q['q2']['vf']] += 1
print('# stati di verifica sulle domande attive (somma = attive): ' + ', '.join('%s %d' % kv for kv in sorted(st.items())) + ' = %d' % sum(st.values()))
