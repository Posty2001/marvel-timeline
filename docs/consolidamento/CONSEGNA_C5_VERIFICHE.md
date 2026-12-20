# Consegna C — C5: verifiche mirate dopo l'accettazione intermedia di C4 (20/12/2026)

Stato: **IN TEST, nessuna build nuova, nessuno ZIP, nessun deploy.** Le correzioni sono nel branch `test/tva-archives` (commit separato, facilmente ripristinabile); entreranno nella prima build successiva. Consegna C **NON completata**; **R-001 resta APERTA** (serve il collaudo reale con due account). Produzione, kit FC c2.4, regole Firebase (SHA `0602328c…eef1`), baseline F0–F3, lockfile, roadmap, riserve esistenti, budget e sistemi congelati: **invariati**. Consegne D–F: non avviate.

Distinzione usata ovunque: **CONFERMATO** = riprodotto con un test eseguito (prima della correzione) · **IPOTESI** = dedotto dalla lettura del codice o dipendente da ciò che il simulatore non può provare · **NON ESEGUITO** = fuori dalla portata di questo ambiente. Tutti i test girano in **Chromium EMULATO** con **SDK Firebase FINTO**: le regole non sono applicate, quindi si misura solo ciò che il CLIENT tenta di scrivere. Safari/iPhone/iPad reali e l'emulatore ufficiale Firebase: **non eseguiti**.

## 1. Code offline `ST.mq` / `ST.ps` tra epoche e account — CONFERMATO e corretto lato client

**Lettura del codice (causa radice).** Le code delle Attività sono indicizzate per `pid` e non conservano né l'epoca né l'account di origine (`ST.mq[pid][fid] = {v, ts}`, `ST.ps['pid|did'] = {s, tot, ms}`), mentre `actcore.js` costruisce il percorso con l'epoca *corrente* (`__tvaF3Ep[pid]`). `flushMq`, `retryPending` e `reconcileMine` scrivevano quindi nel canale attuale qualunque voce trovata per quel `pid`. La coda della chat, invece, è già protetta (`ep`, `uid`, `qExpire`, `qPurge`).

**Riproduzione** (`python3 tests/fc_queue_test.py`, nuovo; stesso harness di `fc_ui_test`). Prima della correzione: **4 difetti confermati su 4 scenari, 6 controlli superati**.

| Scenario | Esito PRIMA | Esito DOPO |
|---|---|---|
| Q1 — «Sì» accodato in E1 con rete assente, rotazione E1→E2 (revoca/riattivazione da altro dispositivo), ritorno online | **ripubblicato in E2** (`pm/<fid>/alice` + `pmi`) | non scritto; voce scartata con avviso |
| Q2 — preferenza locale mai confermata («Sì» di versione precedente) al ritorno in una nuova epoca (`reconcileMine`) | **rimessa in coda e scritta in E2 da sola** | resta «Da riconfermare» (`rs`, `why:'ep'`), mai scritta |
| Q2b — «Sì» già confermato in E1, cloud vuoto in E2 | non ripubblicato, ma **cancellato in silenzio** dal dispositivo | **conservato** come «Da riconfermare» (nessuna perdita) |
| Q3 — risultato di duello in coda (`ps`) nato prima, dispositivo online in E2 | **punteggio pubblicato in E2** | scartato con avviso |
| Q4 — cambio account sullo stesso dispositivo e stesso Nexus (Alice accoda, Bob entra) | **intenzione di Alice pubblicata a nome di Bob** | non pubblicata né toccata (resta di Alice) |
| Q5 — controllo positivo: stessa epoca e stesso account | la ripetizione parte | la ripetizione parte (invariato) |

Dopo la correzione: **14/14**. Preferenze Match, risultati dei duelli, operazioni pendenti e cambi account sono tutti coperti.

**Correzione (solo client, `friends3/act.js`).** Ogni intenzione accodata riceve `ep` e `u` (epoca e account di origine). Una voce parte solo nel proprio canale e per il proprio account; `purgeStale()` scarta le voci di un'epoca precedente (con un messaggio, mai in silenzio) e lascia intatte quelle di un altro account. Le voci senza i due campi (versioni precedenti) valgono solo per un Nexus senza epoca. `reconcileMine` non rimette più in coda né cancella le scelte nate in un'altra epoca: le conserva come «Da riconfermare: il legame è stato riattivato». Un duello iniziato in un'epoca non invia il risultato in un'altra. Contatori e indicatori «In attesa di conferma» contano solo le voci proprie. **Nessuna regola Firebase toccata.**

