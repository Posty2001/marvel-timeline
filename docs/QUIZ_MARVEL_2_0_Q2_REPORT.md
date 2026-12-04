# Quiz Marvel 2.0 — Q2 «Database Expansion Quiz» · Report cumulativo (04/12, ciclo pipeline parallela)

**Stato: Q2 NON COMPLETATA, NON approvata.** Obiettivi invariati: 3.100+ domande editoriali, 5.000+ concetti distinti, 10.000+ fatti verificati, 500+ profili a indizi. Nessun ZIP/Netlify per questo ciclo (solo repository). Q3 non avviata, motore Quiz e `quiz2/core.js` invariati, Ruota intoccata, budget 0 €.

## Conteggi (da `data/quiz/q2/conteggi.json`, rigenerato con `python3 tools/quiz_q2_build.py --scrivi`)
| Voce | Realizzato | Obiettivo |
|---|---|---|
| Domande editoriali | 2896 | 3.100 |
| Concetti complessivi (domande + soggetti/oggetti dei fatti, senza doppi conteggi) | 5307 | 5.000 |
| Fatti strutturati **documentati** da fonte singola (NON verificati) | 3487 | 10.000 verificati |
| Profili a indizi | 341 | 500 |
Stato di verifica delle domande: documentata 2177, indicata 660, verificata 56, catalogo 3. ID emessi 3029 (ritirati 133, tutti con motivo).

## Distribuzione per gruppo
| Gruppo | Domande | Quota approvata | Scarto |
|---|---|---|---|
| MCU | 1306 | 1200 | +106 |
| SPI | 368 | 500 | -132 |
| XMN | 466 | 500 | -34 |
| SER | 346 | 350 | -4 |
| ALT | 189 | 300 | -111 |
| ANI | 203 | 150 | +53 |
| FUM | 18 | 100 | -82 |
MCU e Animazione oltrepassano la quota (non si aggiunge altro); Spider-Man (−132), Alternativi non-MCU (−111), X-Men/Deadpool/Wolverine (−34) e Fumetti (−82, quota non aumentata) restano da completare.

## Pipeline (cosa è cambiato)
1. **Acquisizione per opera** via GitHub Actions (job `quiz-src` in `tmdb-sync.yml`, API ufficiale MediaWiki, Crawl-delay 5 s rispettato, branch dati `quiz-raw`, 0 €): 99 opere (testo) + 786 riassunti per episodio da wikitext (`ep_*.json`). Fonti: SOLO Wikipedia (CC BY-SA 4.0); Fandom/marvel.com/siti con robots non chiaro NON usati. Il robots.txt irraggiungibile non è un'autorizzazione.
2. **Produzione parallela** (9 autori su film + 5 su serie/animate, `data/quiz/q2/BRIEF_AUTORI.md`): da una sola lettura della fonte ogni autore produce domande (`src_doc/`), profili (`src/profili/`) e fatti/collegamenti (`fatti/`, vocabolario chiuso di 25 relazioni e 8 tipi). `tools/quiz_q2_autocheck.py` controlla il lotto prima della consegna; il coordinatore esegue dedup, similarità A–E e lint.
3. **Revisione**: 83 difetti di forma corretti in blocco (registro `revisioni.tsv`); due correzioni non fedeli alla fonte sono state ripristinate dopo confronto col testo. Difficoltà ridistribuita a 30/40/25/5 con **regola euristica dichiarata** (non misura reale).

## Qualità
- Similarità: A=0, B bloccanti=0, B dubbi=0 (coppie distinte registrate in `similarita_ok.tsv`, 100+), C=0; E=1 falso positivo (concetti diversi). Lint: 7 segnalazioni residue.
- Domande «Chi è…» ≈ 2%, domande di cast/produzione (tema X) ≈ 2%: sotto i limiti.
- **Scostamento dal mix approvato**: trama/eventi ~70% (target 35%), personaggi 17% (25%), poteri/artefatti 6% (20%), varianti 4% (10%), citazioni <1% (5%). Va corretto nei prossimi lotti con domande su poteri, artefatti, varianti e scene.

## Spiegazione 161 → 56 domande «verificate»
Le 161 erano generate dalle relazioni Atlas; la politica anti-ripetizione (una direzione per coppia simmetrica, niente tipi sovrapposti, niente coppie tra universi diversi, max 3 per soggetto) ne ha ritirate 109 (registro, motivo «non più prodotta dalla pipeline»). Restano 52 + 4 dal pilota web = 56. Nessun ID cancellato.

## Fonti: limiti e regole
- Una domanda/fatto da fonte singola secondaria resta «documentata», mai «verificata»; promuovere richiede ≥2 fonti indipendenti o fonte primaria inequivocabile (db9). Wikipedia e le sue copie non sono indipendenti.
- Mancanti: riassunti per episodio per serie senza sezione episodi (X-Men '97, Guardians animata, Iron Man animata, Agent Carter, YF1), opere senza fonte (SPX, AX, MCX); non compensate con domande su cast/produzione.
- Le spiegazioni sono parafrasi; i fatti di relazione «interpretativi» vanno rivisti in fase di verifica.

## Prossimi passi (senza approvazioni intermedie)
Lotti su Spider-Man (−132), Alternativi (−111), X-Men (−34) e Fumetti (fino a 100); correzione del mix tematico (poteri/artefatti/varianti/citazioni) su tutte le opere; più profili (341→500+); seconda fonte indipendente per promuovere fatti a «verificati»; poi consolidamento Q2 e richiesta di approvazione.
