# Kit FC c2.4 — CONGELATO (18/12/2026)
- Collaudo ufficiale INTEGRALE del kit definitivo c2.4 (PC Windows dell'utente, emulatore ufficiale; riferito dall'utente e confermato da ChatGPT, non eseguito da Claude): 118/118 PASS, passi 0–9 superati, zero regressioni.
- FC-12c: `cancellato-PERMISSION_DENIED`, 0 eventi, nessun nuovo contenuto divulgato.
- Regole FC SHA-256 `0602328cca79811b321a05f9880a72ca06f09b5829403a040fc74f7a5325eef1`; manifest `fc/MANIFEST_FC.json` (19 file) = riferimento. Nessuna modifica a `fc/` senza richiesta esplicita e nuovo collaudo.
- Rollback: SOLO regole di sospensione (`firebase/friends3-test/firebase.suspend.json`); mai ripristino diretto di F3 dopo l'attivazione delle epoche.
- Prossimo: pubblicazione su `tva-friends-test` (a cura dell'utente) e collaudo reale build `20261217-2000-c3` con due account. **R-001 APERTA** fino alla prova reale. Produzione congelata; nessun deploy di Claude.
