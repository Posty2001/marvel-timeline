---
name: tva-architecture
description: Architettura di TVA Archives (PWA Marvel, singolo index.html + moduli lazy). Usare prima di aggiungere/modificare un modulo, una API window.tva*, una chiave di salvataggio, un file runtime o di toccare codice condiviso (index.html, sw.js, tessera2/, atlante2/, miss-minutes/, arcade/, quiz/).
---

# TVA Architecture

Regole estratte dal codice reale e dalle decisioni approvate. Precedenza: parole dell'utente > `CLAUDE.md` / `docs/MASTER_ROADMAP.md` (aree CONGELATE, «Funzionalità cancellate») > questa skill > skill generiche. Se una regola qui contraddice una decisione dell'utente, vale la decisione e la skill va corretta.

## Mappa reale (verificata sul repo)
- **Shell**: `index.html` (~4,7 MB, ~43.000 righe, blocchi IIFE `'use strict'` indipendenti) + `sw.js`. Nessun bundler, nessun framework, nessun `npm` a runtime.
- **Moduli lazy additivi** (caricati on demand, `<script>` creato a runtime): `atlante2/` (`a3.js` dossier/home, `a4.js` Multiverso/Nexus/Percorsi, `a5.js` progressione, `db.js`, `ritratti.js`, dati in `atlante2/data/` a shard), `tessera2/` (`core.js` puro e testabile in Node, `sfondi.js`, `scene5.js`, `tessera2.js` UI, `tessera2.css`), `miss-minutes/` (iframe separato + host in index), `arcade/` (4 giochi + `shared/`), `quiz/`.
- **Contratti tra moduli = globali `window.tva*`** (es. `tvaTessera3`, `tvaIdentity`, `tvaRewards`, `tvaRit`, `tvaA3`/`tvaA3Ctx`, `tvaAtlasOpen`, `tvaRankInfo` (sola lettura), `tvaMissMinutesHost.ask`, `tvaPushNav`/`tvaGo`/`tvaBack`). Nuove API: prefisso `tva`, additive, documentate nel report della fase; mai rinominare/rimuovere quelle esistenti.
- **Strangler**: il nuovo modulo si affianca al vecchio (preferenza `tva-atlante-ui=v2`, Atelier + «editor classico» come ripiego). Il vecchio resta fallback finché l'utente non approva la rimozione.

## Regole inderogabili di progetto (da applicare a ogni modifica)
1. **Additivo**: nuova funzione = nuovo file/blocco; modifiche a codice condiviso solo come righe additive minime e dichiarate (precedenti: `leggiXpAtlante()` in Tessera, linguetta Miss Minutes solo posizione, `scrim` opzionale nel renderer carta).
2. **Aree congelate** (non toccare senza richiesta esplicita): Miss Minutes 1.0/2.0 (chiusa a mm2e.2), Atlas a70, Database Expansion db9, e — dopo l'approvazione — Tessera 3.0. «Funzionalità cancellate» (Arena 2.0, Squadre/gruppi Friends, TVA Group) non si reinseriscono.
3. **Nessuna chiave di salvataggio rinominata**; nuove chiavi additive con suffisso di versione (`tessera-v2`, `tva-atlante-v2`, `tva-mm-fab-t`). Vedi `tva-data-guardian`.
4. **Moduli puri testabili**: la logica (regole, XP, sanitizzazione) vive in un Core senza DOM (`tessera2/core.js`, core di `a5.js`), con test Node; l'UI usa solo `textContent`/nodi creati, mai HTML da dati.
5. **Dipendenze tra moduli solo via contratti window** e con guardia di esistenza (`W.tvaX && ...`); un modulo lazy non deve rompersi se un altro non è ancora caricato (precedente: Atlas `tvaA3` lazy → link del Passaporto non funzionava finché non si è passati da `tvaAtlasOpen`).
6. **Stato di modulo dentro un IIFE è privato**: una variabile (`SCRIM`, `PAN_K`) dichiarata in un IIFE non è visibile in un altro. Prima di toccarla, verificare l'ambito (errore reale t9.1: `ReferenceError` in `back()` che vive in un altro IIFE).
7. **Resolver in sola lettura**: mai «riparare» dati salvati per comodità (precedente: personaggio preferito risolto per identità/continuità, mai per presenza del ritratto; mai riscrivere `pref.ch`).
8. **Niente rete non autorizzata**: runtime = same-origin + font Google + feed già approvati (TVA Live, TMDB immagini, gateway). Servizi nuovi solo con autorizzazione.
9. **Cloud**: `CLOUD_ENABLED=false` finché le regole Firebase non sono verificate; Firebase = Realtime Database + Auth esistenti, niente Firestore/Functions.

