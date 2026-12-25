# AT1.3 — Consolidamento finale (25/12/2026, build `20261225-1300-at13`)

Stato: **IN TEST, in attesa di collaudo reale e approvazione. NON completata. R-001 APERTA. Nessun deploy.** Motore Draft 4.1.0, roster, kit, statistiche, costi, salvataggi, ritratti personali, XP e progressi invariati (verificato con `git diff` e `tests/at13_test.py`). Nessuna espansione del database.

## 1. Dossier separato dal ritratto
`tools/g110_censimento.py` (schema `tva-draft-portrait-map/2`) produce per ciascun combattente due collegamenti indipendenti: `dossier` (identità Atlante di riferimento + relazione `identita` / `forma-o-mantello-di`) e `ritratto` (fonte, ponte auto/conferma/no, motivo). 120/120 hanno un dossier esistente su Terra-616; 9 varianti restano senza ponte ritratto (mai l'immagine di un'altra incarnazione). Il Draft (`ritratti.js`, `ritratti-ui.js`, `tattico.js`) mostra «Dossier nell'Atlante» con deep link `index.html#atl=<id>` (gestito in `tva-a3-boot`, hash ripulito). Compatibilità: `atlante_id` resta = sorgente ritratto.

## 2. Cinque identificativi
| Combattente | Dossier | Ritratto |
|---|---|---|
| Vision | `id-vision-earth-616` (`id-vision` segnalato come possibile duplicato, NON fuso) | conferma |
| Rune King Thor | `id-thor-earth-616` (forma) | no |
| Agent Venom | `id-flash-thompson-q552000` (mantello) | no |
| Drax | `id-drax-the-destroyer-earth-616` (mai `id-drax` MCU) | conferma |
| Nova (Richard Rider) | `id-nova-q2356215` (mai Frankie Raye né Sam Alexander) | conferma |

## 3. Difetto di AT1.2 scoperto e corretto
Controllando le fonti è emerso che in ~40 dossier AT1.2 aveva scelto pagine sbagliate (match per sottostringa e ripiego W5.b: es. Thor→«Church of Thor», Nova→«Nova Corps», Star-Lord→«Ship (Star-Lord)», Moon Knight→«Ravonna», pagine MCU «God Loki», «Zombie Outbreak»). Corretto in `tools/at12_build.py` con decisioni editoriali esplicite (`PAGINA`, None dove incerto) e abbinamento MCU per titolo esatto; dossier e runtime rigenerati (`db_dossier.py`, `db_w1_build.py --solo-runtime`). Stati: identità verificata 59 / documentata-fonte-singola 61; sezioni in prevalenza «documentata-fonte-singola» o «non disponibile» (le pagine principali Marvel Database nel raccolto hanno infobox vuota). Ant-Man (Pym/Lang) resta indeciso. `test at13` verifica l'assenza delle fonti errate.

## 4. Mappa delle dipendenze del vecchio Atlante
Verifica dinamica (Chromium emulato, iPhone/iPad orizzontale/desktop):
- Pulsante Atlante, «Apri gli Archivi TVA», `#atl=<id>`, `tvaGo(uni|char)` → nuovo Atlante; «Database classico» nascosto; `tvaArchivesToggle` non si attiva (redirect da AT1.2).
- **Moduli classici ancora vivi, ospitati dentro l'Atlante unico** (nessun vecchio overlay): Catalogo/Archivi tematici, Cronologie, Universi, Mappa, Potenza, Reliquiario (`tvaAtlas2` a2). Sono funzioni esclusive non ancora riscritte: il codice classico NON è stato rimosso (dipendenze residue: router `arc`/`att`, Cronologie, Catalogo, `tvaArchivesToggle` fallback con `__tvaLegacy`).
- Rimozione definitiva = decisione futura dell'utente dopo il collaudo.

## 5. Verifiche eseguite (Chromium emulato)
at13 68/68, at12 31/31, at11 27/27, g110_map 14/0, g110_ui 61/0, g19_ui 51/51, a3_unif 61/61, T0 79/0 + censimento OK, f13_open, q2_freeze, e3_palette, f_arcade_csp, db_ui exit 0; packaging 21/21. **Non eseguiti:** Safari/iPad reali, due account (R-001), collaudo con ritratti personali reali dell'utente.

## 6. Riserve
Sezioni dossier poco ricche (fonte singola/nd, nessuna espansione fatta); `id-vision` possibile duplicato non fuso; Ant-Man; classico non rimosso; rel.json non rigenerato (rel_wikidata raw assente, invariato).
