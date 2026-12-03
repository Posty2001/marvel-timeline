# Missioni ed Evolution 2.0 — report di congelamento (macro-fase 5, M0–M5.2b)

**Stato: COMPLETATA, APPROVATA e CONGELATA** — approvazione definitiva dell'utente il 03/12/2026 21:21. Non modificare senza richiesta esplicita.

## Riferimento stabile
| Voce | Valore |
|---|---|
| Build | `20261203-2000-m52b` |
| Commit approvato | `799a65d` (branch `test/tva-archives`) |
| Branch di release | `release/missioni-evolution-2.0-m52b` (pushato) |
| Tag | `release/missioni-evolution-2.0-m52b-approvata` su `799a65d`: creato in locale, **push rifiutato dal server (HTTP 403)**; da pubblicare dall'utente (`git push origin release/missioni-evolution-2.0-m52b-approvata`) |
| ZIP definitivo | `MISSIONI_EVOLUTION_2_0_APPROVATA_m52b.zip` (pacchetto Netlify della build approvata, 15,81 MB, 847 file; identico a `NETLIFY_TEST_20261203-2000-m52b.zip`) |
| Produzione | `main` NON modificato; nessun deploy |

I commit successivi a `799a65d` sono solo documentazione (roadmap, CLAUDE.md, skill, report): non fanno parte dello ZIP.

## Sottofasi coperte
M0 persistenza e protezione dati · M1 Oggi e missioni ricorrenti (catalogo 24/10/8, veterani rinnovabili) · M2 Campagne (5, epiloghi, ricompense esclusive) · M3/M3.1 Evolution · M4/M4.1 Stagioni e sistema stagionale unico · M5 integrazione nella Centrale TVA + Archivio sigillato · M5.1 obiettivi personali, Archivio compatto, eredità continua · M5.2/M5.2b coerenza cromatica (9,5/10) e correzioni.

## Decisioni registrate (sintesi)
D-A…D-E; M1–M16; Stagioni Opzione B (10 sigilli, +500, max 3 sigilli Rapporti/settimana, nessuna penalità); Stagione classica congelata + trasferimento una tantum; classiche non contano per Variante Prima/Due Stagioni; Arcade e Quiz solo prestigio (Quiz XP solo indiretto via Rapporti); obiettivi personali senza XP; ricompense mai revocate; coerenza cromatica M5.2 = riferimento ufficiale del Design System.

## Verifiche (ultime eseguite sulla build approvata)
- Contrasto: 0 sotto soglia su 940 misure; etichette su copertina 38/38 (`m52_chip_test`, rosso→verde).
- Regressione completa su m52 (core 12 suite, UI di tutte le sottofasi, Tessera T0 62 + censimento + core + UI 110, Atlante, SW cold offline, packaging) e ridotta su m52b (solo CSS/scorrimento): tutto verde.
- Packaging: 0 errori, 1 avviso preesistente (crawl `index.html`).
- Limite: Chromium emulato, non Safari/iPad reali.

## Residui e dipendenze future (non bloccanti, documentati)
`docs/MISSIONI_EVOLUTION_2_0_DIPENDENZE_E_VERIFICHE.md`: «Agente sul Campo» da rivedere nella macro-fase Arcade (Time Crisis rimosso, Multiverse Escape sospeso; sigilli ottenuti preservati); Friends 3.0 (identità unica); Rankings; Quiz Marvel (da progettare e approvare insieme prima di qualsiasi sviluppo); obiettivi personali oltre i 7 tipi (serve specifica); verifiche Apple reali; legacy non eseguibili (`d3a_test`, `tva_old.py`, `tests/KNOWN_FAILS.json`).

## Matrice
`docs/missioni2/M5_MATRICE_REQUISITI.md` (M0–M5.2, conservata integralmente).

## Aggiornamenti effettuati
Master Roadmap (registro, storico, sezione 05), `CLAUDE.md`, TVA Design System (`coerenza-cromatica-m52.md`, decisioni approvate) e skill: gamification, data-guardian, architecture, release-engineering, performance.
