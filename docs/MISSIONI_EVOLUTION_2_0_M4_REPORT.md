# Missioni ed Evolution 2.0 — M4 «Stagioni» (03/12/2026, build `20261203-1700-m4`)
Stato: **IMPLEMENTATA in TEST, in attesa di collaudo Apple e approvazione. NON completata.** M5 NON avviata. Produzione non toccata.

## 0. Approvazione grafica M3.1 e verifica Variante Prima
- Direzione grafica di M3.1 APPROVATA dall'utente (9,3/10): nessun ulteriore restyling di emblemi, sigilli, specializzazioni.
- Verifica richiesta: lo sfondo animato **Variante Prima** è (a) mostrato tra le ricompense della celebrazione (anteprima SVG non vuota) e (b) sbloccato/equipaggiabile nella Tessera quando `evo-leg-variante-prima` è nel registro (guardia `locked('sfondo','variante-prima')` = false, titolo sbloccato, scelta salvata non rimossa dal sanitizzatore); bloccato senza mandato. Test: `tests/m31_ui_test.py` (20/20).

## 1. Regole (invariate rispetto a quanto approvato)
10 sigilli = 1 Stagione; +500 XP per Stagione validamente conclusa, una sola volta; max 3 sigilli dai Rapporti giornalieri per settimana; nessuna penalità di inattività, nessun azzeramento punitivo. Soglie/ricompense/XP precedenti non modificate.

## 2. Fonte canonica
Registro permanente nel ledger `…-missioni-v2` (nessuna nuova chiave di salvataggio): `sgs:<chiave-attività>` = sigillo registrato (consumo), `sgi:<settimana>` = settimana di attivazione, `stg-<n>` = Stagione conclusa (+500, `grant` idempotente). Il registro cresce soltanto e si fonde per unione (sync/import/export già coperti da M0: viaggia nel profilo come `missioniV2`).
- Contano: Rapporti (sigillo del giorno), Ordini, missioni sostitutive, missioni classiche (solo settimane successive a quella di attivazione), capitoli, campagne — solo voci `src:'v2'` (e classiche `src:'classic'` oltre l'attivazione).
- NON generano sigilli: missioni migrate, capitoli riconosciuti in modo retroattivo (`derived`), semplici importazioni di progressi storici.
- Il progresso stagionale autentico già registrato è preservato (anche in import/sync). Un utente con ≥ 10 sigilli autentici v2 riceve alla prima attivazione le Stagioni già maturate (+500 ciascuna, una volta, con avviso).
- Variante Prima e Due Stagioni leggono `stagFatte(st)` (conteggio delle chiavi `stg-<n>`): contatore provvisorio `seasonSeals` eliminato. Ogni ricompensa già ottenuta è preservata.

## 3. Interfaccia
Scheda «Stagione» nella barra del Centro Missioni (Oggi · Campagne · Stagione · Evoluzione; nessun passaggio ridondante, l'integrazione definitiva resta in M5). Identità ambra/oro coerente con Campagne M2d ed Evolution M3.1: anello a dieci segmenti, percorso dei dieci sigilli con medaglie per tipo (Rapporto, Ordine, sostitutiva, classica, capitolo, campagna), indicatore Rapporti settimanali n/3, ricompensa +500 XP, storico delle Stagioni concluse, celebrazione cinematografica (barre, raggi, anello che si compone, contatore XP; solo visiva, non assegna nulla; reduced-motion rispettato). iPad: due colonne. Screenshot in `docs/missioni2/m4/`.

## 4. Verifiche (Chromium emulato, profili sintetici)
Vedi tabella finale nel messaggio di consegna: m4_core 9, m4_ui 26 (deduplicazione, riconoscimento retroattivo, cambio settimana, persistenza/ricarica, import/export, sync, nessuna regressione XP), m3_core 18, guardie T0 62, censimento, tessera2 core 13 / UI 110, m0–m3 core+UI, m2_guard, m31_ui 20, release_packaging, sw_cold_offline, suite legacy modificate in M3.1. Limite: **nessuna verifica su Safari/iPad reali**.
Correzioni di test emerse: `tessera2_core_test.js` aveva attese obsolete da M3 (15 sfondi, emblemi fino a e64) → aggiornate (nessuna modifica al codice).

## 5. Questioni aperte da decidere
1. **Sovrapposizione con la Stagione TVA classica** (+500 con 10 missioni classiche, `titoliStagione`): una nuova missione classica alimenta entrambi i contatori → possibile doppio +500. Da risolvere in M5 (decisione dell'utente); nessun XP classico modificato.
2. Le missioni classiche della settimana di attivazione sono escluse (scelta prudente anti-retroattività).
3. Nessun nuovo titolo Tessera per le Stagioni v2 (non specificato: non inventato).
4. Contatore Stagioni ora canonico; M5 deciderà la navigazione unificata nella Centrale TVA.
