# Secret Wars Draft — G1.6.1 «Consolidamento del prototipo tattico» (24/12/2026)

**Stato: IN TEST, in attesa di collaudo manuale e approvazione. NON approvata, NON conclusa.** Build `20261224-0900-g161`. Nessun deploy, produzione ferma, R-001 APERTA. Roster invariato: **12 combattenti pilota** (non estesi a 120). Modalità Classica e G1.5 non toccate; nessuna modifica a XP, PC, Evolution, Tessera; nessun credito Canva.

## 1. Come provarlo (iPhone incluso)
Draft → pannello iniziale → voce **«TEST · Scontro tattico G1.6.1 (prototipo)»** → «Apri lo scontro tattico». URL diretto: `/arcade/draft/tattico/`. Il prototipo non usa il roster dell'utente, non scrive in `localStorage`, non assegna XP/PC.

## 2. Correzioni del motore (audit indipendente) — tutte con test
| # | Difetto | Causa radice | Correzione | Prova |
|---|---|---|---|---|
| a | Parità perfetta → vinceva sempre il lato 0 | `finish()`: `F[0].pvMax >= F[1].pvMax ? 0 : 1` | Spareggio: PV% → PV assoluti → **pareggio** (entrambi fuori), nessun vantaggio di lato | Hulk vs Hulk, 4 Guardie, 4 scenari = pareggio; squadre speculari = esito speculare |
| b | Sinergie che si accumulano (Deadpool 79→84 a ogni duello) | `startDuel` richiamava `applyTeamBonus` senza ripartire dai valori base | `spd0`/`en0` per combattente; velocità ricalcolata da zero a ogni duello; bonus di Energia dati **una sola volta** per combattente (modalità `persist`) | Test «sinergia non si accumula» e «bonus una sola volta», rosso sul vecchio motore |
| c | `resolve()` accettava azioni illegali (Speciale con 0 Energia/usi → valori negativi) | nessuna validazione | `resolve` verifica azione e legalità **prima** di toccare lo stato e restituisce `{rejected:true,error}`; la UI gestisce il rifiuto | 3 test (Energia 0, usi esauriti, azione sconosciuta): stato byte-identico |
| d | Armatura adattiva (Iron Man) applicata due volte (0,8 diretto + 0,8 di resistenza) | doppio `×0.8` nel ciclo di difesa e a fine round | tolto lo sconto diretto: resta solo la resistenza di tipo | misura: rapporto 2°/1° colpo **0,639 → 0,778** (≈0,8 con arrotondamento PV) |
| e | Risorse fuori limite non verificate | — | invariante testata su 200 partite casuali (Energia 0…5, usi ≥ 0, Scudo ≥ 0, PV ≤ max) | `tests/g161_engine_test.js` |

Test: `node tests/g161_engine_test.js` **14/14** (10 rossi sul motore g16p, 4 già verdi per costruzione), `node tests/g16_combat_test.js` **56/56** (regressione), `python3 tests/g16_proto_test.py` **28/28**, `python3 tests/g161_proto_test.py` **91/91** (CSP reale, iPhone 390×844, iPad V 820×1180, iPad O 1180×820, desktop 1440×900, widescreen 2560×1440; **Chromium emulato, non Safari/iPad reale**).

## 3. Funzioni nuove
- **Anteprima prima di ogni azione**: costo in Energia (prima → dopo), usi, effetto, tabella «se la CPU sceglie X: infliggi / subisci / note (stati, KO)» calcolata con le regole reali su una copia dello stato per **ogni risposta legale** della CPU (`C.forecast`), rischi in chiaro, **conferma/annulla** (Esc annulla). Non rivela né usa la scelta segreta della CPU.
- **Registro spiegato**: ogni colpo riporta sorgente, danno base, moltiplicatori (resistenza/vulnerabilità di tipo, scenario, Guardia con quota ignorata, Esposto, Recupero interrotto, Schivata fallita, Scudi speciali), Scudo assorbito e PV finali. Cronaca compatta + «Registro completo» espandibile (`aria-expanded`), ripetuto in fondo all'esito.
- **Tre livelli CPU: Recluta · Agente · Stratega.** Nessun bonus a statistiche o risorse; cambia solo la decisione, presa senza conoscere la tua azione (Agente = esito esatto di ogni mossa a 1 round; Stratega = 2 round + miscela di strategie per non essere prevedibile, scelta squadra/ordine contro la tua).
- **Sostituzione libera** (attiva di default, disattivabile): chi perde il duello sceglie chi entra; la CPU sceglie senza vedere la tua scelta. **Persistenza**: PV ed Energia restano tra i duelli (il vincitore recupera il 20% dei PV mancanti); opzione «Energia riparte da zero».
- **Arena**: sfondo per scenario (immagini TVA già presenti + gradienti), barra squadre con miniature e PV residui, indicatori di stato con descrizione, banner dell'abilità, aura/proiettili per tipo, descrizione completa delle cinque azioni su smartphone (nessun troncamento: lista a una colonna), layout dedicati iPhone / iPad / desktop, `prefers-reduced-motion`, focus visibile, bersagli ≥ 44 px, annunci per screen reader (`role=status`, `role=log`).
- **Riepilogo a fine partita** per combattente: PV finali, danni inflitti/subiti, cure, Speciali, schivate, guardie, KO, ★ miglior danno.

