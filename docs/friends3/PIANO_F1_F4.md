# Friends 3.0 — Piano di sviluppo F0–F4 aggiornato (D1–D13)

Macro-fasi **invariate**; ogni fase = un intervento consolidato (verifiche essenziali, report, approvazione esplicita; nessuna dichiarazione di «completata» senza approvazione). Guardie permanenti: T0 Tessera, censimento, `friends_*` riallineati, `quiz_csp_test`, Release Packaging. Skill: data-guardian, architecture, gamification (identità unica), owasp-security, design-system, performance, release.

| Fase | Contenuto | Dipendenze / decisioni applicate | Uscita verificabile |
|---|---|---|---|
| **F0 — Progettazione e approvazione** | Registro D1–D13, specifica tecnica, prototipo, procedura Firebase/emulatore, costi | D1–D13 approvate 09/12 | questo pacchetto; **attesa approvazione anteprime e residui Q1–Q9** |
| **F1 — Fondazioni, identità e Nexus privato** | Progetto TEST + config per host · regole `pairs/*` e test emulatore (matrice + concorrenza; kit F0 Security Audit, 46 test) · SDK locale (DT8, nessun SRI su gstatic) · account D9 · legame D8 (invito, accettazione, conferma, blocco, uscita) · proiezione `card` da Tessera/Variante/Evolution con visibilità D7 · nuova UI shell (5 sezioni, Insieme, tessere, visibilità, legame) · rimozione Squadre dalla UI (D1) · riallineamento test obsoleti | D1, D7, D8, D9, D12, D13 | emulatore **ufficiale** tutto PASS (eseguito dall'utente) · test a due contesti · collaudo Apple |
| **F2 — Realtime, chat, comunicazioni e backup** | Chat persistente (D3: risposte, reazioni, letture, ricerca, tombstone, paginazione, tetto) · outbox offline + dedupe · Centro Comunicazioni in-app (D11) · backup/ripristino D10 con conflitti e revoche · decisione F-A2/registro Missioni v2 | D3, D10, D11 | test outbox/idempotenza · prove di quota · backup storici importabili |
| **F3 — Match, Rankings, Duelli, Serate, Live Room, Archivio** | Nexus Match D5 · Rankings condivisi + affinità D6 (API sola lettura, coordinamento fase 11) · Duelli asincroni/realtime D4 · Serate · Live Room adattata D2 · Archivio condiviso | D2, D4, D5, D6 | nessuna modifica a `quiz2/*`, Rankings core, XP/PC · impronte golden dei duelli intatte |
| **F4 — Rifinitura, sicurezza e collaudo Apple** | revisione sicurezza (differential-review + owasp) · prestazioni/quote reali · rifinitura grafica con baseline prima/dopo · iPhone/iPad reali · aggiornamento Design System e skill TVA · congelamento dopo approvazione | tutte | report finale; collaudo Apple da parte dell'utente |

**Fuori perimetro**: Squadre Marvel, Arena 2.0, push/Functions/Blaze, Firestore, nuove fonti di XP, modifiche ai core congelati. **Interazioni**: redesign Rankings/Arcade/Tessera Stile (fase 11) e Image Resolver restano indipendenti; ogni punto di contatto è un contratto di sola lettura.

## Piano definitivo F0 Final Polish (09/12/2026 17:40) — integra la tabella sopra
- **F0 (questa consegna):** registro D1–D13 + DT1–DT9, prototipo v2 (30 schermate + 15 stati, tre viewport), kit regole/SDK, report verifiche. Uscita: approvazione grafica dell'utente.
- **F1 — Fondazioni:** progetto Firebase TEST (azioni dell'utente), **esecuzione del kit con l'emulatore** (DT9), SDK locale (DT8) con CSP `'self'`, account D9, legame D1/DT1–DT2 (invito, conferma, uscita, blocco, riattivazione), identità unica (DT7). Nessuna UI oltre il necessario; i core congelati non si toccano.
- **F2 — Realtime e chat:** chat D3 con modifica/tombstone (DT3), outbox persistente + dedupe, riconciliazione, limite/archivio (DT4), Comunicazioni in-app, backup generale senza riattivare accessi revocati, test su Safari/iPhone/iPad reali.
- **F3 — Attività:** Match (DT5), Rankings + affinità (DT6, API in sola lettura), Duelli (motore Quiz invariato), Serate (selezione dalla Timeline), Live Room, Archivio.
- **F4 — Rifinitura e collaudo:** differential-review + owasp, quote reali, baseline grafica prima/dopo con la rubrica a 10 criteri, collaudo Apple reale (visivo su iPad verticale/orizzontale), aggiornamento TVA Design System e skill dopo l'approvazione.
Nessuna fase parte senza approvazione esplicita; nessuna è «completata» senza approvazione.

> **F0 Security Audit (09/12)** — assegnazione: le regole del limite 20.000, del contatore e del protocollo di archiviazione sono nel kit; le **operazioni lato app** (esportazione/hash/conferma/ritentativo/ripresa) sono **F2**; esecuzione dell'emulatore ufficiale = prerequisito di F1. Dettagli: `SPECIFICA_DETTAGLI_TECNICI_APERTI.md` §18.
