# TVA Arcade — perimetro e censimento dei riferimenti (09/12/2026)

Solo documentazione. Nessun codice modificato, nessun deploy. Stato: **registrato, NON risolto**.

## 1. Decisione dell'utente (09/12/2026, dopo collaudo reale iPhone/iPad)
- **Giochi attivi:** Quiz Marvel 2.0, Who Am I?, Secret Wars Draft.
- **Esclusi dall'interfaccia:** TVA Time Crisis (rimozione), Multiverse Escape (sospensione).
- La build `20261209-1200-q7dp` mostra ancora CINQUE giochi (hub `arcade/index.html`: Who Am I?, Time Crisis, Secret Wars Draft, Multiverse Escape + Quiz).
- Vincoli: salvataggi storici e sorgenti conservati per un recupero futuro; nessuna ricompensa già ottenuta revocata; nessuna meccanica modificata.

## 2. Decisioni precedenti recuperate (verifica)
| Fonte | Cosa dice | Valutazione |
|---|---|---|
| `MASTER_ROADMAP.md` ~r.545 e `CLAUDE.md` (M3.1, 03/12) | «Time Crisis verrà rimosso e Multiverse Escape sospeso»; soglie di «Agente sul Campo» NON modificate; revisione nella macro-fase Arcade; sigilli già ottenuti preservati | Unica traccia della decisione. Formulata al futuro, **senza ID di decisione, senza data della richiesta originale e senza commit** (nessun commit del repository la cita). |
| `MASTER_ROADMAP.md` §12 r.239 (24/11) | «Preservare tutti i giochi… (Quiz Marvel, Who Am I?, Time Crisis, Secret Wars Draft, Multiverse Escape)» | **Contraddizione** con l'esclusione dall'interfaccia: va letta come «preservare progressi/dati», non «mantenere visibili i giochi». |
| `docs/TEST_BRANCH.md` r.10 | «hub e 5 giochi» | Descrizione storica dello stato, non decisione. |
| `docs/MISSIONI_EVOLUTION_2_0_DIPENDENZE_E_VERIFICHE.md`, `docs/missioni2/M5_MATRICE_REQUISITI.md`, report M5/M5.1/congelamento, `QUIZ_MARVEL_2_0_Q4_REPORT.md`, `Q6_PIANO.md` | Ribadiscono la dipendenza «Agente sul Campo» | Coerenti con la decisione. |

Conclusione: la rimozione/sospensione era già registrata ma solo come «prevista»; la conferma del 09/12 la rende **decisione esplicita** (da registrare come D-ARC-1). Resta da stabilire il destino del codice dei due giochi (nascosti vs. rimossi dal pacchetto): nessuna specifica ricevuta, **non inventata**.

## 3. Censimento dei riferimenti residui nel codice (grep del 09/12, non modificati)
**Hub e giochi**
- `arcade/index.html`: card `time-crisis/` (ARCHIVIO/03) e `escape/` (ARCHIVIO/05).
- `arcade/time-crisis/index.html`, `arcade/escape/index.html`: sorgenti dei due giochi.
**Condivisi**
- `arcade/shared/arcade-reward-bridge.js` r.4: `TYPES` include `time-crisis` e `multiverse-escape`.
- `arcade/shared/arcade-backup.js` r.2: prefissi `tva-crisis-daily-v1:`, `tva-escape-puzzle-lab-v1:`, `tva-escape-v2:` (+ `tva-crisis-best-v1`): **sono i dati storici da preservare nel backup**.
- `arcade/shared/arcade-local-preview.js` (chiave `tva-crisis-daily-v1:`), `arcade/shared/progress-dashboard.js` (statistiche).
**Shell/offline**
- `sw.js` r.55 `ARCADE_PAGES`: include `./arcade/time-crisis/` e `./arcade/escape/` (precache).
- `tools/release_package.py`, `tests/release_packaging_test.py`: riferimenti nel packaging/guardie.
**Missioni ed Evolution**
- `missioni2/segnali.js` r.295–303 `arcadeCompletati()`: legge `tva-crisis-daily-v1:` (g `time-crisis`) e `tva-escape-v2:` (g `escape`); non sono registro cumulativo.
- `missioni2/evolution.js` r.30: specializzazione «Agente sul Campo» (sez. Arcade, 3–4 giochi diversi) → con 3 giochi attivi, di cui Quiz già altrove, il requisito è irraggiungibile per i nuovi utenti (soglie NON modificate).
**Test**
- `tests/arcade/{hub,ux,offline,int1}.py`, `tests/m3_core_test.js`, `tests/release_packaging_test.py` e `tests/run_suites.py` assumono i 5 giochi.
**Falsi positivi**: le molte occorrenze di «escape» in `index.html`, `missioni2/*_ui.js`, `quiz/index.html`, `miss-minutes/app.js` sono `e.key === 'Escape'` (tastiera); quelle in `data/atlante/espansione/*` sono nomi/testi di dati Marvel. Non riguardano il gioco.
**Non rilevati**: riferimenti ai due giochi in Rankings e Tessera (grep runtime).
**Da verificare nella fase di implementazione** (non eseguito ora): collegamenti diretti/PWA ai due giochi, «ultima simulazione aperta», statistiche, backup, effetto su Missioni/Evolution con salvataggi sintetici.

## 4. Contraddizioni e rischi registrati (non risolti)
1. §12 r.239 «preservare tutti i giochi» ↔ esclusione dall'interfaccia (da riformulare come preservazione dei dati).
2. «Agente sul Campo» irraggiungibile per i nuovi utenti; i 3 giochi attivi includono il Quiz, che segue regole proprie.
3. `arcadeCompletati()` e il backup leggono chiavi dei giochi esclusi: se i giochi sono nascosti, **le chiavi vanno comunque lette e conservate** (nessuna pulizia).
4. Precache SW e packaging includono ancora i due giochi (peso/offline): decisione di rimozione dal pacchetto da prendere.
5. Ordine delle fasi: Friends 3.0 resta subordinato alla chiusura operativa del Quiz Marvel 2.0.

## 5. Conferma definitiva (09/12/2026 11:15)
D-ARC-1 confermata: Time Crisis rimosso e Multiverse Escape sospeso dall'app distribuita; sorgenti conservati nel repository; da escludere in futuro da pacchetto Netlify e precache SW (punto 4.4 deciso: **escludere**); chiavi, statistiche, ricompense e compatibilità con i backup preservate (punto 4.3 deciso: **conservare e leggere**). Non implementato.
