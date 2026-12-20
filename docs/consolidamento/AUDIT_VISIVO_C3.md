# Audit visivo della build `20261217-2000-c3` — registrazione (19/12/2026)

**Natura del documento:** SOLO REGISTRAZIONE. Nessun codice, nessuna build, nessun deploy; regole FC (SHA `0602328c…eef1`) congelate e non toccate.
**Fonte:** 16 schermate desktop (≈1900×1000, Chromium/PC dell'utente, tema scuro) inviate il 19/12/2026 come audit visivo di c3. **L'elenco testuale delle criticità redatto da ChatGPT NON è stato ricevuto**: qui sono registrate le sole osservazioni leggibili sulle immagini (marcate «da immagine»). Quando l'elenco di ChatGPT arriverà verrà fuso con questa tabella senza cancellare nulla. Chromium desktop ≠ Safari/iPad reali; nessuna verifica su iPhone/iPad in questo audit.

## Criticità trasversali
| ID | Osservazione (da immagine) | Dove | Destinazione |
|---|---|---|---|
| AV-01 | Pulsante «✕» circolare flottante, centrato in alto, sovrapposto ai contenuti (copre «Spider-Man», la tab «Attività», titoli di sezione, tab «Campagne», sottotitoli); in Friends coesiste col «✕» dell'intestazione (doppia chiusura). **Causa NON accertata** (controllo del guscio o artefatto dello strumento di cattura): da indagare prima di correggere | 12 schermate su 16 | Friends/Atelier (C residua) + guscio; poi tutte |
| AV-02 | Layout desktop = colonna mobile centrata o 2 colonne con grandi aree vuote (Draft, Le Tessere, Osservatorio Centrale, Match, Atlas, dossier); mancano layout dedicati iPhone / iPad / desktop | Draft, Friends, Centrale, Atlas | C (Friends/Atelier), D (Atlas), E (Draft/Who Am I?) |
| AV-03 | Linguetta Miss Minutes tagliata sul bordo destro e vicina a contenuti | Home, Atlas, Scheda, Centrale | Guscio (eccezione minima solo posizione, già autorizzata in passato) |
| AV-04 | Navigazione duplicata desktop: barra laterale (Capitolo 0…) + barra inferiore (Home/Timeline/Atlante/Centrale/Tessera/Friends) | Centrale TVA, Raimi/Amazing | Consegna E/F (navigazione) |
| AV-05 | Fasce laterali di colore diverso dal fondo (bande rossastre/viola) nelle viste ad area ridotta | Atlas, Nexus, Osservatorio | D |

## Per schermata
| ID | Schermata | Osservazioni (da immagine) | Destinazione |
|---|---|---|---|
| AV-10 | Secret Wars Draft (setup) | Colonna stretta in alto, metà inferiore vuota con fondo che cambia colore a ~600 px; solo due selettori e «Nuova partita»; nessuna immersione né anteprima di scenario/CPU | **E** (Draft) |
| AV-11 | Scheda Spider-Man | «✕» sul titolo; barra stelle quasi invisibile (contrasto); dati compatti, ampio spazio vuoto a destra della locandina | E/F |
| AV-12 | Friends · Insieme | Doppia chiusura; «Collega» con aspetto disattivato; stato «Condivisione revocata» + «Non condivisa» ripetuto in più punti; KPI a 0 senza invito all'azione; avatar a iniziale | **C residua: Friends** |
| AV-13 | Friends · Le Tessere | Interruttori scuri a basso contrasto; colonna destra vuota; riga «Privato nella tua Tessera o ancora vuoto» ripetuta su ogni campo | **C residua: Friends** |
| AV-14 | Friends · Attività/Match | Elenco lungo senza raggruppamento; colonna destra quasi vuota; pulsante selezionato viola fuori palette | **C residua: Friends** |
| AV-20 | Atlas · Home | Hero con testo piccolo e denso; bande laterali; linguetta MM sul bordo | D |
| AV-21 | Atlas · Categorie | Carosello tagliato a destra («mondi e dimension…»); stessa illustrazione per Luoghi e Pianeti; «WM» iniziali come segnaposto del dossier; «✕» sul titolo | D |
| AV-22 | Osservatorio del Multiverso | Etichette dei nodi minuscole e illeggibili; pannello destro vuoto; nodo isolato in basso a destra; nessun elemento che guidi l'esplorazione | **D** (progettare con ChatGPT) |
| AV-23 | TVA Nexus | Segnaposto di ricerca troncato («Cerca un'identità, un'orga»); dicitura ridondante «Relazione sentimentale · relazione sentimentale»; elenco relazioni denso | D |
| AV-24 | Progressione Atlas | Intestazione sovrapposta dal «✕»; due colonne di tabella senza gerarchia | D |
| AV-25 | Dossier (Wanda) | Nessun ritratto (solo «WM» enorme); pannello sinistro vuoto sotto le sezioni; «House of M (2005)Avengers Disassembled (2004)» senza separatore | D (ritratti: D-IR) |
| AV-30 | Home desktop | Banner Arcade con motivo poco leggibile; molto spazio vuoto in basso; titolo «Hai completato il 0%» (grammatica) | E (Home) |
| AV-31 | Centrale TVA · Osservatorio | Pannello quasi vuoto con un solo pulsante; Statistiche dettagliate chiuse | E |
| AV-32 | Centrale TVA · Missioni/Oggi | «✕» sulla tab «Campagne»; data «sabato 19/12» mentre l'audit è del 18/12 (da verificare: fuso o data dello strumento) | E + verifica |
| AV-33 | Lista Raimi/Amazing/Sony | Checkbox e stella staccate dalla scheda; «✕» sul sottotitolo; sezioni a due colonne irregolari | E |
| AV-34 | Miss Minutes | «PROVA A CHIEDERMI…» sovrapposto alla base del personaggio (zona congelata: nessun intervento senza richiesta esplicita) | Registrata, NON modificare |

## Ordine di lavoro confermato dall'utente (19/12/2026)
1. **Consegna C — completare prima Friends e Atelier** (AV-01/12/13/14 e la parte desktop/iPad/iPhone dedicata; regole FC, SDK e kit congelati).
2. **Consegna D** (Atlante/Mappa, TVA Atlas/Nexus): **prima di implementare, progettazione condivisa con ChatGPT e approvazione delle anteprime** (requisito CP4). Nessun codice D prima dell'approvazione.
3. **Consegna E** — come da piano **più** la revisione profonda, grafica e funzionale, di **Who Am I?** e **Secret Wars Draft** (AV-10 compreso): obiettivo app coerente, immersiva, premium, con layout dedicati a iPhone, iPad e desktop.
4. **Consegna F** invariata.
Nessuna pubblicazione in produzione senza approvazione esplicita; collaudi Apple e due account reali restano da eseguire (R-001 aperta).

## Segnalazioni ChatGPT da screenshot reali (20/12/2026) — SOLO REGISTRAZIONE nelle consegne future, nessuna implementazione anticipata
Stato di riproducibilità: verificato con Agent Browser sull'app TEST (Chromium emulato, dati sintetici). «Non riprodotto» ≠ «inesistente»: il difetto va riprodotto nella sezione indicata prima di qualunque correzione.

| # | Segnalazione | Corrisponde a | Consegna | Riproducibilità (20/12) |
|---|---|---|---|---|
| S1 | Arcade: qualità disomogenea delle copertine | Arcade (D-ARC-1: 3 giochi) | E | Da riprodurre in E (non toccato in C) |
| S2 | Who Am I?: revisione profonda grafica e del gameplay | AV-10 / R-038 | E — progettazione condivisa e anteprime approvate PRIMA dello sviluppo | Da riprodurre in E |
| S3 | Secret Wars Draft: revisione profonda grafica e del gameplay | AV-10 / R-038 | E — progettazione condivisa e anteprime approvate PRIMA dello sviluppo | Da riprodurre in E |
| S4 | Atlante: riprogettazione dell'esperienza di consultazione | AV-20/21 | D — progettazione condivisa e anteprime approvate PRIMA del codice | Da riprodurre in D |
| S5 | Osservatorio: nodi troppo piccoli, leggibilità insufficiente, rappresentazione poco immersiva | AV-22 | D — progettazione condivisa (nessun codice prima dell'approvazione) | Da riprodurre in D |
| S6 | TVA Nexus: miglioramento delle relazioni e della navigazione | AV-23 | D | Da riprodurre in D |
| S7 | Dossier: gerarchia visiva, segnaposto, formattazione dei contenuti | AV-25 | D (ritratti: D-IR) | Da riprodurre in D |
| S8 | Timeline: locandine troppo piccole, layout poco valorizzato | nuova (collegata a «Timeline Immersive») | E/F — da assegnare con la progettazione | Da riprodurre |
| S9 | Schede film: migliore organizzazione dello spazio desktop | AV-11, AV-33 | E/F | Da riprodurre |
| S10 | Centrale TVA: sezioni poco valorizzate, ampi spazi inutilizzati | AV-31/32 | E | Da riprodurre in E |
| S11 | Miss Minutes: sovrapposizione tra illustrazione e testo | AV-34 | **Zona congelata**: nessun intervento senza richiesta esplicita | Non toccata |
| S12 | Navigazione: coerenza tra menu, pulsanti di ritorno e chiusura | AV-01 (✕ flottante) e trasversale | Trasversale, verifica per sezione | **AV-01 NON riprodotto** in Atelier né in Friends a 390/820/1100/1180/1280/1440/1920/2560 px; da riprodurre nelle altre sezioni (Atlas, Draft, Missioni, schede) prima di correggere |

Atlante, Osservatorio, Who Am I? e Secret Wars Draft restano soggetti a progettazione condivisa e approvata prima dello sviluppo (D/E). Nessuna di queste voci è stata implementata o dichiarata risolta.

## Osservazioni C5 (20/12/2026, emulato)
- **AV-02 (confermato e corretto)**: matrice di compatibilità dell'Atelier a 1440×900, colonna destra: l'ultima colonna «Effetto» tagliata → tabella a larghezza fissa in `combo.js`.
- **AV-03 (osservazione)**: la barra di sezione sticky di Friends è «a pillola» con margini: scorrendo, ai lati restano visibili i bordi delle card; nessuna sovrapposizione di testo. Non modificata.
- **AV-04 (osservazione)**: nella legenda della matrice il glifo ◐ appare come mezzo cerchio minuscolo nel carattere di ripiego. Non modificato.
- **AV-01** (✕ flottante): ancora NON riprodotto.
