# Consegna F — Checklist di collaudo reale della Release Candidate (23/12/2026)

Solo TEST. Nessun passo tocca la produzione. Chi esegue: l'utente, su dispositivi reali. Claude NON ha eseguito nessuno di questi passi (la sandbox ha solo Chromium emulato e simulatore Firebase non ufficiale).

**Prima di tutto — protezione dei dati reali (obbligatorio, 5 minuti)**
- [ ] Sul dispositivo principale esporta il backup del profilo dall'app e conservalo fuori dal dispositivo (e, se usi Arcade, il backup Arcade). Annota la build attuale installata.
- [ ] Non eseguire ripristini cloud su dati reali durante il collaudo (causa storica di instabilità).

**Installazione e cache (iPhone Safari, iPad Safari, PC)**
- [ ] Apri l'app TEST con la RC. Verifica build `20261223-1500-rc1` (meta/impostazioni o ricarica) e che un secondo avvio non mostri la vecchia build.
- [ ] «Aggiungi a Home» (iPhone/iPad): l'icona apre l'app a schermo intero; nessuna barra sovrapposta.
- [ ] Offline reale: apri Home, Timeline, Atlante, Quiz, Arcade (3 giochi), Rankings, Tessera; attiva modalità aereo; chiudi e riapri l'app. Atteso: tutto si apre; immagini dei giochi presenti (se visitate almeno una volta); nessuna schermata bianca. Annota ciò che manca.
- [ ] Riattiva la rete: nessun errore visibile; nessun dato perso.

**Dati e progressi (confronto prima/dopo con il backup)**
- [ ] XP, rango, livello, titoli, sigilli, Stagioni, Evolution, ritratti privati, preferiti, raccolte: identici a prima dell'installazione.
- [ ] Esporta di nuovo il backup e importalo su un secondo dispositivo di prova (NON sul principale): i conteggi coincidono.
- [ ] Quiz: statistiche, stelle, Carriera, trofei invariati; avvia una partita Rapida e una Prova Suprema già sbloccata.
- [ ] Arcade: nessun salvataggio perso; Time Crisis e Multiverse Escape non compaiono (D-ARC-1); i dati storici restano.

**Interfaccia e accessibilità (3 temi: chiaro, scuro, automatico)**
- [ ] iPhone: Home (accessi Arcade/Rankings in alto), Centrale TVA (Oggi/Campagne/Stagione/Evoluzione), Tessera (5 sezioni), Atlante (Home/Osservatorio/Catalogo/Raccolte/Progressione), Quiz (Hub, mappa, Statistiche, Carriera), Arcade (hub, Who Am I?, Draft con «Recluta»), Rankings (5 schede), Miss Minutes.
- [ ] iPad verticale e orizzontale: stesse schermate; nessun elemento tagliato, nessuna sovrapposizione, scorrimento fluido.
- [ ] Tastiera/VoiceOver (almeno Home, Tessera, Quiz): ordine di focus sensato, pulsanti con nome, nessun bersaglio troppo piccolo.
- [ ] Testo ingrandito dal sistema (Dynamic Type/Zoom): nessuna parola spezzata o testo tagliato nelle schermate chiave.
- [ ] Segnala ogni sovrapposizione, scatto, riscaldamento o consumo anomalo della batteria nelle sessioni lunghe (Osservatorio, Quiz).

**Friends 3.0 — R-001 (due account reali verificati, A su iPhone, B su PC/iPad)** — procedura dettagliata in `CONSEGNA_C_PUBBLICAZIONE_TEST_E_COLLAUDO.md` §5; le regole FC risultano già pubblicate dall'utente su `tva-friends-test`: non ripubblicare.
- [ ] A e B creano il Nexus e si scambiano messaggi. B lascia la chat aperta senza ricaricare.
- [ ] A revoca e riattiva. B non riceve nulla della nuova sessione sul vecchio ascoltatore; «Sessioni precedenti» compare in Archivio.
- [ ] Storico: nessun accesso con un solo consenso; doppio consenso = sola lettura; ritiro del consenso = richiusura; con blocco attivo mai.
- [ ] Blocco/sblocco, chiusura/riapertura app, rete spenta/riaccesa, backup→ripristino (nessuna riattivazione automatica).
- [ ] Attività: Match Film con locandine reali, Serate, Duelli, Rankings con affinità, Live Room a due, Raccolte; coda offline: scrivi offline su A, riconnetti; nessuna voce inviata a nome dell'altro account.
- [ ] Per ogni passo annota dispositivo, ora, stato mostrato ed eventuali `PERMISSION_DENIED` in console.

**Rete e budget**
- [ ] Nessun servizio nuovo attivo; Firebase TEST sul piano gratuito (Spark); Netlify/GitHub senza costi nuovi. Costo ricorrente previsto: 0 €/mese (limite 1 €).

**Esito**
- Ogni difetto = nuova correzione in TEST, non approvazione. La release in produzione richiede la tua approvazione esplicita e un deploy che esegui tu.
