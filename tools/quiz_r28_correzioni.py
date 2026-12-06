#!/usr/bin/env python3
"""R28 – ripunta i riferimenti Blade_(disambiguation) ai film pertinenti (idempotente).
Uso: python3 tools/quiz_r28_correzioni.py [--scrivi]. Nessun nuovo stato promosso."""
import sys, json, re
D = 'data/quiz/q2/'
PAG = {'Blade II': ('Blade_II', 1386661138), 'Blade: Trinity': ('Blade:_Trinity', 1388576276)}
DEMOTE = {'c9-bl-ii-nyssa-fine'}          # nessun passo trovato nella pagina
PARZIALE = {'c9-bl-ii-origine-reaper'}    # passo solo parziale
scrivi = '--scrivi' in sys.argv
rows = [l.rstrip('\n').split('\t') for l in open(D+'r28/r28_blade_passi.tsv', encoding='utf-8') if not l.startswith('#')]
byk = {r[0]: r for r in rows}
out, ch, seen = [], 0, set()
for l in open(D+'verifiche_w3q.tsv', encoding='utf-8'):
    f = l.rstrip('\n').split('¦')
    if len(f) >= 3 and 'Blade_(disambiguation)' in f[2] and f[0] in byk:
        seen.add(f[0])
        if f[0] in DEMOTE:
            f[1] = 'indicata'; f[2] = ''
        else:
            t, o = PAG[byk[f[0]][1]]
            f[2] = f'https://en.wikipedia.org/w/index.php?title={t}&oldid={o}'
        ch += 1
        l = '¦'.join(f) + '\n'
    out.append(l)
fr = json.load(open(D+'fonti_rev.json', encoding='utf-8'))
bl = [p for p in fr.get('BL', []) if 'disambiguation' not in p['titolo']]
if scrivi:
    open(D+'verifiche_w3q.tsv', 'w', encoding='utf-8').writelines(out)
    fr['BL'] = bl
    json.dump(fr, open(D+'fonti_rev.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    with open(D+'r28/r28_blade_giudizi.tsv', 'w', encoding='utf-8') as g:
        g.write('# chiave\tpagina\tgiudizio\tnota (giudizio lessicale di un solo lettore; non è verifica indipendente)\n')
        for k, r in byk.items():
            sc = int(r[3])
            if k in DEMOTE: j, n = 'non-confermata', 'nessun passo: scesa a indicata'
            elif k in PARZIALE: j, n = 'parziale', 'passo solo parziale: stato invariato, da rivedere'
            elif sc >= 4: j, n = 'confermata-lessicale', 'passo con corrispondenze multiple'
            else: j, n = 'debole', 'corrispondenza minima: da rileggere'
            g.write(f'{k}\t{r[1]}\t{j}\t{n}\n')
print('ripuntate', ch, 'righe; chiavi trovate', len(seen), 'su', len(byk), '; mancanti:', sorted(set(byk)-seen))
