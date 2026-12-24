# Secret Wars Draft — G1.8 «Reclutamento tattico, ripresa partita e riorganizzazione» (25/12/2026)

Build TEST `20261225-0100-g18`. **In attesa di collaudo; collaudo definitivo della G1.7 ancora APERTO; nulla approvato né «completato»; nessun deploy; R-001 APERTA.** Motore 4.1.0 e 120 combattenti invariati (nessuna riscrittura). Nessun consumo Canva, nessun costo, produzione non toccata.

## Requisiti
| # | Richiesta | Esito |
|---|---|---|
| 1 | Testo `[object HTMLParagraphElement]` nella descrizione CPU | Causa radice: un `+ '…'` fuori da `$()` concatenava un nodo DOM in stringa. Pannello CPU riscritto; test su testo. |
| 2 | Contatore round e revisione | Causa: costante `C.MAXR` al posto di `C.maxR(M)` (4 o 6). Intestazione «Regole 4.1» coerente. |
| 3 | Ritratti durante lo scorrimento | Non riproducibile in sandbox (Chromium emulato). Irrobustito: IntersectionObserver + ritentativo + ripiego a iniziale; testato con guasti forzati. Da collaudare su Safari reale. |
| 4 | Sinergie narrative | +8 relazioni documentate nel registro Atlante (`tools/g18/sin_rel.py`), totale 78; Dossier ne mostra tipo e fonte. Nessuna inventata. |
| 5 | Archivio con Coppa con ID sconosciuti | `load(st, known)` + `repair()`: Coppa chiusa, originale copiato in `…-corrupt`, avviso nell'hub, riparazione persistita. Corretto anche il mancato salvataggio della riparazione. |
| 6 | Ripresa partita dopo chiusura | Chiave `tva-draft-tattico-v4-mp` (reclutamento, ordine, duello, tra i duelli; RNG riprodotto per conteggio), banner Riprendi/Abbandona, guardia prima di iniziare una nuova partita, originale corrotto conservato. **Non è nel backup Arcade** (dichiarato). |
| 7 | Smartphone: catalogo / squadra / partita | Tre schede (<900 px), filtri richiudibili, niente pagina unica lunga. |
| 8 | Riorganizzazione | Hub: Scontro libero, Draft tattico, Coppa Battleworld, Simulatore (CPU vs CPU, senza salvataggio) + link Classica; hub anche nella pagina Draft. |
| 9 | Draft tattico a reclutamento alternato | `recruit.js`: snake 0-1-1-0-0-1, budget 13, mercato 8 con offerta più vecchia che scade, vincoli di budget/slot/duplicati di versione, CPU Recluta/Agente/Stratega deterministiche. Qualità: stratega vs recluta 60/40, agente vs recluta 53/48. |
| 10 | Motore G1.7 | Intatto. |

## Verifiche eseguite (Chromium emulato, CSP reale; NON Safari/iPad reali)
g18_recruit 20/20 · g18_ui 89/89 (6 viewport × 5 URL) · g17_ui 54/54 · g17_engine 20/20 · g162_engine 17/17 · g161_engine 14/14 · g16_combat 56/56 · Arcade draft3 97/97, ux 20/20, offline 10/10, hub 13/13 · e4_recluta, e3_palette (0 fredde), f_arcade_csp 0 violazioni, b4_arcade · T0 78/0 + censimento · packaging 21 · sw_cold_offline 0 fail.

## Non eseguito / limiti
- `g16_proto_test` e `g162_proto_test` (UI del prototipo a 12 combattenti, flusso «Conferma squadra») sono **obsoleti** dalla nuova UI: coperti da g17_ui/g18_ui; URL adattato ma flusso non riscritto (come già `g161_proto_test`).
- Safari/iPad reali, due dispositivi, bug dei ritratti allo scroll (non riprodotto), taratura su partite umane: NON eseguiti. Galactus resta da rivedere.
- Nessun XP/PC/ricompensa; Classica, Carriera, salvataggi esistenti non toccati.
- Catture: `docs/arcade/g16/g18/` (6 formati × hub/libero/draft/sim).
