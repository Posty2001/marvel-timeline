#!/usr/bin/env python3
"""R28 – piano R24 a lotti documentati (SOLO pianificazione: nessuna domanda/fatto/profilo prodotto, nessuna fonte nuova).
Legge le quote R24 e il catalogo attuale; separa domande (quote) da concetti nuovi (deficit ricalcolato con concetti.json).
Uso: python3 tools/quiz_r28_piano_r24.py <cartella R25/04_espansione> [--scrivi]"""
import glob, json, os, sys, collections
a = [x for x in sys.argv[1:] if not x.startswith('--')]; EXP = a[0] if a else '/tmp/r25/04_espansione'
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, 'data/quiz/q2')
cnt = collections.Counter(); grp = {}
for f in glob.glob(os.path.join(R, 'quiz2/data/q2/*.json')):
    d = json.load(open(f, encoding='utf-8'))
    if isinstance(d, dict):
        for x in d.get('q', []): cnt[x['q2']['w']] += 1; grp[x['q2']['w']] = x['q2']['g']
conc = json.load(open(os.path.join(D, 'concetti.json'), encoding='utf-8'))
base = conc['giocabili_distinti']; deficit = 5000 - base
L = [l.rstrip('\n').split('¦') for l in open(os.path.join(EXP, 'R24_quote_opere.tsv'), encoding='utf-8')]
h = L[0]; rows = [dict(zip(h, x)) for x in L[1:]]
ORDINE = ['SER', 'SPI', 'XMN', 'MCU', 'ALT', 'ANI']      # per quota R24 decrescente (fumetti a parte: fonti da approvare)
lotti = []
sotto10 = [(k, v) for k, v in cnt.items() if v < 10]
lotti.append(('L0', 'prerequisiti', 'opere con <10 domande (colmare prima; INCLUSE nelle quote L1–L6, non aggiuntive)', sum(10 - v for _, v in sotto10), 'quiz-raw acquisito (film/serie)', 'pronto'))
for i, g in enumerate(ORDINE, 1):
    q = sum(int(r['quota_proposta']) for r in rows if r['gruppo'] == g)
    lotti.append((f'L{i}', g, 'quote R24 per opera del gruppo', q, 'quiz-raw acquisito: testo integrale per codice; riassunti episodio se presenti', 'pronto (dopo L0)'))
lotti.append(('L7', 'FUM', '35 argomenti fumetti (CF1–CF5)', 350, 'NON acquisita: serve approvazione dell\'utente per nuove fonti; nessuna fonte inventata', 'BLOCCATO (approvazione fonti)'))
if '--scrivi' in sys.argv:
    os.makedirs(os.path.join(D, 'r28'), exist_ok=True)
    with open(os.path.join(D, 'r28/r28_piano_lotti.tsv'), 'w', encoding='utf-8') as g:
        g.write('# lotto\tgruppo\tambito\tdomande_pianificate\tfonte\tstato\n')
        for x in lotti: g.write('\t'.join(map(str, x)) + '\n')
    with open(os.path.join(D, 'r28/r28_piano_opere.tsv'), 'w', encoding='utf-8') as g:
        g.write('# opera\tgruppo\tdomande_attuali\tquota_R24\tsotto_10\tlotto\n')
        for r in rows:
            w = r['codice']; n = cnt.get(w, 0)
            g.write(f"{w}\t{r['gruppo']}\t{n}\t{r['quota_proposta']}\t{'si' if n < 10 else 'no'}\tL{ORDINE.index(r['gruppo']) + 1 if r['gruppo'] in ORDINE else 7}\n")
    json.dump(dict(giocabili_distinti_attuali=base, obiettivo=5000, deficit=deficit, domande_pianificate=sum(x[3] for x in lotti if x[0] != 'L0'), opere_sotto_10=len(sotto10),
        regola='una domanda conta come concetto nuovo SOLO se (opera, risposta) è nuova; ricalcolare con quiz_q2_concetti.py dopo ogni lotto; la resa attesa NON è assunta',
        fumetti='bloccati fino ad approvazione di nuove fonti', nuove_domande_prodotte=0), open(os.path.join(D, 'r28/r28_piano_riepilogo.json'), 'w'), ensure_ascii=False, indent=1)
for x in lotti: print(x)
print('giocabili', base, 'deficit', deficit, 'opere<10', len(sotto10))
