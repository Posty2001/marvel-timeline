# Quiz Marvel 2.0 · Q2 FINAL — consegna unica (07/12/2026)

**Stato:** IN TEST (solo branch `test/tva-archives`), **in attesa dell'approvazione dell'utente — Q2 NON dichiarata definitivamente completata**. Q3 NON avviata. Nessun deploy, nessuna modifica a motore Quiz, Ruota, `quiz2/core.js`, Arcade, aree congelate. Costo 0 €.
Punto di partenza: commit `7bdf9cd`. Commit di consegna: vedi git (`Quiz Q2 FINAL`).

## 1. Metodo operativo (nuovo, in roadmap e CLAUDE.md)
Un unico macro-intervento cumulativo, attività interne organizzate in autonomia, **nessun rapporto intermedio** salvo blocchi insuperabili; una sola consegna finale con tutti gli elementi per l'audit.

## 2. Metriche definitive
| Misura | Valore |
|---|---|
| Domande attive | **4.791** (MCU 1.555 · SPI 700 · XMN 792 · SER 588 · ALT 419 · ANI 371 · FUM 366) |
| Concetti giocabili distinti (senza doppio conteggio) | **5.031** (da domande + profili non già risposte) → obiettivo 5.000+ **raggiunto** (margine +31) |
| Profili a indizi | 557 record = 542 nomi distinti (+15 duplicati documentati) — obiettivo 500+ raggiunto |
| Fatti documentati (fonte singola secondaria) | 4.953 · **verificati 73 domande «verificata»** (relazioni Atlas) · 10.000+ verificati = obiettivo permanente, non raggiunto |
| Stato verifica domande | documentata 4.365 · indicata 350 · verificata 73 · catalogo 3 |
| Tipologia | film 3.087 · serie TV 897 · animazione 371 · fumetto 366 · trasversale 70 |
| Difficoltà (scala motore 1–4) | 1: 591 · 2: 1.934 · 3: 2.006 · 4: 260 |
| ID emessi / ritirati (append-only) | 5.165 / 374 (ogni ritirato con motivo) |

Domande/concetti: +~100 nuove (WandaVision, Hawkeye, Moon Knight, She-Hulk, Echo, Agatha All Along, più lotti `lotto6_*` della fase) e −84 ritirate per duplicato semantico; netto rispetto a R33: 4.069 → 4.791.

## 3. Audit globale (una fase)
- **Similarità** (`tools/quiz_q2_similarita.py`, intero catalogo): A esatti 2, B bloccanti 1, B dubbi 178, C concettuali 29, E inverse 11. Ogni coppia A/bloccante e i dubbi ≥ 0,77 sono stati esaminati a mano; i dubbi < 0,77 filtrati (cast/regia di opere diverse, stessa persona in lavori diversi = fatti distinti). **84 domande ritirate** (si conserva la più antica; in 4 casi con risposte divergenti si è tenuta la versione coerente con la fonte: Blade II/Nomak, New Mutants, Urich, Elektra). Registro: `data/quiz/q2/revisioni.tsv` (`RITIRA`, motivo «Q2 FINAL audit similarità») e `data/quiz/q2/final/registro_correzioni.tsv`.
- **16 esclusioni R33**: riconciliazione completa in `data/quiz/q2/final/riconciliazione_lotti.tsv`: righe nei lotti 1.417 = 1.232 attive + 185 non attive (101 concetto già coperto da domanda precedente, 84 ritirate per similarità). Nessuna riga sparisce senza motivo.
- **64 risposte più lunghe**: 64 operazioni `OPZ` (R33) + 12 ulteriori correzioni nella fase (lotti nuovi e 3 domande storiche). Lint di qualità finale: `risposta_nella_domanda` 3, `spiegazione_ripete_domanda` 2, `opzione_spia` 0, `risposta_piu_lunga` 0, `alternative_sproporzionate` 0 (i 5 residui sono falsi positivi/bordo, elencati in `qualita.json`).
- **Criticità documentali**: tutte le nuove domande hanno passo letterale verificato sulla pagina grezza (`quiz_r30_lotto.py`: 0 errori); spiegazioni con «Riscontro nel testo». Nessun promosso a «verificata».
- **Varietà e difficoltà**: 93 DIFF applicate, distribuzione sopra; mix tematico: lotti nuovi su personaggi, luoghi, oggetti, relazioni, cause (non cast/regia di massa).
- **Validazione strutturale**: build exit 0, 0 ERR quasi-duplicati; `tests/q2_test.py` (vedi §5).

