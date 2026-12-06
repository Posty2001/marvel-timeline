#!/usr/bin/env python3
"""Q2 R25 — integrazione controllata delle proposte R21 (partizione R25: 79 Q/EX + 4 OPZ). Mai import cieco:
confronta ogni proposta con lo stato corrente, salta le identiche, applica le MODIFICHE dichiarate in MOD, registra l'esito per chiave
in data/quiz/q2/r25_esiti.tsv e aggiunge a revisioni.tsv (append-only). Uso: --scrivi (altrimenti simulazione)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from quiz_q2_similarita import load
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R + '/data/quiz/q2'; S = '¦'
PAK = sys.argv[sys.argv.index('--pacchetto') + 1] if '--pacchetto' in sys.argv else '/tmp/r25'
# modifiche motivate rispetto alla proposta (passo fonte letto in quiz-raw, non estratto come fonte indipendente)
MOD = {('c9-bl-ii-scud-familiare', 'OPZ'): (S.join(['c9-bl-ii-scud-familiare', 'OPZ', 'È un suo familiare, un umano al servizio di Damaskinos', 'È un figlio di Damaskinos', 'È un Reaper infiltrato', 'È un cacciatore di vampiri indipendente']),
    'BL «Blade II»: Scud si rivela «one of Damaskinos familiars»; il cast definisce il familiar «human agent»: mantenuto il termine della fonte accanto alla parafrasi')}
SOSPESE = [l.split(S)[0] for l in open(PAK + '/01_editoriale/sospese_R12.tsv', encoding='utf-8') if S in l] + \
          [l.split('\t')[0] for l in list(open(PAK + '/01_editoriale/sospese_risposta_R21.tsv', encoding='utf-8'))[1:]]
by = {x['q2']['cn']: x for x in load()}
ops = [l.rstrip('\n').split(S) for f in ('R25_Q_EX_candidate.tsv', 'R25_OPZ_da_validare.tsv') for l in open(PAK + '/01_editoriale/' + f, encoding='utf-8') if l.strip()]
out, esiti = [], []
for o in ops:
    k, t = o[0], o[1]; x = by.get(k)
    if k in SOSPESE: esiti.append((k, t, 'sospesa', 'nelle sospensioni storiche')); continue
    if not x: esiti.append((k, t, 'conflitto', 'chiave assente dal catalogo')); continue
    if (k, t) in MOD: out.append(MOD[(k, t)][0]); esiti.append((k, t, 'applicata con modifica', MOD[(k, t)][1])); continue
    if t == 'Q':
        if o[2].strip() == x['q'].strip(): esiti.append((k, t, 'già presente', 'testo identico al catalogo')); continue
        if not 10 <= len(o[2]) <= 300: esiti.append((k, t, 'conflitto', 'lunghezza non valida')); continue
    elif t == 'EX':
        if o[2].strip() == (x.get('ex') or '').strip(): esiti.append((k, t, 'già presente', 'testo identico al catalogo')); continue
        if not 10 <= len(o[2]) <= 400: esiti.append((k, t, 'conflitto', 'lunghezza non valida')); continue
    elif t == 'OPZ':
        if o[2:6] == x['opts']: esiti.append((k, t, 'già presente', 'opzioni identiche')); continue
        if len(set(o[2:6])) != 4 or any(len(v) > 120 for v in o[2:6]): esiti.append((k, t, 'conflitto', 'opzioni duplicate o > 120')); continue
    out.append(S.join(o)); esiti.append((k, t, 'applicata', ''))
from collections import Counter
print(Counter(e[2] for e in esiti))
if '--scrivi' in sys.argv:
    cur = set(open(D + '/revisioni.tsv', encoding='utf-8').read().split('\n'))
    new = [l for l in out if l not in cur]
    if new: open(D + '/revisioni.tsv', 'a', encoding='utf-8').write('# R25 (06/12): proposte R21 validate una per una (Q/EX/OPZ)\n' + '\n'.join(new) + '\n')
    with open(D + '/r25_esiti.tsv', 'w', encoding='utf-8') as f:
        f.write('# chiave¦operazione¦esito¦nota\n'); f.writelines(S.join(e) + '\n' for e in esiti)
    print('scritte', len(new))
