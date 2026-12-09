---
name: tva-marvel-knowledge
description: Regole su fonti, identità canoniche, varianti, continuità, spoiler e espansione incrementale del database Marvel di TVA Archives (Atlas, Nexus, Database Expansion, Miss Minutes, Timeline). Usare prima di aggiungere/modificare dati Marvel, schede, relazioni, universi, conteggi o testi sul canone.
---

# TVA Marvel Knowledge

Il database è **congelato a db9** (tag `release/database-expansion-db9`); nuovi cicli di espansione solo su richiesta esplicita. Precedenza: utente > `CLAUDE.md`/roadmap (D1–D14, D12 precisata) > questa skill. **Vietato inventare dati**: ciò che manca si segnala.

## Identità, varianti, continuità
- **ID canonici immutabili e append-only** (`data/atlante/espansione/ids_registro.json`; gli ID rimossi diventano lapidi). Mai rinominare, riusare o rimuovere. I redirect (`AT.red`) mappano vecchi ID → canonici.
- **Omonimi mai fusi**: persone/varianti distinte restano identità distinte (Peter Parker ×4 continuità; Harry Osborn Raimi/Webb/YFNSM; Matt Murdock 2003 vs MCU; Fantastici Quattro per continuità). Unificare solo con decisione dell'utente.
- **Hub e mantelli non contano come personaggi**; hub = raccolta di identità (es. `hub-groot`, continuità MCU non multiversale); mantello = ruolo/identità condivisa. Conteggi sempre da `python3 tools/db_conteggi.py` (categoria × livello; personaggi/identità/varianti/incarnazioni/mantelli/hub separati). Conteggi storici (documenti) ≠ conteggi verificati (codice): mai mescolarli.
- **Continuità**: ogni identità appartiene a un universo (`u` = id universo, es. `uni-earth-199999-mcu`). Un dato vale solo nella sua continuità; un riferimento generico va all'hub (R5), la relazione specifica alla singola identità.
- **Co-apparizioni ≠ relazioni narrative** (mai nel registro relazioni). Relazioni «da verificare» **mai** presentate come verificate; il campo `metodo` distingue verifica automatica da documentale; relazioni documentate (8.372) separate dalle verificate (993).

## Fonti e verifica (D12)
- **Verificata** = ≥ 2 fonti indipendenti **oppure** una sola fonte primaria inequivocabile. **`documentata-fonte-singola`** = solo fonti secondarie attendibili; sempre dichiarata non verificata, **mai XP/completamenti**. **`da-verificare`** = solo staging.
- Fonti ammesse: Wikidata (collegamento Marvel), Wikipedia (articolo), MCU Wiki e Marvel Database (**solo fatti con attribuzione, CC BY-SA**, parametri-fatto ≤ 160 caratteri, nessuna prosa copiata), Comic Vine (**solo ID e confronto**, piano gratuito, chiave solo nei Secret `COMICVINE_API_KEY`, nessuna copia del testo), TMDB (date/stato/crediti già in uso; **nessun nuovo metadato archiviato** finché i termini non sono chiariti; locandine mai come ritratti; foto attori solo nelle schede interpreti). `marvel.com` non usato. Gerarchia per Miss Minutes: ufficiale > archivio app > TMDB > Wikipedia > modello.
- Ritratti: **privati** (IndexedDB), mai nel repo/ZIP/deploy; nessun riconoscimento facciale; proposte = metadati, scelta dell'utente; niente archetipi condivisi/ricolorati.
- Nessuna API a pagamento; 0 €.

## Spoiler
L'app ha preferenze utente `spoiler-mode`/`spoiler-cutoff` (profilo) e le schede di Miss Minutes hanno un flag `spoiler`. Regola: ogni testo nuovo che riveli trama oltre il minimo necessario va marcato e rispettare quelle preferenze; non esistono regole spoiler più dettagliate approvate → **se serve una soglia, chiederla**, non inventarla.

## Espansione incrementale (non riavviare senza richiesta)
Sequenza documentata in `docs/DATABASE_EXPANSION_INCREMENTALE.md`: raccolta (workflow `tmdb-sync.yml` via `gh workflow run … -R Posty2001/marvel-timeline --ref test/tva-archives -f <modalità>=true -f solo_episodi=false`, solo branch `db-raw`) → build canon/staging → **un solo comando** `python3 tools/db_ricostruisci.py` (ID → dossier → indice runtime → `rel.json` → archivio Miss Minutes → conteggi → candidati ritratti) → `--verifica`, `tests/db_integrazione_test.py`, `tests/db_w8_test.py`. Lo script si ferma se il registro ID perde ID. Il passo runtime cancella `atlante2/data/db/`: rigenerare sempre `rel.json` dopo. Obiettivi storici non raggiunti (varianti 300+, universi 100+, relazioni 10.000+) restano obiettivi, non traguardi.

## Checklist per ogni dato nuovo
- [ ] ID nuovo registrato (mai riusato); omonimi controllati; continuità indicata.
- [ ] Almeno la fonte e il livello D12 dichiarati; nessun testo copiato.
- [ ] Conteggi rigenerati dagli strumenti, non scritti a mano.
- [ ] Atlas/Nexus/Miss Minutes/Timeline coerenti (nessuna divergenza tra N° Timeline e dati: segnalare, es. Johnny N°117).
- [ ] Guardie: `tests/db_*_test.py`, `tests/a40_test.py`, `tests/a41_test.py`.

## Aggiornare questa skill
Dopo ogni macro-fase approvata: nuove decisioni (D*), nuovi casi di omonimia/continuità risolti, conteggi di riferimento (da `db_conteggi.py`), fonti nuove/escluse con motivo.

**Aggiornamento 09/12/2026 — Quiz Marvel 2.0 chiuso operativamente con riserve (build `20261209-1200-q7dp`, commit `59da69b`, branch `release/quiz-marvel-2.0-q7dp`, ZIP `QUIZ_MARVEL_2_0_APPROVATA_q7dp.zip`).** Catalogo Q2 CONGELATO: 4.791 domande, 5.031 concetti giocabili distinti, 557 profili; 73 «verificata» (obiettivo permanente 10.000+ fatti verificati, crescita con `tools/quiz_q2_cert_incrementale.py`; documentata ≠ verificata). Aperti: collegamenti Quiz–Atlante e domanda→episodio, spoiler dei profili, manutenzione M1–M5.
