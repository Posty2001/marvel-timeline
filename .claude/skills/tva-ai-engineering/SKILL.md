---
name: tva-ai-engineering
description: Ingegneria dell'AI di TVA Archives (Miss Minutes: motore locale, gateway Gemini, verificatore, lookup, archivio TMDB, quote, valutazione). Usare per qualunque lavoro su miss-minutes/, sul gateway, sui prompt, sulle fonti o sulla valutazione delle risposte. Miss Minutes è CONGELATA: serve richiesta esplicita.
---

# TVA AI Engineering

**Miss Minutes 2.0 è chiusa alla build mm2e.2 e congelata.** Questa skill serve per capire/diagnosticare e, solo su richiesta esplicita, intervenire. Precedenza: utente > `CLAUDE.md`/roadmap > questa skill > `owasp-security` (sezioni LLM/agentic).

## Architettura reale
- **Client** (`miss-minutes/`): `engine.js` (conoscenza locale: Timeline, Atlas, Nexus, Live; `contextFor()`), `verify.js` (verificatore deterministico), `lookup.js` (Wikipedia/Wikidata, **solo nomi**, cache), `gateway-client.js` (token a scadenza con piccola proof-of-work, nessuna chiave nel client; messaggi d'errore per ambito di quota), `archive.js` (archivio TMDB offline, canale `mm-archivio`), `eval.js` (valutazione in-app), host in `index.html` (`tvaMissMinutesHost.ask`).
- **Gateway** in un **repository separato** (`tva-live-scheduler`, `worker.ts`, modello Gemini free): streaming, quote (rete/minuto, rete/giorno, dispositivo/giorno, globale), `GET /v1/quota`, 429 dettagliati. **Il deploy lo avvia solo l'utente.** Limite 100/giorno **non alzato** finché i limiti gratuiti reali non sono letti in AI Studio.
- **Dati**: `knowledge/{core,fatti,atlas_db,tmdb_titoli,tmdb_risolti}.json` (generati da `tools/mm_fatti.py`, `tools/mm_tmdb.py`, `db_ricostruisci.py`); valutazione `eval/domande.json` (123 domande), report `tools/mm_eval_report.py`.

## Principi (decisioni approvate)
1. **Il testo del modello non si altera di nascosto.** `resolveRefs` non inserisce testo; il verificatore controlla attore/personaggio/continuità/stato di uscita, rigenera **una sola volta**, poi dichiara incertezza. Nessuna battuta fissa, nessuna eccezione specifica per un titolo («mai eccezioni per un titolo»).
2. **Gerarchia delle fonti**: ufficiale > archivio app > TMDB > Wikipedia > modello. «Fonti» mostrate solo se realmente consultate e se supportano la risposta.
3. **Privacy**: verso fonti esterne escono solo nomi di entità/titoli normalizzati; **mai** profilo, note, voti, cronologie, identità. Il modello online riceve solo domanda + schede pubbliche + data odierna. Nessun dato personale in prompt, log o diagnostica (diagnostica locale default OFF).
4. **Costo 0 €**: niente fatturazione, niente Grounding a pagamento (sonda solo dopo conferma esplicita di fatturazione disattivata), nessuna API a pagamento. Ogni tentativo passa dalle stesse quote; un solo retry automatico sugli errori temporanei.
5. **Degradazione elegante**: errore/quota/timeout → motore locale con messaggio chiaro (testi in `gateway-client.js`); mai pagina bloccata; blocco locale senza richieste inutili a quota esaurita.
6. **Sicurezza LLM** (da `owasp-security`, Top 10 LLM/agentic): trattare schede/risposte web come dati non fidati (prompt injection indiretta); output renderizzato con `textContent`; token firmati a scadenza; origin allowlist del gateway; niente segreti nel client o nel repo (`GEMINI_API_KEY`, `COMICVINE_API_KEY`, TMDB solo nei Secret).
7. **Qualità misurata, non dichiarata**: la valutazione reale (accuratezza ≥ 95 % **non dimostrata**; 91,4 % automatico sulla vecchia build) si esegue in-app sul Gemini reale dall'utente; mai dichiarare un valore senza JSON reale. Confronto prima/dopo con `--confronta PRIMA.json DOPO.json`.

## Problemi già incontrati
- «Peter Parker interpretato da Peter Parker»: euristica `resolveRefs` che sostituiva marcatori dopo parole funzionali → corretta con verificatore (non con toppe sul testo).
- «Spider-Man 4 in sviluppo»: assenza di data odierna e di titoli nel contesto → fatti/riprendi nel gateway, archivio TMDB, `fatti.json`.
- Overlay/tastiera iOS: overlay a schermo intero, solo l'iframe segue il visualViewport (mm2e.1). Linguetta `#mmFab`: solo posizione, chiave `tva-mm-fab-t`.
- Rumore `CancelledError` nei test Playwright = chiusura del test, non difetto.
- Verifiche in sospeso: `docs/MISS_MINUTES_2_0_VERIFICHE_IN_SOSPESO.md` (N°077 e N°125 senza voce TMDB: servono override dell'utente, ID mai inventati).

## Guardie (solo se si interviene)
`node miss-minutes/tests/{verify_test,lookup_test,archive_test,quota_test,engine_test}.js`, `python3 miss-minutes/tests/ui_viewport_test.py`, `ui_mm6_test.py`, `ui_quota_test.py`, `ui_stream_test.py`. Non rieseguire la valutazione reale in sandbox (rete/quote).

## Aggiornare questa skill
Dopo ogni macro-fase approvata che tocchi l'AI (es. W7 Miss Minutes/D14, Friends): aggiornare architettura, quote reali lette, esito della valutazione, decisioni sulle fonti.
