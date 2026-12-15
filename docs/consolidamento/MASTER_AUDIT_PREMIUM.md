# MASTER AUDIT PREMIUM — CP0 (15/12/2026)

Riferimento: build `20261214-2230-f4`, commit `35303ef` (branch `test/tva-archives`, HEAD `f5b27f3`). **Solo audit e pianificazione: nessuna modifica funzionale o grafica.** Nulla è dichiarato «completata»; Friends 3.0 F4 resta in attesa di collaudo reale e approvazione.

## 0. Metodo ed etichette di affidabilità
- **[M]** = misurato in questa sessione (script `tests/cp0_audit_shots.py`, Chromium emulato, 4 viewport: iPhone 390×844, iPad v 820×1180, iPad o 1180×820, desktop 1440×900; dati in `evidenze/catture/metriche.json`, 36 catture PNG). **[C]** = rilevato leggendo/contando il codice. **[D]** = ricavato da documenti/roadmap/CLAUDE.md. **[S]** = stima/giudizio, non misura.
- Limiti: Chromium emulato ≠ Safari/iPad reali; sandbox senza rete (poster TMDB, font Google, Firebase assenti → le catture non mostrano immagini remote; non è un difetto dell'app); dati sintetici (profilo vuoto: molte schermate sono stati vuoti).
- Il conteggio `testoSotto11px` (~9.130 nei contenitori dell'app, 6–13 in Quiz/Arcade) è **un proxy rumoroso** (conta nodi di testo con font-size computato <11 px, inclusi nascosti/lazy): NON è una misura di leggibilità; va rifatto con un filtro per visibilità in CP1. Si usa solo il confronto relativo (Quiz/Arcade ≈ 0 → shell principale concentra micro-testo).

## 1. Fotografia dell'app [M][C]
| Voce | Valore |
|---|---|
| `index.html` | ≈4,7 MB, 43.746 righe, 70 script inline (≈2,26 MB), 23 stili inline (≈577 KB) |
| Pacchetto Netlify | 886 file, ZIP 16,79 MB (obiettivo <25 MB), 3 build consecutive 16,72–16,79 MB (crescita contenuta) |
| Cartelle (repo) | docs 349 MB, data 63 MB (fuori deploy), tests 13 MB (446 file), arcade 10 MB, atlante2 10 MB, quiz2 5 MB, miss-minutes 4 MB |
| Tab principali | Home, Timeline, Atlante, Centrale TVA, Tessera, Friends (+ Arcade, Rankings come portali dalla Home, Quiz in pagina propria) |
| Overflow orizzontale | **0 su tutte le 36 catture [M]** |
| Bersagli tap <36 px | 0 su Home/Atlante/Missioni/Friends/Rankings/Quiz; **Timeline 9 (iPhone) → 17–18 (iPad/desktop)**; Tessera 1; Arcade 1 su iPad v/desktop [M] |
| Famiglie tipografiche | Shell: Spectral + IBM Plex Mono + system; Quiz: Georgia/system-ui/monospace; Arcade: system-ui/Arial; Friends: anche Georgia/Iowan Old Style [M] → **tre/quattro sistemi tipografici diversi** |
| Allineamento D-ARC-1 | **NON implementato** [C]: `arcade/index.html` elenca 5 giochi; `sw.js` riga 55 precarica 5 pagine Arcade; allowlist include `arcade/**` (Time Crisis/Escape distribuiti) |
| Sicurezza web | CSP meta presente con `'unsafe-inline'` (script e stili); **0 attributi `integrity=`** (SRI F-A2 non applicata); `index.html` referenzia ancora `firebase-firestore-compat.js` nel guscio classico [C] |
| `innerHTML` | index.html 118, tessera2 16, quiz2 5, arcade 6 [C]: **da audit puntuale** del flusso dati utente (non ancora fatto; non si afferma né vulnerabilità né sicurezza) |
| Test | 446 file; `KNOWN_FAILS.json` = 19 suite / 30 controlli noti (debito: bl_test, fx_test4 18 FAIL, b32, cons, m2, xm, cron3c…); 8 BLOCKED/10 NOT RUN legacy in `tests/RESULTS_C26.md` [D] |

## 2. Giudizio trasversale: «cosa non è premium oggi»
1. **Frammentazione del design system [C][M]** — quattro mondi: shell/Tessera/Atlas/Missioni (antracite + oro/ambra, Spectral), **Rankings (viola `#5635A8/#6A44CC`, sfondo `#10101C`)**, **Friends 3 (marrone/beige `#6b4226/#d2b184/#e9d3ad`, 63 esadecimali propri)**, **Quiz (≈107 esadecimali, viola `#b48ae0`) e Arcade (blu-grigio `#0b1019/#141c2a`, system-ui)**. Confermata la «discontinuità viola» già segnalata dall'utente (cattura `iphone/rankings.png`: header viola, bottoni viola, pill dorate: due identità nella stessa schermata).
2. **Navigazione/Home [M]** — Home iPhone: pulsanti Arcade/Rankings, «Prossimo titolo» con locandina vuota (rete assente), stat strip, missione attiva, linguetta Miss Minutes fissa sul bordo destro (sovrappone contenuto in ogni schermata). La barra inferiore ha 6 voci (oltre il limite ≤5 delle linee guida UX; accettato in passato, da rivalutare). Desktop/iPad: layout non verificato come dedicato (vedi §3.2).
3. **Debito di struttura [C]** — `index.html` monolitico con 70 IIFE: ogni intervento al guscio tocca un file di 4,7 MB (rischio regressioni, già visto in F1.3 con i cancelli CSS del guscio).
4. **Debito di rilascio/sicurezza [C][D]** — SRI assente, CSP permissiva, Firestore compat residuo, regole Firebase di produzione non allineate al progetto TEST, F3-R3 (pulizia `rt`) non applicata.
5. **Perimetro Arcade incoerente con D-ARC-1 [C]** — giochi sospesi/rimossi ancora presenti in UI, precache e pacchetto.
6. **Verifiche Apple reali assenti [D]** per Quiz Q3–Q7, Missioni, Tessera, Friends, Atlas.

## 3. Audit per area (stato reale · problemi · evidenza · mancante · interventi · priorità · dipendenze · rischi · accettazione)
Legenda priorità: P0 = blocca la release consolidata; P1 = alta; P2 = media; P3 = rifinitura. Dimensioni valutate: F funzionale, G grafico, S strutturale, C contenuti, U UX, I integrazione, Pf prestazioni, A accessibilità, Sx sicurezza, Pe persistenza, Ap compatibilità Apple, R completezza vs requisiti storici. Voto = giudizio [S] motivato dall'evidenza indicata; **non sostituisce l'approvazione dell'utente**.

### 3.1 Design System globale (→ CP1)
- **Stato reale**: esiste skill `tva-design-system` con token e rubrica; riferimento cromatico M5.2. Non esiste un file di token CSS **condiviso a runtime**: ogni modulo ridefinisce i propri (shell, tessera2 269 hex, atlante2 61, missioni2 156, quiz2 107, friends3 63, arcade, Rankings).
- **Problemi/evidenza**: palette divergenti [C]; font diversi per modulo [M]; `outline:none` 8 in index.html, 3 in miss-minutes, 1 in arcade, `:focus-visible` scarsi in quiz2 (1), quiz (1), atlante2 (4) [C]; pulsanti/card/tab ridefiniti per modulo.
- **Mancante**: libreria di componenti condivisa (bottoni, tab, modali, filtri, stati vuoti, loader, errori, notifiche), token unici con modalità scuro (predefinito)/chiaro/auto, safe-area uniforme.
- **Interventi**: DESIGN_SYSTEM_SPEC.md → CP1 token runtime additivi (`assets/tva-tokens.css`) senza riscrivere moduli approvati; adozione progressiva per area (Rankings, Arcade, Friends, Quiz hub).
- **Priorità P0** · **Dipendenze**: precede CP2–CP10 · **Rischio**: regressione sulle aree congelate (Tessera/Missioni/Quiz: ammesse solo variabili CSS additive, mai cambi di aspetto approvati) · **Accettazione**: ≥1 token set unico, 0 colori fuori token nelle aree ridisegnate (`tokens_audit.py`), focus visibile ovunque, contrasto AA misurato.
- **Voto [S]**: 6,5/10 (identità forte ma non unitaria).

### 3.2 Home e navigazione (→ CP2)
- **Evidenza [M]**: cattura `iphone/home.png`; 6 voci barra; linguetta Miss Minutes fissa; nessun overflow. `tests/f13_open_test.py` ricorda il rischio dei cancelli CSS del guscio.
- **Problemi [S]**: iPad/desktop non hanno layout dedicato verificato (da confrontare le 8 catture iPad/desktop in `evidenze/catture/`); stato vuoto «Nessun voto» / locandina vuota; ridondanze tra Home, Centrale TVA («Panoramica») e Tessera (carta agente ripetuta); onboarding ripetuto (`journeyStarted`): da verificare; Rete Ragnatele e Road to Doomsday: requisiti storici da riconfermare (miglioramento 3 livelli non implementato).
- **Mancante**: layout dedicati iPhone/iPad v/o/desktop (menu laterali, accessi rapidi), coerenza header, sistemazione elementi fluttuanti.
- **Priorità P1** · **Dipendenze**: CP1 · **Rischio**: toccare il guscio (cancelli CSS, G6 della guardia T0) · **Accettazione**: nessuna sovrapposizione fissa su 4 viewport, test `f13_open_test.py` verde, Home non regredita nei tempi di avvio.
- **Voto [S]**: G 7, U 7, Ap n.v.

### 3.3 Miss Minutes (→ CP3)
- **Stato [D]**: 1.0 congelata; 2.0 sviluppo chiuso a mm2e.2; verifiche in sospeso (`MISS_MINUTES_2_0_VERIFICHE_IN_SOSPESO.md`); fase C ≥50 domande: strumenti pronti, **risposte reali non raccolte**; quota Gemini: limiti reali da leggere in AI Studio; gateway da ridistribuire dall'utente; archivio v2 136/138 (mancano N°077, N°125); archivio TMDB 5.803 schede.
- **Evidenza [M]**: linguetta presente in tutte le schermate. **Non misurata** la qualità delle risposte (richiede Gemini reale: costo/quota → nessuna esecuzione in CP0, nessun piano a pagamento).
- **Mancante**: set rappresentativo di domande con esito misurato; collegamenti scheda/Atlante; verifica ambiguità personaggio/variante.
- **Priorità P1** (eccezione al congelamento solo su richiesta esplicita) · **Rischio**: quota/costo; congelamento · **Accettazione**: rapporto su ≥50 domande con esiti, nessun costo, nessuna regressione mm2e.2.
- **Voto [S]**: non assegnabile oltre 7/10 senza misura.

### 3.4 Atlante / Database / Image Resolver (→ CP4)
- **Stato [D]**: Atlas a70 congelato; Database Expansion db9 congelata; canon 6.599; relazioni documentate 8.372 vs verificate 993; obiettivi storici non raggiunti (varianti 300+: 0 verificate, 171 «fonte singola»; universi 100+: 43; relazioni 10.000+: 8.372 documentate). **Ritratti: 120 bozze, 0/120 diritti verificati; nuove identità senza ritratti; Image Resolver solo piano/sonda (fonti libere ≈0 % ritratti), D-IR-14…16 aperte, connettori TMDB/Comic Vine sospesi.**
- **Problemi [C]**: `testoSotto11px` Atlante 9.146 (proxy); mancano ritratti ⇒ dossier visivamente poveri; collegamenti Atlas↔Quiz/Miss Minutes parziali (A6 minima).
- **Mancante**: verifica automatica di associazioni errate personaggio/universo/interprete (strumenti esistono: `tools/db_conteggi.py`, `db_relverify.py`); decisione D12/D-IR; piano ritratti.
- **Priorità P1** · **Rischio**: diritti immagini; nessuna distribuzione pubblica di immagini senza diritti · **Accettazione**: conteggi coerenti tra Atlas/Quiz/MM; 0 link rotti nel crawl; D-IR decise.
- **Voto [S]**: C 7,5, F 8, G 7 (assenza ritratti).

### 3.5 Tessera e Atelier (→ CP5)
- **Stato [D]**: Tessera 3.0 APPROVATA e CONGELATA (t91img); 12 sfondi, vetrina 6 slot, catalogo congelato (T0 73 controlli).
- **Requisito nuovo (CP0)**: livelli **indipendenti e compatibili** (sfondo, cornice, colori, emblemi, titoli, effetti, animazioni, vetrina) senza che la scelta di uno sostituisca gli altri; anteprima/applica/annulla/ripristina, combinazioni salvabili, gestione reale dei conflitti, integrazione Friends. Verificare il **bug di sovrapposizione degli slot in Tessera/Stile** (causa NON accertata, registrato 09/12 come priorità: eventuale perdita dati = criticità prioritaria).
- **Evidenza [M]**: Tessera: 1 tap <36 px su iPad/desktop.
- **Priorità P1 (indagine P0 sul bug slot)** · **Rischio**: area congelata; guardie T0 obbligatorie; ricompense/sblocchi da preservare · **Accettazione**: T0 + censimento + core verdi; matrice combinazioni dichiarata; nessuna perdita di personalizzazioni.
- **Voto [S]**: G 8,5 (approvato dall'utente), R 7 (livelli indipendenti non verificati).

### 3.6 Missioni / Evolution / Centrale TVA (→ CP6)
- **Stato [D]**: M0–M5.2b APPROVATA e CONGELATA (m52b, `799a65d`); Centrale unica con Oggi/Campagne/Stagione/Evoluzione; Archivio sigillato.
- **Aperti**: «Obiettivi personali» non implementati (serve specifica); «Agente sul Campo» dipende da giochi rimossi/sospesi (soglie NON da cambiare senza approvazione); integrità dati reali non confermata → M0/M1/M2 non «congelate» formalmente; `m2_ui_test` #13/#15 e Veterani #9 intermittente (KNOWN_FAILS).
- **Evidenza [M]**: Centrale mostra carta agente ripetuta rispetto a Tessera; barra inferiore ok.
- **Priorità P2** · **Rischio**: soglie/XP/ricompense non modificabili unilateralmente · **Accettazione**: nessuna regola XP cambiata, criticità legacy documentate o risolte con causa radice.
- **Voto [S]**: F 8, G 8 (grafica approvata 9,2–9,4).

### 3.7 Quiz Marvel 2.0 (→ CP7)
- **Stato [D]**: CHIUSO CON RISERVE e CONGELATO (q7dp, `59da69b`). Catalogo Q2: 4.791 domande, 5.031 concetti, 557 profili, **0/10.000+ fatti verificati**; «indicata» 350 non verificate; verifica Apple reale non eseguita (§C/§A in `QUIZ_MARVEL_2_0_VERIFICHE_IN_SOSPESO.md`); `q4_core_test` A6 = 1 FAIL preesistente; guardia CSP `quiz_csp_test.py`; chiavi `qp:` in crescita (strategia di registro da definire); `er:`/`qa:` non monotoni tra dispositivi; manutenzione Q2/Q3 (A1–A5, M1–M5); sette avvisi crawl; B04 e Ruota (D11 invariata).
- **Evidenza [M]**: pagina `/quiz/index.html` senza overflow, 0 tap <36, font diversi dalla shell (Georgia/system-ui) [M].
- **Riconciliazione obiettivi**: macro-fase 06 storica «5.000+ domande» vs D1 (3.100+ domande editoriali, 5.000+ concetti, 10.000+ fatti, 500+ profili): vedi REGISTRO_REQUISITI_STORICI.
- **Priorità P1** (collaudo reale + revisione approfondita richiesta dall'utente; NON «perfetto perché Q0–Q7 finite») · **Rischio**: PC/XP/progressi/medaglie/trofei da preservare · **Accettazione**: collaudo su dispositivo reale registrato; nessuna regola cambiata.
- **Voto [S]**: G 8,3 (Q7 dp), F 8, C 7,5 (fatti non verificati).

### 3.8 TVA Arcade (→ CP8)
- **Evidenza [C][M]**: D-ARC-1 non applicata; font system-ui/Arial (fuori identità); 1 tap <36 px su iPad v/desktop; `arcade/` 10 MB nel pacchetto (precache immagini 234 file ≈3,7 MB).
- **Requisito**: 3 giochi attivi (Quiz Marvel 2.0, Who Am I?, Secret Wars Draft); Time Crisis escluso dalla versione distribuita; Multiverse Escape sospeso; sorgenti, salvataggi, statistiche, XP e ricompense preservati; esclusione da pacchetto e precache; compatibilità backup vecchi; redesign completo (3 copertine, identità TVA).
- **Dipendenze**: CP1; conflitto «preservare tutti i giochi» registrato (decisione D-ARC-1 definitiva prevale) · **Rischio**: soglie «Agente sul Campo» · **Accettazione**: UI 3 giochi, SW/allowlist coerenti, test `release_packaging_test`, offline freddo, restore di un backup con dati Time Crisis non perde nulla.
- **Priorità P1** · **Voto [S]**: G 6, R 5 (perimetro).

### 3.9 TVA Rankings (→ CP9)
- **Evidenza [C][M]**: ≈201 KB di codice in index.html (righe ≈41.945–43.632, prefisso `.rk-`); palette viola ≠ resto; cattura mostra tab ARCHIVIO/MODELLI/IMMAGINI/CESTINO/BACKUP con bottone chiusura con bordo azzurro; stato vuoto presente.
- **Requisito**: redesign completo UI/UX senza riscrivere il motore; rimuovere discontinuità viola; preservare classifiche; integrazione Friends (affinità 40/40/20 già in F3).
- **Priorità P1** · **Rischio**: motore dentro il monolite · **Accettazione**: 0 colori fuori token, classifiche e backup invariati (test Rankings esistenti), confronto prima/dopo.
- **Voto [S]**: G 6, F 8.

### 3.10 Friends 3.0 (→ CP10)
- **Stato [D]**: F0 49/49 e F3B 88/88 sull'emulatore ufficiale (riferito dall'utente); F1–F4 in TEST; **F4 non approvata, collaudo reale non eseguito**; il redesign F4 non ha raggiunto pienamente lo standard grafico → rivedere ogni schermata (Chat, Attività, Rankings, Archivio) [D]; palette marrone/beige divergente dal resto [C].
- **Riserve aperte [D]**: **privacy ascoltatori dopo blocco/revoca (requisito di sicurezza obbligatorio)**; F3-R3 pulizia `rt` (regole da modificare: decisione utente + nuovo collaudo ufficiale); R-C1 ripristino classico; F3B→F4 su dati reali; punteggi duelli fidati lato client; sessioni `rt` non cancellabili; emulatore ufficiale non rieseguito sulle regole F4 (invariate); Safari/iPad/due account reali.
- **Evidenza [M]**: 0 overflow, 0 tap <36; nelle catture la schermata Friends senza Firebase mostra stato non connesso (rete assente).
- **Priorità P0 per privacy ascoltatori; P1 per revisione grafica** · **Rischio**: modificare regole = nuovo collaudo ufficiale (baseline immutabili) · **Accettazione**: privacy ascoltatori dimostrata con test (emulatore + due account), nessun dato di amico visibile dopo revoca/blocco.
- **Voto [S]**: F 8, G 7,5, Sx 7 (riserve aperte).

### 3.11 Timeline ed Episodi (→ CP11)
- **Evidenza [M]**: Timeline = area con più bersagli <36 px (9 iPhone, 17–18 iPad/desktop) e più testo piccolo (proxy). Timeline Immersive NON anticipata.
- **Da verificare [S]**: ordinamento, speciali, duplicati, stagioni, episodi, visto/non visto, voti e medie, persistenza, collegamenti Quiz/Atlas, date incoerenti, dati mancanti: **7 locandine TMDB mancanti (073, 074, 077, 086, 107, 115, 125) e logo mancante** [D]; archivio MM manca 077/125.
- **Priorità P1** · **Accettazione**: audit dati con script (conteggi riproducibili), nessuna perdita di progressi.
- **Voto [S]**: non assegnabile; U 6,5 (target tattili).

### 3.12 Prestazioni, accessibilità, sicurezza, persistenza (→ CP12)
- **Prestazioni [C]**: guscio 4,7 MB; 70 script inline eseguiti all'avvio; precache ampio; nessuna misura di tempo di avvio ancora eseguita in CP0 → da fare in CP12 (`performance.now()`, mediana di 3, etichettata «emulata»).
- **Accessibilità [C]**: `aria-` presenti (664 nel guscio), `prefers-reduced-motion` in tutti i moduli; ma `outline:none` residui, `:focus-visible` scarsi in alcuni moduli; contrasto misurato solo per Tessera (`tessera_contrasto_t91.py`).
- **Sicurezza [C][D]**: vedi §2.4; audit `differential-review`+`owasp-security` da eseguire prima della release; `innerHTML` da audit puntuale; Firebase produzione ferma; regole F4 invariate.
- **Persistenza [D]**: profilo + chiavi additive (`tessera-v2`, `tva-atlante-v2`, `missioni-v2`, `tvaquiz-v2`, `friendsV3`); backup/import transazionali; limite capacità `localStorage` 3 MiB (Quiz); compattazione storico tra dispositivi → macro-fase 12.
- **Priorità**: SRI/CSP/Firestore residuo **P0 sicurezza essenziale** (non rinviabile alla Final Release secondo la richiesta).

## 4. Punteggi sintetici (stima [S], con motivazione)
| Dimensione | Oggi [S] | Target CP13 | Motivazione |
|---|---|---|---|
| Design system / uniformità grafica | 6,5 | ≥9,5 | 4 palette, 3–4 sistemi tipografici (misurati) |
| iPhone/iPad | 7 (solo emulato) | ≥9 | 0 overflow misurato; layout iPad dedicati non verificati; nessun Safari reale |
| Funzionalità | 8 | ≥9 | suite ampie ma 19 suite note in KNOWN_FAILS e verifiche reali assenti |
| Qualità contenuti | 7,5 | ≥9 | 0 fatti verificati Quiz, 0/120 ritratti con diritti, varianti non verificate |
| Prestazioni | n.m. (≈7 stimato) | ≥9 | nessuna misura di avvio; 16,8 MB ZIP sotto obiettivo |
| Accessibilità | 7 | ≥9 | focus/contrasto non uniformi |
| Sicurezza | 7 | ≥9 | SRI/CSP/Firestore residuo; riserve privacy Friends |

## 5. Rischi trasversali
1. Intervenire sul guscio monolitico rompe aree congelate (mitigazione: guardie T0, f13_open, additività).
2. Il redesign globale può alterare grafica già approvata (mitigazione: variabili additive, confronto prima/dopo, approvazione per area).
3. Dati reali dell'utente: nessun ripristino cloud su dati reali; migrazioni con backup `-bak`.
4. Costi: nessun servizio a pagamento (Gemini quota, Firebase Spark).
5. Decisioni aperte che bloccano scelte: D12 varianti, D-IR-14…16, soglie Agente sul Campo, F3-R3.

## 6. Cosa NON è stato fatto in CP0 (onestà)
Nessuna esecuzione di Gemini, Firebase reale, Safari/iPad reali, misura del tempo di avvio, audit puntuale dei 118 `innerHTML`, né ricontrollo di tutte le suite (codice invariato dall'ultimo run F4). Tutto ciò è pianificato in CP12/CP13.


## ERRATA CP0.1 (15/12/2026, dopo segnalazione dell'utente e censimento sui dati distribuiti)
1. **Conteggi Database**: §3.4 citava «varianti 0 verificate/171», «universi 43/100+», «relazioni 8.372/10.000+» (conteggi DB9 per stato). I conteggi consultabili nell'app sono **2.171 personaggi (identità+varianti+cosmiche), 79 universi, 6.801 voci, 8.372 relazioni narrative documentate (993 verificate), 13.456 righe in staging, 77 universi canon (43 verificati + 34 fonte singola)**. Dettaglio, fonte e metodo: `CENSIMENTO_DATABASE_F4.md`. Valore «43 universi» **da considerare errato** come totale consultabile.
2. **Firestore (R-006)**: l'affermazione «`index.html` referenzia ancora `firebase-firestore-compat.js` nel guscio classico» era imprecisa. Fatti verificati: gli `<script>` statici sono **tre** (`firebase-app-compat`, `firebase-database-compat`, `firebase-auth-compat` 10.13.0 da `www.gstatic.com`, **senza SRI**) caricati all'avvio benché `CLOUD_ENABLED=false`; Firestore compare solo nel ramo F1 neutralizzato che caricherebbe `firebase-firestore-compat.js` **a richiesta** (`SDK_URL`, righe ≈41686–41757) e nella CSP (`connect-src` include `firestore.googleapis.com`). Friends 3.0 usa un SDK locale (`friends3/vendor/firebase/10.13.0`).
3. **`innerHTML`**: il conteggio «118» era una stima per occorrenze; il censimento strutturato (`tools/cp_innerhtml_census.py`) dà 144 sink in 4 file: 74 letterali, 8 con escaper, **62 da revisionare** (49 in `index.html`, 7 in `tessera2.js`, 6 Arcade). Nessuna vulnerabilità accertata; origine dei dati ancora da verificare.
4. **Numerazione macro-fasi**: vedi `MATRICE_CORRISPONDENZA_MACROFASI.md` (il registro CP0 usava la numerazione storica 01–12 della tabella con un «13» improprio).
