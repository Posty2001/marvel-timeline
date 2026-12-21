# Consegna D, revisione 2: Atlante + Osservatorio del Multiverso

**Stato: SOLO PROGETTAZIONE, in attesa di approvazione delle anteprime (21/12/2026).** Nessuna modifica al runtime, ai dati, alla progressione, a XP, kit FC, produzione o budget. Atlas a70 resta congelato. Le anteprime di prima tornata (`consegna-d/`) NON sono riferimento di implementazione. Consegne E e F invariate.

## 1. Materiali
- Baseline corretta dell'Atlante attuale: `consegna-d/attuale/` (77 catture, 11 schermate, 5 formati, scuro; iPhone e desktop anche chiaro). Strumento: `consegna-d/cattura_attuale.py`.
- Anteprime rev.2: `consegna-d2/html/` (11 pagine interattive; indice `html/index.html`) e `consegna-d2/shots/` (168 WebP). Generatore `build.py`, dati reali `data_real.py`, stile `style.css`, catture `shots.py`.
- Le pagine hanno interruttori: direzione A/B, tema scuro/chiaro/automatico, animazioni on/off.
- Catalogo pilota: `consegna-d2/catalogo_pilota.json` (solo metadati).

## 2. Schermate (10 + sistema asset)
Home · Osservatorio con universo selezionato · Dossier personaggio (Peter Parker MCU, pilota) · Dossier universo · TVA Nexus · Percorsi · Confronto · Catalogo e ricerca · Preferiti e raccolte · Progressione · Sistema di asset.

## 3. Due direzioni
- **A, «Archivio celeste»**: lastre incise con doppia cornice oro, medaglione d'astrolabio con anelli graduati, schede a arco per categoria, immagini virate seppia, Osservatorio come carta graduata. Tono: biblioteca monumentale, lenta, solenne.
- **B, «Osservatorio cinematografico»**: hero a tutto schermo con bande, raggi di luce, titolo a gradiente oro, pannelli di vetro (HUD), nodi luminosi, nebulosa dietro le mappe, accento bordeaux. Tono: sala di controllo, dinamica, immersiva.
- Raccomandazione: **B per Home, Osservatorio e Nexus** (superfici d'esplorazione), **A per Dossier, Catalogo e Preferiti** (superfici di lettura). Una soluzione ibrida è possibile, ma decide l'utente.

## 4. Dati reali e dati dimostrativi
Reali (dal catalogo distribuito): 79 universi con classificazione, 2.171 identità, 6.801 voci, MCU Earth-199999 con 187 identità / 766 voci db / 93 titoli, Raimi-Verse 8/5/4, relazioni di Peter Parker (6 narrative, 2 controparti, 4 editoriali), percorso narrativo Peter Parker, Iron Man, Hulk, Thor (tutti «Fonte consultata»), etichette di verifica v0/v1/v2. Nessuna relazione, gerarchia o informazione canonica inventata; le co-apparizioni non sono mostrate come relazioni.
Dimostrativi, dichiarati nelle pagine: contenuto di Preferiti/raccolte e valori di Progressione (provengono dall'utente, non dal catalogo); XP e regole A5 invariati (+2/+15/+25/+5/+5/+40, tetto 30/giorno, 8 badge).

## 5. Sistema visivo scalabile degli asset
Sei famiglie di segni (identità, universo, artefatto, organizzazione, luogo, evento). Scala a quattro stati: 1 monogramma (sempre disponibile) → 2 emblema originale generato da codice (0 €) → 3 candidato (solo metadati, mai mostrato come definitivo) → 4 approvato dall'utente. I ritratti restano privati (IndexedDB), mai nel repository/ZIP/deploy; niente sovrascrittura di ritratti salvati; nessuna immagine di altre varianti/universi; nessuna immagine da servizi a pagamento. Asset grafici esistenti (`assets/images/tva/*.webp`) riusati come lastre tematiche.
Pilota: 14 asset reali (4 identità, 2 universi, 3 artefatti, 2 organizzazioni, 2 luoghi, 1 evento), tutti presenti nei dati; nessuna produzione di massa.

## 6. Animazioni e font
Deriva, rotazione e raggi solo CSS, disattivabili (`data-anim=off`) e spente da `prefers-reduced-motion`; nel runtime servirà un interruttore persistente (chiave additiva, da decidere). Font: l'anteprima usa Crimson Text + Inter come sostituto di Spectral (non installato nella sandbox); il runtime userebbe i font del TVA Design System.

## 7. Revisioni consultive
- **Hallmark** (consultivo): sul codice dell'anteprima i FAIL pertinenti sono stati corretti (`vh`→`svh`, nero/bianco puri, `overflow-x: clip`, `:focus-visible`, `aria-hidden` sugli SVG decorativi). Restano FAIL di regole assolute (token di colore, timbro, trattini nel testo, nome «Nexus») che confliggono con l'identità approvata: non applicati.
- **Web Design Guidelines / accessibilità**: bersagli, focus, nessun overflow orizzontale verificato; il contrasto del testo su immagini NON è misurato pixel per pixel.

## 8. Verifiche
Eseguite: 168 render (2 direzioni × formati iPhone 390×844, iPad verticale 820×1180 e orizzontale 1180×820, desktop 1440×900, widescreen 2560×1440; tema scuro, e chiaro per iPhone e desktop), 0 overflow orizzontale, revisione visiva campione. Non eseguite: Safari/iPad reali (Chromium emulato), misura del contrasto su immagini, test runtime (nessun codice toccato).

## 9. Autovalutazione (rubrica a 10 criteri, giudizio finale dell'utente)
Identità visiva 9 · composizione 8,5 · tipografia 8,5 (font sostitutivo) · coerenza cromatica 9 · gerarchia 8,5 · usabilità 8,5 · responsive 9 · animazioni 8 (statiche in cattura) · cura dei dettagli 8,5 · accessibilità 8 (contrasto su immagini da misurare). Media indicativa 8,6; non è un'approvazione.

## 10. Limiti noti
Ritratti assenti (privati); locandine TMDB non raggiungibili in sandbox; qualche etichetta sull'Osservatorio ancora vicina a un nodo; la mappa del Nexus su widescreen è relativamente piccola.

## 11. Dopo l'approvazione
Scelta direzione (A, B o ibrida) e correzioni → piano di implementazione strangler (modulo additivo, Atlante classico come ripiego, nessun cambio di ID/chiavi/XP) → un'unica consegna in TEST. Nessun codice prima.
