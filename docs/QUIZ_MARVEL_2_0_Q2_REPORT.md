# Quiz Marvel 2.0 — Q2 «Database Expansion Quiz» · Report cumulativo (aggiornato 05/12, ciclo W3)

**Stato: Q2 NON COMPLETATA, NON approvata.** Obiettivi invariati: 3.100+ domande editoriali, 5.000+ concetti distinti, 10.000+ fatti verificati, 500+ profili a indizi. Nessun ZIP/Netlify per questo ciclo (solo repository). Q3 non avviata, motore Quiz e `quiz2/core.js` invariati, Ruota intoccata, budget 0 €.

## Conteggi (aggiornati 05/12, da `data/quiz/q2/conteggi.json`)
| Voce | Realizzato | Obiettivo |
|---|---|---|
| Domande editoriali | 3506 | 3.100 (minimo, non un tetto) |
| Profili a indizi | 564 | 500 |
| Fatti strutturati documentati da fonte singola (NON verificati) | 4953 | 10.000 verificati |
| Concetti complessivi (domande + soggetti/oggetti dei fatti) | 6729 | 5.000 distinti giocabili |
Stato di verifica delle domande: documentata 2632, indicata 807, **verificata 64** (56 di prima + 8 con seconda fonte Britannica/Disney, 05/12), catalogo 3. ID emessi 3648, ritirati 142 (tutti con motivo).

## Distribuzione per gruppo
| Gruppo | Domande | Quota di riferimento | Scarto |
|---|---|---|---|
| MCU | 1306 | 1200 | +106 |
| SPI | 546 | 500 | +46 |
| XMN | 656 | 500 | +156 |
| SER | 432 | 350 | +82 |
| ALT | 345 | 300 | +45 |
| ANI | 203 | 150 | +53 |
| FUM | 18 | 100 | -82 |
Le quote sono riferimenti, non tetti: nessuna domanda distinta è stata eliminata per rispettarle. MCU e animazione NON sono stati ampliati nel ciclo W3. Restano sotto: Spider-Man, Alternativi, X-Men e serie; fumetti volutamente marginali (non aumentati).

## Mix tematico (W3)
Trama 61% (era ~70%), personaggi/motivazioni 19%, poteri/artefatti 11%, varianti/universi 6%, citazioni/scene 2%, produzione/cast 1%. Obiettivo non ancora raggiunto (35/25/20/10/5/5): i lotti W3 hanno prodotto 800+ domande quasi tutte su poteri, motivazioni, collegamenti e scene, ma il blocco MCU (1.306) resta orientato alla trama.
Difficoltà: **non più forzata**. Rimossa la ridistribuzione euristica del 04/12; distribuzione attuale 1:604 2:1601 3:1247 4:54 (assegnata dagli autori, ancora non una misura reale: la calibrazione sarà con le risposte reali in Q3/Q6). Il test la riporta come informativa.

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

## Ciclo W3 (05/12) — cosa è stato fatto
- Fonti nuove (Wikipedia API, 0 €): Ghost Rider 2007 e Spirit of Vengeance, Punisher (2004, War Zone), Captain America 1990, Howard the Duck, Man-Thing, Sony's Spider-Man Universe, Legion, The Gifted, Runaways, Cloak & Dagger, Inhumans, Helstrom. Per le serie non-MCU i riassunti per episodio non erano disponibili: coperte solo dal testo delle pagine.
- 7 autori in parallelo (Spider-Man Raimi/Webb; Sony e Spider-Verse; X-Men; Dark Phoenix/Mutanti/Deadpool; Wolverine e Blade; Ghost Rider/FF/Daredevil/Hulk/altri; serie non-MCU) + 2 autori di profili + 3 verificatori.
- Profili: 564 (obiettivo 500 raggiunto in conteggio; gli indizi sono derivati dalle evidenze dei fatti, alcuni profili di personaggi minori sono generici e Mobius/Sharon Carter/Darcy Lewis contengono conoscenza generale non verificata riga per riga: da rivedere a campione).
- **Verifica indipendente**: i 3 verificatori hanno classificato le 660 domande «indicata». Il confronto con la fonte era per parole chiave: NON è stato considerato prova sufficiente per promuovere a «documentata», quindi le «indicata» restano tali. Promosse solo 8 a «verificata» (Wikipedia + seconda fonte indipendente con URL reali: Britannica e sito Disney), applicate 3 correzioni (errata) e 1 correzione trovata da un autore (Juggernaut/Russell); 1 domanda ritirata perché non supportata (cavalieri di Apocalisse). 152 domande risultano «non-supportata» dalla fonte acquisita (da rivedere).
- Qualità: dedup fatti/profili tra file (163 fatti e 3 profili duplicati rimossi), 8 domande duplicate ritirate, 23 coppie dubbie B esaminate una per una (15 giudicate distinte con motivo in `similarita_ok.tsv`, 8 ritirate), 3 falsi positivi E registrati con motivo (il filtro E ora legge `similarita_ok.tsv`); lint residuo: 4 alternative sproporzionate e 12 opzioni-spia (verificate, non bloccanti).
- Controlli: similarità A/B/C/E = 0; `tests/q2_test.py` 16 ok, 0 fallimenti.

## Limiti dichiarati
- 0 fatti verificati su 10.000 (tutti fonte singola); 64 domande verificate.
- Molti film hanno fonti Wikipedia sintetiche: gli autori hanno scritto meno invece di inventare (alcuni film sotto 15 domande nuove).
- Il conteggio «concetti» è complessivo (domande + soggetti/oggetti dei fatti), non concetti giocabili distinti verificati.
- Q3: le estrazioni dovranno bilanciare gli argomenti indipendentemente dalla quantità disponibile (regola registrata, nulla implementato).
