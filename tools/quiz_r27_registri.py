#!/usr/bin/env python3
"""R27 — registri per la revisione indipendente: senza riscontro, coda P2/P3, fonti necessarie, associazioni, coppie/R12. Idempotente."""
import collections, csv, json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = os.path.join(R, 'data/quiz/q2/r27')
def rd(n): return [l.rstrip('\n').split('\t') for l in open(os.path.join(O, n), encoding='utf-8') if not l.startswith('#')]
def wr(n, head, rows):
    with open(os.path.join(O, n), 'w', encoding='utf-8') as f:
        f.write('# ' + '\t'.join(head) + '\n')
        for r in rows: f.write('\t'.join(str(x).replace('\t', ' ').replace('\n', ' ') for x in r) + '\n')
giud = {r[0]: r for r in rd('r27_giudizi.tsv')}
casi = {r[0]: r for r in rd('r27_casi.tsv')}   # chiave priorita opera stato esito domanda risposta fonte_citata fonte passo altrove
# 1) senza riscontro (N) — P0/P1
N = [r for r in giud.values() if r[1] == 'N']
FONTI = {  # chiave: (titolo Wikipedia candidato, tipo di pagina, utilità)
 'q2g-famig-loki-abaa4': ('Loki (Marvel Cinematic Universe)', 'voce personaggio', 'filiazione di Loki (Laufey)'),
 'q2g-appar-nightcrawler-7fade': ('X2 (film) — sezione Plot completa / Nightcrawler (character)', 'plot + voce personaggio', 'appartenenza di Nightcrawler agli X-Men nella continuità Fox'),
 'q2g-famig-logan-wolverine-5d553': ('Sabretooth (character) / Victor Creed', 'voce personaggio', 'legame fraterno Logan–Victor'),
 'w3f-ax-pu04-saint-fine': ('The Punisher (2004 film)', 'film', 'morte di Howard Saint'),
 'w3f-ddf-el-tesoro': ('Elektra (2005 film) — Plot completo', 'film', 'passato di Elektra come «Tesoro»'),
 'dd-hand': ('Daredevil season 2', 'stagione', 'la Mano come antagonista della stagione 2'),
 'w3d-dp2-variante': ('Deadpool 2 — Plot completo', 'film', 'morte di Wade per mano di una variante'),
 'c2-gg1-gemma-condivisa': ('Guardians of the Galaxy (film) — Plot completo', 'film', 'condivisione del potere della Gemma'),
 'c8-mb-martine': ('Morbius (film) — Plot completo', 'film', 'morte di Martine e sangue bevuto'),
 'w3b-sv1-pine': ('Spider-Man: Into the Spider-Verse — Plot completo', 'film', 'elogio funebre del Peter Parker di Miles'),
 'av1-post-2': ('The Avengers (2012 film) — Post-credits', 'film', 'seconda scena post-credit (shawarma)'),
 'apo-jean': ('X-Men: Apocalypse — Plot completo', 'film', 'scontro finale con Jean'),
 'w3c-dofp-sunspot': ('Sunspot (character) / X-Men: Days of Future Past — Cast', 'voce personaggio', 'potere di Sunspot'),
}
wr('r27_senza_riscontro.tsv', ['chiave', 'stato_corrente', 'motivo (testo acquisito)', 'priorita_P0_P1'], [(r[0], r[2], r[6], casi.get(r[0], ['', ''])[1]) for r in N])
# 2) coda P2/P3 (triage automatico: candidato, NON verifica)
rows = [(k, c[1], c[2], c[3], c[4], c[7], c[8], c[9][:220], c[10]) for k, c in casi.items() if c[1] in ('P2', 'P3')]
wr('r27_coda_p2p3.tsv', ['chiave', 'priorita', 'opera', 'stato_corrente', 'triage (candidato-forte/debole/nessun/associazione-sospetta; euristico, ~70% di precisione sul campione letto)', 'fonte_citata', 'pagina', 'passo_candidato', 'altrove'], rows)
# 3) fonti necessarie
fn = []
for k, (tit, tipo, ut) in FONTI.items():
    g = giud.get(k, ['', '', '', '', '', '', ''])
    fn.append((k, g[1] if g[0] else '', tit, 'https://en.wikipedia.org/wiki/' + tit.split(' — ')[0].split(' / ')[0].replace(' ', '_'), 'da-confermare-in-acquisizione (titolo dedotto, non verificato)', tipo, ut, 'Wikipedia (secondaria): consente «documentata»; «verificata» richiede una seconda fonte indipendente da individuare (non indicata per evitare URL inventati)'))
