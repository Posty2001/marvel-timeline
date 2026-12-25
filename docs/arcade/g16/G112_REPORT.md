# Secret Wars Draft — G1.12 «Gameplay Evolution» (prototipo)

Build `20261225-2330-g112` · IN TEST · **non approvata, non completata** · nessun deploy · R-001 aperta.
Riferimento stabile G1.11: tag locale `release/draft-g111-ref` (a8c2f55). Il motore 4.1.0 (`combat.js`) e i salvataggi non sono toccati.

## Cosa è stato fatto
**Prototipo separato** (`arcade/draft/tattico/g112.html`, solo URL diretto; regole `4.2-proto`, `g112/combat12.js`) su **12 combattenti pilota**. Gli altri 108 NON sono estesi.

### Identità dei combattenti
Ogni pilota ha: 4 mosse (Attacco, Difesa, Controllo, Carica) con effetti propri, una Suprema (1 per duello, Energia 4–5), un passivo caratteristico, un punto debole, resistenze/vulnerabilità. Statistiche e costi di draft invariati; il bilanciamento passa da un coefficiente di kit.
### Combattimento
- Rapporto fra stili: Attacco interrompe Controllo, Controllo aggira Difesa, Difesa para Attacco, Carica = Energia + Scudo (preparazione ×1,3 sulla mossa successiva se non sorpresa/ripetuta). Ripetere la stessa mossa vale −20 %.
- Energia 0–6 (parte da 2, +1 a round): scelta fra mossa forte, Carica e Suprema.
- **Anteprima prima della conferma**: Batte/Perde con, intervalli min–max di danno inflitto/subito ed Energia residua calcolati su TUTTE le risposte legali dell'avversario → la scelta della CPU non viene mai rivelata (test: l'intervallo contiene ogni esito reale e non muta lo stato).
- Passivi, contromosse, parate/interruzioni/aggiramenti evidenziati in battaglia; registro con «Perché N danni?».
### Sinergie
7 sinergie narrative da relazioni documentate (Ragnarok, Mentore e allievo, Avengers uniti, Mistica e tuono, Sovrani del metallo, Appetito cosmico, Chiacchiere in squadra), con effetti tattici concreti.
### UI / immersione
Arena centrale con carte protagoniste (nemico in alto, tu in basso; affiancate ≥760 px), fondale SVG per 4 scenari, barre PV/Scudo, Energia a pip, stati, effetti TvaFx per tipo di danno, intro VS con sinergia, banner relazione, timbri KO/AI PUNTI, fine partita con statistiche, schede kit su richiesta, tutorial una tantum, modalità veloce, movimento ridotto rispettato. Ritratti: usati se presenti, altrimenti manichini con nastro «Ritratto mancante» (nessuna immagine autorizzata per i 12).
### Correzioni G1.11 su iPhone (Draft tattico 4.1, solo presentazione)
Banner «Riprendi» rimosso dalle schermate di reclutamento e simulatore; intestazione e note compattate e deduplicate; slot squadra numerati 1-2-3; costi, «×» e pulsanti senza sovrapposizioni (`g112/fix111.css`, `tattico.js` puntuale); area sicura Safari. Confronto prima/dopo in `docs/arcade/g16/g112/`.

## Verifiche eseguite (Chromium emulato)
- `node tests/g112_engine_test.js` **161/161** (kit completi, determinismo, nessuna azione illegale su 1.584 duelli, anteprima = intervallo veritiero, sinergie, ripetizione…).
- `python3 tests/g112_ui_test.py` **73/73** con CSP reale a 390×844, 320×568, 820×1180, 1180×820, 1440×900, 2560×1440 (partita 3v3 completa, schede kit, registro, regole, reduced-motion).
- Regressioni: g111_ui, g110_ui 61/61, g17/g18/g19 UI, g111_ux 9/9 — tutte verdi.
## Simulazioni (`G112_SIM_RESULTS.json`)
Stratega-Agente 48/52 (parità sostanziale), Stratega-Recluta 67 %, Agente-Recluta 74 % (i livelli CPU si distinguono); strategie pure «sempre X» contro Stratega: A 11 %, D 4 %, C 20 %, S 2 % → nessuna dominante; uso stili A 36 / D 24 / C 14 / Carica 13 / Suprema 13 %; durata media 5,4 round; 110 squadre 3v3 legali, 4,35 duelli e ~21 round per sfida; vittorie per combattente in squadra 36 %–61 %.
## Limiti dichiarati
Spider-Man «salto» (Difesa) usata ~3 %; Capitan America, Deadpool e Spider-Man sotto la media, Galactus/Knull/Thor sopra (55–60 % in 1v1); mosse Carica usate 6–20 %; dispersione fra squadre rumorosa (campioni piccoli). L'anteprima ridimensiona le carte quando compare. Ordine di schieramento automatico 1-2-3 (nessuna sostituzione libera). Il prototipo salva solo le preferenze `tva-g112-v1` (non nel backup). Nessuna taratura su partite umane.
## NON eseguito
Safari/iPad reali e collaudo umano; estensione ai 108 restanti; integrazione nell'hub (solo URL diretto); salvataggio a metà duello. Nessuna modifica a XP/PC, Atlante, Tessera, Friends, Quiz, Who Am I?, ritratti personali. Non dichiarare «completata»: dopo il collaudo umano serve la tua approvazione per procedere con il roster.
