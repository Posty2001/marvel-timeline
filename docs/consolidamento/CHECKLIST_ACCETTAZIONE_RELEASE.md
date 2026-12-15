# CHECKLIST ACCETTAZIONE — RELEASE CONSOLIDATA (CP13)

Ogni voce richiede evidenza allegata (output di comando, cattura, report). «Emulato» e «reale» sempre distinti.
- [ ] Nessuna riserva B (bloccante) aperta nel REGISTRO_RISERVE (R-001, R-006, R-008 almeno)
- [ ] Nessuna vulnerabilità critica nota; SRI/CSP/Firestore residuo sistemati; `differential-review`+`owasp-security` eseguiti
- [ ] 0 perdite dati nei test (profilo vuoto/medio/pieno/corrotto; import/export; ripristino da backup antichi incl. Time Crisis/Escape)
- [ ] Migrazioni con copia `-bak` e confronto prima/dopo
- [ ] Guardie: T0, censimento, core Tessera, f13_open, suite Friends, quiz_csp, release_packaging, cold_offline, suite d'area
- [ ] KNOWN_FAILS: ogni voce risolta con causa radice o motivata e accettata dall'utente
- [ ] Punteggi (con evidenza): design ≥9,5 · uniformità ≥9,5 · iPhone/iPad ≥9 · funzionalità ≥9 · contenuti ≥9 · prestazioni ≥9
- [ ] Prestazioni misurate (avvio mediana di 3, peso pacchetto <25 MB, memoria) — etichettate emulate/reali
- [ ] Accessibilità: contrasto AA misurato, focus visibile, tastiera, reduced-motion
- [ ] Collaudo reale su iPhone e iPad (v/o) a cura dell'utente: Home, Atlas, Tessera, Centrale, Quiz, Arcade, Rankings, Friends (due account), Timeline, Miss Minutes
- [ ] Friends: privacy ascoltatori dimostrata; regole collaudate sull'emulatore ufficiale; baseline/lockfile invariati
- [ ] Costi: 0 € aggiuntivi; nessun servizio a pagamento attivato
- [ ] Nessuna funzionalità cancellata reinserita; nessun requisito perso (registro requisiti aggiornato)
- [ ] Documentazione/roadmap/CLAUDE.md/skill TVA aggiornate
- [ ] **Piano di rollback**: ZIP produzione corrente conservato e testato; tag `release/pre-consolidamento`; procedura di ripristino scritta; dati utente su chiavi additive non toccati dal rollback
- [ ] **Approvazione esplicita dell'utente** per la pubblicazione