## 4. Certificazione incrementale
Strumento `tools/quiz_q2_cert_incrementale.py`, registro `data/quiz/q2/cert/seconde_fonti.tsv` (vuoto per costruzione), documento `docs/QUIZ_Q2_CERTIFICAZIONE_INCREMENTALE.md`. Standard invariati (documentata ≠ verificata). 10.000+ verificati = obiettivo permanente non bloccante, mantenuto in `MASTER_ROADMAP.md`.

## 5. Collaudo finale
Eseguiti (solo i pertinenti, nessuna ripetizione inutile):
- `python3 tests/q2_test.py` → **16 ok, 0 FAIL** (build senza errori, shard coerenti, 4 opzioni distinte con corretta in `opts[0]`, stati di verifica ammessi, nessuna «verificata» senza URL, registro ID append-only coerente 5.165 emessi / 4.791 attivi / 374 ritirati con motivo, similarità A = 0, difficoltà 1–4 presenti, profili con ≥3 indizi senza rivelare il nome, `quiz2/core.js` e `quiz/index.html` invariati). Log: `data/quiz/q2/final/q2_test_esito.log`.
- Similarità finale: A 0, bloccanti 0, dubbi 97 (esaminati: fatti distinti), C 29 (stessa persona/risposta in opere diverse = distinti), E 7.
- `node tests/q1_core_test.js` → 21 PASS; `node tests/q11_core_test.js` → 31 PASS (persistenza `tvaquiz-v2`, ricompense, registro permanente: nessuna regressione).
- Caricamento domande, selezione casuale, correttezza (corretta = `opts[0]`, 4 distinte), filtri per gruppo/difficoltà/tipologia: coperti dal test Q2 e dai metadati di build; il motore Quiz non è stato toccato (`git diff` vuoto su `quiz/index.html`, `quiz2/core.js`), quindi le modalità esistenti restano compatibili.
- Non rieseguiti (codice invariato): suite Q1.1 UI, Tessera, Missioni, Atlas, packaging.

## 6. Criticità residue (dichiarate)
1. **10.000+ fatti verificati**: 73 «verificata»; le fonti primarie (marvel.com, comics.org) sono 403 e le wiki sono secondarie non indipendenti → crescita solo incrementale quando le fonti lo consentono.
2. 350 domande «indicata» (non verificate in modo indipendente) invariate.
3. Difficoltà su base euristica/audit (non misurata su risposte reali): calibrazione in Q3/Q6.
4. Margine sui concetti distinti ridotto (5.031 vs 5.000, +31): nuove deduplicazioni future richiedono nuovi contenuti per restare sopra soglia.
5. Fumetti 366 e sbilanciamenti per opera (es. Spider-Man/X-Men sopra, MCU/serie con meno copertura relativa) non forzati; cast/regia di massa sospesi per scelta.
6. Il test Q2 ripete la similarità completa (~10 min): costoso ma corretto.
7. Verifiche Apple reali non pertinenti a questa fase (solo dati).

## 7. Archivio per l'audit finale
`Q2_FINAL_ARCHIVIO_AUDIT.zip`: catalogo (shard `quiz2/data/q2`), sorgenti dei lotti (`r30/lotto*.txt` incl. nuove domande), registri evidenze/verifiche, revisioni e registro correzioni, riconciliazione lotti, metriche (`conteggi`, `concetti`, `copertura`, `qualita`, `r31/metriche`, `similarita`), fonti integrali acquisite (`quiz-raw`), esito test, strumenti di certificazione.
