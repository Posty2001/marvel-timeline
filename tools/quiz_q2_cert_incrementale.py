#!/usr/bin/env python3
"""Q2 FINAL — certificazione INCREMENTALE dei fatti (gratuita, idempotente, nessun invento).
Obiettivo permanente di crescita: 10.000+ fatti verificati (NON più requisito bloccante per chiudere Q2; resta nella roadmap).
Standard INVARIATO (db9): «verificata» = ≥2 fonti INDIPENDENTI concordi OPPURE una fonte primaria inequivocabile; wiki collaborative = secondarie;
fonte singola secondaria = «documentata» (mai presentata come verificata).
Flusso: 1) acquisire nuove fonti SOLO via Actions (modalità quiz-r30 di quiz_src_harvest.py, branch quiz-raw), senza aggirare accessi negati;
2) registrare in data/quiz/q2/cert/seconde_fonti.tsv chiave, 2° permalink, tipo, giudizio di indipendenza, passo letterale;
3) python3 tools/quiz_q2_cert_incrementale.py [/tmp/qr]  → controlla (passo letterale nella pagina grezza, regole db9, doppioni) e scrive cert/cert_report.json;
4) --applica accoda a verifiche.tsv SOLO le promozioni idonee; poi quiz_q2_build.py --scrivi.  Senza --applica non modifica nulla."""
import os, sys, re, json, glob, collections, unicodedata
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R + '/data/quiz/q2'; S = '¦'
args = [a for a in sys.argv[1:] if not a.startswith('-')]; RAW = args[0] if args else '/tmp/qr'
def nz(s): return re.sub(r'\s+', ' ', unicodedata.normalize('NFC', s).replace('’', "'")).strip().lower()
def rd(p): return [l.rstrip('\n') for l in open(p, encoding='utf-8')] if os.path.exists(p) else []
def raw_text(url):
    """testo grezzo delle pagine acquisite (se /tmp/qr disponibile) il cui url/permalink coincide"""
    out = []
    for p in glob.glob(RAW + '/*.json'):
        try: d = json.load(open(p, encoding='utf-8'))
        except Exception: continue
        for pg in d.get('pagine', []) if isinstance(d, dict) else []:
            u = pg.get('url', '')
            if u and (u in url or url in u or ('oldid=%s' % pg.get('revid')) in url):
                out.append((pg.get('testo') or '') + ' ' + ' '.join(e.get('riassunto', '') for e in pg.get('episodi', [])))
    return out
def main():
    ver = {l.split(S)[0] for l in rd(D + '/verifiche.tsv') + rd(D + '/verifiche_w3q.tsv') if S in l and not l.startswith('#') and l.split(S)[1] == 'verificata'}
    doc = {l.split(S)[0] for l in rd(D + '/verifiche_w3q.tsv') + rd(D + '/verifiche_w3.tsv') + rd(D + '/verifiche.tsv') if S in l and not l.startswith('#') and l.split(S)[1] == 'documentata'}
    led = [l.split(S) for l in rd(D + '/cert/seconde_fonti.tsv') if l and not l.startswith('#')]
    esito = collections.Counter(); prop = []; scarti = []
    for f in led:
        if len(f) < 6: scarti.append((f[0] if f else '?', 'colonne insufficienti')); continue
        k, p1, p2, tipo, ind, passo = f[:6]
        if k in ver: esito['già verificata'] += 1; continue
        if k not in doc: scarti.append((k, 'domanda non «documentata» (nessuna 1ª fonte registrata)')); continue
        if not p2.startswith('http') or not passo.strip(): scarti.append((k, '2ª fonte senza URL o senza passo letterale')); continue
        if p1 == p2: scarti.append((k, '2ª fonte = 1ª fonte')); continue
        ok_primaria = tipo == 'primaria'
        ok_indip = tipo == 'secondaria' and ind == 'dimostrata'
        if not (ok_primaria or ok_indip): scarti.append((k, 'regola db9 non soddisfatta (secondaria non indipendente in modo dimostrabile)')); continue
        pagine = raw_text(p2)
        if not pagine: scarti.append((k, 'pagina grezza non disponibile: passo non verificabile → non promuovibile')); continue
        if not any(nz(passo) in nz(t) for t in pagine): scarti.append((k, 'passo NON letterale nella pagina')); continue
        prop.append((k, p2)); esito['idonea'] += 1
    rep = {'regola': 'db9: ≥2 fonti indipendenti OPPURE 1 primaria inequivocabile; wiki = secondarie', 'registro_righe': len(led), 'verificate_attuali': len(ver), 'documentate_attuali': len(doc),
           'idonee': [k for k, _ in prop], 'scartate': scarti, 'obiettivo_permanente': '10.000+ fatti verificati (crescita incrementale, non bloccante per Q2)'}
    json.dump(rep, open(D + '/cert/cert_report.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('righe registro', len(led), '| idonee', len(prop), '| scartate', len(scarti), '| verificate', len(ver), '| documentate', len(doc))
    if '--applica' in sys.argv and prop:
        with open(D + '/verifiche.tsv', 'a', encoding='utf-8') as g:
            for k, u in prop: g.write('%s%sverificata%s%s\n' % (k, S, S, u))
        print('applicate', len(prop))
main()
