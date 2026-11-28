# Accessibilità, stati, iconografia
## Accessibilità
Contrasto testo ≥ 4.5:1 (≥ 3:1 per grandi/decorativi); bersagli ≥ 36 px (obiettivo 44) con ≥ 4–8 px di spazio; focus visibile mai rimosso; ogni pulsante solo-icona ha `aria-label` (+ `title`); barre progresso con `role=progressbar` e `aria-valuenow`; interruttori reali `role=switch`; stato non affidato solo al colore (testo/icona: «In uso», lucchetto, spunta); `aria-pressed` su chip e tile; rispetto di `prefers-reduced-motion`; contenuti testuali con `overflow-wrap:anywhere` e nomi lunghi gestiti senza tagli.
## Stati
- **Vuoto**: frase breve in tono d'archivio («Nessun distintivo ancora: arriveranno con le tue visioni.»), mai slot vuoti ingombranti; sulla carta il testo vuoto è discreto (opacità .5, corpo ridotto).
- **Caricamento**: lazy e leggero (placeholder coerenti, nessuno spinner generico dominante); i dati dell'Atlante si caricano on demand e il Passaporto ha fallback indipendenti dall'Atlante.
- **Errore**: messaggio sobrio e locale («Sezione momentaneamente non disponibile»), nessun dato perso, console.error per debug.
- **Bloccato**: colori visibili, lucchetto discreto, requisito comprensibile, barra di avanzamento uniforme, «Prova sulla mia Tessera» (anteprima temporanea: mai equipaggiata né salvata).
- **Ricompensa/conquista**: oro, chip rarità, «Sbloccato (permanente)»; mai revocata; nessuna notifica decorativa.
- **Modifiche non salvate**: stato «Non salvato» + Salva/Annulla sempre raggiungibili; nessun popup aggiuntivo.
## Iconografia
Set SVG proprio (`ICON` in `tessera2.js`, tratto 2px, `currentColor`, viewBox 24); emblemi originali (`tvaEmblems`, `EM.svg`); mai emoji come icone; mai icone da librerie esterne non approvate; niente immagini remote o protette nei pacchetti pubblici. Ritratti = archivio PRIVATO (IndexedDB), mai nel repository.
