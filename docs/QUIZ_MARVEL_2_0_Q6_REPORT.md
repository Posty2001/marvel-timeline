> **Aggiornamento 08/12 (Final Fix, build `20261208-1430-q6f`):** le soglie indicative sotto sono SUPERATE: adottate 0/150/375/750/1.275/2.250/3.750/6.000 PC; B04 ora «Serie Inarrestabile» (3 partite distinte con combo 30). Vedi `docs/QUIZ_MARVEL_2_0_Q6_FINAL_FIX_REPORT.md`.

# Quiz Marvel 2.0 — Q6 «Carriera e Ricompense» · Report tecnico

Build TEST `20261208-2130-q6` · branch `test/tva-archives` · in attesa di collaudo Apple e approvazione · **NON completata** · Q7 NON avviare · nessun deploy.

## 1. Cosa è stato fatto
- **Prerequisiti (eseguiti per primi, `tests/q6_prereq_test.js`, 20 PASS):**
  - **A** `trialPrepare`: costruisce i tre atti sul seme realmente avviato, su una partita *staccata*; solo a costruzione riuscita imposta `ST.game` e salva (fino a 24 semi consecutivi). Nessun effetto in caso di rifiuto. La stima di capienza resta un avviso («Stima:») e non blocca più una Prova costruibile.
  - **B** `reconcileMarkers`: «ok» solo dopo verifica indipendente (`cpVerify`); nuovo stato `non-verificabile`; mai «ok» sulla sola parola del writer.
- **PC (Punti Carriera)** DERIVATI dal registro permanente (nessun contatore salvato → nessun doppio accredito per costruzione): nuovo concetto +1/2/3/4 per difficoltà (una volta per concetto), errore realmente consolidato +2 (una volta), livello Campagna +5, Prova +25/+15/+30. Trofei e gradi non danno PC né XP. Nessuna scrittura su XP TVA, Tessera, Missioni, Evolution, Atlas.
- **Codifica fusione-sicura** `enc(p,giorno)=p·10⁶+(999999−giorno)` nel registro numerico del nucleo (max-merge): commutativa, idempotente, monotona. `quiz2/core.js` e `missioni2/core.js` **non modificati** (`q2_freeze_test` verde).
- **8 gradi Quiz**, **Onnisciente** con requisiti qualitativi (4.000 PC + 90 livelli + 9 Prove + per ciascuna delle 8 categorie ≥25 concetti padroneggiati e ≥75 % su ≥50 risposte), un grado non scende mai (`tg:`).
- **60 trofei** (catalogo approvato) con condizione, base dati dichiarata e retroattività R/N; **Maestria** per 8 categorie; **registro degli errori**; **statistiche personali** («cumulative», non «recenti»); schermata **«La mia Carriera»** (lazy, da Statistiche).
- **Retroattività**: solo da dati dimostrabili (marcatori `cp:`/`pv:`, statistiche cumulative, storico dettagliato); trofei maturi prima del rilascio = «Ricostruito» (`ts 0, rt 1`, **nessuna data inventata**); `qm:avvio` distingue «prima di Q6» da «ricostruito» da «dopo».
- File nuovi: `quiz2/carriera.js` (logica pura), `carriera-host.js` (collegamento al registro), `carriera-ui.js` + `carriera.css` (lazy); modifiche additive in `quiz2/engine2.js` (accodamento alla stessa `award`), `quiz/index.html` (aggancio `q6end`, schermata, boot), `sw.js` (precache).

