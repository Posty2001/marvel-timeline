#!/usr/bin/env python3
"""Q2 — misura dei concetti GIOCABILI e DISTINTI (separati dal conteggio cumulativo domande+fatti).
Definizione: un concetto giocabile è ciò che il giocatore può effettivamente incontrare ed è diverso dagli altri.
 - domanda: concetto = (opera, risposta corretta normalizzata); più domande con stessa opera e stessa risposta contano 1;
 - profilo: concetto = nome normalizzato dell'entità (stesso nome in gruppi diversi = 1);
 - un profilo il cui nome coincide con la risposta di una domanda della stessa opera conta una volta sola (stessa entità);
 - risposte generiche (sì/no/nessuno/tutti...) non contano come concetto.
Il conteggio cumulativo (domande + soggetti/oggetti dei fatti) resta in conteggi.json e NON è il metro per l'obiettivo dei 5.000 concetti.
Uso: python3 tools/quiz_q2_concetti.py [--scrivi]"""
import json, glob, os, re, sys, unicodedata, collections
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def norm(s):
    s = unicodedata.normalize('NFD', str(s).lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]+', ' ', s)).strip()
GEN = {'si', 'no', 'nessuno', 'tutti', 'nessuna', 'tutte', 'niente', 'entrambi', 'entrambe', 'vero', 'falso'}
def main(scrivi):
    qs = []
    for f in glob.glob(os.path.join(R, 'quiz2/data/q2/*.json')):
        if f.endswith('profili.json'): continue
        qs += json.load(open(f, encoding='utf-8'))['q']
    pf = json.load(open(os.path.join(R, 'quiz2/data/q2/profili.json'), encoding='utf-8'))
    pl = pf.get('p') or pf.get('profili') or []
    conc = {}; per_ver = collections.defaultdict(set); q_cnt = collections.Counter()
    for q in qs:
        a = norm(q['opts'][0])
        if not a or a in GEN or len(a) < 3: continue
        k = (q['q2']['w'], a); conc[k] = conc.get(k) or q['q2']['vf']
        order = {'verificata': 3, 'documentata': 2, 'catalogo': 2, 'indicata': 1}
        if order[q['q2']['vf']] > order[conc[k]]: conc[k] = q['q2']['vf']
        q_cnt[k] += 1
    ans_by_opera = {k for k in conc}
    names = {}; per_nome = collections.defaultdict(list)
    for p in pl:
        nm = norm(p.get('name') or p.get('n') or p.get('nome') or '')
        if nm: names.setdefault(nm, p.get('g')); per_nome[nm].append((p.get('id'), p.get('g')))
    dup = {n: v for n, v in per_nome.items() if len(v) > 1}
    nuovi = [n for n in names if not any(n == a for (_, a) in ans_by_opera)]
    tot = len(conc) + len(nuovi)
    out = dict(schema=1, domande=len(qs), concetti_da_domande_distinti=len(conc), profili_totali=len(names), profili_catalogo=len(pl), profili_nomi_distinti=len(names), profili_nome_duplicato=len(pl) - len(names), profili_non_gia_risposte=len(nuovi),
               giocabili_distinti=tot, per_stato_concetti=dict(collections.Counter(conc.values())), per_stato_domande=dict(collections.Counter(q['q2']['vf'] for q in qs)),
               note_profili='profili_catalogo = record presenti nel catalogo; profili_nomi_distinti = nomi normalizzati unici (un nome presente in più record non è contato due volte nei concetti); i record con nome ripetuto sono elencati in data/quiz/q2/r28/r28_profili_duplicati.tsv', metodo='(opera, risposta corretta) per le domande + nomi dei profili non già risposte; esclusi generici; NON include i fatti non giocati')
    if scrivi:
        os.makedirs(os.path.join(R, 'data/quiz/q2/r28'), exist_ok=True)
        with open(os.path.join(R, 'data/quiz/q2/r28/r28_profili_duplicati.tsv'), 'w', encoding='utf-8') as g:
            g.write('# nome normalizzato\tid profilo\tgruppo (stesso nome in più record; nessuna unificazione automatica)\n')
            for n, v in sorted(dup.items()):
                for i, gg in v: g.write(f'{n}\t{i}\t{gg}\n')
    print(json.dumps(out, ensure_ascii=False, indent=1))
    if scrivi: open(os.path.join(R, 'data/quiz/q2/concetti.json'), 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, indent=1))
if __name__ == '__main__': main('--scrivi' in sys.argv)
