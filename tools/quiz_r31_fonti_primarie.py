#!/usr/bin/env python3
"""R31 – registro delle fonti primarie necessarie per i 100 fatti candidati (r31_fatti_candidati.tsv).
Per ogni fatto: documento/albo da consultare, fatto da dimostrare, riferimento ufficiale REALMENTE noto (solo se presente alla lettera nelle pagine acquisite; altrimenti «nessuno verificato»), stato di accesso. Nessun URL inventato."""
import os, re, json, glob
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R + '/data/quiz/q2'
mezzo = {}
for l in open(D + '/works.tsv', encoding='utf-8'):
    if not l.startswith('#'):
        f = l.rstrip('\n').split('¦'); mezzo[f[0]] = (f[1], f[6], f[5])
dom = {}
for fn in (D + '/r30/r30_registro_domande.tsv', D + '/r29/r29_registro_domande.tsv'):
    for l in open(fn, encoding='utf-8'):
        if not l.startswith('#'):
            c = l.rstrip('\n').split('\t'); dom[c[0]] = c
gcd = {}
for f in glob.glob('/tmp/qr/r30_CF*.json'):
    for p in json.load(open(f))['pagine']:
        m = re.search(r'Grand Comics Database[^\[]*\[(https?://www\.comics\.org/[^\] ]+)', p['testo'])
        if m: gcd[p['titolo']] = m.group(1)
out = ['# chiave\topera\ttipo\tdocumento_primario_da_consultare\tfatto_da_dimostrare\triferimento_ufficiale_noto\taccesso_R31']
for l in open(D + '/r31/r31_fatti_candidati.tsv', encoding='utf-8'):
    if l.startswith('#'): continue
    c = l.rstrip('\n').split('\t'); key, w, ans = c[:3]; d = dom[key]; tit, tp, anno = mezzo.get(w, (w, '?', ''))
    fatto = '%s → %s' % (d[10], ans)
    if w.startswith('CF'):
        tipo = 'fumetto'; doc = 'Albo originale citato nella domanda (crediti e testo interni al numero)'
        ref = next((v for k, v in gcd.items() if k in d[10] or any(t in d[10] for t in [k.split(' Vol')[0]])), None)
        ref = ref or 'nessuno verificato'
        acc = 'comics.org e marvel.com: HTTP 403 dalla sandbox; albo non consultabile'
    else:
        tipo = 'serie TV' if tp == 'serie' else 'film' if tp == 'film' else tp
        doc = '«%s» (%s, %s): opera stessa (dialoghi, titoli di testa/coda)' % (tit, tipo, anno)
        ref = 'nessuno verificato (sito ufficiale dello studio/piattaforma non consultato)'
        acc = 'opera non consultabile dalla sandbox; sonypictures.com raggiungibile ma non usato come fonte probatoria'
    out.append('\t'.join([key, w, tipo, doc, fatto, ref, acc]))
open(D + '/r31/r31_fonti_primarie_necessarie.tsv', 'w', encoding='utf-8').write('\n'.join(out) + '\n'); print(len(out) - 1)
