# Agent Skills v2 — valutazione, installazione e skill TVA (29/11/2026)
Costo 0 €, solo TEST, produzione congelata. Nessuna modifica ad app, grafica, dati o funzionalità: solo `.claude/skills/`, `CLAUDE.md`, roadmap e questo report. Skill già installate mantenute. Le skill sono **fuori dal pacchetto Netlify** (`.claude/` non è nell'`include` di `tools/release_allowlist.json`; il test di packaging resta 10/10).

## 1. Skill analizzate (codice letto = repository clonati; «solo scheda» = registri/pagine pubbliche, codice non scaricato)
| Fonte | Commit / data | Licenza | Esito |
|---|---|---|---|
| obra/superpowers (15 skill) | 22f0b46, 03/11/2026 | MIT | installate 3 |
| trailofbits/skills (~55 plugin, per lo più C/Rust/Python/crypto) | 149d7b2, 12/11/2026 | CC BY-SA 4.0 | installata 1 |
| microsoft/playwright (skill `playwright-cli`, `-trace`, `-component-testing`) | a804c19, 27/11/2026 | Apache-2.0 | nessuna |
| firebase/agent-skills (14 skill) | 99954a3, 09/11/2026 | Apache-2.0 | nessuna |
| agamm/claude-code-owasp | 1ae29cb, 03/11/2026 | MIT | installata |
| addyosmani/web-quality-skills (6 skill) | afa8da9, 24/08/2026 | MIT | installata 1 |
| PWA (davila7, secondsky, sickn33, alinaqi…), WebKit/iOS, gamification (firzus, frankxai, omer-metin, openclaw…), game design, AI engineering | solo scheda (registri) | varie (MIT/Apache) | nessuna |

Controlli eseguiti sulle installate: provenienza (repo ufficiale dell'autore), licenza (file nel repo), lettura di SKILL.md e script, ricerca di pattern di prompt-injection/esfiltrazione/`curl|sh` (nessuno), dipendenze di rete (nessuna richiesta dalle skill; un solo esempio `npx lighthouse` in `accessibility-wcag`, dichiarato «da non eseguire»), costi (nessuno), sovrapposizioni con le skill esistenti.

## 2. Installate (copie non modificate, con `PROVENANCE.md` e `LICENSE.upstream`)
| Skill | Versione | Licenza | Motivo |
|---|---|---|---|
| `systematic-debugging` (superpowers) | 22f0b46 | MIT | impone la causa radice prima della correzione: coincide con la preferenza dell'utente (niente toppe) |
| `verification-before-completion` | 22f0b46 | MIT | «evidenza prima delle affermazioni»: coincide con la regola «test superati ≠ completata» |
| `receiving-code-review` | 22f0b46 | MIT | rigore tecnico nel valutare feedback di revisione, senza accettazione cieca |
| `differential-review` (Trail of Bits) | 149d7b2 | CC BY-SA 4.0 | revisione di sicurezza dei diff prima del rilascio; copia **non modificata** con attribuzione (nessuna opera derivata, quindi nessun obbligo di share-alike sul repository) |
| `owasp-security` | 1ae29cb | MIT | OWASP Top 10:2025, ASVS 5.0, Top 10 LLM e agentic: copre web, Firebase e il gateway AI di Miss Minutes |
| `accessibility-wcag` (da `accessibility`) | afa8da9 | MIT | WCAG 2.2; unica modifica: `name` rinominato per evitare conflitti |

## 3. Escluse e motivi
- **superpowers**: `brainstorming`, `writing-plans`, `executing-plans`, `subagent-driven-development`, `dispatching-parallel-agents`, `using-git-worktrees`, `finishing-a-development-branch`, `using-superpowers`, `writing-skills`, `diagnosing-superpowers`: processo burocratico e hook di avvio che entrano in conflitto con il flusso approvato (una funzionalità alla volta, approvazione dell'utente, nessuna documentazione senza avanzamento). `test-driven-development`: TDD rigido, in conflitto con il metodo di test già approvato (guardie mirate). `requesting-code-review`: ridondante.
- **Trail of Bits** (altri plugin): C/C++/Rust/Solidity/crypto/binari, o dipendenti da Semgrep/CodeQL/Codex/Gemini/rete (`static-analysis`, `second-opinion`, `supply-chain-risk-auditor`, `insecure-defaults` come comando-workflow, `code-improver`, `patching-bugs`…): fuori stack o con installazioni/servizi esterni non autorizzati. `sharp-edges`: marginale.
- **Playwright**: `playwright-cli` richiede installare `@playwright/cli` e duplica `webapp-testing` + i test Python già in uso; `playwright-trace` utile solo con tracce che il progetto non produce. Le skill in `.claude/` del repo Playwright riguardano lo sviluppo di Playwright.
- **Firebase**: `firebase-firestore`, `firestore-rules-creation`, `data-connect`, `app-hosting`, `hosting`, `remote-config`, `crashlytics`, `analytics`, `ai-logic`: contro le decisioni (niente Firestore/servizi a pagamento, Netlify, nessuna migrazione). `firebase-auth-basics`/`firebase-basics`/`security-rules-auditor`: non coprono il Realtime Database, spingono a `firebase-tools` e al deploy; il loro contenuto utile (regole con `request.auth`, default negato) è già in `tva-data-guardian`.
- **web-quality-skills** (`performance`, `core-web-vitals`, `best-practices`, `seo`, `web-quality-audit`): budget generici (JS < 300 KB, pagina < 1,5 MB) incompatibili con la PWA offline-first da ~4,7 MB; SEO irrilevante. Coperto da `tva-performance`.
- **PWA/WebKit community**: orientate a Workbox/Vite/React, mentre il Service Worker è scritto a mano; i fatti utili su Safari sono in `tva-performance`.
- **Gamification/game design community**: poca adozione, generiche, rischio di spingere nuove meccaniche in conflitto con le regole XP approvate (sostituite da `tva-gamification`).
- **AI engineering**: nessuna skill matura per Gemini/gateway gratuito; `owasp-security` copre i rischi LLM.

## 4. Skill TVA create (da repository reale, roadmap, CLAUDE.md, problemi incontrati)
`tva-architecture` (mappa moduli, contratti window, additività, ambiti IIFE) · `tva-performance` (misure reali, SW network-first, animazioni, WebKit/PWA) · `tva-data-guardian` (chiavi, IndexedDB privato, backup transazionale, regole Firebase proposte, identità unica) · `tva-gamification` (XP/ranghi/Atlas approvati; Missioni ed Evolution NON anticipate) · `tva-marvel-knowledge` (D12, ID immutabili, omonimi, continuità, fonti, spoiler, espansione incrementale) · `tva-ai-engineering` (architettura Miss Minutes, privacy, quote, valutazione) · `tva-release-engineering` (sequenza di build integrata col Packaging System, protocollo di chiusura). Ognuna ha precedenza esplicita, regole concrete, problemi già incontrati, guardie e sezione «Aggiornare questa skill».

## 5. Matrice di utilizzo
In `CLAUDE.md` («Sistema di Agent Skills v2»): per tipologia di attività e per macro-fase; caricamento solo delle skill pertinenti; decisioni dell'utente sempre prevalenti; aggiornamento delle skill dopo ogni macro-fase approvata; protocollo di chiusura e divieto di test manuali ripetitivi invariati.

## 6. Rischi e limitazioni
- L'attivazione automatica via `description` non è garantita al 100 %: la matrice in CLAUDE.md rende esplicito quando invocare.
- Skill esterne generiche possono spingere verso scelte non approvate (palette, TDD, nuove meccaniche): per questo sono subordinate alle skill TVA e alle decisioni dell'utente.
- `differential-review` è CC BY-SA: non modificarla né incorporarne testo nelle skill TVA (altrimenti si applica la share-alike).
- Le skill TVA fotografano il repo al 29/11: possono invecchiare, da qui l'aggiornamento obbligatorio dopo ogni macro-fase.
- Le verifiche su Safari/iPad reali restano da fare dall'utente.
- **Osservazione emersa (non modificata)**: `quiz/` e `arcade/` hanno `tva-build` diverso da `SW_BUILD`; il precache di quelle shell può essere saltato dal Service Worker (resta la cattura dinamica; l'offline reale del packaging è passato). Da valutare con l'utente.

## 7. Impatto sul contesto
Costo fisso per sessione = solo le `description` (≈ 1.320 token per le 18 skill, di cui ≈ 560 per le 7 TVA e 430 per le 6 esterne nuove). Le SKILL.md si caricano solo quando invocate: TVA ≈ 1.050–1.230 token ciascuna; esterne 0,9–3,6 k token (`owasp-security` 3,5 k, `accessibility-wcag` 3,6 k, `systematic-debugging` 2,4 k); i riferimenti si leggono on demand. Con la matrice, un lavoro tipico carica 1–3 skill (≈ 2–6 k token).

## 8. Costo complessivo
0 € (nessun servizio, abbonamento, API o installazione di pacchetti; solo copie di file e file nuovi). Dimensione aggiunta in `.claude/skills/`: ≈ 0,5 MB (le skill TVA ≈ 25 KB).
