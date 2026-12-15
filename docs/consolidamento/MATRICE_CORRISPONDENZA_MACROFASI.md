# MATRICE DI CORRISPONDENZA MACRO-FASI (riconciliazione numerazione) — 15/12/2026

**Causa della discrepanza (verificata sulla cronologia Git di `docs/MASTER_ROADMAP.md`, 169 commit)**: coesistono due schemi, entrambi nella roadmap, **senza rinumerazione**:
- **Schema A — tabella storica 01–12** (titoli `## 01.`…`## 12.`, presente dal 24/11/2026; 12 sezioni, invariato fino a oggi). La sezione 12 «Arcade e Rankings» è stata «recuperata» il 24/11.
- **Schema B — 13 macro-fasi ufficiali** (registrate il 27/11/2026 nel commit `87bc427` «roadmap a 13 macro-fasi», riga 39 della roadmap): 1 Miss Minutes · 2 TVA Atlas · 3 Database Expansion · 4 Tessera · 5 Missioni ed Evolution · 6 Quiz · **7 TVA Arcade (+Rankings)** · **8 TVA Friends 3.0** · 9 Comics Library · 10 Timeline Immersive · 11 TVA Live · **12 TVA Cloud & Data Security** · **13 TVA Final Release**. La roadmap precisa: «la numerazione 01–12 della tabella è storica e NON viene rinumerata».
Il registro CP0 aveva usato lo schema A e aggiunto un «13 Final Release»: **errato come mappatura** (nello schema A «13» non esiste; Final Release = rifinitura/pubblicazione = sez. 11 A = macro-fase 13 B). Gli errori dei documenti CP0 sono corretti dalla presente matrice; nessuna funzionalità è eliminata.

| Schema B (ufficiale) | Denominazione | Schema A (sezione storica) | Altri riferimenti numerici trovati | Requisiti/decisioni collegate | Stato (15/12) |
|---|---|---|---|---|---|
| 1 | Miss Minutes 2.0 | 01 Miss Minutes – Intelligence Upgrade | «Fase C», mm2e.x | 1.0 mm6 congelata; 2.0 chiusa mm2e.2; verifiche in sospeso; quote; valutazione 81+42 domande | APP/congelata |
| 2 | TVA Atlas 2.0 | 02 Atlante 2.0 | A0–A7 | A5 XP, A6 minima, ritratti A3.1/A3.2 | APP/congelata a70 |
| 3 | Database Expansion | 03 Marvel Database Expansion | W0–W9, D1–D14 | obiettivi storici, D12, incrementale | APP/congelata db9 |
| 4 | Tessera TVA 3.0 | 04 Tessera TVA 3.0 (ex 2.0) | T0–T9.1; «macro-fase 4» | D1–D13 Tessera, non-regressione | APP/congelata t91img |
| 5 | Missioni ed Evolution | 05 Missioni TVA 2.0 / Evolution | M0–M5.2b | M1–M16, Road to Doomsday (rinviato a 09 A / 10 B) | APP/congelata m52b |
| 6 | Quiz Marvel | 06 Quiz Marvel Expansion | Q0–Q7; D1–D12 Quiz | D1 obiettivi, D11 Ruota | chiusa con riserve/congelata q7dp |
| 7 | **TVA Arcade (+Rankings)** | **12** TVA Arcade e TVA Rankings | CLAUDE.md 09/12: «fase 11» per redesign Arcade/Rankings = **rifinitura globale (A-11)**; D-ARC-1 | D-ARC-1, 120 ritratti Draft, redesign Arcade/Rankings | requisiti registrati, NON implementati |
| 8 | **TVA Friends 3.0** | **07** TVA Friends 3.0 | CLAUDE.md 28/11: «macro-fase 8» (Friends, realineamento Firestore→RTDB) ✔ coerente con B | D1–D13 Friends, F0–F4, identità unica | F0–F4 in TEST; F4 in collaudo |
| 9 | TVA Comics Library | 08 TVA Comics Library | — | v. micro-roadmap post-consolidamento | non avviata |
| 10 | Timeline Immersive | 09 Timeline Immersive (+Road to Doomsday) | — | tre livelli Essenziale/Consigliato/Facoltativo | non avviata |
| 11 | TVA Live (completamento) | 10 TVA Live – Completamento | TVA Live 1.0/1.1 (docs/TVA_LIVE*.md) | scheduler, calendario, trailer, avvisi | PAR (1.0/1.1 in TEST; completamento aperto) |
| 12 | **TVA Cloud & Data Security** | (assente: «nuova e da pianificare»); requisiti recuperati in **11** (SRI, F-A2, test BLOCKED/NOT RUN) e in sez. 07/Friends (compattazione storico Quiz «macro-fase 12» in CLAUDE.md ✔ coerente con B) | F-A1/F-A2 | sicurezza account, sync, backup/ripristino, regole Firebase, SRI, Quiz compattazione, privacy | requisiti sparsi: PAR |
| 13 | **TVA Final Release** | **11** Rifinitura globale e pubblicazione (+ voci «CP13» del Consolidamento) | «fase 11» in CLAUDE.md (09/12) = A-11 | coerenza grafica, prestazioni, Safari/iPhone, PWA, collaudo, pubblicazione dopo approvazione | non avviata; il Consolidamento Premium (CP0–CP13) la **precede** e ne raccoglie parte |

## Riferimenti incrociati da leggere con cautela
- «macro-fase 11» in CLAUDE.md/roadmap (punti Q7/Arcade/Rankings/Tessera-Stile) = **sezione 11 A «Rifinitura globale»** (≈ macro-fase 13 B), non TVA Live (11 B).
- «macro-fase 12» (compattazione storico Quiz tra dispositivi) = **Cloud & Data Security (12 B)**.
- «macro-fase 8» (riallineamento Friends su RTDB) = **Friends (8 B)** ✔; la sez. 08 A è invece Comics Library.
- CP0–CP13 (Consolidamento Premium) è un'organizzazione **trasversale** e non una terza numerazione: mappa su B come da `MASTER_PLAN_CONSOLIDAMENTO.md` (CP8→7, CP10→8, CP11/CP12/CP13→10/12/13, ecc.).

## Regole
1. Nessuna rinumerazione. 2. Ogni documento nuovo cita entrambi gli schemi («macro-fase 8 B / 07 A»). 3. Il REGISTRO_REQUISITI_STORICI è organizzato per schema A (sezioni); questa matrice è la chiave di lettura. 4. «Final Release» e «Cloud & Data Security» non vanno persi: sono rappresentati in MICRO_ROADMAP_POST_CONSOLIDAMENTO.md.
