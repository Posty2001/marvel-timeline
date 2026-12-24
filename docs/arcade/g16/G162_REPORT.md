# Secret Wars Draft — G1.6.2 «Ultimo consolidamento prima dell'espansione» (24/12/2026)
Build TEST `20261224-1500-g162`. **IN TEST, in attesa di collaudo manuale e approvazione; NON approvata, NON conclusa; nessun deploy; R-001 APERTA.** Roster invariato: 12 combattenti pilota. Classica, XP, PC, Evolution, Tessera, Canva invariati. Verifiche eseguite in Chromium emulato (NON Safari/iPad reali).

## 1. Cosa è stato fatto (10 richieste)
1. **Asimmetria degli effetti simultanei — causa radice**: gli effetti successivi al danno erano applicati dentro un ciclo per lato (stati vs purghe, Piano di riserva, limite dell'Energia): l'ordine contava. Misura sul motore G1.6.1: 182/14.400 combinazioni asimmetriche (Asgard 50/3.600, come l'audit; coppie peggiori Knull/Knull, Thor↔Doom, Hulk/Doom, Knull/Deadpool). Nuovo motore: **0/14.400** e **0/6.000** sequenze (`node tools/g162_symmetry.js all`, `node tests/g162_engine_test.js <motore precedente>` con test «rosso» sul vecchio motore).
2. **Fasi deterministiche** F1–F5 (v. specifica «Revisione 4.0.2»). Cambio di semantica dichiarato: purga e Piano di riserva agiscono anche sugli stati dello stesso round.
3. **Galactus ridisegnato** come entità cosmica (kit in specifica). Win-rate Recluta vs Recluta a parità di costo: 33,5 % → 46,9 % (4 round) / 41,9 % (6 round, ancora il più basso: **resta da rivedere**, nessuna statistica alterata).
4. **4 vs 6 round** (Agente vs Agente, seme 20261224, `G162_SIM_RESULTS.json`): 4 round = 3,83 round/duello, KO 22,7 %, ai punti 77,3 %, stalli 42,3 %; 6 round = 5,15 round/duello, KO 48,5 %, stalli 37,6 %, miscela di azioni più varia. **Predefinito 6 round, 4 selezionabile.**
5. **CPU**: Recluta riscritta (vs Sempre Assalto 11 % → 35,5 %; vs Assalto+Speciale resta debole 23,5 %; vs Agente 3 %). Stratega vs Agente su 400 partite: **54,9 % ±4,9** (una misura precedente su altro campione: 60,1 %): il vantaggio è reale ma modesto. Agente vs Recluta 97,5 %.
6. **Squadra completa**: l'effetto dell'Energia da sola era nullo (≈ ±1 pt); ora +1 Energia una volta e Scudo 8 a inizio duello: +5,4 (6 round) / +7,0 (4 round) punti percentuali nel test causale con le stesse squadre.
7. **Anteprima**: danni effettivi, cure, assorbito ed eliminazioni ai punti distinti dal KO (ultimo round: «non è un KO»).
8. **Barra a 5 azioni compatta** sempre visibile (sticky), dettagli e conferma in un pannello ancorato sopra la barra alla selezione.
9. **Modalità** Standard / Assistita (tabella Infliggi/Subisci/Cure/Note + valutazione indicativa) / Rapida (un tocco), scelta nel setup, indicatori di valutazione sui pulsanti in Assistita.
10. **Scalabilità** (`G162_SCALA_RESULTS.json`, roster sintetico dai 12 kit): terne legali 110 → 3.570 → **140.420** (conteggio 4–8 ms). Metodo precedente stimato 2,1 s / 8,7 s / **124,7 s**; nuovo `cpuPickTeam` Agente 455 / 807 / **1.246 ms**, Stratega 160 / 628 / 1.882 ms (mediane), Recluta < 1 ms, ordine di schieramento ~17 ms. Il costo cresce molto meno di n² ma non è trascurabile a 120 per lo Stratega: va misurato su dispositivo reale.

## 2. Test (eseguiti)
`node tests/g162_engine_test.js` 18/18 · `g16_combat_test` 56/56 · `g161_engine_test` 14/14 (adattato alla durata a 6) · `python3 tests/g162_proto_test.py` 117/117 (CSP reale; 320×568, 390×844, iPad V/O, desktop, widescreen) · difetti trovati dal test UI e corretti alla radice: pannello non ancorato alla barra quando la pagina è corta, Esc non chiudeva · Arcade `draft3` 97/97, `ux` 20/20, `offline` 10/10, `f_arcade_csp` 0 violazioni, `e3_palette` 0 fail (un valore di ripiego freddo in `arcade/draft/index.html` ripulito con lo strumento idempotente), `e4_recluta`, `tessera_t0` 78/0, censimento OK, `release_packaging_test` 21 ok.
**Da aggiornare/non rieseguiti**: `tests/g16_proto_test.py` e `tests/g161_proto_test.py` (UI G1.6/G1.6.1) fanno riferimento alla vecchia anteprima a tabella e non sono più validi; sostituiti da `g162_proto_test.py`.

## 3. Riserve e rilievi aperti
Solo 12/120 combattenti caratterizzati; Galactus ancora il più basso a 6 round; Recluta debole contro Assalto+Speciale; Stratega poco superiore ad Agente; stalli 36–42 % (round senza danni 40 %); durata 6 round non validata su giocatori reali; versionamento `rules 4` nei salvataggi e integrazione nel Draft = Fase 2 (dopo approvazione e congelamento del motore). Nessun consumo Canva.

File: `docs/arcade/g16/combat/combat.js`, `arcade/draft/tattico/{combat,tattico}.js`, `tattico.css`, `tools/g162_{symmetry,sim,scala}.js`, `tests/g162_*`, `G162_SIM_RESULTS.json`, `G162_SCALA_RESULTS.json`.
