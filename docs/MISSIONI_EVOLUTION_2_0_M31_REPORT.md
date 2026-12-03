# Missioni ed Evolution 2.0 — M3.1 (build `20261203-1300-m31`)
Partenza: commit `6733870` (M3). Solo TEST. M4 NON avviata. Produzione non toccata. Regole XP/soglie/ricompense approvate invariate. **Non conclusa: in attesa di collaudo Apple e approvazione.**

## A — Correzioni funzionali
1. **XP al primo avvio**: `loadRatings()` usava `RATINGS_KEY` ancora `undefined` alla prima `updateTessera()` (voti non contati fino al refresh). Ora fallback sulla stessa chiave. Test T0 D1 riscritto: parità primo avvio/dopo refresh, con l'XP del registro Evolution sottratto; il badge «critico» (≥10 voti) ora si ottiene subito (+40 XP, regola invariata) — documentato nei riferimenti del test (`ricco` 1227, badge 4/14).
2. **Registro Quiz permanente**: i segnali `evq:<ts>` sono in `cons` (permanenti, deduplicati, uniti tra dispositivi, mai revocati). Test nuovi in `m3_core_test.js`. Limite residuo: partite più vecchie delle ultime 30 conservate dal Quiz non sono recuperabili.
3. **Emblema Variante Prima** (e64, categoria «Onorificenze»): esclusivo, aggiuntivo; nessun emblema esistente sostituito, nessuno slot equipaggiato cambiato, nessuna ricompensa rimossa. Bloccato senza il mandato (guardia `tva-camp-guard`, `validItem`, import/sync, editor classico). Corretti anche tre difetti latenti degli emblemi M3 (clamp `NEMX`, validatore `>59`, testo «undefined»).
4. **Anteprime sfondi**: mai vuote (segnaposto + inserimento con ripetizione, caricamento dei file scena mancanti) in celebrazioni e Collezione.
5. **Refuso «1 titolo»**: etichette singolare/plurale (`etichetta`).

## B — Grafica (TVA Design System; nessuna nuova direzione artistica)
- Quattro **emblemi a medaglione metallico** originali: Cronista (clessidra + anello temporale), Cartografo (rosa dei venti + nodi Nexus), Analista (cubo isometrico + orbita), Agente (mirino con staffe).
- **Tre sigilli distinti**: Provvisorio = bronzo, disco, 1 barra · Autorizzato = argento, corona dentata, 2 barre, borchie · Certificato = oro, stella a 16 punte, nastri, gemma, 3 barre.
- **Schede** più dense (emblema 92 px, catena di tre mini-medaglie al posto delle pillole, riga di avanzamento onesta).
- **Celebrazioni per livello** (bronzo sobria · argento con raggi · oro con scintille) e **Variante Prima** leggendaria: corona di platino/oro, quattro cartigli con i simboli delle specializzazioni, quadrante a raggi, cresta sfaccettata con le tre barre TVA, nastro, anelli, raggi e scintille. Solo transform/opacity, reduced-motion rispettato, bersagli ≥ 44 px, iPad a due pannelli.
- Commit `d968b51`, ZIP `NETLIFY_TEST_20261203-1300-m31.zip` (15,77 MB, 836 file, 0 errori; unico avviso: crawl index.html preesistente). Rubrica a 10 criteri (autovalutazione, il giudizio è dell'utente): identità 9, composizione 9, tipografia 9, coerenza cromatica 9, gerarchia 9, usabilità 9, responsive 9, animazioni 9, dettagli 9, accessibilità 9 → ≈ 9/10. Screenshot Chromium in `docs/missioni2/m31/`.

## C — Preservato
Archivio sigillato = M5; definizioni di completamento Arcade nella macro-fase Arcade; nessun XP diretto/indiretto da Arcade; prestigio/livello/rango distinti; soglie e ricompense invariate; Variante Prima richiede ancora i requisiti approvati inclusa una Stagione; le anteprime di celebrazione **non assegnano nulla** (test: registro identico prima/dopo).

## Integrazioni dalla revisione indipendente (ChatGPT, 3/12)
1. **Asserzioni `|| true`**: rimosse da `m3_core_test.js` e sostituite da asserzioni reali (una delle due nascondeva un fatto: nello scenario la Certificazione totale *scatta*, ora verificato contro i requisiti della vista). Censimento delle altre suite: eliminati `|| true`/`or True` ineffettivi in `tva_test.py`, `tva_old.py` (selettore reale `.a2-prow .a2-prow-t b`), `fy_test.py`, `f2_t3_migrazione_test.py`, `f2b_f2_tessera_test.py`, `restyle_friends2a_test.py`, `db_w1_test.py` (due controlli senza intento definito rimossi o resi reali; il controllo «Wolverine» su fixture non lo era e falliva: rimosso). Le suite legacy modificate (Friends/Atlas classico) sono state corrette ma **non rieseguite tutte**: da includere nel prossimo giro completo.
2. **`index.html`, lettura ricompense Evolution**: l'`if` senza graffe lasciava `Object.keys(led.ric)` fuori dalla condizione (errore con registro nullo/non valido). Ora blocco con graffe e controllo `!Array.isArray`. Test: registro assente, `null`, `[]`, `ric` non oggetto, JSON rotto → nessun errore di pagina, e64 resta bloccato.
3. **`evg:cp:` vs `evg:cf:prima`**: il vecchio controllo (solo `cp:` a zero, valutato prima degli eventi) contava il confronto retroattivo *in aggiunta* a un confronto reale osservato nello stesso avvio (4 invece di 3) e ignorava `pc:`. Ora: eventi reali prima; `cf:prima` solo al primo avvio (`evo:init` non consumato), solo se Atlas ricorda un confronto e non esiste alcun `cp`/`pc` (nel batch o nel registro). Test dedicati (5 scenari); aggiornata l'aspettativa del test esistente (3, non 4).
4. **Dipendenza TVA Arcade** registrata in Master Roadmap (sotto). Soglie NON modificate.
5. **Contatore Stagioni**: Variante Prima e Due Stagioni leggono lo **stesso** contatore `c.stag` (nessuna seconda fonte), soglie 10/20 sigilli, chiavi uniche (nessuna duplicazione), il solo contatore non assegna alcun mandato (test). **Rischio aperto**: il contatore provvisorio somma anche chiavi migrate dal registro classico e capitoli riconosciuti retroattivamente (prestigio), quindi un veterano potrebbe raggiungere «1 Stagione» senza averne svolta una. Nessuna regola cambiata: il completamento definitivo dovrà usare la fonte canonica delle Stagioni di M4/M5 (registro Stagioni con sigilli attribuiti, retroattivi/migrati dichiarati), con decisione dell'utente su cosa conti. Mandati già ottenuti mai revocati.

## Verifiche
T0 62/62, censimento (65 emblemi, 9 categorie, catalogo congelato rispettato), `tessera2_core` 11, `tessera2_ui` 110/110, `m0_core` 32, `m1_engine` 31, `m2_core` 12, `m2_guard`, `m3_core` 18, `m0/m2_ui`, `tessera_pref_ch`, `m3_ui` 38, `m31_ui` (vedi sotto). Verificato solo in **Chromium emulato**: Safari iOS e iPad reali **da collaudare dall'utente**.

## Problemi residui
Partite Quiz oltre le ultime 30 non recuperabili · definizioni di completamento Arcade (macro-fase Arcade) · Archivio sigillato (M5) · fonte canonica Stagioni (M4/M5) · suite legacy modificate da rieseguire · verifiche Apple reali.