## Checklist prima di consegnare
- [ ] Letta la roadmap e verificato che l'area non sia congelata.
- [ ] Nessuna chiave/ID/API esistente alterata; nuove elencate.
- [ ] Il file nuovo è nell'allowlist runtime se serve al deploy (`tva-release-engineering`).
- [ ] Guardie bloccanti pertinenti + suite dell'area (non tutte).
- [ ] Nessun HTML iniettato da dati; nessun `innerHTML` con stringhe non controllate.
- [ ] Debug: causa radice (skill `systematic-debugging`), non toppe.

## Aggiornare questa skill
Stato 29/11: Tessera 3.0 approvata e congelata (`tessera2/`, chiave `tessera-v2`, `tvaTessera3`, `tvaRankInfo` sola lettura): nuovi moduli la usano solo via contratti window. Dopo ogni macro-fase approvata: aggiungere nuovi moduli/globali/chiavi alla «Mappa reale», le lezioni nuove alle regole, togliere ciò che non è più vero. Registrare l'aggiornamento nello storico della roadmap.
**Aggiornamento 03/12:** moduli lazy `missioni2/` (core, engine, segnali, campagne, evolution*, stagioni, stagioni_art, stagioni_ui, missioni2.js/css) caricati dal loader di index.html e precache in `sw.js` `A3_FILES`; globali `tvaM2`, `tvaEvo`/`tvaEvoUI`, `tvaStag`/`tvaStagUI`/`tvaStagArt`, `tvaCampGuard`. Stagioni = lettura del ledger, nessuna nuova chiave.
**Aggiornamento 03/12 (M4.1):** `tvaStag.classico()` (lettura sola-lettura dei dati classici) e `tvaStag.tick(M,st,now,cl)`; il blocco classico di index.html si disattiva con `stagioniUnificate()`; la card Home è aggiornata da `missioni2.js` (cardHome).

## M5 (03/12/2026)
Missioni integrate nella Centrale TVA (`#cenPan-missioni`, host inline `.m2-emb`, globali `tvaArc`, `tvaArcUI`, `tvaCentrale.host`); alias di sotto-sezione in `SUBALIAS`. Nuove schede = griglia tablet: dichiarare `grid-column:1/-1`.

**Aggiornamento 03/12/2026:** `missioni2/` (lazy: `core.js` puro, `engine.js`, `segnali.js`, `missioni2.js`, campagne, evoluzione, stagioni, archivio, obiettivi, `coerenza.css` generato da `tools/m52_gen_coerenza.py`); navigazione unica nella Centrale TVA (Oggi/Campagne/Stagione/Evoluzione); area CONGELATA (macro-fase 5, `release/missioni-evolution-2.0-m52b`). Unica riga additiva in Tessera: `leggiXpMissioni2()`.

**Aggiornamento 09/12/2026 — Quiz Marvel 2.0 chiuso operativamente con riserve (build `20261209-1200-q7dp`, commit `59da69b`, branch `release/quiz-marvel-2.0-q7dp`, ZIP `QUIZ_MARVEL_2_0_APPROVATA_q7dp.zip`).** Moduli `quiz2/` (core protetto, engine2, formats, spoiler, carriera*, ui, ui-icons, ui-trophies, ui-art; globali `tvaQuiz2`, `TVACarr`, `tvaQuizUI`, `tvaQuizArt`); strangler additivo sul motore di `quiz/index.html`. Nuclei protetti: `quiz2/core.js`, `missioni2/core.js`. Il Quiz è CONGELATO: nessuna modifica senza richiesta esplicita. Friends: due moduli in `index.html` (`friends-js` = Friends 2.0 locale, `friends3-js` = collegamento UID↔Tessera ancora su Firestore, da riallineare); nessuna nuova API Friends prima dell'approvazione del piano.

### Aggiornamento Consegna E (E3–E4)
Hub Arcade = `nav.ab-games a.ab-g` (3 giochi, D-ARC-1); Time Crisis/Escape escluse da pacchetto e precache ma sorgenti conservati. «Obiettivi personali» ESISTONO dalla M5.1 (`missioni2/obiettivi*.js`, nessun XP): non reimplementare. Il manifest di precache Arcade si rigenera con `python3 tools/arcade_precache.py --scrivi` e `tools/release_allowlist.json` non deve escludere asset referenziati (difetto trovato in E3: `arcade_hub.webp`).

