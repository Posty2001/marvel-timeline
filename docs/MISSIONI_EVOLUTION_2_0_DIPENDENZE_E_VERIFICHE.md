# Missioni ed Evolution 2.0 — dipendenze future e verifiche legacy non eseguibili

## Dipendenze future
1. **«Agente sul Campo» (specializzazione Arcade, sigilli con 3–4 giochi diversi).** Con la rimozione di Time Crisis e la sospensione di Multiverse Escape previste nella macro-fase Arcade, i requisiti diventano irraggiungibili per i nuovi utenti. Soglie **non modificate** senza approvazione; revisione programmata nella macro-fase Arcade; i sigilli già ottenuti restano permanenti (nessuna revoca). Le ricompense Arcade restano solo di prestigio.
2. **Friends 3.0**: leggerà Missioni/Evolution dalla stessa identità della Tessera (identità digitale unica), nel rispetto della privacy; nessun profilo indipendente.
3. **Rankings**: integrazione futura in sola lettura (`window.tvaRankInfo`).
4. **Quiz Marvel**: la sua evoluzione sarà progettata e approvata insieme prima di qualsiasi sviluppo; fino ad allora XP solo indiretto via Rapporti, mandati Quiz solo prestigio.
5. **Obiettivi personali**: oltre ai 7 tipi di M5.1 serve una specifica dell'utente (non inventata).
6. **Eredità Stagioni**: l'attribuzione chiave→Stagione è una convenzione canonica dichiarata (conteggi esatti).

## Verifiche legacy non eseguibili (preesistenti, non legate a Missioni)
- `d3a_test`: baseline mancante.
- `tva_old.py`: non eseguibile (baseline mancante).
- FAIL storici identici pre-M3.4 e falsi positivi di modello in `tests/KNOWN_FAILS.json` (`bl_test`, `fx_test4`, ecc.): non alterati.
- Crawl `index.html` nel packaging: avviso preesistente (identico nel repository).
- Verifiche Apple reali (Safari iOS/iPadOS: scorrimento, safe-area, offline, PWA, tastiera): da eseguire dall'utente; l'emulazione Chromium non le sostituisce.
