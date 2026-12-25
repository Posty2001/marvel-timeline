# Secret Wars Draft — G1.11 «UX dello Scontro tattico» (25/12/2026, build `20261225-1900-g111`)

Stato: **IN TEST, in attesa di collaudo su iPhone/iPad reali e approvazione; NON approvata, NON completata.** Solo presentazione: motore `combat.js` 4.1.0, `recruit.js`, `store.js`, bilanciamento, costi, kit, 120 combattenti, salvataggi (`tva-draft-tattico-v4`, `…-v4-mp`) e backup Arcade INVARIATI (verificato: nessuna modifica ai file). Nessun XP/PC, nessun deploy, nessun costo.

## Cosa cambia
| Richiesta | Realizzazione |
|---|---|
| Tattica 4.1 modalità principale | Il riquadro Draft dell'hub Arcade apre direttamente lo Scontro tattico; hub con Scontro libero e Draft tattico evidenziati; versioni precedenti nella voce «Modalità classiche» (Classica + Tattico G1.2, invariate) |
| Squadra, budget, posti sempre visibili | Barra fissa in basso: 3 slot con miniatura/costo/rimozione, «Budget residuo N/13 · M posti liberi · al massimo K per il prossimo», pulsante di avanzamento, «Auto» |
| Niente scelte che impediscono di completare | `ux.js` (modulo puro): una scelta è ammessa solo se esiste un completamento valido (3 posti, budget 13, nessuna stessa famiglia); le altre sono disattivate con il motivo («Costa 8, restano 1…»). Verificato a forza bruta (0 incoerenze) |
| Quali sono acquistabili | Stato per scheda, contatore «N acquistabili ora», filtro «Solo acquistabili» |
| Composizione automatica e sinergie | «Auto» (completa mantenendo le scelte; massimizza valore + sinergie + ruoli, spiega cosa ha fatto); striscia «Suggeriti» (partner di sinergia e ruoli mancanti, solo acquistabili) |
| Meno scorrimento e testo | Vista «Elenco» compatta predefinita su telefono (alterna «Schede»), note secondarie in sezioni richiudibili, riepiloghi brevi |
| Dossier come pannello | Pannello non modale (cassetto a destra ≥ 900 px, foglio in basso su telefono) con precedente/successivo, Aggiungi/Rimuovi/Recluta senza uscire, Esc per chiudere; in battaglia resta modale |
| Reclutamento | Barra fissa con ordine scelte, budget e posti di entrambe le squadre; offerte con «Consigliato», «Sinergia», «Ruolo nuovo», «In scadenza»; storico richiudibile |
| Battaglia compatta | Riepilogo del round lato per lato (danni, cure, Scudi, Energia, stati), cronaca ridotta a 3 voci, scenario richiudibile, stati toccabili, carte più piccole su telefono |
| Tutorial facoltativo | Banner alla prima visita («Inizia il tutorial» / «No, grazie»; «Rifai il tutorial» nell'hub): 5 passi guidati con evidenziazione, «Salta» sempre disponibile. La partita guidata NON è registrata (nessuna statistica, nessun salvataggio in corso). Preferenza in `tva-dux-v1` (fuori dal backup) |

## Verifiche eseguite (Chromium emulato, CSP reale; NON Safari/iPad reali)
- Nuovi: `node tests/g111_ux_test.js` 9/9; `python3 tests/g111_ui_test.py` 47/47 (390×844, 320×568, 820×1180, 1440×900).
- Regressioni: g16_combat 56, g17_engine 20, g162_engine 17, g161_engine 14; g17_ui 54, g18_ui 89, g19_ui 51, g110_ui 61, f_arcade_csp 0 violazioni, b4_arcade 0 FAIL; tests/arcade draft3 97, ux 20, offline 10, hub 13, int1 13; e3_palette ok; T0 79/0 + censimento ok; packaging 21.
- Test aggiornati per la modifica voluta: `tests/arcade/hub.py`/`int1.py` (link Draft → `draft/tattico/`), `g17_ui` (pannello non modale), `g18_ui` (controllo ritratti sulla vista Schede: l'elenco non carica le carte). `g19_ui` ha mostrato 2 FAIL temporali sotto carico, poi 51/51 (non riprodotti).
## Non eseguito / limiti
Collaudo Safari iPhone/iPad reali; test di usabilità con persone; bilanciamento invariato (Galactus resta da rivedere dopo il collaudo umano); `g16/g161/g162_proto` restano obsoleti.
Catture prima/dopo: `docs/arcade/g16/g111/`.
