# Missioni ed Evolution 2.0 — M5.1 «Obiettivi personali e revisione tecnica finale» — build `20261203-1800-m51`

Stato: **in TEST, in attesa del tuo collaudo finale; macro-fase NON dichiarata completata.** Solo `test/tva-archives`; produzione non toccata; nessun servizio esterno; 0 €.
Riferimento precedente: M5 `20261203-2330-m5` (grafica approvata 9,2/10). Quiz Marvel non avviato.

## A — Obiettivi personali («I miei obiettivi»)
- Sezione dentro la scheda **Oggi** (nessuna nuova sezione). Fino a **3 obiettivi attivi** (massimo 12 in elenco incluso lo storico dei completati).
- Sette tipi: completa una saga; guarda N titoli; guarda N episodi; esplora N dossier; visita N universi; concludi una campagna; ottieni un sigillo di specializzazione.
- Crea / modifica / elimina (con conferma in linea che dichiara «nessun progresso dell'app cambia»); avanzamento e completamento automatici (notifica «Obiettivo raggiunto»).
- **Conteggio dichiarato nel modulo**: per titoli/episodi/dossier/universi *parte da adesso* (i già fatti prima della creazione non contano; base `b` registrata alla creazione). Saga, campagna e sigillo usano il **progresso reale già registrato** (incluso). Per le saghe contano solo i titoli già usciti.
- Nessun XP, nessuna scadenza, nessuna penalità, nessun obbligo. Un obiettivo già raggiunto non si può creare. Il completamento è permanente anche se un contatore scende e si lega alla *versione* dell'obiettivo (modificarlo non eredita un completamento vecchio).
- **Persistenza**: campo opzionale `ob` nel registro v2 esistente (`marvel-ultimate-timeline-missioni-v2`): backup, importazione, esportazione e sincronizzazione lo trasportano senza nuove chiavi. Unione tra dispositivi commutativa e idempotente (ultima scrittura per versione; l'eliminazione è una lapide, potata dopo 180 giorni/max 60). Eliminare non cambia alcun dato dell'app (provato).
- File nuovi: `missioni2/obiettivi.js` (nucleo puro), `obiettivi_ui.js`, `obiettivi.css`; modifiche additive in `core.js` (`ob`), `segnali.js` (`obCtx`), `missioni2.js` (tick, disegno, nuovo parametro `forza` del refresh), `index.html` (loader), `sw.js` (precache).
- Difetti trovati dai test e corretti: (1) il modulo non si apriva perché la guardia anti-ridisegno bloccava anche il refresh esplicito; (2) i campi del modulo erano 39–42 px per una regola globale della modalità scura → ora ≥ 44 px (specificità alzata solo su questi due controlli).

## B — Archivio sigillato più compatto
Otto voci, quattro viste, ricompense (10 XP) e regole **invariate**. Le voci ancora sigillate sono ora su **una riga compatta** (icona più piccola, «Voce sigillata · si apre con: <area>»); il «+10 XP» ripetuto sette volte è detto **una volta** nella nota e letto comunque dallo screen reader (`aria-label` completo). Bersagli ≥ 44 px, area sempre dichiarata, contrasto invariato.
«Cinque sigilli» = sigilli di specializzazione (confermato).

## C — Revisione tecnica finale: eredità continua (caso limite)
**Difetto reale trovato e corretto.** Con test mirato (`tests/m51_ered_test.js`, funzioni reali `stagioni.js` + `core.js`), rosso prima del fix (3 FAIL, 6 chiavi contate due volte):
1. `legacyMatura` ignorava le chiavi già ereditate: dopo l'unione di due dispositivi il tratto «maturava» e il blocco classico dava +500 anche su attività già diventate sigilli v2.
2. Il tratto classico era identificato per **posizione**, ma `mergeBank` accoda «locale + ricevuto»: con ordini di sincronizzazione diversi le chiavi già premiate scivolavano oltre `fest × 10` e diventavano sigilli ereditati.

Correzione (additiva, nessuna revoca): ordine **canonico cronologico** del registro classico (uguale su ogni dispositivo) in `missioni2/stagioni.js` e nel gate speculare di `index.html`; una Stagione classica matura non si assegna se il suo tratto contiene chiavi già ereditate (le chiavi non ereditate si trasferiscono comunque, tetto 9). Verificato: ordini AB/BA, registri divergenti, Stagione classica assegnata prima e unione dopo, idempotenza, attività successive all'unificazione **fuori** dal trasferimento storico, nessuna Stagione v2 dalla sola eredità, ricompense/sigilli già ottenuti mai revocati. Il test M5 che codificava il comportamento difettoso (`m4_core_test`) è stato corretto di conseguenza.
**Limite dichiarato:** il registro classico non conserva *quali* chiavi hanno premiato *quale* Stagione; l'attribuzione è la convenzione canonica (cronologica). I conteggi restano esatti.

## D — Preservazione
Campagne M2d, Evolution M3.1, Stagioni M4.1, navigazione M5, regole XP, dati personali, salvataggi, ricompense e offline: invariati (suite sotto). Agente sul Campo: nessuna modifica; revisione in macro-fase Arcade; **nessun XP da Arcade**.

## E — Verifiche (Chromium emulato, dati sintetici, suite in sequenza)
Core: m0 32 · m1 31 · relKey 1276/1276 · m2 12+5 · m3 18 · m4 22 · m5 14 · **m51_core 15** · **m51_ered 10** · a5 46 · tessera2 13.
UI: m0 17 · m1 21 · veterani 15 · m2 31 · m3 38 · m31 20 · m4 21 · m5 52 · **m51 24** · b2 120 · a5 17 · tessera2 110 · t9 40 · pref_ch 19.
Guardie Tessera: T0 62/62, censimento «catalogo congelato rispettato». Offline a freddo: 0 errori, 354/354 immagini in cache.
Screenshot: `docs/missioni2/m51/` (iPhone 390 e iPad 820: obiettivi vuoto/3 attivi/modifica, Archivio compatto).

## Non eseguibile / residui
- **Safari iOS e iPad reali**: scorrimento, safe-area, tastiera nei moduli degli obiettivi, PWA/offline — da collaudare tu.
- `d3a_test`: baseline mancante (preesistente, `tests/KNOWN_FAILS.json`). Crawl `index.html` del packaging: avviso preesistente.
- Dipendenza futura: soglie «Agente sul Campo» (Time Crisis rimosso, Multiverse Escape sospeso) → macro-fase Arcade.
- Matrice completa M0–M5.1: `docs/missioni2/M5_MATRICE_REQUISITI.md`.

Dopo il tuo collaudo finale: congelamento della build e aggiornamento di Master Roadmap, CLAUDE.md, Design System e skill TVA (non fatto ora, come richiesto).
