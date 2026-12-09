# Quiz Marvel 2.0 — Q7 Final Polish · report tecnico

Build `20261209-0105-q7fp` · branch `test/tva-archives` · punto di partenza `0382778` (build `20261209-0100-q7`).
Stato: **IN TEST, in attesa di audit indipendente, collaudo Apple reale e approvazione. Q7 e Quiz Marvel 2.0 NON completati.**
Verifiche visive su Chromium emulato (non Safari/iPad reali).

## 1. Scoperta principale: i moduli `quiz2/` non si caricavano nei browser reali (causa radice)

Verificando i dieci avvisi del crawl ho trovato la causa: la Content Security Policy di `quiz/index.html`
(`script-src 'unsafe-inline'`, `style-src 'unsafe-inline'`, `default-src 'none'`) **non ammetteva `'self'`**.
Nei browser reali venivano quindi bloccati tutti i file esterni della pagina Quiz: `quiz2/core.js` (Q1), `spoiler.js`, `formats.js`,
`engine2.js` (Q3), `carriera*.js` (Q6), `ui*.js` e `ui.css` (Q7), oltre ai `fetch` del catalogo Q2.
Il difetto esisteva **dal 04/12 (Q1, commit `c5e3564`)**: i test non lo vedevano perché tutte le suite aprono il Quiz con `bypass_csp=True`.
Prova: stessa pagina, Chromium senza bypass → `tvaQuiz2`, `TVAQuizQ3`, `TVACarr`, `tvaQuizUI` tutti assenti e 10 violazioni CSP in console; con bypass → tutti presenti.

Correzione (una riga, `quiz/index.html`): `script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'`.
Il resto della policy resta restrittivo (`default-src 'none'`, `base-uri 'none'`, `form-action 'none'`, niente `unsafe-eval`, nessun host esterno nuovo).
Nessuna altra pagina del repository ha lo stesso problema (controllate tutte le `.html` runtime).

**Conseguenza da collaudare:** sui dispositivi reali le funzioni Q1–Q7 della pagina Quiz (registro `tvaquiz-v2`, spoiler e formati Q3,
Campagna 90 con i dati Q2, Prove Q5, Carriera Q6, presentazione Q7) diventano attive **per la prima volta**. I collaudi su dispositivo
dichiarati in precedenza per la pagina Quiz vanno considerati fatti sulla versione senza moduli.
Effetto collaterale trovato e corretto: con i moduli attivi, `spoiler.js` legge `assets/episodes/index.json`, che non era nel precache →
il controllo offline a freddo falliva (503). Aggiunto al precache di `sw.js`.

Guardie nuove: `tests/quiz_csp_test.py` (CSP reale, 14 controlli: tutti i moduli attivi, Carriera differita, nessuna violazione, policy ancora restrittiva);
nel Packaging System un blocco CSP ora è un **errore**, non un avviso.

## 2. Altre criticità tecniche

- **`q4_core_test` A6** — causa: il test usava una data fissa (`Date.UTC(2026,11,8,15)`) mentre `segnali.js` misura il riscaldamento di 2,5 s da `Date.now()` reale; dopo le 15:00 dell'08/12 `rileva()` tornava sempre vuoto. Test obsoleto: ora usa l'orologio reale. Nessun difetto nel prodotto; `missioni2/` non toccato. 72/72.
- **Classificazione degli avvisi del crawl** — `release_package.py` etichettava «preesistente» qualunque esito uguale tra pacchetto e repository, anche per file nuovi. Ora legge il motivo del browser: `csp` → errore; richiesta interrotta su file presente → avviso «annullata dalla navigazione»; assente in entrambi → «riferimento da verificare». Mai «preesistente» per deduzione. Avvisi residui: 1 (`index.html`, `net::ERR_ABORTED`, navigazione del crawl).
- **Ripiego senza `ui.js`** — la barra mostrava 4 voci e Regole/Preferenze non erano raggiungibili. Ora, se il livello di presentazione manca, la barra aggiunge «Regole»; le preferenze audio/movimento restano in Statistiche. Verificato bloccando `quiz2/ui*.js`.

## 3. Rifinitura (solo presentazione; motore, regole, economia PC, catalogo Q2, Ruota e nuclei invariati)

I nodi del motore vengono **spostati**, non ricreati: gestori, ID e stati restano quelli del motore. Test «nessuna opzione persa»: l'insieme degli ID interattivi con e senza il livello Q7 coincide per le 9 modalità e per la Prova Suprema.

