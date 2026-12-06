# Q2 — Integrazione consegna R25 (06/12/2026)
Branch `test/tva-archives`; base `e0a79ee` = HEAD remoto (nessun avanzamento da integrare, nessun conflitto con modifiche successive). Checkpoint non distruttivo: tag/branch `checkpoint/q2-pre-r25` (locali). Q2 NON completata, Q3 NON avviata, nessun deploy; motore Quiz, Ruota, `quiz2/core.js` e aree congelate intoccati.

## Pacchetto
SHA256 verificati (nessuna discrepanza). R21 = consolidato (83 op., 78 chiavi); i due file R25 sono la sua partizione (79 Q/EX + 4 OPZ): usata la partizione, mai insieme al consolidato. Tutte le 83 chiavi esistono nel catalogo; 4 chiavi con più operazioni (nessun conflitto Q/EX/OPZ).

## Esito per chiave (dettaglio: `data/quiz/q2/r25_esiti.tsv`)
- **Applicate 82** (69 Q, 10 EX, 3 OPZ; le Q aggiungono il titolo dell'opera o precisano il soggetto senza cambiare la risposta). Ogni Q/EX/OPZ confrontata con il catalogo corrente: nessuna «già presente».
- **Applicata con modifica 1 (+1 aggiustamento di forma)**: `c9-bl-ii-scud-familiare` OPZ → corretta «È un suo familiare» (termine della fonte: «Scud reveals himself to be one of Damaskinos's familiars»; il cast definisce il familiar «human agent»; la formulazione «umano al servizio» proposta non è nella fonte come tale). `iw-snap` OPZ → corretta accorciata a «Metà della vita nell'universo» per il lint «risposta_piu_lunga» (nomi nella spiegazione). Verificate nelle fonti: Sommerfield «blind scientist» e figlia Zoe, Scott Lang «well-meaning thief», David Banner «gigantic green bubble», Gambit/X-Men '97 «charge objects with explosive kinetic energy», Scorpion «Mexican cyborg».
- **Applicate con nuova evidenza 2** (ex sospese di risposta R21): `c6-dpw-compleanno` («he is detained by the TVA» → «fermato»), `c6-dp1-nome` («from Weasel picking him in a dead pool»). Stato di verifica invariato.
- **Sospese 4** (R12, duplicati solo lessicali o EX senza nuova evidenza): `th2-loki-help`, `amw-post`, `wv2-silver` (RITIRA), `w3e-bl-ii-familiari` (EX). Non ritirati duplicati per sola similarità: restano nelle coppie B dubbie da decidere.
- Conflitti: 0.

## Fonti (punto 2)
`quiz-raw` recuperato integralmente (132 file, commit `e9bcdb7`; ZIP `TVA_Q2_FONTI_RAW.zip` già consegnato). Fascicolo P0/P1 (56 casi) in `data/quiz/q2/r25_passaggi_P0_P1.tsv` (`tools/quiz_r25_passaggi.py`): frasi candidate con oldid, NON verifiche; 44 casi con candidato, 12 senza. **Nessuno stato di verifica cambiato, nessuna nuova certificazione.** Blocchi P0: 8 relazioni Atlas «verificata» (`q2g-*`) senza passo archiviato — la fonte di verifica sta nel registro Atlas, non nel testo Wikipedia acquisito; `q2g-rival-peter-parker` è collegata all'opera CACW ma l'URL è Homecoming (opera da riallineare); Nightcrawler e Logan/Victor senza passaggio utile nel testo acquisito → serve fonte esterna indipendente o conferma dal registro Atlas (richiesta di autorizzazione per nuove fonti, nessuna aggiunta).

## Metriche (prima → dopo)
Domande 3.373 → 3.373 (nessun ritiro/aggiunta); profili 557; verifica verificata 73 / documentata 2.878 / indicata 419 / catalogo 3 invariate; concetti giocabili distinti 3.677; lint 0 segnalazioni; build senza errori; fatti ~4.950 documentati, 0/10.000 verificati.
Similarità (rilanciata dopo `similarita_ok.tsv`): A 0, B bloccanti 0, C 0, E 0; B «dubbi» 4 (risposte diverse, non bloccanti; ID in `similarita.json`, da decidere con analisi semantica).

## Test
`python3 tests/q2_test.py` 16/16 ok (stato finale); `quiz_q2_build.py --scrivi` senza errori; `quiz_q2_qualita.py` 0; `quiz_q2_similarita.py`; `quiz_q2_concetti.py --scrivi`; `quiz_q2_copertura.py`. Controlli R25 del pacchetto non sono test del repository.

## Criticità residue
1. Punti 4–5 del mandato NON eseguiti in questa sessione: espansione R24 (1.600 domande, 350 fumetti, 147 per categorie sotto 10), validazione dei 655 candidati/532 sovrapposizioni e delle 3 bozze R08 (restano staging). Richiedono lotti con fonti e revisione editoriale (preparati da ChatGPT) e, per i fumetti, approvazione di nuove fonti se le ammesse non bastano.
2. 12 casi P0/P1 senza passaggio candidato; 8 relazioni Atlas verificate senza passo; 419 «indicata» senza fonte indipendente; 194 casi R23 da approfondire (P2/P3 non trattati).
3. Obiettivi non raggiunti: 5.000 concetti (3.677), 10.000 fatti verificati (0), 500+ profili tutti documentati.
4. Quattro coppie B «dubbio» (non bloccanti) da decidere con analisi semantica; le 3 coppie dei duplicati lessicali sospesi R12 restano non ritirate.
