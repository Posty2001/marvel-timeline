# Consegna B — Progetto grafico (solo anteprime, 15/12/2026)

**Stato:** SOLO PROGETTAZIONE. Nessuna modifica al runtime (Home, Arcade, Rankings, navigazione e temi dell'app **invariati**). In attesa della valutazione dell'utente (e di ChatGPT) prima dell'implementazione. Non completata. Consegne C–F non avviate. Produzione congelata; nessun deploy.

## 1. Cosa è stato fatto
- **Palette del Design System** aggiornata in `assets/tva-tokens.css` (unico file runtime toccato; nessun componente dell'app lo consuma ancora, quindi nessun effetto visibile finché non si implementa): antracite `#101114`, pannelli `#191A1E`, card `#24252A`, oro `#DDBB82`, ambra `#F59A23`, bordeaux `#781F32` (+ varianti `bordeaux-bright #A8324A` e `bordeaux-text #F08FA2` per testi/accenti leggibili). Marrone ridotto: neutri ora freddi/grafite; tema chiaro neutralizzato (`#F1F0EC` / `#1C1D21`).
- **Contrasto WCAG AA** (calcolato): testo/sfondo 15,7 · testo/card 12,7 · oro/pannello 9,5 · ambra/pannello 7,9 · testo-oro-su-oro 10,3 · bordeaux-text/card 6,7 · testo tenue 8,4 · testo debole 5,5 · CTA Arcade nero su ambra 8,6. `python3 tests/ca_ds_test.py` → FAIL 0 (18 coppie × scuro/chiaro/auto ≥ 4,5; focus ≥ 3).
- **Anteprime statiche** (dati SINTETICI, arte originale SVG, nessuna immagine esterna): `docs/consolidamento/consegna-b/anteprime/{home,arcade,rankings-archivio,rankings-editor}.html` (`?t=dark|light`), generate da `python3 tools/cb_build_anteprime.py`; catture da `python3 tests/cb_shots_proposta.py` (4 formati scuro + iPhone/desktop chiaro) in `anteprime/img/`; confronti prima/dopo in `confronti/`; baseline attuale da `tests/cb_shots_attuale.py`.
- **Audit automatico delle anteprime**: nessun overflow orizzontale, nessun bersaglio < 40 px (corretti 3 casi trovati) — Chromium emulato.

## 2. Diagnosi dello stato attuale (catture reali dell'app)
Onboarding ripetuto (intro + schermata «Registrazione completata» prima della Home); Home iPhone scarna con grande vuoto in basso; su iPad orizzontale/desktop doppia navigazione (indice capitoli laterale + barra inferiore) e grandi vuoti; linguetta Miss Minutes sovrapposta ai contenuti; Road to Doomsday e progressi poco visibili; Arcade = elenco numerato generico di 5 giochi; Rankings viola, vuoto «stirato» su desktop.

## 3. Proposta per area (personalità distinta, DS condiviso)
**Home — «Centrale operativa TVA».** Gerarchia: Prossimo titolo (hero cinematico) → Missione attiva + statistiche → Road to Doomsday (16 opere, tappa corrente) → accessi rapidi (Arcade, Rankings, Atlas, Tessera) → Bollettino TVA **nel flusso** (non più fluttuante). Navigazione unica per formato: barra inferiore (iPhone, iPad verticale), rail a icone (iPad orizzontale), rail estesa con gruppi Archivio/Gioca e agente (desktop). L'indice capitoli esce dalla Home (resta nella Timeline). Layout dedicati: colonna singola · 2 colonne con hero a poster · 12 colonne con hero+colonna laterale · desktop con accessi in fila.
**Arcade — identità da gioco.** Cornice HUD con angoli, poster alti con arte originale e accento per gioco (Quiz = oro/ruota, Who Am I? = bordeaux/silhouette, Secret Wars Draft = ambra/carte), pannello giocatore con «Agente sul Campo» a tacche (equivalenza 1/2/3 giochi diversi), «I miei progressi» e «Backup locale» conservati. **D-ARC-1 applicata:** solo 3 giochi in UI; Time Crisis e Multiverse Escape assenti da interfaccia, pacchetto Netlify e precache (sorgenti, salvataggi, statistiche e ricompense storiche preservati — implementazione in fase successiva). Layout: iPhone hero + schede; iPad verticale hero + 2 poster; iPad orizzontale/desktop 3 poster (desktop con HUD laterale fisso).
**Rankings — «Hall of Fame».** Grafite con numeri oro (niente viola), schede: Archivio · Modelli · Immagini · Statistiche (+ Cestino, Backup), filtri Tutte/Top/Tier List/Preferite/Condivise, podio in evidenza, schede classifica con collage e tipo, striscia Friends con affinità (funzione F3 esistente) e «Confronta»; Editor Tier List con bande S–D, pool laterale su schermi larghi, barra Modello/Immagini/Colori/Esporta/Salva. **Motore e classifiche esistenti non toccati.**
**Temi.** Proposta: `tvaDS.theme` come unica fonte (scuro predefinito, chiaro, automatico) con adattatori verso `#darkModeToggle`, `tva-quiz-theme` e il tema Friends. Implementazione solo dopo approvazione (gli adattatori toccano aree congelate: richiedono autorizzazione puntuale).

## 4. Rubrica 10 criteri (autovalutazione, giudizio finale dell'utente)
Identità visiva 9,5 · composizione 9,3 · tipografia 9,0 (Spectral/Plex da Google Fonts non caricabili in sandbox: resa con ripiego serif/mono; da confermare su dispositivo) · coerenza cromatica 9,6 · gerarchia 9,5 · usabilità 9,3 · responsive 9,4 · animazioni n/d (anteprime statiche, nessuna animazione proposta oltre a quelle esistenti) · cura dei dettagli 9,2 · accessibilità 9,5. Media indicativa ≈ 9,3: **sotto il target 9,5**; margini: arte dei poster (originale ma stilizzata), immagini reali dei titoli nell'hero, rifinitura tipografica su font reali.

## 5. Domande aperte / interpretazioni da confermare
1. **«Rete Ragnatele» nella Home**: interpretata come sfondo ambientale sottile (rete a ragnatela, statica, opacità 7%) richiamando lo sfondo «Rete di Ragnatele» della Tessera. Se intendevi un'altra cosa (funzione/sezione), indicarla: non è stato inventato nulla.
2. **Miss Minutes**: nelle anteprime la linguetta è nella posizione attuale e può coprire contenuti; proporre uno spazio riservato/ancoraggio richiede autorizzazione (area congelata, eccezione già concessa solo per la posizione).
3. **Onboarding unico**: proposta di mostrare una sola schermata al primo avvio e saltarla per utenti con VAR-ID (non implementato).
4. Dati e testi delle anteprime sono sintetici; arte dei poster/hero originale e provvisoria.

## 6. Limiti dichiarati
Anteprime in Chromium emulato (non Safari/iPad reali); font Google non caricati in sandbox; nessun test di performance/animazioni (non ci sono animazioni nuove); le catture lunghe iPhone mostrano elementi `fixed` (barra, linguetta) a metà pagina per effetto dello screenshot a pagina intera.

## 7. Vincoli preservati
Riserve tecniche della Consegna A (CSP, innerHTML, R-001 privacy ascoltatori Friends) invariate; collaudo funzionale F4 **ancora aperto**; revisione condivisa Atlante/Mappa del Multiverso mantenuta in Consegna D; nessuna funzione, macro-fase, microfase o requisito rimosso; TEST only, 0 €.

## 8. Prossimo passo
Valutazione delle anteprime da parte dell'utente (e ChatGPT) → decisioni su Home/Arcade/Rankings/temi/«Rete Ragnatele» → solo allora implementazione definitiva (con baseline prima/dopo, guardie T0 e suite pertinenti).