- **Configurazione delle modalità**: identità della modalità (icona, tinta, tratti), sezioni riconoscibili nell'ordine richiesto (Impostazioni essenziali · Durata e difficoltà · Timer · Protezione spoiler · Formati e tipologie · Opzioni avanzate, chiusa), ciascuna con il valore attivo; barra di avvio fissa sopra la navigazione con riepilogo, capienza (concetti disponibili, minimo/consigliati, avviso se insufficiente) e «Inizia». iPad: sezioni a sinistra, riepilogo e avvio in colonna dedicata.
- **Prove Supreme**: emblema esistente valorizzato, identità, tre Atti, regola di superamento, record personale e tentativi, tre medaglie (bronzo 70 · argento 85 · oro 95) con stato, Leggenda (sbloccata/bloccata e come sbloccarla), disponibilità, opzioni, regolamento completo consultabile (chiuso), «Inizia la Prova» sempre visibile. iPad: due pannelli.
- **Domande**: HUD con pausa, modalità/livello, avanzamento, punti, segmenti, categoria·difficoltà, combo e timer con riempimento proporzionale (rosso sotto 10 s); domanda in evidenza; aiuti raggruppati; feedback con esito colorato. iPad orizzontale: domanda a sinistra, risposte/aiuti/feedback a destra.
- **Risultati**: esito, medaglia, punteggio grande e punti in un unico blocco; prestazioni; «Esito e progressi»; azioni; dettagli (categorie, ripasso). iPad: esito e azioni a sinistra (fissi), progressi a destra.
- **Carriera e Maestria**: emblema del grado grande, PC, avanzamento, «Trofeo più vicino» (solo trofei con progresso reale < soglia), requisiti dell'Onnisciente come lista con stato e barre (regola delle 8 categorie scritta una volta), origine dei PC a riquadri, Maestria a 8 schede con glifo e anello, Registro errori con numeri in evidenza e «Ripassa gli errori» (flusso già esistente), statistiche a riquadri. iPad: grado fisso a sinistra, sezione scelta a destra.
- **Sala dei trofei**: nuovo `quiz2/ui-trophies.js` con **60 composizioni individuali**: 8 cornici di gruppo (tavola d'archivio, mirino, varco, sfaccettatura, ottagono, esagono delle Prove, stemma del duello, rosa dei venti) + motivo unico che richiama la condizione (soglie scritte quando esistono). Stati: ottenuto (cornice oro e piedistallo), in corso (arco di avanzamento + lucchetto), non ottenibile (tratteggio). Riepilogo X/60, filtri Tutti/Ottenuti/In corso/Non ottenibili, conteggio per gruppo. ID, nomi, condizioni e progressi letti dal motore Carriera.

File: `quiz2/ui.js`, `quiz2/ui.css`, `quiz2/ui-icons.js` (4 icone), `quiz2/ui-trophies.js` (nuovo), `quiz/index.html` (CSP + uno script + voce Regole di ripiego), `sw.js` (build, precache), `tools/release_package.py`, test.

## 4. Verifiche eseguite (09/12, questo codice)

| Suite | Esito |
|---|---|
| `tests/q7_ui_test.py` (esteso: struttura, opzioni non perse, 60 trofei, iPad, contrasto/overflow/bersagli su 7 viewport × 2 temi, risultati chiaro/scuro) | 493/0 |
| `tests/quiz_csp_test.py` (nuovo) | 14/0 |
| q1/q11/q3/q4/q5/q6 core (Node) | tutti 0 FAIL (q4 72/72) |
| q1/q11/q3/q4/q5/q6 UI, q3 offline, q2_freeze | 0 FAIL |
| `tessera_t0_test` 62/0, censimento Tessera | OK |
| `sw_cold_offline_test`, `release_packaging_test` (21) | 0 FAIL |
| Packaging Netlify (estratto: completezza, riferimenti, SW, crawl, offline a freddo) | 0 errori, 1 avviso |

## 5. Catture e confronti

`tools/q7fp_capture.py`: iPhone 390, iPad verticale, iPad orizzontale × chiaro/scuro; viewport reale + pagina intera su iPhone; Sala dei trofei, Maestria, Registro errori, Statistiche di Carriera, Impostazioni, Regole, pausa, risposta, stati vuoti (profilo nuovo). Lo stesso script eseguito su un worktree di `0382778` produce il «prima»: 132 confronti affiancati.
Nel repository: `docs/quiz2/q7/final_polish/` (90 catture). Set completo e confronti: `Q7FP_SCHERMATE_q7fp.zip`.

## 6. Criticità residue (registrate, non dichiarate risolte)

- Collaudo Apple reale non eseguito; con la correzione CSP l'intera pagina Quiz Q1–Q7 va collaudata su iPhone/iPad reali (incluse scritture di `tvaquiz-v2` e sincronizzazione).
- Crescita delle chiavi `qp:`, `er:`/`qa:` non monotoni tra dispositivi, manutenzione Q2/Q3, `m2_ui_test` #13/#15, Veterani #9: invariati.
- Le icone delle sezioni nella configurazione usano la tinta della modalità; nel tema chiaro la tinta viola della Ruota è decorativa (testo sempre a contrasto AA).
- La tinta per modalità usa colori già presenti nell'app (Ruota/Duello viola, Sfida ambra, Allenamento verde, Prove arancio) e non entra nei token del Design System finché non approvata.
- TVA Design System e skill TVA **non** aggiornati (dopo l'approvazione).

## 7. Rubrica (autovalutazione, non sostituisce il giudizio dell'utente)

Identità 9 · Composizione 9 · Tipografia 8,5 · Coerenza cromatica 9 · Gerarchia 9 · Usabilità 9 · Responsive 9 · Animazioni 8 (invariate, reduced-motion rispettato) · Cura dei dettagli 8,5 · Accessibilità 9 → **8,8–9/10**. Il giudizio estetico finale è dell'utente.
