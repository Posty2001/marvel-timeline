# Quiz Marvel 2.0 — Q6 FINAL FIX (08/12/2026, build `20261208-1430-q6f`)
Stato: IN TEST, in attesa di collaudo Apple e approvazione. **Q6 NON dichiarata completata.** Nessun nuovo XP, nuclei protetti (`quiz2/core.js`, `missioni2/core.js`) e catalogo Q2 invariati; Q7 non avviata.

| # | Richiesta | Esito |
|---|---|---|
| 1 | Soglie +50 % | **0 / 150 / 375 / 750 / 1.275 / 2.250 / 3.750 / 6.000 PC** in `carriera.js` (`TH`), UI, test, simulazione. Onnisciente: requisito PC = 6.000 (= soglia grado 8); requisiti qualitativi (90 livelli, 9 Prove, 25 concetti/categoria, ≥75 % su ≥50 risposte) invariati. Gradi già ottenuti (`tg:n`) mai tolti né riscritti: se il grado registrato supera quello dei PC, la UI lo dichiara («resta registrato»). Test: 800 PC con grado 5 registrato → resta 5. |
| 2 | B04 | **«Serie Inarrestabile»**: combo 30 in **tre partite distinte** (ID B04 mantenuto, B03 non duplicato, 0 XP/PC). Ogni partita idonea con `bestCombo ≥ 30` scrive `qp:combo30\|<gid>`; stessa partita ripetuta/importata/ripristinata = 1. Ora tutti i 60 trofei sono ottenibili. |
| 3 | P08 | Confermato: Allenamento, filtro Leggenda, ≥10 domande tutte esatte. |
| 4 | Timestamp | Causa radice: `now \| 0` troncava a 32 bit gli istanti in ms (valori errati/negativi → `Math.max(1,…)` = 1). Sostituito da `ts()` (intero positivo sicuro) in `answerPlan`, `endPlan`, `awardPlan`, `seedPlan`. Test con date reali, storico, retroattività, fusione. |
| 5 | Fusione `qc:` | Il massimo perdeva i progressi distinti dei due dispositivi. Ora i contatori sono **insiemi di partite uniche** `qp:<nome>\|<gid>` (union-merge del nucleo): 3 perfette su A + 2 su B = 5 dopo la fusione (test). Il vecchio `qc:` (build 2130) resta **solo letto, come minimo conservativo** (mai sommato agli insiemi → nessun doppio conteggio). Perfette dello storico anteriori all'avvio Q6 → `qp:perf\|h<ts>-<modalità>` (ts 0), quelle dopo solo via gid. |
| 6 | `er:`/`qa:` | Limite **mantenuto e dichiarato**: ultima scrittura per timestamp, non monotoni tra dispositivi (un aggiornamento può andare perso). Verificato: nessun trofeo/grado indebito dopo la perdita (i trofei dipendenti sono sottoinsieme di quelli già ottenuti da A o B; trofei/gradi mai persi nella fusione; PC = unione dei concetti). |
| 7 | Avvisi crawl | Il crawl del Packaging segnala richieste interrotte per gli script sincroni `quiz2/*.js`: **5 preesistenti** (`index.html` Quiz, `core.js`, `engine2.js`, `formats.js`, `spoiler.js`) + **2 nuovi stessa classe** (`carriera.js`, `carriera-host.js`, caricati sincroni nella shell); `carriera-ui.js` è lazy. Il Packaging etichetta tutti e 7 «identico nel repository» (stessa classe: richiesta interrotta dalla navigazione), ma `carriera.js`/`carriera-host.js` sono NUOVI di Q6. Verifica: i file sono presenti nell'estratto (863 file, errori 0, riferimenti statici 577 e SW 207 controllati, offline a freddo ok, SW build `q6f`). Non sono errori funzionali. |
| 8 | Capacità | Con 8.000 partite uniche `qp:` + 5.031 concetti: **1.410 KB** (soglia di avviso nucleo 1.536 KB, massimo 3 MiB), award singolo ~31 ms, load ~34 ms. |

## Test
`node tests/q6_core_test.js` 81 PASS · `q6_prereq` 20 · `q6_capacity` 5 · `q6_invariance` 3 · `python3 tests/q6_ui_test.py` 20 · regressioni: `tessera_t0` 62/0, censimento, `q2_freeze`, `sw_cold_offline`, `q1/q11/q3/q5_core`, `q4_ui` 60.

## Limiti e criticità ereditate (invariate)
`er:`/`qa:` non monotoni tra dispositivi; verifiche Apple reali Q3/Q4/Q5/Q6 non eseguite; guardia `q2_test` obsoleta; `m2_ui_test` #13/#15; Veterani #9 intermittente; 5 avvisi crawl preesistenti; manutenzione Q2/Q3; classificazione spoiler profili Q2; collegamento domanda→episodio. `docs/quiz6/simulazione.json`: il set «aumentate» corrisponde alle soglie adottate.