op = collections.defaultdict(list)
for k, c in casi.items():
    if c[4] == 'nessun-riscontro-testo' and k not in FONTI: op[c[2]].append(k)
for o, ks in sorted(op.items(), key=lambda z: -len(z[1])):
    fn.append((' | '.join(ks[:8]) + (' …' if len(ks) > 8 else ''), 'N', o + ' — pagina/sezione di dettaglio (trama completa, stagione o episodi)', 'da-individuare', 'da-confermare-in-acquisizione', 'film/stagione/episodio', '%d casi P1-P3 senza passo nel testo acquisito' % len(ks), 'Wikipedia (secondaria) → «documentata»; seconda fonte indipendente da individuare'))
wr('r27_fonti_necessarie.tsv', ['chiavi', 'giudizio', 'fonte_candidata', 'url', 'stato_url', 'tipo', 'utilita', 'attendibilita'], fn)
# 4) associazioni
ass = [('GR', 'fonti_rev.json + 31 evidenze (verifiche_w3q.tsv)', 'Ghost Rider (disambiguation) oldid 1366348289 (non acquisita, pagina di disambiguazione)', 'Ghost Rider (2007 film) 1387897119 / Spirit of Vengeance 1386984948', 'corretta, stato invariato (documentata)'),
       ('SPX, SX, AX', 'fonti_rev.json', 'codici presenti in quiz-raw ma senza voce in fonti_rev.json', '—', 'segnalato, non modificato (nessuna domanda con evidenza discordante)')]
for l in open(os.path.join(R, 'data/quiz/q2/revisioni.tsv'), encoding='utf-8'):
    f = l.rstrip('\n').split('¦')
    if len(f) > 3 and f[1] == 'OPERA': ass.append((f[0], 'revisioni.tsv OPERA', 'opera di classificazione precedente', f[2], f[3]))
wr('r27_associazioni.tsv', ['chiave/i', 'dove', 'prima', 'dopo', 'esito'], ass)
# 5) coppie dubbie e R12
cr = [('th2-loki-help ~ c1-th2-secret-portal', 'coppia B 0,74', 'duplicato semantico (stesso fatto e passo)', 'th2-loki-help ritirata (indicata); resta c1 (documentata)'),
      ('am1-post ~ amw-post', 'coppia B 0,83', 'film diversi (Ant-Man vs Ant-Man and the Wasp)', 'distinte (nessuna azione)'),
      ('amw-post ~ c3-amw-polvere', 'coppia B 0,70', 'duplicato semantico (stessa scena)', 'amw-post ritirata (indicata); resta c3 (documentata)'),
      ('wv2-silver ~ w3e-wv2-natura-armatura', 'coppia B 0,71', 'sfaccettature distinte (chi muove / come è costruita)', 'distinte, accettata in similarita_ok.tsv'),
      ('R12 th2-loki-help RITIRA', 'sospesa', 'confermata dall’analisi semantica', 'applicata (R27)'),
      ('R12 amw-post RITIRA', 'sospesa', 'confermata dall’analisi semantica', 'applicata (R27)'),
      ('R12 wv2-silver RITIRA', 'sospesa', 'NON confermata: non è duplicato semantico', 'non applicata, resta in catalogo (indicata)'),
      ('R12 w3e-bl-ii-familiari EX', 'sospesa', 'fonte BL2: Kounen e Scud sono «familiars»; BL Trinity: «human familiar»; la spiegazione attuale è già coerente', 'nessuna modifica necessaria')]
wr('r27_coppie_e_r12.tsv', ['oggetto', 'stato', 'analisi', 'esito'], cr)
print('N', len(N), '| P2/P3', len(rows), '| fonti', len(fn), '| associazioni', len(ass))