**Non provato / IPOTESI (dichiarate, non nascoste):**
- Le regole vere potrebbero già rifiutare alcune di queste scritture (per esempio un punteggio per un duello inesistente in E2): il simulatore non applica le regole, quindi non lo so; in ogni caso il client non le tenta più.
- `finishGame` (partita in corso mentre l'epoca ruota): la guardia è implementata ma **non ha un test automatico dedicato**.
- Le preferenze locali `pf` (Forse/Non ora/«Sì» confermati) sono indicizzate per `pid`, non per account: su un dispositivo condiviso un secondo account dello stesso Nexus le vedrebbe. **Non corretto** (richiede una decisione: partizione per account di un dato che oggi vive in `ST.pf`); registrato come riserva.
- Dopo una revoca, le voci in coda restano sul dispositivo finché non c'è un nuovo ciclo attivo (non partono mai, ma non sono ripulite subito come nella chat). Da decidere se allinearsi alla chat.

## 2. Messaggi d'errore che citavano la mancata pubblicazione delle regole F3 — corretti

Sei punti riscritti **senza attribuire automaticamente ogni `PERMISSION_DENIED` a regole mancanti**: elencano le cause plausibili (legame riattivato in una nuova sessione, richiesta ritirata, blocco, accesso non verificato) e citano le regole solo come ultima possibilità. `friends3/act.js` (`errBox`, `errMsg`), `friends3/core.js` (`f3/rules-old`, `f3/cancel-denied`), `friends3/ui.js` (sincronizzazione Tessera), `friends3/chat.js` (lettura chat). Il test esistente che cercava «Il server non ha accettato» continua a passare. Il nome interno `rulesOld`/`f3/rules-old` resta (rinominarlo toccherebbe molti punti senza beneficio per l'utente).

## 3. Affinità: pesi quando una componente della formula 40/40/20 non c'è — chiarito

`actcore.affinity` restituisce ora, **senza cambiare il punteggio**, i pesi effettivi (`w`, somma 100), il motivo di ogni componente mancante (`miss`) e `redistributed`. L'interfaccia mostra, per ogni categoria in cui un peso è stato ridistribuito: «Pesi usati: in comune 50 % · posizioni 50 % (fasce: solo per due Tier List)» oppure «in comune 100 % (posizioni: servono almeno 3 elementi in comune; fasce: solo per due Tier List)», più una riga di spiegazione nella scheda Affinità di Insieme e la regola nella nota di Rankings («il suo peso passa alle altre in proporzione»). Test del nucleo: `node tests/f3_core_test.mjs` → 15 gruppi (2 asserzioni nuove: pesi `{O:100}` e `{O:50,P:50}`, somma 100). Il vecchio controllo UI sul testo «Pesi: 40 %» è stato aggiornato al nuovo testo (che dichiara ancora 40/40/20).

## 4. Confronti prima/dopo a parità di condizioni

Prima = build c4 (`1a338aa`, worktree separato); dopo = branch corrente. Stessi dati sintetici (identici per costruzione, `tools/cc_c5_shots.py`), viewport, tema, sezione e posizione di scorrimento; animazioni, transizioni e scorrimento morbido disattivati in entrambi.

- **90 coppie**: 3 sezioni (Insieme, Rankings/Affinità, Match) × 5 formati (390×844, 820×1180, 1180×820, 1440×900, 2560×1440) × 3 temi × 2 posizioni (in alto / sezione Affinità). Nessuna schermata vuota, nessuna coppia di dimensioni diverse.
- **Rumore di fondo misurato**: due esecuzioni dello stesso codice su 42 coppie → **0 differenze** (max 0,000 %). (Un primo tentativo aveva dato differenze enormi in «Insieme»: era una mia misura sbagliata — scorrimento morbido e transizioni ancora in corso — non un difetto dell'app; corretto il metodo prima di usare i numeri.)
- **Match**: 0/30 coppie cambiate (come atteso: sezione non toccata).
- **Rankings**: 30/30 cambiate, **solo nella scheda Affinità** (stessa area in tutti i temi per ciascun formato).
- **Insieme**: in alto nessuna differenza (tranne 2560×1440, dove la scheda è visibile: 0,4–0,8 %); nella posizione «Affinità» differenze nella fascia delle card Affinità/Campi condivisi (la riga aggiunta allunga la card e sposta lo scorrimento).
- Composizioni affiancate in `docs/consolidamento/consegna-c5/`; l'insieme completo (90 composizioni) è nello ZIP consegnato; misure in `confronto.json`.

## 5. Tema chiaro e automatico — acquisiti

Tutte le 90 coppie includono tema scuro, chiaro e automatico. **Trovata e corretta una mia svista di metodo**: Friends legge il tema all'apertura (`data-t`), quindi cambiare `tvaDS.theme` a Friends già aperto lasciava le schermate scure con il nome «chiaro». Ora il tema si imposta e Friends si riapre; per ogni formato è registrato `data-t` e la luminanza dello sfondo (scuro ≈ 25, chiaro = automatico con sistema chiaro ≈ 218) in `temi_*.json`. **Automatico con sistema scuro non catturato a parte**: coincide con il tema scuro (verificato da `b1_theme_test`).

Osservazione (IPOTESI, non è un difetto dimostrato): se il tema globale cambia mentre il pannello Friends è già aperto, il pannello non si ridisegna finché non lo si riapre. Dal pannello l'utente usa il proprio pulsante tema, che funziona; il caso richiede di cambiare il tema globale dietro l'overlay.

## 6. Matrice di compatibilità dell'Atelier — quattro combinazioni, stati diversi

`tools/cc_c5_atelier.py`: quattro combinazioni salvate sul profilo di prova, calcolate con il dry-run reale (nessuna regola inventata):

| Combinazione | Sfondo | Tema | Cornice | Titolo | Effetto | Stato |
|---|---|---|---|---|---|---|
| Archivio completo | ✓ | ✓ | ✓ | ✓ | – | ✓ Completa |
| Variante in arrivo | ✕ | ✓ | ✓ | ✓ | – | ◐ Parziale |
| Leggenda | ✕ | ✕ | ✕ | ✕ | ✕ | ✕ Bloccata |
| Solo cornice | – | – | ✓ | – | – | ✓ Completa |

Identici su 5 formati × 3 temi (15 catture, nessun errore di pagina). **Difetto confermato e corretto**: nella colonna destra a 1440×900 la tabella usciva dal pannello e l'ultima colonna («Effetto») risultava tagliata (la cella ✕ di «Leggenda» era a metà). Correzione solo CSS in `tessera2/combo.js` (tabella a larghezza fissa, colonna nomi al 27 %); `tessera2.css` invariato (guardia T0 G4). Osservazioni non corrette: la legenda usa il glifo ◐ che nel carattere di ripiego appare come mezzo cerchio minuscolo; il glifo ◐ compare solo sul chip di ogni combinazione, mai nelle celle (per progetto: le celle sono ✓/✕/–).

## 7. Stato operativo aggiornato

Le **regole FC sono già state pubblicate dall'utente sul progetto Firebase TEST** `tva-friends-test`: non si chiede una nuova pubblicazione. Questo è un dato riferito dall'utente: non lo ho verificato io (non ho accesso a Firebase). **R-001 resta APERTA** finché non c'è il collaudo reale con due account (`docs/consolidamento/CONSEGNA_C_PUBBLICAZIONE_TEST_E_COLLAUDO.md`, sezione collaudo). Il rollback documentato resta quello a regole di sospensione, mai il ripristino diretto di F3.

## Verifiche eseguite (su codice finale, serialmente)

`fc_queue_test` 14/0 · `f3_core_test` 15 gruppi · `f2_ui` 110/0 · `f4_ui` 57/0 · `fc_ui` 26/0 · `f13_open` 0 errori · `f4_sync` 11/0 · `c3_ui` 114/0 · `c1_combo_ui` 30/0 · `c1_zorder` ok · `tessera2_ui` 110/110 · `tessera_t0` 76/0 · censimento OK · `tessera2_core` 13 · `ca_innerhtml_guard` ok · `f3_ui` 105/0 (dopo l'aggiornamento del solo testo atteso sulla formula).

## Cosa resta (non eseguito qui)

Collaudo con **due account reali** (R-001), Safari/iPhone/iPad reali, locandine reali (in sandbox `image.tmdb.org` è bloccato), una build/ZIP che includa questa correzione, decisione sulle due riserve (preferenze locali per account; pulizia immediata delle code dopo revoca), test dedicato di `finishGame`.
