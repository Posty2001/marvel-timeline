# Friends 3.0 — F1 «Account, identità, Nexus privato» — report (10/12/2026)
Build TEST `20261210-1300-f1`. **In attesa di collaudo e approvazione; F1 NON completata.** Solo `test/tva-archives`, progetto Firebase TEST `tva-friends-test` (Spark, nessuna fatturazione, nessun Analytics). Produzione e core congelati non toccati.

## Realizzato
- Moduli lazy `friends3/` (`core.js` puro, `net.js`, `ui.js`, `icons.js`, `friends3.css`, `config.json` pubblica TEST, SDK Firebase 10.13.0 locale con SRI in `vendor/`). App Firebase **con nome** `tva-friends3`, mai l'app di default (produzione). Solo Realtime Database + Auth.
- Registrazione, accesso, verifica e-mail (con `reload()` + rinnovo token), recupero password, uscita; stati di connessione; sessione persistente locale.
- Identità unica: Friends legge Tessera/Variante (`tvaFriends.bridge`, `tvaIdentity`, `tvaT2.publicIdentity`), nessun secondo profilo; collegamento locale account↔VAR-ID (stati: nessuno / collegato / altro account / Variante cambiata, con conferma esplicita).
- Condivisione selettiva con consenso esplicito (identità minima + 12 campi, ritiro immediato, card cloud allineata al consenso).
- Nexus privato: creazione, invito monouso 24 h, richiesta di adesione, **doppia conferma**, max 2 membri, uscita, blocco/sblocco, riattivazione con consenso di entrambi.
- Grafica fedele al prototipo F0 Final Polish: scuro predefinito, chiaro/automatico selezionabili, layout iPhone / iPad verticale / iPad orizzontale, nessuna sovrapposizione con la linguetta Miss Minutes (test).
- Ramo Firestore legacy (`friends3-js`) **neutralizzato** (`ON=false`); codice e chiave `friends3-link-v1` conservati. `Squadre`, Quiz 2.0, Image Resolver, Arena 2.0: non toccati.

## Scostamenti dichiarati (da approvare)
1. **Regole F1** (`firebase/friends3-kit/f1/database.rules.f1.json`, generate dalla baseline che resta immutata): servono due aggiunte minime perché la baseline non permette al creatore di elencare le richieste (`join`) né esiste un nodo `card`. Finché non le ricollaudi sull'emulatore ufficiale (`f1/RUN_F1.md`) e non le pubblichi, l'app mostra «regole non aggiornate» per elenco richieste e pubblicazione card.
2. **Token d'invito** = pid + segreto (il DB conserva solo l'hash): la baseline non consente all'invitato di risolvere il pid dal codice.
3. **SDK**: riuso quello globale se è 10.13.0, altrimenti copia locale (DT8).
4. **Campi non ancora disponibili** (nessun accessor in sola lettura nei moduli congelati): XP, sigilli, vetrina, badge, estetica → dichiarati «non ancora disponibile», mai simulati.
5. Navigazione con le sole sezioni esistenti (Insieme, Tessere, Impostazioni); Chat/Attività/Rankings/Archivio = F2–F4, nessuno slot vuoto. «Elimina definitivamente» non presente (F2).
6. Chiave locale `marvel-ultimate-timeline-friends3-nexus-v1` fuori da backup/profilo (decisione D10 in F2).

## Verifiche eseguite (in questa sessione)
- `node tests/friends3_config_guard_test.mjs` 19/19; `node tests/f1_core_test.mjs` 42/42 (flussi reali sul **simulatore** di regole, NON ufficiale); regressione F0 (49 test) sulle regole F1 e `f1.rules.test.mjs` 8/8 sul simulatore; lint regole 0 problemi; `npm run baseline` integra.
- `python3 tests/f1_ui_test.py` 34/34 (Chromium emulato, rete SIMULATA: nessun contatto con Firebase) su iPhone 390×844, iPad 820×1180 e 1180×820.
- Guardie: `tessera_t0_test.py` 62/0, `tessera_censimento --verifica` OK, `quiz_csp_test.py` 14/0, `release_packaging_test.py` 21/0.
## NON eseguito
Emulatore ufficiale sulle regole F1; qualsiasi accesso reale a `tva-friends-test` (la sandbox non raggiunge Firebase); Safari/iPad reali; collaudo a due dispositivi. Il test end-to-end reale spetta all'utente dopo il deploy TEST.