## 4. Simulazioni (`tools/g16_sim.js`, seme 20261224; risultati completi in `G161_SIM_RESULTS.json`)
**10.990 partite** (+900 di confronto opzioni) su 110 squadre legali, 4 scenari, lati alternati. Blocchi: A) 7 politiche fisse/casuali/Recluta incrociate (5.880); B) livelli CPU e CPU contro politiche fisse (610); C) Recluta vs Recluta a **parità di costo** (3.000); C2) curva dei costi (1.500).
- **Nessuna strategia dominante.** Matrice (riga contro colonna, % vittorie riga): Sempre Assalto batte Recupero (100) e Recluta (83), ma perde contro Sempre Schivata (26) ; Sempre Schivata batte Assalto (78) ma è pari con Guardia/Recupero; Sempre Recupero perde con tutto tranne Guardia/Schivata (0–4% vs Assalto/Casuale); Assalto+Speciale e Sempre Assalto si equivalgono (30% e 46% nelle due direzioni: rumore ±9 punti con 60 partite per cella). Agente batte tutte le politiche fisse (82–95%), Stratega le batte (93%) e supera Agente (57,5% a 42,5% su 40 partite: **campione piccolo**, gradiente Recluta < Agente < Stratega confermato da Recluta–Agente 7%/93%).
- **Lato**: A 5.349 · B 5.385 · pareggi 256 (nessun vantaggio posizionale); scenari bilanciati (49–51% per lato).
- **Ritmo**: 3,65 round/duello; **duelli chiusi per KO 38%**, a punti 62% (con 4 round il vincitore ai punti è la norma: da valutare in collaudo se allungare/accorciare). Pareggi 4%. Round senza danno: 25% tra CPU (39% tra bot fissi, dovuto a Guardia/Recupero/Schivata ripetute). **Terne di azioni identiche nello stesso duello**: 12% tra CPU (64% solo per bot fissi, atteso): la CPU non cade nella ripetizione.
- **Opzioni di partita** (Agente vs Agente, 300 partite ciascuna): persist 153-128-19 · reset 127-149-24 · persist + sostituzione libera 135-144-21; durata 4,3–4,4 duelli, Speciale 15–16%. Nessuna differenza oltre il rumore: scelta di default = **persist + sostituzione libera** (aggiunge una decisione tattica reale senza squilibri).
- **Costo**: la vittoria cresce con il costo della squadra (7→19%, 10→39%, 13→62%): il budget 13 è sempre da spendere per intero (limite voluto; il costo premia).
- **Combattenti a parità di costo** (vittorie %): Magneto 55,3 · Thor 55,1 · Knull 54,9 · Hulk 54,3 · Iron Man 50,1 · Captain America 49,9 · Deadpool 48,2 · Doctor Doom 48,0 · Doctor Strange 48,0 · Spider-Man 47,7 · Thanos 44,5 · **Galactus 33,5**.
- **Sinergie** (a parità di costo): Ragnarok 65 · Sovrani del metallo 57 · Avengers uniti 53 · Chiacchiere in squadra 50 · Mentore e allievo 49 · Mistica e tuono 44. «Squadra completa» 47% vs 53%: il +1 Energia iniziale **non compensa** la perdita di flessibilità di scegliere i migliori — finding aperto.

## 5. Bilanciamento: leve usate (statistiche mai alterate)
Aggiustamenti di costo (G1.6): Doctor Strange −1, Knull −1; **G1.6.1: Galactus 8→7, Deadpool 3→2, Thanos 6→5, Hulk 4→5**. Prima/dopo (parità di costo): Galactus 25,7→33,5 · Thanos 39,7→44,5 · Deadpool 42,4→48,2 · Hulk 58,3→54,3. **Doctor Strange 39→48 %** (kit invariato) e **Deadpool 40→48 %**: la caratterizzazione resta intatta (Strange = controllo/Sigillo/Esposto, Scudo mistico, resiste alla magia, vulnerabile al fisico; Deadpool = rigenerazione 4%, ripulisce gli stati, ruba Energia, 3 usi economici, resiste poco). Non è forzato il 50%: l'intervallo 44–55% è accettato, **Galactus (33,5%) resta un'anomalia nota**: a costo 7 la sua struttura (un solo corpo molto costoso su un team di 3 duelli) lo penalizza; leva successiva = meccanica del kit o costo 6, **da decidere dopo il collaudo, non applicata**.

## 6. Limiti e residui dichiarati
- 12/120 combattenti caratterizzati; le simulazioni valgono solo per questo pool (nessuna estensione prima della tua approvazione).
- Simulazioni su CPU a parametri fissi: Stratega ha pochi campioni (40+30+30 partite); Agente vs Agente non è esattamente 50/50 (42,5–54% entro il rumore).
- «Recluta» perde 89% contro «Sempre Assalto» puro: accettabile come livello di apprendimento, da giudicare nel collaudo.
- Chromium emulato, non Safari/iPad reali; locandine/ritratti = segnaposto procedurali (nessuna immagine generata); nessun test sui salvataggi della Classica oltre `draft3` 97/97.
- Versionamento `rules 4` nei salvataggi e integrazione nel Draft restano per la Fase 2, **solo dopo la tua approvazione** (motore da congelare dopo il collaudo).
- Non fatto: verifica con screen reader reale (solo attributi ARIA e annunci), animazioni su dispositivi reali.

## 7. Test e file
`tests/g161_engine_test.js` (14), `tests/g16_combat_test.js` (56), `tests/g161_proto_test.py` (91), `tests/g16_proto_test.py` (28), `tools/g16_sim.js`, `tools/g16_sync_proto.py`. Regressioni Arcade: `draft3` 97/97, `ux` 20/20, `offline` 10/10, `f_arcade_csp_test` 8 pagine/0 violazioni, `e3_palette_test` e `e4_recluta_test` verdi. File: `docs/arcade/g16/combat/combat.js` (sorgente), `arcade/draft/tattico/*` (runtime), `arcade/draft/index.html` (voce TEST).
