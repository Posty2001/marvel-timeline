# AT1.3c — Verifiche finali pre-congelamento + caso di riferimento Spider-Man

Build `20261225-1800-at13c` (candidata al congelamento, **solo TEST**, nessun deploy, nessun costo; R-001 APERTA; NON dichiarata «completata»).
Verifiche: Chromium emulato con dati reali; **Safari/iPad reali e due account NON eseguiti**; locandine TMDB non osservabili in sandbox (403): testate con sostituto (stub) del solo URL immagine.

## 1. Verifiche finali richieste
| Punto | Esito |
|---|---|
| Apparizioni → opere e locandine (Guardiani) | `org-guardians-of-the-galaxy` ora ha N°058, 059, 084, 107, 110 (prima solo 084): derivate SOLO dalle apparizioni documentate dei membri (nota «Dedotta dal titolo e dalle apparizioni documentate dei membri», non fonte propria). Righe con locandina (se disponibile) e pulsanti Scheda/Timeline; la fascia locandine del dossier apre l'opera (`tvaGo item`), non resta sul posto. |
| Alias in Miss Minutes | Corretto un difetto reale: l'archivio `atlas_db.json` conteneva 21 schede doppie alias+canonica (id-/org-). Ora 6.401 record, alias fusi nella canonica e restano ricercabili. Motore/gateway/quote NON toccati. `tvaAtlasOpen(alias)` apre la canonica (RDJ/Destino → `id-doctor-doom`). |
| Alias in Nexus | Difetto reale: le co-apparizioni (`g.app`) erano indicizzate per ID alias (nodi fantasma). `remapRel` ora le unisce sulla canonica (senza doppioni). Relazioni già rimappate in AT1.3b. |
| Alias in Osservatorio/cataloghi | Nessun alias nelle liste (verificato su `ORD`). |
| Alias in Draft | Tutti i `dossier_id` del ponte risolvono a una scheda o a un alias risolvibile (0 orfani). |
| Raccolte alias+canonica | `a5.js`: conteggio e lista per identità canonica distinta; toggle rimuove tutte le forme; **nessun dato salvato riscritto** (verificato: ids originali intatti); nessuna ricompensa «raccolta» da alias+canonica. Retrocompatibile (`red` opzionale), `a5_test` 46/46. |
| Identità dubbie | Lasciate separate: Psyklop, Inhumans, Children of the Vault, Kree, Skrull, `id-scorpion` ≠ Mac Gargan (mantello vs persona), `id-spider-woman-earth-616-q20979395` (continuità non verificata), Ben Reilly TV ≠ 616. |

## 2. Spider-Man / Spider-Verse come caso di riferimento
Invariante controllato su tutte le identità: «ogni apparizione appartiene all'universo dell'identità».
Violazioni nella famiglia Spider-Man: 3 → **corrette** con scissioni nello schema Harry/Wolverine/Matt (ID storico conservato con ritratti/preferiti/progressi; apparizioni spostate tracciate; nessun interprete inventato):
- Eddie Brock: `id-eddie-brock-venom` (Raimi, N°003) + nuovo `id-eddie-brock-venom-ssu` (SSU, N°006/007/011).
- Gwen Stacy: `id-gwen-stacy-spider-woman` (Spider-Verse animato, N°025/026) + nuovo `id-gwen-stacy-garfield` (Terra-120703, N°004/005). Pagina legacy `char-gwen-stacy-spider-woman` ancora verso l'ID storico (corretto un effetto d'ordine in `atlante_a3.py` limitato alle tre pagine scisse; redirect identici a HEAD, 0 differenze).
- Norman Osborn: `id-norman-osborn-green-goblin` (Raimi, Willem Dafoe) + nuovo `id-norman-osborn-ynfsm` (N°120).
Hub di famiglia (senza XP): Miles Morales, Spider-Man Noir, Spider-Man 2099, Eddie Brock, Gwen Stacy, Norman Osborn, Cletus Kasady, Simbionti; ruoli ed «esclusi» dichiarati (Mac Gargan, Spider-Woman 616, Symbiote, Knull, Carlton Drake). `id-symbiote` = specie (Wikidata), non personaggio. Una sola versione per continuità in ogni hub; mantelli ≠ varianti della stessa persona.
Ritratti: nessuna delle 6 identità è alias di un'altra → nessun ritratto condiviso per ripiego; i ritratti già salvati sull'ID storico NON vengono spostati (Gwen: l'ID storico mantiene nome Spider-Verse e ritratto salvato).
Identità/universi: 455 voci (+3), nessun ID perso, 431 redirect invariati, registro ID +3 append-only.

## 3. Lacune di dati (segnalate, NON inventate)
Nessun Peter Parker Insomniac, nessun Peter Ultimate, nessun hub Kaine/Ben Reilly 616 (esistono voci db 616 non collegate al ciclo narrativo), Peter Parker 616 solo come segnaposto in `hub-peter-parker`. Altre 12 identità fuori dalla famiglia violano l'invariante (X-Men/Hulk/Elektra/Blade/Bullseye/Fantastici Quattro/Illuminati: elenco nel test `A6`): segnalate, non modificate.

## 4. Test
`python3 tests/at13c_test.py` 39/39 (dati + app emulata a 390×844). Guardie: vedere esito riportato nella consegna. Non eseguiti: Safari/iPad reali, due account, locandine TMDB reali.
