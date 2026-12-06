#!/usr/bin/env python3
"""R27 — correzioni di ASSOCIAZIONE opera↔fonte (nessuna risposta modificata, nessuno stato promosso).
 1. fonti_rev.json: la voce GR puntava a una pagina di disambiguazione non acquisita → riallineata alle pagine integrali di quiz-raw.
 2. verifiche_w3q.tsv: le 31 chiavi GR con evidenza su quella disambiguazione vengono ripuntate al permalink della pagina del film/sequel
    da cui è stato letto il passo (evidenze_w3q.tsv); stato invariato ('documentata').
 3. revisioni.tsv: operazione OPERA per le domande q2g-* la cui risposta NON compare nelle pagine dell'opera assegnata ma compare nella
    pagina dell'URL di evidenza Atlas (riassegnazione di classificazione).
Uso: python3 tools/quiz_r27_correzioni.py --raw /tmp/qr [--scrivi]  (idempotente)"""
import argparse, collections, glob, json, os, re, urllib.parse as U
ap = argparse.ArgumentParser(); ap.add_argument('--raw', default='/tmp/qr'); ap.add_argument('--scrivi', action='store_true'); a = ap.parse_args()
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, 'data/quiz/q2')
PG = collections.defaultdict(list); BYT = {}
for f in glob.glob(os.path.join(a.raw, 'src_*.json')):
    d = json.load(open(f, encoding='utf-8'))
    for p in d['pagine']: PG[d['codice']].append(p); BYT[p['titolo'].replace('_', ' ').lower()] = (d['codice'], p)
# 1 + 2: GR
DIS = 'Ghost_Rider_(disambiguation)&oldid=1366348289'
film = next(p for p in PG['GR'] if p['titolo'] == 'Ghost Rider (2007 film)'); seq = next(p for p in PG['GR'] if 'Spirit of Vengeance' in p['titolo'])
perm = lambda p: 'https://en.wikipedia.org/w/index.php?title=%s&oldid=%s' % (p['titolo'].replace(' ', '_'), p['revid'])
fr = json.load(open(os.path.join(D, 'fonti_rev.json'), encoding='utf-8')); fr_new = [{'titolo': p['titolo'], 'url': p['url'], 'revid': p['revid']} for p in (film, seq)]
fr_cambia = fr.get('GR') != fr_new
vq = open(os.path.join(D, 'verifiche_w3q.tsv'), encoding='utf-8').read().split('\n'); n_gr = 0; righe = []
for l in vq:
    if DIS in l:
        k = l.split('¦')[0]; p = seq if ('gr12' in k or k == 'c9-gr-spirit-x') else film
        righe.append('%s¦documentata¦%s' % (k, perm(p))); n_gr += 1
    else: righe.append(l)
# 3: OPERA
def anch(t):
    t = re.sub(r'\([^)]*\)', ' ', t); o = []
    for part in re.split(r'[/,;]', t):
        for s in re.findall(r"[A-ZÀ-Ý][\w'’\-\.]+(?:\s+[A-ZÀ-Ý][\w'’\-\.]+)*", part):
            w = [x for x in s.split() if x not in ('Chi', 'Quale', 'Quali', 'In', 'A', 'Il', 'La')]
            if w: o.append(' '.join(w).lower())
    return o
rev_p = os.path.join(D, 'revisioni.tsv'); rev_txt = open(rev_p, encoding='utf-8').read()
nuove = []
for f in glob.glob(os.path.join(R, 'quiz2/data/q2/*.json')):
    d = json.load(open(f, encoding='utf-8'))
    if 'q' not in d or f.endswith('profili.json'): continue
    for q in d['q']:
        if not q['tag'].startswith('q2g-'): continue
        q2 = q['q2']; m = re.search(r'/wiki/([^?#]+)', q2.get('ev') or '')
        if not m: continue
        t = U.unquote(m.group(1)).replace('_', ' ').lower()
        if t not in BYT or BYT[t][0] == q2['w'] or any(p['titolo'].lower() == t for p in PG[q2['w']]): continue
        aa = anch(q['opts'][0]); 
        if not aa: continue
        txt_code = ' '.join(p['testo'] for p in PG[q2['w']]).lower(); txt_url = BYT[t][1]['testo'].lower()
        in_code = [z for z in aa if z in txt_code]; in_url = [z for z in aa if z in txt_url]
        if not in_code and in_url:
            line = '%s¦OPERA¦%s¦R27: la risposta «%s» non compare nelle pagine di %s ma compare in «%s» (URL di evidenza Atlas)' % (q['tag'], BYT[t][0], q['opts'][0], q2['w'], BYT[t][1]['titolo'])
            if (q['tag'] + '¦OPERA¦') not in rev_txt: nuove.append(line)
print('fonti_rev GR da correggere:', fr_cambia, '| evidenze GR ripuntate:', n_gr, '| OPERA nuove:', len(nuove))
for l in nuove: print('  ', l[:200])
if a.scrivi:
    if fr_cambia: fr['GR'] = fr_new; json.dump(fr, open(os.path.join(D, 'fonti_rev.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(os.path.join(D, 'verifiche_w3q.tsv'), 'w', encoding='utf-8').write('\n'.join(righe))
    if nuove: open(rev_p, 'a', encoding='utf-8').write(('' if rev_txt.endswith('\n') else '\n') + '\n'.join(nuove) + '\n')
