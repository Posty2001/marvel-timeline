# Q2 — R27 validazione documentale (06/12/2026)
Checkpoint di partenza `5d0882b`, branch `test/tva-archives`. Q2 NON completata, Q3 NON avviata; motore Quiz, Ruota, Arena, `quiz2/core.js`, aree congelate e produzione intatti; nessun deploy. Registri in `data/quiz/q2/r27/`; strumenti `tools/quiz_r27_*.py`.

## Risultati
1. **Quattro coppie dubbie** (`r27_coppie_e_r12.tsv`): 2 duplicati semantici (th2-loki-help ~ c1-th2-secret-portal; amw-post ~ c3-amw-polvere) → ritirate le due «indicata», restano le documentate; 2 coppie distinte (am1-post/amw-post film diversi; wv2-silver/w3e-wv2-natura-armatura sfaccettature diverse → `similarita_ok.tsv`). Similarità finale: A/B/C/E = 0, B dubbi = 0.
2. **44 passi P0/P1 approfonditi** con ricerca mirata sul testo integrale (`r27_passi_p01.tsv`, giudizi in `r27_giudizi.tsv`; 56 casi): 34 supporto diretto, 8 parziale, 2 associazione errata, 12 nessun supporto nel testo acquisito.
3. **12 casi senza riscontro isolati** (`r27_senza_riscontro.tsv`): non coincidono con i 12 di R25 (cinque dei vecchi sono stati trovati in secondo passaggio, es. c1-im3-vp, th2-loki-fake; ne sono emersi altri); per ognuno la fonte necessaria è in `r27_fonti_necessarie.tsv`.
4. **Coda P2/P3 (138)** in `r27_coda_p2p3.tsv`: triage euristico (candidato forte/debole/nessun passo/associazione sospetta). Precisione del «forte» ≈ 70 % su un campione letto di 12: è un ordinamento di lavoro, NON una verifica. Nessuno stato modificato.
5. **Associazioni opera↔fonte** (`r27_associazioni.tsv`): (a) `fonti_rev.json` GR puntava a una pagina di disambiguazione non acquisita → riallineata al film (oldid 1387897119) e al sequel (1386984948); 31 evidenze ripuntate, stato «documentata» invariato, risposte invariate; (b) nuova operazione `OPERA` in `revisioni.tsv` (supportata dalla build): 8 domande q2g riassegnate all'opera la cui pagina contiene la risposta (es. Peter Parker–Toomes: CW → HC); risposta, ID e stato invariati; (c) SPX/SX/AX senza voce in `fonti_rev.json`, segnalato. Il caso Nightcrawler: XM1 dichiara il personaggio eliminato dal film (associazione sbagliata), ma nessun passo acquisito lo dà membro degli X-Men → resta senza riscontro.
6. **R12** (4): th2-loki-help e amw-post ritirate (duplicati semantici confermati); wv2-silver NON ritirata (non duplicato); w3e-bl-ii-familiari: nessuna modifica (fonte BL2/Trinity coerente con la spiegazione).
7. **Fonti necessarie** (`r27_fonti_necessarie.tsv`, 46 righe): 13 casi puntuali + aggregati per opera; URL dedotti dai titoli Wikipedia e marcati «da confermare in acquisizione» (nessun URL inventato come verificato); Wikipedia = fonte secondaria (consente «documentata»), «verificata» richiede una seconda fonte indipendente ancora da individuare.
8. **Archivio** `TVA_Q2_FONTI_RAW.zip` aggiornato con i registri R27 e i cataloghi.

## Promozioni di stato
17 domande «indicata» → «documentata» (passo esplicito letto nella pagina integrale con permalink, fonte singola secondaria; elenco in `evidenze_w3q.tsv`, righe «R27 passo letto…»). Nessuna «verificata» nuova. Esclusi: passi combinati, passi in altra opera, passi non espliciti.

## Metriche (R25 → R27)
Domande 3.373 → 3.371 (−2 duplicati) · documentata 2.878 → 2.895 · indicata 419 → 400 · verificata 73 · catalogo 3 · concetti giocabili distinti 3.677 → 3.672 (−2 ritirate, riassegnazioni opera) · lint 0 · fatti verificati 0/10.000 · profili 557.

## Test
`tests/q2_test.py` 16/16 ok; build senza errori; `quiz_q2_qualita.py` 0; `quiz_q2_similarita.py` A/B/C/E = 0; `quiz_q2_concetti.py`, `quiz_q2_copertura.py` rigenerati.

## Criticità residue
- 12 casi P0/P1 senza supporto nel testo, 8 parziali, coda P2/P3 non verificata una per una (138), 400 «indicata».
- Il giudizio R27 è di un solo lettore (Claude): va sottoposto a revisione indipendente prima di ulteriori promozioni; le 17 promozioni sono reversibili.
- Obiettivi quantitativi di Q2 invariati e non raggiunti; R24 e candidati R09 non avviati (richiedono lotti con fonti e approvazione).