## 2. Precisioni dell'audit
1. **Padronanza permanente** = `pm:<concetto>` (giorno dell'accredito, concetto poi corretto in un giorno successivo); non coincide con `sr:` box ≥ 4. Test: persistenza, dedup, conteggio per categoria.
2. **Due dispositivi offline** (registro reale, `Q2.merge`): commutativo, idempotente, PC monotono nella fusione; stesso concetto con difficoltà diverse → vince la più alta (giorno di quel dispositivo), a pari difficoltà il giorno più anticipato; un solo accredito. **Limite dichiarato:** `er:` e `qa:` sono stati modificabili (ultima scrittura vince) → **non** monotoni tra dispositivi; la monotonia vale solo per i PC derivati dalle voci permanenti. Nessuna modifica al nucleo protetto.
3. Precisione «cumulativa dall'inizio» mai chiamata «recente»; Onnisciente usa statistiche dal rilascio Q6; la copertura per categoria ha numeratore e denominatore sullo stesso insieme filtrato (concetti del catalogo corrente).
4. **Partita abbandonata:** i PC maturano per risposta completata nelle modalità idonee (lunghezza nominale ≠ risposte date); concetto già accreditato = 0 → nessun nuovo farming (test UI reale + unit).
5. **Raggiungibilità dei 60 trofei** con bot al 100 % sul motore reale (`--reach`): tutti ottenibili **tranne B04 «Serie di 50»**: una partita ha al massimo 30 domande e la combo si azzera a ogni partita → **non ottenibile** (dichiarato in app con motivo, `done` mai vero). P08 «Leggenda Impeccabile» è ottenibile solo con **Allenamento + filtro Leggenda** (Misto e Sfida non producono sole domande Leggenda); condizione corretta nel catalogo. Trofei di Sopravvivenza (modalità esclusa dai PC) riconosciuti dal catalogo, 0 PC. Storico limitato: contatori monotoni, mai ridotti.
6. **Marcatori prima di Q6 / ricostruiti / dopo** separati e mostrati come «PC da attività passata» (due cifre, nessuna data).
7. **Capacità** (`tests/q6_capacity_test.js`, registro reale): con **tutte** le voci al massimo teorico (5.031 concetti × pc:n/pm/pc:e + er, qa, tr, tg, cp, pv, qc, qx, qf, qd = 20.746 voci) il registro pesa **≈1,0 MB** (soglia di avviso 1,5 MB, tetto 3 MiB). Costi (Node, registro pieno): load ≈28 ms, snapshot ≈63 ms, award singolo ≈27 ms, rendering Carriera ≈47 ms. Il controllo dei trofei in partita è **rinviato e accorpato** (1,5 s) e parte subito a fine partita. Su iPhone reale i tempi non sono misurati (≈3–5× più lenti attesi).
8. **Simulazione sul motore reale** (`tools/quiz_q6_sim.js`, `docs/quiz6/simulazione.json`): vedi §3.

## 3. Simulazione (bot sintetici, motore + catalogo + registro reali)
| Piano | Precisione | Giorni | Risposte | PC finali | Grado |
|---|---|---|---|---|---|
| Occasionale (1 partita/giorno) | 50 / 70 / 85 / 95 % | 60 | 600 | 624 / 845 / 1.053 / 1.191 | 4–5 |
| Regolare (3 partite/giorno) | 50 / 95 % | 45 | 2.700 | 2.358 / 4.674 | 6–7 |
| Intensivo (6 partite/giorno) | 70 % | 30 | 4.510 | 5.831 | 7 |

Giorni per raggiungere i gradi 2…8 con le **soglie indicative** (0/100/250/500/850/1.500/2.500/4.000): occasionale 70 % → 10/20/35 (grado 5 non raggiunto in 60 giorni); regolare 95 % → 5/5/5/10/15/25/40; intensivo 70 % → 5/5/5/5/10/15/25. **Lettura:** le soglie indicative sono raggiunte presto da chi gioca con regolarità (grado 6 in ~15–30 giorni): sembrano **basse** rispetto al catalogo (PC massimo ≈ 12.000). Alternative già simulate, **senza sostituire** le indicative: ×0,5 (troppo rapide) e ×1,5 (0/150/375/750/1.275/2.250/3.750/6.000: regolare 95 % → grado 7 in ~35 giorni, grado 8 non raggiunto; intensivo → grado 7 in ~20). Decisione sulle soglie: **all'utente**. Limiti del modello: il bot non dimentica né ripete concetti e gioca ogni giorno; i giocatori reali accumulano più lentamente.

## 4. Criteri di accettazione (piano §10)
1 PC senza duplicati ✔ (unit + registro reale + UI) · 2 nessuna scrittura su XP/Tessera/Missioni/Atlas ✔ (`q2_freeze`, `tessera_t0` 62/0, censimento, `m2_guard`) · 3 totale derivato, mai in calo, backup senza chiavi si importa ✔ · 4 retroattività solo da dati dimostrabili, 2 riconciliazioni consecutive = 0 scritture ✔ · 5 T-A/T-B ✔ · 6 T-KEY: 0 collisioni sull'intero pool, chiavi tutte valide ✔ · 7 60 trofei con condizione, base R/N e nessun XP/PC ✔ (B04 non ottenibile, dichiarato) · 8 Maestria con base dichiarata, «Non ancora esplorata», nessuna percentuale composita ✔ · 9 stati d'errore mai mascherati ✔ (`non-verificabile`, `incompleto`) · 10 nomi gradi senza collisioni ✔ · 11 Quiz/Ruota/Campagna/Prove invariati ✔ (`q6_invariance_test`: stessa sequenza di domande e stato identico con e senza Carriera; q3/q4/q5 verdi) · 12 offline a freddo e packaging ✔ · 13 UI: nessun overflow a 320/390/768, bersagli ≥ 36 px, riduzione movimento, rubrica §5 — **Safari/iPad reali NON verificati** · 14 capacità rimisurata ✔ · 15 **approvazione dell'utente: in attesa**.

## 5. Rubrica TVA Design System (autovalutazione, giudizio finale all'utente)
Identità 9 · composizione 9 · tipografia 9 · coerenza cromatica 9 (solo token del Quiz) · gerarchia 9 · usabilità 9 · responsive 9 · animazioni 9 (nessuna nuova) · cura dei dettagli 9 · accessibilità 9 (progressbar con aria, bersagli ≥ 36 px, testo contrastato) → **9/10**, senza verifica su dispositivo Apple. Baseline prima/dopo del solo schermo nuovo in `docs/quiz6/anteprime/` (390 e 768).

## 6. Test eseguiti (build q6)
`q6_prereq` 20 · `q6_core` 55 · `q6_capacity` 5 · `q6_invariance` 3 · `q6_ui` 20 · `q1_core` 21 · `q11_core` 31 · `q11_capacity` 9 · `q3_core` 80 · `q4_core` 72 · `q5_core` 60 · `m2_guard` 5 · `a5` 46 · UI: `q1_ui` 16 · `q11_ui` 14 · `q3_ui` 28 · `q3_offline` 4 · `q4_ui` 60 (aggiornato 6b: ammette le chiavi Carriera) · `q5_ui` 23 · `tessera_t0` 62 · `sw_cold_offline` 0 fail · `release_packaging` 17. Nota: `q1_ui`/`q11_ui` fallivano per timeout solo con la simulazione in esecuzione in parallelo (fallivano uguale sulla baseline `cee18ae`) e passano a macchina libera; `tessera_t0` ha avuto un FAIL isolato (F1, pagina) non riprodotto.

## 7. Limiti e residui (non risolti, dichiarati)
- **Soglie dei gradi** indicative, da confermare dall'utente (§3). **B04** non ottenibile: serve un sostituto deciso dall'utente (es. «Serie di 30»).
- `er:`/`qa:` non monotoni tra dispositivi; precisione per categoria solo dal rilascio Q6; nessun PC per concetti già giocati prima di Q6 (non dimostrabili).
- Controllo trofei differito di 1,5 s in partita; tempi reali su iPhone non misurati. Collaudo Apple di Q3/Q4/Q5/Q6 **non eseguito** (`docs/QUIZ_MARVEL_2_0_VERIFICHE_IN_SOSPESO.md`).
- Criticità ereditate non toccate: guardia `q2_test` obsoleta, `m2_ui_test` #13/#15, Veterani #9, 5 avvisi del crawl, manutenzione Q2/Q3, classificazione spoiler dei profili Q2, collegamento domanda→episodio.
