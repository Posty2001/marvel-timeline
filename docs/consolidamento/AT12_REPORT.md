# AT1.2 — Arricchimento dei 120 combattenti + Atlante unico (25/12/2026)

Build TEST `20261225-1000-at12`. **IN TEST, in attesa di collaudo reale e approvazione; NON completata. Nessun deploy, nessun nuovo costo, R-001 APERTA.** Safari/iPad reali NON eseguiti (Chromium emulato).

## A. Arricchimento dei 120 combattenti
- Raccolta mirata (workflow `tmdb-sync.yml`, job `db-at12`, solo branch `db-raw`; `tools/at12_harvest.py`): Wikidata, Marvel Database, MCU Wiki. Costruzione: `tools/at12_build.py` (audit in `docs/consolidamento/at12_audit.json`).
- **Abbinamento esatto**: 120/120 combattenti con identità Terra-616 (nessuna mancante). **5 identità create** (`id-thor-earth-616`, `id-miles-morales-earth-616`, `id-knull-earth-616`, `id-doctor-doom-earth-616`, `id-odin-earth-616`, in `canon/w10_at12_identita.jsonl`; solo con pagina Marvel Database Earth-616 + Wikidata coerenti, oppure fonte singola dichiarata). 3 combattenti agganciati a identità già presenti con QID uguale (Drax, Agent Venom, Nova Richard Rider): nessun duplicato. Registro ID append-only: +3 ID, nessun ID perso.
- **Ponte ritratti Draft**: i 5 nuovi abbinamenti entrano come `auto` (Thor, Knull, Doom, Odin) o `conferma` (Miles Morales); i 12 `no` restano forme/varianti/continuità diverse (Visione, Rune King Thor, Winter Soldier, Phoenix, Archangel, Spider-Gwen, Ben Reilly, Agent Venom, Anti-Venom, Drax, Zarathos, Nova): mai assegnato un ritratto di un'altra variante. **Ritratti personali dell'utente (IndexedDB) non toccati.**
- **Dossier** (118 schede, sezioni in italiano da fatti strutturati, nessuna prosa copiata): Identità/alias/origini, Biografia e stato, Poteri/abilità/equipaggiamento, Affiliazioni/alleati/nemici (relazioni verificate dell'Atlante), Trasformazioni e varianti, Principali apparizioni, **Incarnazione cinematografica separata dal fumetto**, Fonti. Ogni sezione dichiara stato e famiglie di fonti.
- **Stati di verifica (schede)**: identità verificata 51 / documentata 67; biografia 96 doc., poteri 91, affiliazioni 95, trasformazioni 51, apparizioni 35, cinema 80 (documentata-fonte-singola); il resto «non disponibile». **Nessun campo oltre l'identità è «verificato»**: le fonti raccolte appartengono a una sola famiglia (wiki specialistica) e le liste dei poteri sono categorie della fonte (dichiarate come tali; possibile rumore). Archi narrativi e biografia estesa non sono copiabili dalle fonti: lacuna dichiarata, non riempita.
- Motore 4.1.0, statistiche, abilità, costi, kit, salvataggi del Draft INVARIATI (test A9, `g110_map_test` M13).

## B. Consolidamento: un solo Atlante
- Pulsante Atlante (barra, scheda Friends/Tessera, link laterale, card di Home) → **direttamente la nuova Home** (`openHome` ridefinito; preferenza `tva-atlante-ui` ancora letta ma ignorata; nessun banner).
- Rimossa dall'interfaccia la voce «Interfaccia classica (a70)» (menu Impostazioni D). Aggiunte al menu «Archivi tematici» e «Cronologie» (funzioni esclusive della versione precedente), e «Titoli e progresso di visione» nei dossier di universo.
- Router `tvaGo` (uni/char) → nuovi dossier con ripiego classico; `tvaAtlasOpen` pubblico. Preferiti, raccolte, ritratti, progressione (A5), Nexus, Miss Minutes (`atl:`), Draft invariati (chiavi `tva-atlante-*` non rinominate).
- **Codice classico NON rimosso**: restano dipendenze reali (schermate Cronologie/Universi/Catalogo/Sezioni, router `arc`/`att`, archivio classico `tvaArchivesToggle`, `atlas2Toggle`). Rimozione solo dopo una mappa completa dei chiamanti e approvazione (riserva).

## Verifiche eseguite
`tests/at12_test.py` 31/31 (dati + UI su iPhone/iPad orizzontale/desktop, Chromium emulato); `at11_test` 27/27; `g110_map_test` 14/14 (M7 e A7 riallineati: Miles Morales ha ora identità Terra-616 propria; identità 1981). Guardie e regressioni: v. tabella in coda (eseguite in sessione).
`tests/a3_test.py` (Home classica) già in `KNOWN_FAILS.json`.

## Limiti / non fatto
Archi narrativi, biografie estese e poteri verificati su fonti indipendenti; Rune King Thor condivide l'identità di Thor (ponte `no`, da decidere); collaudo Apple, due account (R-001), Safari/iPad reali.
