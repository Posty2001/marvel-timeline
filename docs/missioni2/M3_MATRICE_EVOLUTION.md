# M3 «Evolution 2.0» — matrice di copertura del catalogo (build `20261202-1900-m3`)

Fonte: `docs/missioni2/CATALOGO_INIZIALE.md` §5–§8. Stato: IMPLEMENTATO in TEST, non approvato. Test: `tests/m3_core_test.js` (13), `tests/m3_ui_test.py` (38).

| Voce | Soglie sigilli (Provv./Aut./Cert.) | XP | Stato |
|---|---|---|---|
| Cronista del Tempo | 3 titoli+2 saghe+1 nota / 14,5,4,voto 4 / 30,8,8,8,ep 8 | 0 / 25 / 50 | operativa |
| Cartografo del Multiverso | 6 dossier+2 universi+2 relazioni / 30,7,10,1 gesto / 70,13,25,3 gesti | 0 / 25 / 50 | operativa |
| Analista | 1 quiz+1 mondo / 5,3 / 12,5 | prestigio | operativa (segnali Quiz osservati, storico max 30) |
| Agente sul Campo | 1 partita+1 gioco / 3,3 / 5,4 giochi | prestigio | operativa (nessun XP, né diretto né indiretto) |
| 11 Mandati permanenti (passi 1-2-3) | 6/16/32, 3/6/12, 4/9/16, 4/9/18, 10/40/90, 5/15/32, 3/8/14, 3/8/16, 2/3/4, 2/4/8, Assiduità 5/14/30 | passo 3 = +30 XP solo Timeline/Episodi/Atlante; altri prestigio | operativi |
| Assiduità | giorni attivi totali, non consecutivi, a tempo; esclusa dal volume | prestigio | non blocca Variante Prima |
| Variante Prima | 12 sigilli + 2 campagne + 1 Stagione + 15 note | prestigio + titolo + sfondo animato | operativa |
| Custode della Linea / Due Stagioni / Certificazione totale | 5 campagne / 2 Stagioni / 12 sigilli + 10 mandati-volume ≥ passo 2 | prestigio + titolo | operativi |
| Ricompense Tessera | emblemi e60–e63 (1° sigillo), titoli «X Certificato» (3° sigillo), titoli leggendari, sfondo `variante-prima` | nessun XP | additive, protette in lettura/import/sync |
| Riconoscimento retroattivo | marcatore `evo:init`, crediti `retro:true`, nessun doppio accredito | max 360 XP veterano completo | idempotente |

Limiti dichiarati: definizioni operative di «completato» per le partite Arcade; refuso «1 titolo» del catalogo; le Stagioni sono derivate dal registro (UI/+500 in M5); «Archivio sigillato» = M5; storico Quiz limitato a 30; nessun emblema per Variante Prima (slot pieni).
