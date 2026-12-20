# Agent Skills v3 — report (20/12/2026)

Solo strumenti dell'agente. Nessuna modifica a codice applicativo, build (`20261217-2000-c3` invariata), produzione, regole Firebase, kit FC c2.4 (regole SHA `0602328c…eef1`, manifest 19 file ok), budget, roadmap e riserve esistenti. Nessun deploy.

## Esito per skill (verifiche eseguite nel sandbox il 20/12/2026)
| Skill | Fonte / versione | Licenza | Installata | Funzionamento provato |
|---|---|---|---|---|
| Caveman | JuliusBrussee/caveman `c5fea1e`, 5.1.0 | Apache-2.0 | solo SKILL.md | Letta e verificata (regole, eccezioni, lingua utente). Nessun hook. Effetto sul modello non misurabile da script |
| Agent Browser | vercel-labs/agent-browser `bc164e7`, CLI 0.45.1 | Apache-2.0 | stub; CLI fuori dal repo | **Sì**: apertura app locale, snapshot, screenshot 390×844 / 820×1180 / 1440×900 / 2560×1440 (dimensioni verificate), `set media dark/light` (immagini diverse) |
| Find Skills | vercel-labs/skills `97dc068`, CLI 1.11.0 | MIT | solo SKILL.md | **Parziale**: CLI eseguibile, ma skills.sh è bloccato dal proxy → «No skills found» fuorviante |
| Hallmark | Nutlope/hallmark `04977e1`, 2.0.0 | MIT | skill + lint, senza installer/hook/imagegen | **Sì**: `sloplint.mjs` su pagina di prova = 13 FAIL attesi. `--render` non provato (richiede puppeteer, non installato) |
| Web Design Guidelines | vercel-labs/agent-skills `18e8440`, v1.1.0 | MIT (README; repo senza file LICENSE) | già presente | Identica all'upstream; 191 righe di regole leggibili |
| Canvas Design | anthropics/skills `c82f95b` | Apache-2.0 (+ font OFL) | integrale (5,6 MB) | 54/54 font caricati; SKILL.md valida |
| Frontend Design | anthropics/skills `c82f95b` | Apache-2.0 | già presente | Identica all'upstream (diff vuoto) |

## Limiti e rischi
- Le nuove skill compaiono nell'elenco dell'agente dalla **prossima sessione**; in questa sono state provate leggendo i file e lanciando gli script.
- Il test di Agent Browser è stato fatto su `http.server` locale: immagini da TMDB/github.io e Google non raggiungibili (403 del proxy), quindi gli screenshot non mostrano le locandine reali. L'URL Netlify TEST non è stato provato.
- Tutti i formati sono **emulati in Chromium**: nessun Safari iPhone/iPad reale. Tema «automatico» = nessun override (segue il sistema); la preferenza interna del tema unico (`tva-ds-theme`) va impostata dal controllo dell'app, non dall'emulazione.
- **Hallmark confligge con l'identità TVA approvata**: su `tessera2/tessera2.css` segnala 151 FAIL + 19 REFLEX (etichette in maiuscolo spaziato, token, timbro CSS, ecc.). Uso solo consultivo e solo su superfici nuove o su richiesta; i FAIL non autorizzano riscritture.
- Caveman rimane attivo «fino a stop» per sua natura: il protocollo ne limita l'ambito (CLAUDE.md).
- Esclusi per sicurezza/costo: installer e hook di Caveman e Hallmark (scrivono impostazioni dell'agente), `imagegen.mjs` (API Together AI a pagamento), `photos.json` (foto esterne), `agent-browser install` (download di Chrome), puppeteer.
- Repository +~12 MB (canvas-design 5,6 MB, hallmark 6,5 MB), fuori dal pacchetto Netlify (`.claude/` escluso dall'allowlist).
- Per CLAUDE.md la roadmap andrebbe aggiornata; per tua istruzione («non modificare roadmap e riserve») non l'ho toccata. Se vuoi, aggiungo una riga di storico.

## Protocollo
Vedi CLAUDE.md, paragrafo «Agent Skills v3». Flusso grafico per le prossime consegne: roadmap → TVA Design System → (Canvas Design per anteprime approvate) → (Frontend Design per realizzare) → Hallmark solo se superficie nuova → Web Design Guidelines + Agent Browser per audit e screenshot prima/dopo su iPhone, iPad, desktop, widescreen × chiaro/scuro/automatico → rubrica a 10 criteri → approvazione dell'utente.

## Storico
- 20/12/2026 — commit `692047f` (installazione); protocollo approvato da ChatGPT; riga di storico aggiunta in `docs/MASTER_ROADMAP.md` senza altre modifiche alla roadmap.
