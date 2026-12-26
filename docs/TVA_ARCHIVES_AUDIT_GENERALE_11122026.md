# TVA Archives — Audit generale (registro) — 11/12/2026

Build di riferimento dell'audit: `20261211-1700-f12` (Netlify TEST `tva-archives-test-1110.netlify.app`, deploy `6b1c1ddecc0fa632a6a8af54`). Build di risposta: `20261211-2000-f13`.
Stato generale: **registro di criticità; NON si implementa tutto ora.** Unico sviluppo autorizzato il 11/12: correzione F1.3 per il collaudo Friends e riordino dei suoi ingressi. Nessuna criticità è dichiarata risolta senza prova e approvazione dell'utente.

## 1. Registro delle criticità

| ID | Criticità | Evidenza | Priorità | Fase di destinazione | Stato | Criterio di accettazione |
|---|---|---|---|---|---|---|
| F01 | Friends 3.0 → Nexus privato: pannello generato ma invisibile (`display:none`, 0×0) | DOM dell'audit; riprodotto in locale dalla Home reale (`homeHubExited` non spuntato): `#f3Root` hidden:false, display:none. Causa radice: i «cancelli» CSS del guscio (`index.html`, regole su `#journeyStarted/#homeHubExited/*Toggle` con `~ *:not(.…)`) nascondono con `display:none !important` ogni figlio del `body` fuori da una lista bianca; `#f3Root` non vi compariva. I test precedenti spuntavano `homeHubExited` e mascheravano il difetto | P1 | F1.3 | **Corretto in TEST (f13), in attesa di collaudo reale e approvazione** | Pannello visibile (≥300×300, in primo piano, focus dentro) aperto da Friends, da Tessera e dal Friends classico, chiudibile e riapribile, su iPhone/iPad vert./orizz., tema scuro/chiaro/auto, con Service Worker; test `tests/f13_open_test.py` (97 controlli) sull'app intera; collaudo reale su iPhone/iPad dell'utente |
| F02 | Due esperienze Friends (nuova + classica) e Squadre ancora visibile; due voci «Nexus» | Audit; D1 (Squadre fuori dalla UI) approvata | P2 | F1.3 (ingressi) / macro-fase Friends | **Ingressi riordinati in f13**: il nuovo Friends è l'ingresso principale (barra, Tessera); il classico resta come «Funzioni classiche» raggiungibile dal nuovo; tab Squadre rimosso dalla navigazione classica senza cancellare codice, dati, backup; pulsante «Nuovo Friends» distinto dal tab «Nexus». Migrazione completa delle funzioni classiche: F2–F4 (NON autorizzate) | Un solo ingresso principale; nessuna cancellazione di dati storici; tab «Squadre» assente; collaudo utente |
| F03 | Dati degli adattamenti mescolati alla continuità fumettistica (Spider-Man Terra-616 con interpreti Garfield/Hammond/Holland, alias «L'Uomo Ragno Deluxe», sintesi generica) | Audit sul campione | P1 | Revisione mirata import Atlas / Database | Aperto (non avviato; Atlas e Database sono congelati: serve richiesta esplicita) | Continuità, adattamenti, interpreti, alias e fonti distinti almeno per il campione principale; regole riapplicate al resto; nessun ID cambiato |
| F04 | Miss Minutes perde il soggetto della domanda contestuale (Loki Terra-199999 · MCU) | Audit | P2 | Intervento mirato Miss Minutes contesto locale (richiesta esplicita: congelata) | Aperto | Loki restituisce Loki; stessa prova su personaggio, universo, artefatto omonimi |
| F05 | Ritorno dall'Arcade ripropone introduzione e «Registrazione completata» (stesso VAR-ID) | Audit | P2 | Rifinitura globale / Arcade | Aperto | Ritorno senza falsa nuova registrazione, nessun dato modificato |
| F06 | Atlante classico (300 personaggi/27 universi) e nuovo Atlas (2.171 identità/79 universi/6.801 voci) con conteggi diversi | Audit | P2 | Rifinitura globale / Atlas | Aperto | Conteggi qualificati e coerenti, o spiegazione chiara nella UI |
| F07 | Tessera → Collezione: «Gli emblemi sono tutti disponibili» con emblemi bloccati | Audit | P2 | Rifinitura Tessera (congelata: richiesta esplicita) | Aperto | Testo coerente con lo stato reale degli emblemi |
| F08 | Atlas: risultati omonimi («Spider-Man») poco distinguibili; dossier disomogenei | Audit | P2/P3 | Atlas / qualità incrementale | Aperto | Risultati omonimi distinguibili per continuità/universo/media |
| F09 | Quiz: fonte «indicata, da revisionare»; «Approfondimento nell'Atlante: in arrivo» | Audit | P2/P3 | Collegamento Quiz–Atlante e qualità editoriale incrementale | Aperto | Collegamenti e fonti presenti o dichiarati; nessun «in arrivo» fisso |
| F10 | Coerenza visiva tra moduli | Audit | P3 | Rifinitura globale (fase 11) | Aperto | Componenti base uniformi, rubrica a 10 criteri |
| F11 | Microtesti/navigazione secondaria (filtri Comunicazioni `nexus,team,ev,duel,share,sys`; «dieci modi» vs 13 categorie; WandaVision con «POSIZIONE CRONOLOGICA» duplicata; N°093/139 vs 138; speciali prima della stagione; etichette Osservatorio piccole) | Audit | P3 | Rifinitura globale | Aperto | Testi coerenti e verificati sui dati |
| P-A | Prestazioni non misurate | Audit | P3 | Misurazione dedicata (macro-fase finale) | Aperto | Misure ripetibili su dispositivi reali |
| P-B | Accessibilità non verificata sistematicamente | Audit | P3 | Final Release (`accessibility-wcag`) | Aperto | Audit WCAG 2.2 AA su flussi principali |

## 2. Osservazioni aggiuntive dell'utente (11/12/2026)

| ID | Osservazione | Priorità | Fase | Stato | Criterio di accettazione |
|---|---|---|---|---|---|
| U1 | Home su iPad troppo simile alla versione iPhone | P2 | Rifinitura globale / layout iPad dedicati | Aperto, da progettare | Layout dedicati per iPad verticale e orizzontale, approvati dall'utente su dispositivo reale |
| U2 | Arcade con vecchia grafica blu | P2 | Fase 11: redesign Arcade (3 copertine, identità TVA) | Aperto | Identità TVA coerente; approvazione utente |
| U3 | Time Crisis e Multiverse Escape ancora presenti nonostante D-ARC-1 (NON sono giochi da migliorare: rimosso/sospeso) | P2 | Fase 11 (D-ARC-1) | Aperto | Rimossi/sospesi dall'app distribuita; sorgenti conservati; fuori da pacchetto e precache; salvataggi, ricompense e backup preservati; nessuna revoca di XP/sigilli/titoli |
| U4 | Redesign di TVA Rankings ancora da fare | P2 | Fase 11 | Aperto | Nuova UI/UX senza riscrivere il motore; Friends usa lo stesso sistema; approvazione utente |

## 3. Decisioni e riserve storiche del Master Roadmap da preservare (non eliminare, non anticipare)
- Tessera/Stile: livelli estetici indipendenti e combinazioni salvabili (revisione prioritaria, bug sovrapposizione slot da accertare; eventuale perdita dati = criticità prioritaria).
- Redesign Arcade e Rankings (fase 11); Quiz–Atlante e qualità editoriale incrementale.
- Qualità dati Atlas: distinguere continuità, adattamenti, interpreti, alias, fonti.
- Miss Minutes: correzione del contesto locale (solo su richiesta esplicita; congelata).
- Rifiniture di Centrale Operazioni, Evolution, Mandati, Archivio Sigillato, Road to Doomsday, Rete delle Ragnatele.
- Friends 3.0: F2–F4 NON autorizzate; identità digitale unica con la Tessera; Squadre fuori dalla UI (D1) ma codice, dati, backup conservati.
- Vincoli: solo `test/tva-archives`, produzione congelata, 0 € extra, nessun deploy autonomo.

## 4. Piano di miglioramento dell'audit (ordine consigliato, non avviato salvo punti 1 e 3)
1 Visibilità Friends (**f13**) · 2 Collaudo con due account TEST (utente) · 3 Ingresso Friends/Squadre (**f13, parziale**) · 4 Contesto Miss Minutes · 5 Import Atlas · 6 Ritorni e messaggi · 7 Armonizzazione stile · 8 Misure e collaudi residui.

---

# Appendice — Rapporto integrale acquisito (`TVA_Archives_Audit_F12_2026-12-11.md`)

# TVA Archives — Audit della build F1.2

Data: 11 dicembre 2026. Ambiente: esclusivamente TEST.

## Esito

**F1.2 pubblicata sul sito TEST. Valutazione complessiva indicativa: 7/10.**

L'app offre già una buona esperienza visiva e diversi flussi funzionanti, soprattutto Tessera, Timeline e giochi Arcade. Non considero però Friends 3.0 collaudato: la nuova interfaccia viene creata ma rimane invisibile. Inoltre, l'espansione dell'Atlante necessita di una revisione dei dati e Miss Minutes sbaglia almeno una richiesta contestuale riproducibile.

Questo è un audit operativo delle sezioni e dei flussi indicati sotto, con verifiche a campione dei contenuti. Non è una certificazione di ogni voce del database, di tutte le modalità di gioco o della sicurezza Firebase. Le limitazioni sono esplicite: una funzione non provata non è considerata superata.

## Pubblicazione verificata

| Voce | Riscontro |
|---|---|
| Progetto | `tva-archives-test-1110` |
| Sito | https://tva-archives-test-1110.netlify.app/ |
| Pacchetto | `NETLIFY_TEST_20261211-1700-f12.zip` |
| Dimensione | 16.722.377 byte, corrispondenti alla dimensione dell'allegato identificato |
| Deploy pubblicato | `6b1c1ddecc0fa632a6a8af54` |
| Pannello del deploy | https://app.netlify.com/projects/tva-archives-test-1110/deploys/6b1c1ddecc0fa632a6a8af54 |
| Conferma Netlify | “Currently published”, “All files already uploaded” |

Il caricamento è stato effettuato dal browser nel progetto TEST. Netlify ha riutilizzato i file già presenti: il pacchetto pubblicato non richiedeva nuovi caricamenti di contenuto rispetto ai file già disponibili. La dicitura Netlify “Production” identifica il deploy principale **di questo progetto TEST**, non il sito di produzione di TVA Archives. Non sono stati aperti o modificati altri progetti Netlify.

Non ho modificato codice, configurazioni, regole Firebase o produzione. Non ho cancellato dati, eseguito ripristini o acquisti, creato account, inviato messaggi o inviti.

## Metodo e copertura

Controlli attraverso Computer Use e browser: navigazione reale, schermate, accessibilità, interazioni e lettura mirata del DOM per diagnosticare Friends. Consultazione integrativa del contenuto dello ZIP e del report di confezionamento presente sul computer; i test descritti in quel report non sono stati ripetuti e non sono presentati come verifiche di questa sessione.

Viste controllate: larghezza iniziale del pannello browser, 390×844, 430×932, 454×700, 768×1024 e 1440×900. La verifica a tutte le dimensioni riguarda soprattutto la Tessera; Friends è stato osservato in vista stretta e desktop, l'Atlante in vista stretta e desktop. Le dimensioni temporanee sono state ripristinate al termine.

Il profilo locale dell'ambiente browser parte da zero titoli visti. Il VAR-ID osservato è rimasto coerente dopo i ritorni tra sezioni. Non ho importato né sostituito il profilo dell'utente.

### Dati di prova aggiunti dalle interazioni

Per provare i giochi sono stati prodotti progressi locali, conservati senza azzeramenti:

- Quiz: una risposta corretta e partita rapida sospesa a 2/10 mediante “Esci e salva”; il menu mostrava 2 Punti Carriera.
- Who Am I?: indagine risolta con Ultron, esito di 1.000 punti.
- Draft: partita conclusa con vittoria, 415,24 contro 357,42.
- Escape: primo episodio “Il Santuario Fratturato” completato, quattro enigmi su quattro.
- Time Crisis: avvio, pausa e uscita confermata con avviso che il punteggio non sarebbe stato registrato.

Questi risultati riguardano il browser di audit. Nessun titolo Timeline è stato segnato come visto, nessun voto o nota preesistente è stato rimosso.

## Voti per sezione

Voti editoriali su 10, basati sull'esperienza osservata. Misurano la qualità del percorso controllato, non la percentuale di funzioni testate. Il voto di Friends valuta l'accessibilità effettiva di Friends 3.0; quello di Time Crisis è provvisorio.

| Sezione | Voto | Sintesi |
|---|---:|---|
| Home e introduzione | 8 | Gerarchia chiara; ritorno dall'Arcade ripropone introduzione e registrazione |
| Timeline | 8 | Ricerca e scheda serie funzionanti; episodi ben integrati, dettagli editoriali da rifinire |
| Tessera TVA | 8 | Buona struttura, cinque aree leggibili, fronte/retro funzionante |
| Atlante / TVA Atlas | 7 | Ricerca e grafi utili; ingressi duplicati e qualità disomogenea dei dossier |
| Miss Minutes | 6 | Risposta diretta pertinente; richiesta contestuale di Loki interpretata male |
| Friends 3.0 | 3,5 | Nuovo pannello presente ma nascosto da CSS: flusso principale bloccato |
| Friends precedente | 6,5 | Moduli navigabili, ma convivono con quelli nuovi e includono Squadre |
| Rankings | 7,5 | Archivio, modelli e procedura iniziale funzionanti; stile visivo separato |
| Arcade — hub | 7,5 | Accessi chiari, ritorni e riepilogo ultimo gioco; identità visiva diversa |
| Quiz Marvel | 8 | Risposte, feedback, punti, avanzamento e pausa funzionanti |
| Who Am I? | 8 | Indagine e risultato verificati fino alla conclusione |
| Time Crisis | 7* | Avvio e pausa verificati; gesti rapidi e partita completa non collaudati |
| Secret Wars Draft | 8 | Intero percorso fino al risultato verificato |
| Multiverse Escape | 8 | Un episodio completo verificato, con salvataggi e navigazione |
| Centrale TVA / Missioni | 7,5 | Panoramica e aree principali accessibili; premi e progressioni non collaudati |
| TVA Live | 7,5 | Calendario aggiornato e provenienza dichiarata; date da armonizzare con Timeline |

## Criticità ordinate per priorità

P1: blocco funzionale o informazione sostanzialmente fuorviante. P2: problema di integrazione, navigazione o comprensione. P3: rifinitura visiva/editoriale. Nessuna evidenza di perdita dati rilevata nei percorsi eseguiti; ciò non equivale a una verifica completa della persistenza.

### F01 — Friends 3.0 caricato ma invisibile — P1, confermato

**Riproduzione:** Home → Friends → pulsante “Nexus” in alto, accessibile come “Apri il Nexus privato (prova)”. Ripetuto dopo un nuovo ingresso nell'app.

**Atteso:** apertura del Nexus privato Friends 3.0, almeno con schermata di accesso.

**Osservato:** rimane visibile Friends precedente. La nuova radice `#f3Root` esiste una sola volta e contiene già “Friends”, “Il tuo Nexus privato”, “Accedi”, “Registrati” e campi e-mail/password. Lettura DOM successiva all'apertura:

```text
elemento: DIV#f3Root
hidden: false
style inline: assente
display calcolato: none
visibility: visible
z-index: 2147480000
rettangolo: 0 × 0
antenati body/html: display block
```

Il problema immediato è quindi la visibilità CSS della radice, non l'assenza del pannello. Non è stata identificata la regola specifica responsabile; non attribuire il difetto a Firebase senza ulteriore diagnosi. Non ho alterato il DOM o gli stili per forzare l'apertura.

**Intervento suggerito:** individuare la regola che mantiene `display:none` e definire una sola convenzione per apertura/chiusura; introdurre uno stato di caricamento visibile e un messaggio di errore se il modulo non diventa utilizzabile.

**Criterio di accettazione:** da un profilo senza account e da uno con account, Nexus deve apparire sopra Friends precedente, offrire accesso/chiusura e ricevere correttamente il focus. Verificare anche la riapertura e il ritorno alla Tessera.

**Blocco conseguente:** chat realtime, coppia privata, identità Firebase, inviti, condivisione Tessera, duelli online, sincronizzazione e recupero non sono stati collaudati. L'esistenza dei relativi file non dimostra che questi flussi funzionino.

### F02 — Due esperienze Friends e presenza di Squadre — P2, confermato

Il pulsante principale Friends apre ancora l'interfaccia precedente: Varianti, Nexus, Squadre, Serate, Duelli, Archivio, Comunicazioni. Vi sono due ingressi denominati Nexus, con significato diverso: scheda del vecchio modulo e pulsante del nuovo pannello privato.

“Squadre” è visibile sia come scheda sia come contatore, in contrasto con la direzione approvata per uno spazio utilizzato in due. Non ho aperto o eliminato squadre.

**Intervento:** rendere Friends 3.0 l'ingresso riconoscibile principale quando pronto; collocare l'eventuale interfaccia storica in un accesso secondario chiaramente etichettato. Rimuovere Squadre dalla navigazione corrente preservando eventuali dati storici e backup.

### F03 — Dati degli adattamenti mescolati alla continuità fumettistica — P1, confermato sul campione

**Riproduzione:** Atlante → TVA Atlas → ricerca “Spider-Man” → “Spider-Man (Earth-616)”.

La scheda dichiara Earth-616 ma indica Andrew Garfield, Nicholas Hammond e Tom Holland come interpreti, senza distinguere gli adattamenti. Tra gli alias compare “L'Uomo Ragno Deluxe”. La sintesi è quasi solo una ripetizione del nome e del tipo di entità. La stessa lista di interpreti ricompare sotto “Interpreti e apparizioni”.

**Impatto:** l'etichetta di continuità suggerisce una precisione che i dati aggregati non mantengono. “Voce essenziale” comunica la limitata profondità, ma non risolve l'ambiguità dei fatti visualizzati.

**Intervento:** distinguere proprietà dell'identità specifica da proprietà generali del personaggio, edizioni editoriali e adattamenti. Trattare gli alias importati con filtri e revisione, attribuire gli interpreti alle incarnazioni corrette e segnalare l'incertezza quando manca una fonte specifica. Non estendere automaticamente a tutto il catalogo i fatti riferiti al personaggio generale.

**Accettazione:** la scheda Earth-616 non deve attribuire indistintamente gli attori delle versioni live action; adattamenti e varianti devono essere collegati e qualificati. Controllare almeno i personaggi principali prima di dichiarare affidabile l'intero import.

### F04 — Miss Minutes perde il soggetto della domanda contestuale — P2, confermato

**Riproduzione:** dossier Loki, Terra-199999 · MCU → “Chiedi a Miss Minutes di questa identità”.

Domanda generata: “Parlami di Loki (Terra-199999 · MCU).” Risposta: “Per Earth-199999 — MCU nella guida non è indicato l'universo.” Segue avviso che l'AI online è disattiva.

**Controllo positivo:** la domanda diretta “Chi è Spider-Man?” produce una sintesi pertinente su Peter Parker, poteri e Amazing Fantasy #15.

**Intervento:** passare al motore locale l'ID dell'identità e il contesto strutturato, evitando che il nome dell'universo prevalga sul personaggio. Se i dati non bastano, mostrare una risposta esplicita sul personaggio richiesto. Non serve attivare servizi a pagamento per correggere questo errore locale.

### F05 — Ritorno dall'Arcade ripropone introduzione e registrazione — P2, osservato

**Riproduzione:** app principale → Arcade → giochi → collegamento “TVA Archives”. L'app mostra nuovamente la copertina; premendo “Inizia il viaggio” appare “Registrazione completata” con lo stesso VAR-ID già esistente, prima di poter rientrare.

Non ho osservato un cambio di identità: il problema è il percorso ripetuto e il messaggio ambiguo, non una perdita d'identità dimostrata.

**Intervento:** riconoscere il profilo già inizializzato al ritorno, aprire la Home o l'ultima sezione pertinente, consentire di rivedere l'introduzione tramite comando volontario.

### F06 — Atlante classico e nuovo Atlas presentano conteggi diversi — P2, confermato

L'ingresso classico mostra 300 personaggi e 27 universi. Il nuovo Atlas mostra 2.171 identità, 79 universi e 6.801 voci. La convivenza è dichiarata, ma l'utente deve attraversare una pagina con conteggi e linguaggio che sembrano descrivere l'archivio complessivo.

**Intervento:** indicare che i numeri appartengono al catalogo classico, oppure usare il nuovo Atlas come ingresso principale con collegamento secondario all'archivio classico. Non eliminare la versione classica finché vi sono funzioni ancora necessarie.

### F07 — Collezione: descrizione degli emblemi incoerente — P2, confermato

In Tessera → Collezione il testo afferma “Gli emblemi sono tutti disponibili”, ma la stessa vista mostra emblemi disabilitati “Da sbloccare”, tra cui Rete di Ragnatele, Gene X e Infinito.

**Intervento:** distinguere emblemi base disponibili da emblemi ottenibili come ricompensa; rendere immediatamente leggibile il requisito dello sblocco.

### F08 — Risultati Atlas poco distinguibili e dossier disomogenei — P2/P3

La ricerca “Spider-Man” funziona e raggruppa i risultati per tipo, ma sotto Opere compaiono più pulsanti con lo stesso titolo “Spider-Man” e la sola etichetta “voce essenziale”. Serve almeno anno, formato o editore per scegliere la voce giusta.

Il dossier Loki ha sezioni e collegamenti narrativi utili; quello importato Earth-616 ha invece descrizioni generiche e ripetizioni. I ritratti mancanti sono gestiti con emblemi/iniziali e il testo spiega la disponibilità limitata: non classifico l'assenza di ritratti come guasto tecnico.

**Intervento:** separare nel catalogo la completezza del dossier dalla disponibilità dell'immagine, rendere ricercabili qualità e fonte, migliorare i sottotitoli dei risultati duplicati.

### F09 — Quiz: collegamenti editoriali e fonti incompleti — P2/P3, confermato

La risposta verificata su Era di Apocalisse mostra “Fonte indicata, da revisionare”, un collegamento generico a X-Men e “Approfondimento nell'Atlante Marvel: in arrivo (non ancora collegato)”. Il sistema di gioco funziona, ma il circuito di approfondimento è incompleto.

**Intervento:** collegare i concetti a dossier Atlas esistenti, sostituire le fonti generiche con riferimenti pertinenti e distinguere chiaramente contenuti verificati e da revisionare. Non attribuire una qualità editoriale uniforme a tutto il pool sulla base del suo numero.

### F10 — Coerenza visiva tra moduli — P3, confermato

Home, Tessera e Atlas condividono neri, bordeaux, oro e tipografia da archivio. Rankings vira al viola; Arcade e giochi usano blu e caratteri più marcati; Quiz usa forti accenti arancioni. Le singole viste restano leggibili, ma il passaggio comunica prodotti distinti.

**Intervento:** mantenere l'identità di ciascun gioco usando una base comune per sfondi, bordi, pulsanti primari, tipografia dei testi e navigazione di ritorno. Usare l'accento specifico per stati e contenuti, senza rifare le funzioni già stabili.

### F11 — Microtesti e navigazione secondaria — P3

- Comunicazioni Friends espone filtri tecnici come `nexus`, `team`, `ev`, `duel`, `share`, `sys`: tradurli in etichette comprensibili.
- Nel nuovo Atlas il testo “Un archivio, dieci modi di entrarci” precede 13 categorie visibili: allineare la frase al contenuto corrente.
- La scheda WandaVision espone “POSIZIONE CRONOLOGICA” due volte con significati diversi: ordine Disney+ post-Endgame e numero del catalogo. Nominare distintamente i due campi.
- La scheda WandaVision indica N°093 su 139, mentre il progresso globale è su 138 titoli. La variante Encore esclusa dal progresso rende plausibile la differenza, ma il contesto dovrebbe spiegarla meglio.
- Gli speciali di WandaVision vengono mostrati prima della stagione principale e con nomi generici “Episodio 1/2”: dare priorità ai nove episodi principali e usare titoli descrittivi degli speciali.
- Distanze e nodi dell'Osservatorio non rappresentano gerarchie: il testo lo spiega bene, ma le etichette in vista generale sono molto piccole. Affiancare un elenco ricercabile aiuta l'uso senza zoom.

## Riscontri positivi e limiti per area

### Home e navigazione

Home leggibile: progresso, prossimo titolo, statistiche, missione attiva e due accessi chiari ad Arcade e Rankings. La barra principale mantiene le sezioni attese. Il menu laterale conserva accessi alle parti della Timeline. I pulsanti ridondanti Home Atlante/Tessera non sono presenti nel campione osservato.

### Tessera

Verificati apertura, fronte/retro e navigazione tra Tessera, Carriera, Atelier, Collezione e Identità. Carriera spiega correttamente la distinzione tra rango basato sulla guida e livello basato sugli XP. Atelier presenta salvataggio, annullamento, categorie e avviso sulla permanenza locale delle foto. Identità mostra selezioni di origine/preferiti e controlli di privacy.

Non sono stati salvati nome, foto, preferiti, emblemi o impostazioni di privacy. Non sono stati provati export/condivisione o ripristino.

Una prima schermata mostrava carta e comandi molto compressi. Il difetto non si è riprodotto dopo il caricamento alle dimensioni 390, 430, 454, 768 e 1440 px: rimane un'anomalia transitoria di caricamento da indagare, non un breakpoint difettoso confermato.

### Timeline ed episodi

Verificati ricerca “WandaVision”, risultato, apertura scheda, ritorno ed espansione episodi. Sono presenti nove episodi della miniserie con nomi e date e due speciali separati. Il testo chiarisce che, senza voti agli episodi, resta il voto originale.

Non sono state alterate spunte o valutazioni: sincronizzazione bidirezionale visto/serie, media aritmetica, esclusione speciali, persistenza dopo riavvio e copertura di tutte le serie restano da collaudare con dati di prova dedicati.

### Atlas

Verificati ingresso classico/nuovo, ricerca, dossier Loki e Spider-Man Earth-616, grafo TVA Nexus, Osservatorio e selezione MCU con pannello e collegamenti. Nel grafo viene dichiarato che sono mostrati 20 collegamenti su 78 disponibili e sono distinti i tipi di relazione: buona trasparenza.

La classificazione della mappa colloca Earth-616 tra le voci con indicazione “Separata dagli universi”: merita una verifica editoriale specifica, vista la natura della continuità fumettistica. È un riscontro di etichettatura, non la prova che tutte le associazioni siano sbagliate.

Non sono stati verificati tutti i nodi, tutte le categorie, percorsi automatici, raccolte e importazione ritratti.

### Rankings

Archivio vuoto comprensibile, ricerca e filtri esposti, modelli per Personaggi/Villain/Film/Serie/Fumetti/Saghe/libera. La procedura guidata apre campi titolo/descrizione, Top o Tier List, categoria e scelta immagini/testo. Annullamento funzionante.

Non sono stati creati ranking persistenti né provati riordino, esportazione immagini, import/export backup o condivisione Friends. Il voto non certifica questi percorsi.

### Quiz e giochi

Quiz: selezione rapida, opzione timer facoltativo da 30 secondi, protezione spoiler, formati e avvio. Il timer è apparso in partita; non è stato cronometrato con precisione. Feedback, punteggio, combo, domanda successiva, pausa e ripresa disponibile dal menu verificati. La mappa Campagna mostra nove mondi e regole delle Prove Supreme: tre atti, 0–100, soglia 70. Non sono stati completati campagna, daily, duelli CPU o tutte le tipologie.

Who Am I?: indizio iniziale coerente, risposta Ultron accettata, risultato e immagine mostrati. Aiuti e tutte le difficoltà non verificati.

Time Crisis: missione attiva, campo di gioco, integrità e pausa con conferma di uscita. Non collaudate durata completa, accuratezza dei gesti, difficoltà o bilanciamento.

Draft: cinque offerte per turno, sequenza turni CPU, squadra, cinque ruoli distinti, auto ruoli, battaglia e risultato. I suggerimenti segnalano contromosse mentre i ruoli CPU sono etichettati come nascosti: verificare se questa anticipazione è intenzionale e comunicarla. Alcune carte mostrano aree illustrative molto vuote; migliorare la resa dei fallback senza promettere immagini non disponibili. Bilanciamento non valutabile da una sola vittoria.

Escape: intero primo episodio verificato. Sequenza simboli, codice, scelta multipla reliquie, sequenza direzioni, salvataggi e finale funzionano. Gli altri due episodi sono presenti ma non sono stati completati.

### Centrale TVA e Live

Panoramica con identità, XP, prossimo titolo e missioni attive. Schede Missioni e Operazioni accessibili. Operazioni distingue account personale facoltativo, backup e collegamento cloud. Non ho attivato sincronizzazioni, importazioni o azioni di massa. Pagamento premi, tetti XP e stagioni non collaudati.

Live mostra aggiornamento del 10 dicembre, provenienza e versione dei dati, filtri, calendario e date con etichette provvisorie. Positivo che le date TMDB non vengano automaticamente dichiarate ufficiali. Timeline usa in alcuni casi etichette “Confermato” mentre Live indica “Provvisorio”: riconciliare il significato fra annuncio dell'opera e conferma della data. Non ho verificato esternamente le date o seguito titoli, e non considero provato il sistema di avvisi/trailer.

## Prestazioni e accessibilità

Le sezioni sono risultate utilizzabili una volta caricate, ma diversi ingressi hanno mostrato stati intermedi: Quiz inizialmente quasi vuoto, Atlas in caricamento, vecchia Tessera prima dell'interfaccia aggiornata. Alcune letture del browser sono andate in timeout. Questi tempi includono lo strumento di controllo e non vanno trasformati in valori di caricamento dell'app.

Il report del pacchetto indica circa 36,73 MB decompressi, 879 elementi e `index.html` da circa 4,87 MB. Sono indizi per un'analisi prestazionale mirata, non misure dei byte effettivamente trasferiti a ogni apertura. Raccomando misure su cache fredda/calda e rete mobile, distinguendo download, parsing ed esecuzione.

Non ho misurato LCP, INP, CLS, memoria, CPU o comportamento su rete rallentata; non ho ripetuto i controlli offline descritti nel report di release. Nessun voto Lighthouse è stato inventato.

Buoni elementi osservati: nomi accessibili per molti pulsanti, etichette delle schede, testi di stato, contrasto generale dei pulsanti principali. Restano da verificare sistematicamente tastiera, focus nei pannelli sovrapposti, lettore schermo, zoom 200%, contrasto numerico e interazione touch su dispositivo reale. Il fatto che un controllo sia raggiungibile da Computer Use non certifica la conformità WCAG.

## Piano di miglioramento consigliato

| Ordine | Lavoro | Prova concreta di completamento |
|---|---|---|
| 1 | Correggere visibilità Friends 3.0 | Nexus visibile, chiudibile e riapribile da accesso principale e Tessera |
| 2 | Collaudare Friends con due account TEST | Accesso, invito/accettazione, chat, disconnessione/ritorno, identità unica e revoca delle condivisioni |
| 3 | Chiarire ingresso Friends e rimuovere Squadre dalla UI corrente | Un solo percorso principale, nessuna cancellazione dei dati storici |
| 4 | Correggere contesto Miss Minutes | Loki restituisce Loki; stessa prova su personaggio, universo e artefatto omonimi |
| 5 | Revisione mirata import Atlas | Continuità, attori, alias e fonti corretti almeno per il campione principale; regole riapplicate al resto |
| 6 | Rifinire ritorni e messaggi | Ritorno da Arcade senza falsa nuova registrazione; testi Collezione e filtri comprensibili |
| 7 | Armonizzare navigazione e stile | Stessi componenti base, conteggi Atlas qualificati, opere omonime distinguibili |
| 8 | Misurare e collaudare i flussi rimasti | Prestazioni ripetibili; episodi, ranking e backup verificati con dati dedicati |

Le correzioni devono restare su TEST. Non suggerisco nuovi servizi a pagamento: questi interventi riguardano integrazione, CSS, qualità dei dati e verifiche dell'app esistente.

## Decisione consigliata

Mantenere F1.2 su TEST. Non promuovere Friends 3.0 come completato finché non è visibile e non supera il collaudo con due utenti. Conservare le parti già stabili e risolvere prima i blocchi di integrazione, poi la qualità editoriale e infine le rifiniture grafiche. Nessuna modifica applicativa è stata effettuata durante questo audit.


## Aggiornamento 12/12/2026 — F2 (build `20261212-0100-f2`)
Difetti reali trovati dai test F2 e corretti (non erano nel registro): F20 ascoltatore dei legami non ripartiva dopo rete assente (coda mai consegnata al ricaricamento); F21 tema chiaro di Friends con testi quasi invisibili perché la modalità scura globale ridefinisce `--ink` su ogni elemento (coinvolgeva anche le schermate F1); F22 blocco non visualizzato con compositore a fuoco; F23 scorrimento verticale di 8 px su iPad; F24 timer di lettura con riferimento nullo. Tutti con test. Restano aperti: collaudo reale con due account, dispositivi Apple, emulatore ufficiale con regole F2.


## Aggiornamento 12/12/2026 — F3 (build `20261212-0600-f3`)
**F2-01** (collaudo reale, bloccante): Nexus senza partner + codice revocato → impossibile tornare a «Ho un invito». Causa radice: vista `solo` persistente e assenza di comandi/regole di cancellazione (vedi roadmap). Correzione in F3, prove: `tests/f3_ui_test.py` sezione F2-01 (riproduzione del percorso, annullamento negato con partner, ritiro reale della richiesta, rifiuto, conferma) e `f3.rules.test.mjs` (simulatore; ufficiale da eseguire). Stato: **corretto in TEST, in attesa di collaudo reale**. Scoperto anche un difetto di vista: dopo l'annullamento `nexusView` restituisce `kind:'none'` e la Home non mostrava la scelta iniziale (corretto: `none` ≡ nessun Nexus).
**F3-D** (nuovo, P2): desktop di Friends — spazio vuoto eccessivo, pulsanti sproporzionati, tipografia disomogenea, impatto inferiore alle anteprime → intervento obbligatorio in F4 (non risolto).
**F3-R** (nuovo, P3): nessuna garanzia anti-replay sui punteggi dei duelli (innocuo: nessun XP/PC); nodi `join` orfani sotto Nexus annullati; preferenze Match locali fuori dal backup (da decidere).

## Aggiornamento 12/12/2026 (16:04, audit indipendente di F3) — build `20261212-1700-f3b`
**F3-A01** (P1, privacy): letture di `pm/ev/duel/dsc/rk/lr/col` senza stato Nexus/blocco → corretto in TEST (regole + `guard()` client); riserva: ascoltatori già agganciati non revocati in modo garantito dal server.
**F3-A02** (P1): cancellazioni parziali di meta/membro/indice e orfani → corretto in TEST (scrittura atomica obbligatoria + retry); riserva: `join` scritta con codice non revocato dopo l'annullamento (non attivabile).
**F3-A03** (P1, copertura D4): duelli in tempo reale mancanti → implementati in TEST (`rt/`); riserve: disconnessione euristica, sessioni non cancellabili, punteggi fidati lato client.
**F3-A04** (P1): errori ingoiati/stato locale dopo scrittura fallita, niente sincronizzazione, ascoltatori non staccati → corretto in TEST (coda, `pmi`, `setFids`).
**F3-A05** (P2): backup personale Match + riserve → `friendsV3.mp` (ripristino «da riconfermare»); **F3-R** aggiornato (anti-replay punteggi resta riserva P3).
Nessuna voce dichiarata risolta senza collaudo ufficiale delle regole (`f3\collaudo-f3.ps1`, dell'utente) e prova reale a due account.


## Aggiornamento 14/12/2026 (Friends 3.0 F4) — build `20261214-2230-f4`
**F4-01** (P1): Tessera del partner «In attesa» → causa radice nel riaggancio degli ascoltatori (`on()`), corretta e testata (SDK finto); da riconfermare su due dispositivi reali. **F4-02…06** (P2): sovrapposizione Miss Minutes, allineamento, layout desktop, voce classica, tipografia → corretti in TEST. **F4-07** (P2, trovato dai test): backup Match ripristinato a modulo già caricato non adottato → corretto. **F4-08** (P3): `f11_ui_test` leggeva un contatore XP animato (preesistente al commit `e5c9161`) → test corretto. **Aperti:** R-C1 (ripristino backup classico solo nel classico), F3-R3 (pulizia `rt`: regole F4 + collaudo ufficiale, decisione utente), ridisegno schermata-per-schermata di Chat/Attività/Rankings/Archivio, verifiche Safari/iPad reali, aggiornamento F3B→F4 su dati reali. Nessuna criticità dichiarata risolta senza approvazione.

## Aggiornamento 15/12/2026 — CP0 Master Audit
Il registro generale è superseduto operativamente da `docs/consolidamento/` (MASTER_AUDIT_PREMIUM, REGISTRO_RISERVE_PRE_RELEASE, REGISTRO_REQUISITI_STORICI); nessuna voce di questo registro è stata eliminata né dichiarata risolta.


## Aggiornamento 15/12/2026 (CP0.1)
Conteggi DB reali (build f4) e discrepanze spiegate in `docs/consolidamento/CENSIMENTO_DATABASE_F4.md`; F06 (contatori Atlas classico 27/300/138 vs v2 79/2.171/6.801) ancora aperta.


## Aggiornamento 15/12/2026 — Consegna A (build `20261215-1200-ca1`)
Eseguita la Consegna A del Consolidamento Premium (Design System runtime additivo, sicurezza essenziale SDK/CSP/sink HTML, anteprime, regressioni): vedi `docs/consolidamento/CONSEGNA_A_REPORT.md`. In attesa di collaudo e approvazione; B–F non avviate.


### Consolidamento Premium — Consegna B, FASE DI PROGETTAZIONE GRAFICA (15/12/2026): SOLO ANTEPRIME, in attesa di valutazione; NON completata
Consegna A approvata come fondazione tecnica con riserve. Palette del DS affinata in `assets/tva-tokens.css` (antracite `#101114`, pannelli `#191A1E`, card `#24252A`, oro `#DDBB82`, ambra `#F59A23`, bordeaux `#781F32`; AA verificato, `tests/ca_ds_test.py` FAIL 0). Anteprime statiche con dati sintetici di Home (Centrale operativa), Arcade (3 giochi, D-ARC-1) e Rankings (Hall of Fame, Archivio + Editor Tier List) su iPhone/iPad verticale/iPad orizzontale/desktop: `docs/consolidamento/consegna-b/` (generatore `tools/cb_build_anteprime.py`, catture `tests/cb_shots_proposta.py`, baseline `tests/cb_shots_attuale.py`). Report `docs/consolidamento/CONSEGNA_B_PROGETTO_GRAFICO.md` (autovalutazione ≈ 9,3/10, sotto il target 9,5). **Nessuna modifica al runtime** (Home/Arcade/Rankings/temi invariati). Domande aperte: interpretazione di «Rete Ragnatele», spazio riservato a Miss Minutes, onboarding unico, unificazione dei temi (adattatori su aree congelate = serve autorizzazione). Collaudo F4 ancora aperto; riserve Consegna A (CSP, innerHTML, R-001) invariate; Consegne C–F e revisione Atlante/Mappa (Consegna D) NON anticipate; nessun deploy. Implementazione solo dopo l'approvazione delle anteprime; non dichiarare «completata».


## Aggiornamento 15/12/2026 — Consegna B
Voci toccate dalla build `20261215-1530-b` (in TEST, non chiuse): tema unico, Home, onboarding unico, hub Arcade a 3 giochi, Miss Minutes (solo posizione), Rankings (presentazione). Non risolte e conservate: «Rete delle Ragnatele» (= anteprima dello sfondo Tessera, da decidere), tematizzazione di Who Am I?/Draft, rifinitura singola delle viste secondarie di Rankings, verifiche Apple, locandine reali da verificare su dispositivo. Dettaglio in `docs/consolidamento/CONSEGNA_B_REPORT.md`.


### Consegna B — chiusura delle riserve (decisioni dell'utente 15/12/2026 20:25): SOLO REGISTRAZIONE + 2 correzioni nel branch; build B ancora IN TEST, NON completata
Direzione favorevole, redesign non integralmente completato. Decisioni: (1) «Rete Ragnatele» → Consegna C (revisione Tessera/Atelier; preservare ricompensa, emblema, sblocchi); (2) maniglia Miss Minutes fuori dai Rankings a tutto schermo approvata e verificata (`tests/b6_mmfab_test.py`, 3 viewport, Chromium emulato); (3) HUD «Agente sul Campo» nell'hub Arcade approvato via contratto di sola lettura con Missioni/Evolution (niente doppio calcolo, niente XP); (4) armonizzazione di Who Am I? e Draft al tema unico autorizzata. Interventi residui RES-B1…B9 con destinazione (C/E/D/collaudo) in `docs/consolidamento/CONSEGNA_B_CHIUSURA_RISERVE.md`; nessuna micro-release solo grafica; obiettivo 9,5/10 non abbassato. Il test ha trovato due difetti reali della build B, corretti nel branch ma presenti nello ZIP consegnato: R-030 (maniglia nascosta dopo l'uscita da Rankings) e R-031 (maniglia sul bordo di «Inizia il viaggio» su iPhone 390×844). Collaudo Apple e F4 NON superati; riserve di sicurezza e microfasi future invariate; Consegna C subordinata all'autorizzazione; solo TEST, nessun deploy.


### Home — accessi prioritari TVA Arcade / TVA Rankings (richiesta dell'utente 15/12/2026 20:56): IMPLEMENTATO nel branch (solo CSS `assets/home-b.css`), NESSUNA nuova build; non completata
Solo due accessi rapidi in alto, affiancati, subito sotto l'intestazione dell'agente e prima di «Prossimo titolo» (iPhone: 2 colonne verticali; iPad verticale/orizzontale e desktop: due banner larghi a tutta larghezza con icona, titolo, sottotitolo e motivo grafico proprio — ruota per Arcade, podio per Rankings). Nessun pulsante Quiz separato (Quiz Marvel 2.0 è dentro Arcade); nessuna duplicazione (la nav «Accessi rapidi» resta vuota/nascosta); markup, id, JS e destinazioni invariati (`index.html` non modificato, T0 non toccata). Righe di griglia riordinate nei 4 layout. Test `tests/b7_home_access_test.py` (ordine, affiancamento, visibilità senza scorrere, ≥44 px, nessun overflow, apertura Rankings) 0 FAIL; regressioni: b1, b2, b6, `a7_test` 110/110, `f13_open_test` 98/0. Chromium emulato, locandine reali non verificabili in sandbox; Safari/iPad reali NON eseguiti. Confluisce nella prima build successiva insieme a R-030/R-031. Collaudo Apple e F4 NON superati; produzione congelata; nessun deploy.


**Consegna C (16/12/2026): SOLO PROGETTAZIONE, in attesa di valutazione dell'utente (e di ChatGPT); nessun codice runtime, nessuna build, nessun deploy.** Progetto `docs/consolidamento/CONSEGNA_C_PROGETTO.md`, 80 anteprime in `docs/consolidamento/consegna-c/` (`tools/cc_build_anteprime.py`, dati sintetici, Chromium emulato). Causa strutturale della sovrapposizione Tessera: tre sistemi di personalizzazione paralleli con categorie duplicate (ricompense RW, `tessera-style-v1`, `tessera-v2`) e precedenze implicite nel renderer (pixel da misurare in C1). R-001: proposta «epoca di canale» + pulizia `rt` (F3-R3) con un solo collaudo ufficiale a cura dell'utente; basi F0–F3 e lockfile invariati. RES-B1…B9 e Consegne D/E/F preservate. Non dichiarare «completata».


**Consegna C rev.2 (16/12/2026): SOLO PROGETTAZIONE, in attesa di approvazione grafica (utente + ChatGPT).** Architettura funzionale C1/C4 favorevole; anteprime rev.1 NON approvate (6,6/10) e sostituite da `docs/consolidamento/consegna-c2/` (palette antracite, render reali della Tessera, 9 schermate × 4 formati). Specifiche: `docs/consolidamento/CONSEGNA_C_PROGETTO_REV2.md` (contratto di migrazione a scrittore unico con chiavi storiche come proiezioni; combinazioni nel profilo/backup; epoca di canale R-001 con 12 punti + F3-R3 + kit unico `fc/` da produrre dopo l'approvazione). DT6 40/40/20 mantenuta. Nessun codice/build/deploy; schermate mancanti (Nexus, Match, Serate, Duelli, Live Room, Raccolte, Comunicazioni) in rev.3 se richiesto; Atlante/Mappa prima della Consegna D. Non dichiarare «completata».

- 16/12/2026 — Consegna C rev.3 (solo progettazione): direzione rev.2 approvata (8,5/10); anteprime mancanti e perfezionamenti in `docs/consolidamento/consegna-c3/`, specifica `CONSEGNA_C_PROGETTO_REV3.md` (R-001: 10 condizioni obbligatorie, prova con ascoltatore agganciato; z-order e 30 profili con conservazione separata dalla correzione). In attesa di approvazione finale; nessun requisito, riserva o microfase rimossi; D–F non anticipate.


- 16/12/2026 Consegna C build c1: C1 e R-001 (simulatore) eseguiti; C2 Friends redesign, layout 4 formati, collaudo ufficiale fc e Apple APERTI. Vedi `docs/consolidamento/CONSEGNA_C_REPORT.md`.

**Consegna C — build `20261216-1700-c2` (16/12/2026): IN TEST, in attesa di collaudo ufficiale FC, collaudo Apple, due account e approvazione; NON completata; R-001 NON superata.** Audit FC chiuso lato codice: FC-A01 registro immutabile delle epoche `eps` (FC-17…FC-24), FC-A02 prova FC-12 con conferme osservabili + controllo F3 misurato, FC-A03 patch Windows autonoma (`fc\` con copie locali CJS, nessun `npm ci`; script PS NON eseguito), regressioni F0 49/F1 8/F2 14/F3 17 senza eccezioni «attese» (solo simulatore NON ufficiale). Atelier: Livelli attivi + carte combinazione; Friends: storico delle sessioni precedenti con doppio consenso, ascoltatore obsoleto ignorato, `tests/fc_ui_test.py` (26) con Nexus a epoca attiva. NON fatto: restyling Friends rev.3 (resta F4), matrice ✓/◐/✕ in UI, layout Atelier a tre colonne. Report `docs/consolidamento/CONSEGNA_C_REPORT.md`; `tools/cc_shots.py`. Consegne D–F e RES-B1…B9 invariate; nessun deploy.


**Consegna C — FC c2.1 (17/12/2026): collaudo ufficiale NEGATIVO al passo 5/9 e correzione; R-001 APERTA; Consegna C NON completata.** L'emulatore ufficiale (PC Windows dell'utente) ha rifiutato le regole fc c2 (`108:18: Invalid indexOn expression`; SHA-256 rifiutato `52b7ab82…682eb`); i passi 0–4 (baseline, hash, generatore, lint) erano passati. Causa radice nel GENERATORE (`fc/make-rules.mjs`, `xform()`): gli array sono `typeof 'object'` e `Object.entries` trasformava `".indexOn": ["ts"]` in `{"0":"ts"}` (legacy e canale a epoche `c/$e`); il lint di c2 saltava `.indexOn` e il simulatore non valida la forma delle regole. Correzione: array copiati come array (altri tipi inattesi = errore), diff delle regole = solo il formato dei due `.indexOn` (nessuna protezione R-001, registro `eps`, FC-12 o test negativo toccati o indeboliti); nuovo SHA-256 regole fc `0602328cca79811b…5eef1`. Nuovi controlli: `fc/rules-structure.mjs` (forma ricorsiva su fc, sospensione e baseline F0–F3; ambito dei wildcard; fedeltà degli `.indexOn` a F3) con autotest a 18 casi provato rosso/verde, cleanup dei test robusto se `initializeTestEnvironment` fallisce (provato con backend finto), `MANIFEST_FC.json` + `manifest-fc.mjs --check` nel passo 0b. Simulatore (NON ufficiale): fc 27/27; F0 49, F1 8, F2 14, F3 17; `r001_client_test` 8 gruppi; patch provata in copia del solo kit. Baseline F0, regole F1/F2/F3, `package-lock.json` e dipendenze INVARIATI; runtime e build `20261216-1700-c2` invariati (nessun nuovo ZIP Netlify). **Il simulatore non è una prova di compatibilità con Firebase ufficiale: il compilatore si ferma al primo errore e solo un NUOVO collaudo ufficiale (`fc\collaudo-fc.ps1`) può dimostrare che le regole sono accettate.** Restano obbligatori e NON fatti in questa consegna: restyling Friends sulle anteprime rev.3 (nessun nuovo prototipo), Atelier a tre colonne, matrice di compatibilità grafica ✓/◐/✕, storico delle epoche tra dispositivi (richiede una modifica delle regole, es. registro `eps` leggibile dai soli membri: da fare SOLO dopo un collaudo FC positivo, per non spostare il bersaglio), verifica dei tre temi sulle nuove schermate, collaudo Apple e due account reali. Consegne D–F, revisione Atlante/Mappa, RES-B1…B9 e microfasi future invariate; solo TEST, produzione congelata, nessun deploy, budget ≤ 1 €/mese.

**Consegna C — C3 (17/12/2026, build `20261217-2000-c3`): IN TEST, in attesa di collaudo Apple/due account e approvazione; Consegna C NON completata; R-001 NON superata.** Autorizzato il completamento grafico cumulativo parallelamente al collaudo FC; `fc/` invariato (regole c2.1, SHA `0602328c…eef1`). Atelier a tre colonne (≥1180×600) con colonna combinazioni, miniature e matrice ✓/◐/✕ calcolata sul dry-run reale (nessuna regola inventata), Friends rev.3 con schede orizzontali e carte affiancate, 4 formati × 3 temi (96 schermate prima/dopo, audit 0), `tests/c3_ui_test.py` 114/114, guardia T0 G1 ammette solo la riga `/* C3 */`. Non fatto: riquadri-categoria con icone e sezioni di Insieme senza dati (affinità, campi condivisi, match, raccolte); storico epoche tra dispositivi (riserva, dopo collaudo FC positivo); Apple/due account. Report `docs/consolidamento/CONSEGNA_C3_REPORT.md`. Consegne D–F e RES-B1…B9 invariate; non dichiarare «completata»; nessun deploy.


**Consegna C — FC c2.2 (17/12/2026): correzione del COLLAUDO dopo l'esito ufficiale di c2.1 (regole compilate; FC-12c ipotesi non confermata, cascata FC-13…24 e blocco > 3 h per ambienti/ascoltatori non ripuliti). R-001 APERTA; collaudo FC NON completato.** FC-12c = osservazione in suite separata (`fc/fc.control.test.mjs`) + controllo positivo indipendente FC-12d, negativo FC-12e, canarino FC-12f; isolamento degli ambienti e cleanup garantito (`fc/probe.mjs`); timeout per test/passo/complessivo con kill dell'albero. Regole fc, baseline F0–F3, lockfile, runtime e build `20261217-2000-c3` INVARIATI. Simulatore (NON ufficiale): 26/26 + 4/4, guasto volontario 12/12c/15 verificato; script PowerShell NON eseguito. Patch `FC_PATCH_WINDOWS_c2.2.zip`; report `docs/consolidamento/CONSEGNA_C_FC_C22_REPORT.md`. Consegne D–F e microfasi future invariate; nessun deploy; non dichiarare «completata».


**Consegna C — FC c2.3 (18/12/2026): collaudo ufficiale c2.2 = 26/26 FC passati, exit 0, 37,27 s (riferito dall'utente, verificato da ChatGPT); nessun blocco; regole non in discussione. R-001 APERTA (serve ancora FC-12c ufficiale osservato + prova con due account reali); collaudo FC NON dichiarato completato.** Il «NEGATIVO» al passo 5 era un difetto del LETTORE (PowerShell 5.1: `ℹ`→`â„¹`, `✔`→`âœ”`; codice di uscita di `Start-Process -PassThru` possibile `$null`). Patch minima `FC_PATCH_WINDOWS_c2.3.zip`: reporter TAP esplicito, exit code reale su file, verdetto in Node (`fc/verdict.mjs`, riga ASCII, conteggi 26/4 + exit + niente `not ok`/cancelled), autotest `fc/verdict-selftest.mjs` (13 controlli con l'output alterato osservato) al passo 0. Regole fc (SHA `0602328c…eef1`), test di sicurezza, runtime, grafica, baseline, dipendenze INVARIATI. Verificato nel simulatore (NON ufficiale) su suite reale OK/NEGATIVO; script PowerShell NON eseguito in sandbox. Registro R-036 aggiornato. Nessun deploy.


**Consegna C — FC c2.4 (18/12/2026): collaudo ufficiale c2.3 = 118/118 PASS distribuiti su PIÙ esecuzioni (NON un unico collaudo integrale del kit definitivo), regole FC invariate (SHA `0602328c…eef1`); FC-12c = `cancellato-PERMISSION_DENIED`, 0 eventi, nessun nuovo contenuto divulgato. R-001 APERTA; Consegna C NON completata.** Integrate nel repository le due correzioni dell'harness emerse su Windows (descritte dall'utente/ChatGPT; i file modificati non sono stati inviati, quindi riscritti da Claude e non necessariamente identici byte per byte): `collaudo-fc.ps1` (`set RC=%ERRORLEVEL%` + `>"file" echo %RC%`, perché `echo 0> file` era una redirezione dell'handle 0) e `regress-on-fc.mjs` (copie `core/chatcore/actcore.cjs` nella cartella temporanea). Manifest aggiornato (19 file), regressioni F0–F3 nel simulatore (NON ufficiale) 49/8/14/17, autotest del verdetto 13/13; patch `FC_PATCH_WINDOWS_c2.4.zip`. Preparata (NON eseguita) la procedura di pubblicazione delle regole FC su Firebase TEST `tva-friends-test` e di collaudo reale con due account: `docs/consolidamento/CONSEGNA_C_PUBBLICAZIONE_TEST_E_COLLAUDO.md`, con `firebase/friends3-test/firebase.fc.json` (regole FC) e `firebase.f3.json` (rollback). Produzione non toccata; nessuna regola pubblicata; nessun deploy; runtime e build `20261217-2000-c3` invariati. Consegne D–F, RES-B1…B9 e microfasi future invariate; non dichiarare «completata».


**Kit FC c2.4 CONGELATO (18/12/2026):** collaudo ufficiale integrale 118/118 (passi 0–9, zero regressioni; riferito dall'utente/ChatGPT), FC-12c `cancellato-PERMISSION_DENIED` 0 eventi; regole SHA `0602328c…eef1` e manifest di riferimento (`docs/consolidamento/CONSEGNA_C_FC_C24_CONGELAMENTO.md`). **Rollback corretto:** dopo l'attivazione delle epoche solo regole di sospensione (`firebase.suspend.json`), mai ripristino diretto di F3 (`firebase.f3.json` rimosso). Pubblicazione su TEST e collaudo build c3 a cura dell'utente; R-001 APERTA fino alla prova con due account; produzione congelata; Consegna C NON completata.


**Audit visivo build c3 (19/12/2026) — SOLO REGISTRAZIONE:** `docs/consolidamento/AUDIT_VISIVO_C3.md` (16 schermate desktop; l'elenco testuale di ChatGPT NON ricevuto, da fondere quando arriva; causa del «✕» flottante AV-01 non accertata). **Ordine confermato:** Consegna C (completare prima Friends e Atelier) → D (Atlante/Mappa: progettazione condivisa con ChatGPT e anteprime APPROVATE prima di qualunque codice) → E (piano esistente **+ revisione profonda grafica e funzionale di Who Am I? e Secret Wars Draft**; obiettivo app coerente, immersiva, premium, layout dedicati iPhone/iPad/desktop) → F. Regole FC congelate, requisiti storici/riserve/microfasi conservati, nessuna pubblicazione in produzione senza approvazione; nessun codice, build o deploy in questo passaggio; non dichiarare «completata».

## Aggiornamento 20/12/2026
C4 (Friends/Atelier, build `20261220-0100-c4`) in TEST; segnalazioni ChatGPT S1–S12 registrate in `docs/consolidamento/AUDIT_VISIVO_C3.md` (nessuna implementata); AV-01 non riprodotto in Atelier/Friends.

**Consegna C — C5 «verifiche mirate dopo C4» (20/12/2026, nessuna build/ZIP/deploy): IN TEST nel branch, in attesa di collaudo reale e approvazione; Consegna C NON completata; R-001 APERTA.** Confermato con test (`python3 tests/fc_queue_test.py`, 4 difetti prima → 14/14 dopo) che le code offline delle Attività (`ST.mq`, `ST.ps`, `reconcileMine`) non ricordavano epoca e account di origine e ripubblicavano nella nuova epoca / a nome di un altro account; corretto solo lato client (`friends3/act.js`: voci con `ep`/`u`, `purgeStale`, scelte di epoca precedente conservate come «Da riconfermare»); regole FC, kit c2.4, baseline e lockfile INVARIATI. Messaggi d'errore resi neutri (nessun `PERMISSION_DENIED` attribuito automaticamente a regole mancanti); Affinità: pesi effettivi ridistribuiti dichiarati in interfaccia (punteggio invariato); matrice di compatibilità dell'Atelier verificata con 4 combinazioni e corretta la colonna «Effetto» tagliata (solo CSS di `combo.js`, `tessera2.css` invariato). 90 confronti prima/dopo a parità di condizioni (3 temi × 5 formati) con rumore di fondo misurato = 0. **Le regole FC sono già state pubblicate dall'utente su `tva-friends-test` (riferito dall'utente, non verificato da Claude): non richiedere una nuova pubblicazione.** Riserve nuove R-042/R-043 (preferenze locali per account; pulizia code dopo revoca). Report `docs/consolidamento/CONSEGNA_C5_VERIFICHE.md`. D–F non avviate; non dichiarare «completata».


**Consegna C — build C5 cumulativa `20261220-1130-c5` (20/12/2026): IN TEST, in attesa del collaudo reale con due account e dell'approvazione; Consegna C NON completata; R-001 APERTA.** Approvate da ChatGPT/utente: R-042 (preferenze per account), R-043 (invalidazione immediata delle code alla revoca) e una sola build cumulativa C1–C5. `friends3/act.js`: stato `a[uid][pid]` (pf/mq/ps/rem) con migrazione dalla v1 (copia `…-v1bak`; dati senza account/epoca in quarantena `lg`, mai eseguibili, nemmeno nei Nexus senza epoca; ripresa solo con gesto esplicito), backup per account `pid~uid`, `settle()` che rende non eseguibili le voci di una sessione revocata/bloccata/ruotata (intenzione conservata «da riconfermare»), token di sessione sulle risposte asincrone (nessuna modifica allo stato corrente da risposte di un account/epoca precedente; difetto del flag `mbusy` trovato dal test e corretto). Regole FC, kit c2.4, baseline, lockfile INVARIATI; **le regole FC risultano già pubblicate dall'utente su Firebase TEST: non richiedere una nuova pubblicazione**. Test `python3 tests/fc_queue_test.py` 60/60 (+ regressioni Friends verdi; simulatore, NON ufficiale; Safari/iPad e due account reali NON eseguiti). ZIP `NETLIFY_TEST_20261220-1130-c5.zip` (14,85 MB, 881 file). Report `docs/consolidamento/CONSEGNA_C5_REPORT.md`, checklist `CONSEGNA_C5_CHECKLIST_COLLAUDO_DUE_ACCOUNT.md`, riserve `CONSEGNA_C5_RISERVE_APERTE.md`. D–F NON avviare; produzione congelata; nessun deploy; non dichiarare «completata».


**Consegna C — C5.1 (20/12/2026, build `20261220-1800-c51`): IN TEST, sostituisce la build C5; Consegna C NON completata; R-001 APERTA.** Correzione del backup per account (`mpSane`, export solo account corrente, nessuna preferenza nel cloud), R-045 chiusa in TEST (quarantena senza interfaccia), `MIGBLOCK` (nessuna sovrascrittura della v1 se la copia fallisce), R-044 provvisoria con prova (`mineIt` anche per account). Test: `fc_queue_test` 63/63, `c5b_backup_test` 8/8. Regole FC, kit c2.4, grafica invariati; due account reali/Safari NON eseguiti. Non dichiarare «completata».


### C5.2 (21/12/2026, build `20261221-0200-c52`): IN TEST, in attesa di collaudo e approvazione; Consegna C NON completata; R-001 APERTA
Avatar/emblemi reali della Tessera in Friends (avatar ≠ emblema, foto locale mai condivisa), testate iPhone e barra sezioni opaca agganciata alla testata, spiegazione di «Collega», Atelier: tessere con icona da 768 px (causa: soglia ≥1180×600 con desktop scalati), R-047 risolta con la sessione Friends verificata invece del marcatore `cu`. Regole FC/kit c2.4/baseline invariati; nessuna pubblicazione. Collaudo reale parziale riferito dall'utente (OK i flussi elencati; sicurezza non eseguita, non dichiarata superata). Report `docs/consolidamento/CONSEGNA_C52_REPORT.md`.

- 21/12/2026 — Consegna D in TEST (build `20261221-2300-d1`): conteggi mappa riconciliati (79 nodi/19 luoghi/77 dedup QID); residuo 2.171 vs registro aperto (R-D1).

- 21/12/2026 — Consegna D D1.1 (build 20261221-2359-d11, IN TEST, non completata): correttiva grafica dopo D1; riserve nuove R-D8 (Apple reale), R-D9 (locandine TMDB non osservabili), R-D10 (etichetta centro Nexus sulle linee). Vedi CONSEGNA_D11_REPORT.md.

**Consegna D — D1.2 Final Polish (22/12/2026, build `20261222-0100-d12`): IN TEST, in attesa di valutazione dell'utente; Consegna D NON completata; R-001 APERTA; nessun deploy; E/F NON avviare.** Home (griglia desktop, archi a 4 colonne), Osservatorio (mappa protagonista, etichette progressive, elenco richiudibile, spiegazione conteggi rev.3/dati reali), Nexus (colori unificati, conteggi separati, hub grandi), Dossier trasversale (Percorso da qui, equipaggiamento, costellazione varianti, relazioni dalla stessa fonte del Nexus). Atlas a70, dati, XP e aree congelate invariati. Test: d_test 70/70, T0 77/0, f13 98/0, packaging 21. Report `docs/consolidamento/CONSEGNA_D12_REPORT.md`. Safari/iPad reali non eseguiti.

- 22/12/2026 · Consegna D2 Mobile Experience — build `20261222-0600-d2` IN TEST, in attesa di collaudo Apple reale e approvazione; NON completata; R-001 aperta. Report `docs/consolidamento/CONSEGNA_D2_REPORT.md`.

**Consegna D — D3 Immersive Experience (22/12/2026, build `20261222-1200-d3`): IN TEST, in attesa di valutazione dell'utente; Consegna D NON completata; R-001 APERTA; nessun deploy; E/F NON avviare.** Navigazione interna Atlante (Home/Osservatorio/Catalogo/Raccolte/Progressione), Home compatta con carosello, Catalogo autonomo, Osservatorio immersivo a tutto schermo, Nexus rifinito, dossier a schede reali, Progressione/Raccolte a schede. Solo presentazione: XP/regole/dati/Atlas a70 invariati. d3_test 114/114, d_test 70/70, T0 77/0, f13 98/0. Safari/iPad reali non eseguiti. Report `docs/consolidamento/CONSEGNA_D3_REPORT.md`.


**Consegna D — D4 «Immersive Observatory & Final Polish» (22/12/2026, build `20261222-1800-d4`): IN TEST, in attesa di valutazione; Consegna D NON completata; R-001 APERTA; nessun deploy; E/F NON avviare.** Osservatorio a mondo fisso con camera adattiva e livelli di dettaglio, universi differenziati, pannello richiudibile su smartphone, breakpoint unico 900 px, menu Impostazioni in Home, `a7_test` riallineato. d4_test 110/110, d3 114/114, d 70/70, a7 110/110, T0 77/0, f13 98/0. Safari/iPad reali non eseguiti. Report `docs/consolidamento/CONSEGNA_D4_REPORT.md`.


**Consegna D CONGELATA e Consegna E avviata (22/12/2026, build `20261222-1200-e1`): E IN TEST, in attesa di collaudo e approvazione; NON completata; Consegna F NON avviare; nessun deploy; R-001 APERTA.** Consegna D approvata dall'utente (D4.2) e congelata; D4.1 integrata (d.js/d.css); i file D4.2 NON sono stati ricevuti (solo D4.1 nello ZIP): da riconfermare. Consegna E: matrice requisiti CP6+CP7 recuperata integralmente, revisione Centrale/Quiz, corretta la sezione «Da dove arrivano i PC» della Carriera Quiz (solo CSS); Archivio sigillato, copy Evolution, AV-04 non modificati (aree congelate/decisioni). Obiettivi personali NON implementati; RES-B2/B6/B7, Who Am I?/Draft, Rankings, Arcade, A1–A5/M1–M5 e verifiche Apple restano aperti. Report `docs/consolidamento/CONSEGNA_E_REPORT.md`.


**Consegna E2 (22/12/2026, build `20261222-1900-e2`): IN TEST, in attesa di collaudo; Consegna E NON completata; Consegna F NON avviata; R-001 APERTA; nessun deploy.** D4.2 integrata e Consegna D congelata definitivamente. Corretti Carriera Quiz (sovrapposizioni, parole spezzate), copy Evolution, pulsanti Dossier→Dettagli, AV-04, hamburger iPhone, layout tablet/desktop di Who Am I? e Draft (solo CSS). Obiettivi personali NON implementati; 8 voci Archivio mantenute. Preesistenti falliti: m51 O14, b2 T12. Report `docs/consolidamento/CONSEGNA_E2_REPORT.md`.

**Consegna E3 (23/12/2026, build `20261223-0100-e3`): IN TEST, in attesa di collaudo Apple reale e approvazione; Consegna E NON completata; Consegna F NON avviata; R-001 APERTA; nessun deploy.** Palette TVA applicata a tutte le schermate di Who Am I? e Secret Wars Draft (`tools/arcade_palette_tva.py`, guardia `tests/e3_palette_test.py`; illustrazioni e scenari preservati; hub Arcade non toccato); Carriera Quiz: Onnisciente in sezione separata; etichette mappa livelli leggibili; Miss Minutes ancorata al bordo nella Centrale (solo CSS); numeri medaglie Rankings leggibili; test Arcade bloccati risolti alla radice (hub a 3 giochi, `.ab-g`; criterio ux U1 modificato e segnalato). **CORREZIONE DI REGISTRO: «Obiettivi personali» ESISTONO dalla M5.1** (`docs/MISSIONI_EVOLUTION_2_0_M51_REPORT.md`, build `20261203-1800-m51`, max 3 attivi/12 in elenco, nessun XP): le voci precedenti che li davano «NON implementati» erano errate; non espansi senza specifica. Report `docs/consolidamento/CONSEGNA_E3_REPORT.md`. D4.2, dati, motori, XP, ricompense invariati.


**Consegna E4 — residui della Consegna E (23/12/2026, build `20261223-0500-e4`): IN TEST, in attesa di approvazione; Consegna E NON completata; Consegna F NON avviata; R-001 APERTA; nessun deploy.** E3 approvata graficamente dall'utente; E4 completa SOLO i residui: hub Arcade alla palette TVA (accenti blu/viola/ciano rimossi dall'interfaccia, Ruota e illustrazioni preservate; guardia `tests/e3_palette_test.py` estesa all'hub, rosso→verde), card compattate (tre card visibili senza scorrere su iPhone; criterio U1 originale ripristinato), Rankings Modelli/Immagini/Cestino/Backup (card grafite e font UI; «Statistiche» non esiste come sezione: non inventata), Draft «Recluta» (`tests/e4_recluta_test.py`: nessun ostacolo operativo; corretto il banner che nascondeva le altre offerte su iPad orizzontale; limite 320×568 registrato), **HUD «Agente sul Campo» nell'hub NON presente: non implementato (contratto di lettura Missioni→Arcade da approvare); regole verificate invariate** (`m3_core_test`, `b4_arcade_test`). Design System e skill TVA aggiornati con le decisioni approvate. Safari/iPad reali NON eseguiti (collaudo integrato di F). `r3_ui_test` B21 = richiesta di rete verso il feed TVA Live all'avvio, rosso identico su HEAD (preesistente, whitelist del test troppo stretta). Report `docs/consolidamento/CONSEGNA_E4_REPORT.md`.


**Consegna F — Release Candidate consolidata (23/12/2026, build `20261223-1500-rc1`): IN TEST, in attesa di collaudo reale e approvazione; NON completata; R-001 APERTA; nessun deploy.** Consegna E congelata (riferimento e4, commit `78b5680`). Revisione finale (sicurezza, offline, backup/migrazioni, sync, accessibilità, prestazioni) con suite esistenti + nuovi `tools/rc_static_audit.py`, `tools/rc_perf_probe.py`, `tests/f_arcade_csp_test.py`. Unica modifica runtime: CSP restrittiva nelle 3 pagine Arcade attive. Test preesistenti: b2 T12 e r3 B21 obsoleti (riallineati), m2_ui #13/#15 causa trovata (Rapporto +5 legittimo), q5 guardia storica ristretta, m51 O14 ora verde (intermittente, non dichiarato risolto); app, dati, XP, motori invariati. Bloccanti per la pubblicazione: due account reali (R-001/R-046/R-005), collaudo Apple reale, integrità dati reali (R-010), decisioni R-044/R-045. HUD «Agente sul Campo» e Obiettivi personali: rinviati. Documenti: `docs/consolidamento/CONSEGNA_F_REPORT.md`, `CONSEGNA_F_CHECKLIST_COLLAUDO_REALE.md`, `CONSEGNA_F_PIANO_ROLLBACK.md`, `CONSEGNA_F_RISERVE_CLASSIFICATE.md`. Non dichiarare «completata»; nessuna pubblicazione senza approvazione.


**Secret Wars Draft — G1.6 Fase 1 (24/12/2026, build `20261224-0300-g16p`): IN TEST, in attesa di valutazione; NON approvata, NON conclusa; nessun deploy; R-001 APERTA.** Card System non generativo (sei classi G1.5 differenziate), specifica del combattimento tattico `4.0-tattico` e prototipo giocabile con 12 combattenti su `/arcade/draft/tattico/` (solo URL diretto). Motore deterministico: `node tests/g16_combat_test.js` 56/56; UI `python3 tests/g16_proto_test.py` 28/28 con CSP reale (Chromium emulato); regressioni G1.5 draft3 97/97, offline 10/10, ux 20/20 (3 FAIL M1 = euristica di test obsoleta, corretta). Solo 12/120 caratterizzati; Strange e Deadpool sotto il 50 % nelle simulazioni; versionamento `rules 4` nei salvataggi e integrazione nel Draft NON fatti (Fase 2 dopo approvazione). Nessun credito Canva consumato (prima generazione bloccata dal filtro, non riprovata). Modalità Classica, XP/PC, Tessera, Missioni invariati. Report `docs/arcade/g16/G16_REPORT.md`. Non dichiarare «completata».


**Secret Wars Draft — G1.6.1 «Consolidamento del prototipo tattico» (24/12/2026, build `20261224-0900-g161`): IN TEST, in attesa di collaudo manuale e approvazione; NON approvata, NON conclusa; nessun deploy; R-001 APERTA.** Impostazione generale G1.6 approvata dall'utente; roster invariato a 12 combattenti pilota (nessuna estensione a 120 prima dell'approvazione). Corretti i quattro difetti dell'audit indipendente (parità perfetta senza vantaggio di lato, niente accumulo delle sinergie tra duelli, azioni illegali rifiutate senza toccare lo stato, Armatura adattiva applicata una volta sola: rapporto 2°/1° colpo 0,639→0,778) con `tests/g161_engine_test.js` (14; 10 rossi sul motore precedente). Nuovi: anteprima con costi/effetti/rischi/esiti per ogni risposta CPU e conferma, registro spiegato dei colpi, CPU Recluta/Agente/Stratega senza bonus a statistiche o risorse, sostituzione libera e persistenza di PV/Energia, arena per scenario, barra squadre, riepilogo per combattente, voce TEST nel Draft (`tattico/index.html`). Simulazioni: 10.990 partite (+900 opzioni), nessuna strategia dominante, nessun vantaggio di lato; leve di costo (Galactus 8→7, Deadpool 3→2, Thanos 6→5, Hulk 4→5; statistiche mai alterate): Strange 39→48 %, Deadpool 40→48 %; **Galactus 33,5 % resta anomalia nota** (decisione dopo il collaudo). Test: g16_combat 56/56, g161_proto 91/91 e g16_proto 28/28 (CSP reale, Chromium emulato, NON Safari/iPad reali), draft3 97/97, ux 20/20, offline 10/10, f_arcade_csp 8/0. Classica, XP, PC, Evolution, Tessera, Canva invariati. Report `docs/arcade/g16/G161_REPORT.md`, risultati `docs/arcade/g16/G161_SIM_RESULTS.json`. Fase 2 (120 combattenti, versionamento `rules 4`, integrazione nel Draft) solo dopo approvazione e congelamento del motore; non dichiarare «completata».

**Secret Wars Draft — G1.6.2 «ultimo consolidamento prima dell'espansione» (24/12/2026, build `20261224-1500-g162`): IN TEST, in attesa di collaudo e approvazione; NON approvata, NON conclusa; nessun deploy; R-001 APERTA.** Risoluzione a fasi (0 asimmetrie su 14.400 combinazioni; erano 182), durata 6 round predefinita (4 selezionabile), Galactus ridisegnato (resta il più basso a 6 round), Recluta riscritta, Squadra completa con Scudo 8, anteprima con danni/cure/eliminazioni ai punti distinti dal KO, barra a 5 azioni compatta, modalità Standard/Assistita/Rapida, scalabilità CPU misurata a 120 (Agente 1,2 s, Stratega 1,9 s sintetici). Roster 12; Classica, XP, PC, Evolution, Tessera invariati. Report `docs/arcade/g16/G162_REPORT.md`; Chromium emulato, Safari/iPad reali NON eseguiti. Fase 2 (120 combattenti) NON avviare; non dichiarare «completata».


**Secret Wars Draft — G1.7 «Roster completo e integrazione» (24/12/2026, build `20261224-1800-g17`): IN TEST, in attesa di collaudo manuale e approvazione; NON approvata, NON conclusa; nessun deploy; R-001 APERTA.** Direzione e regole della G1.6.2 approvate dall'utente; avviata la Fase 2. Motore 4.1.0: kit completi per tutti i 120 combattenti (108 nuovi, 12 pilota invariati; testo generato dai parametri; stati Ardente/Indebolito, tipi di danno elementali, `heal`), costi calibrati (33 aggiustamenti, solo costi, statistiche e ritratti intatti), varianti Thor/Phoenix/Zarathos costose e escluse dalla squadra del personaggio base. Integrazione: «Scontro tattico 4.1 · 120 combattenti» (pool con ricerca/filtri/ordinamento, Dossier interattivo, Card System, ritratti sostituibili), archivio versionato `tva-draft-tattico-v4` (`rules 4`: statistiche, storico, Coppa tattica; recupero da archivio corrotto/futuro; incluso nel backup Arcade), Service Worker con precache; Classica, Tattico G1.2, Carriera e salvataggi esistenti NON toccati, nessun XP/PC/ricompensa. Simulazioni su tutto il roster (342.720 duelli, 30.000 partite, 6.000 squadre × 40: nessuna squadra oltre 92,5 %, sinergie non eccessive). Verifiche eseguite: g17_engine 20/20, g162/g161 engine 17/14, g16_combat 56/56, simmetria 1,44 M combinazioni 0 asimmetrie, g17_ui 55/55 (CSP reale, 320→2560 px), g162_proto 117/117, Arcade draft3 97 / ux 20 / offline 10 / hub 13, e3_palette, f_arcade_csp, T0 78/0, packaging 21. Test preesistente `g161_proto_test` obsoleto da G1.6.2 (non rieseguito); `b4_arcade_test` aggiornato (la pagina Scontro tattico fa parte del Draft). Non fatto: collaudo Safari/iPad reali, salvataggio di un duello a metà, Scontro tattico nella stessa pagina del Draft Classico, taratura su partite umane, Galactus da rivedere. Report `docs/arcade/g16/G17_REPORT.md`, simulazioni `G17_SIM_RESULTS.json`, anteprime `docs/arcade/g16/g17/`. Non dichiarare «completata».


**Secret Wars Draft — G1.8 (25/12/2026, build `20261225-0100-g18`): IN TEST, in attesa di collaudo; collaudo definitivo G1.7 APERTO; NON approvata, NON completata; nessun deploy; R-001 APERTA.** Hub modalità (libero/Draft tattico/Coppa/Simulatore), Draft tattico a reclutamento alternato (`recruit.js`), ripresa partita in corso (`tva-draft-tattico-v4-mp`, non nel backup Arcade), schede su smartphone, correzioni: testo CPU, contatore round/revisione, riparazione archivio con ID sconosciuti, 8 sinergie documentate (78). Motore 4.1.0 e 120 combattenti invariati; nessun Canva/costo/produzione. Non eseguiti: Safari/iPad reali; bug ritratti allo scroll non riprodotto; `g16/g162_proto_test` obsoleti. Report `docs/arcade/g16/G18_REPORT.md`.


**Secret Wars Draft — G1.9 «Immersione» (25/12/2026, build `20261225-1200-g19`): IN TEST, in attesa di collaudo e approvazione; NON approvata, NON completata; nessun deploy; R-001 APERTA.** G1.8 approvata come base funzionale; motore 4.1.0, 120 combattenti, statistiche, costi e modalità CONGELATI (nessuna modifica al bilanciamento senza dati del collaudo umano). Consolidato il sistema di ripresa (revisioni future mai toccate con eliminazione solo esplicita e copia; validazione profonda + impronta; round salvato prima delle animazioni; registro anti doppia registrazione degli esiti; errori di salvataggio segnalati con «Riprova a salvare»). Immersione solo di presentazione: Card System (`immersione.css`), ritratti sostituibili con manifest locale di metadati autorizzati (`TvaDraftPortraits`, nessuna immagine inclusa), effetti originali per tipo di danno/abilità (`tva-fx.js`), VS/banner/particelle per scenario, tabellone della Coppa, esito con miglior combattente e schede individuali, verifiche a 320/390 px. Test: g19_ui 51/51, g18_ui 89/89, g17_ui 54/54, Arcade draft3/ux/offline/hub verdi, e3_palette, e4_recluta, f_arcade_csp, T0 78/0, packaging 21/21. Safari/iPad reali NON eseguiti; nessun Canva/costo. Report `docs/arcade/g16/G19_REPORT.md`, catture `docs/arcade/g16/g19/`. Non dichiarare «completata».


**Secret Wars Draft — G1.10 «Portrait System» (24/12/2026, build `20261224-2330-g110`): IN TEST, in attesa di collaudo e di immagini autorizzate; NON completata (120/120 ritratti ancora mancanti, restano i manichini con nastro «Ritratto mancante»); G2.0 SOSPESA; nessun deploy; R-001 APERTA.** Censimento (`tools/g110_censimento.py`, `data/draft/portrait_map.json`): 0 immagini autorizzate nel repository; abbinamento a identità Atlante solo con continuità unica Terra-616 (101 esatte, 2 ambigue, 9 in conflitto, 6 solo altra continuità, 2 senza identità; ponte auto 86 / conferma 8 / no 26; 9 varianti con ritratto proprio). Costruiti: archivio privato `tva-draft-portraits` (mai in repo/ZIP/backup/sync), ponte Atlante di SOLA LETTURA senza duplicare asset, normalizzatore 3:4 480×640 WebP (JPEG di ripiego su Safari), importazione multipla con CSV/JSON e dichiarazione di autorizzazione, strumento offline `tools/g110_portrait_prepare.py`, integrazione in catalogo/offerte/battaglia/Dossier/risultati. Canva NON usato (nessuna immagine autorizzata; i privati non vanno su hosting pubblico; nessun credito; filtro non aggirato); sostituzione sfondo non fattibile in locale. Motore 4.1.0, statistiche, costi, kit, salvataggi, Classica invariati. Test: g110_map 14/14, g110_ui 61/61, g19 51/51 (un FAIL temporale sotto carico, non riproducibile), g18 89, g17 54, draft3 97, ux 20, offline 10, hub 13, T0 78/0, packaging 21; Safari/iPad reali NON eseguiti. Elenco esatto delle mancanti: `docs/arcade/g16/G110_MANCANTI.md`, pilota `G110_PILOTA.md`, report `G110_REPORT.md`.


**Atlante — dossier unico per tutte le voci (25/12/2026, build `20261225-0200-at1`): IN TEST, in attesa di collaudo Apple reale e approvazione; NON completata; nessun deploy; R-001 APERTA.** Le ~6.349 voci dell'archivio esteso («Voce essenziale», es. Quicksilver) usano ora lo stesso dossier delle schede curate (sfondo tematico, ritratto privato modificabile su ogni voce, Nexus, percorsi, preferiti, raccolte, Miss Minutes, sezioni solo da dati presenti; nessun testo inventato). Omonimi segnalati e mai fusi; audit identità in `docs/consolidamento/a3_audit_identita.json`. ID, chiavi, XP/`eligible()`, ritratti e ponte Draft tattico invariati. Test `tests/a3_unif_test.py` 61/61 + guardie verdi; `a3_test`/`a5_ui_test` con fallimenti preesistenti identici su HEAD. Safari/iPad reali NON eseguiti. Report `docs/consolidamento/ATLANTE_DOSSIER_UNICO_REPORT.md`. Non dichiarare «completata».


**AT1.1 — Integrità del database (25/12/2026, build `20261225-0500-at11`): IN TEST, in attesa di collaudo reale e approvazione; NON completata; R-001 APERTA; nessun deploy.** Contaminazioni tra continuità corrette alla radice (stesso ID in più ondate): 68 varianti `var-*` documentata-fonte-singola (mai XP), 1 duplicato fuso, identità e ID invariati, omonimi disambiguati senza fusioni, Atlante/Miss Minutes/ponte ritratti Draft riallineati (9 combattenti riparati solo «conferma»). Ritratti, salvataggi, motore Draft 4.1.0, XP invariati. Test: at11 27/27 + regressioni verdi (Chromium emulato; Safari/iPad reali NON eseguiti). Piano di arricchimento senza espansione: `docs/consolidamento/AT11_PIANO_ARRICCHIMENTO.md`; report `docs/consolidamento/AT11_REPORT.md`. Non dichiarare «completata».

**AT1.2 — Arricchimento dei 120 combattenti + Atlante unico (25/12/2026, build `20261225-1000-at12`): IN TEST, in attesa di collaudo reale e approvazione; NON completata; R-001 APERTA; nessun deploy.** 120/120 combattenti abbinati a identità Terra-616 (5 create in `canon/w10_at12_identita.jsonl`, 3 agganciate a identità esistenti, 0 duplicati, registro ID append-only), dossier a sezioni (identità, biografia, poteri, affiliazioni, trasformazioni, apparizioni, incarnazione cinematografica separata, fonti) con stato di verifica per sezione: solo l identità è in parte «verificata» (51), il resto «documentata-fonte-singola» o non disponibile; archi narrativi non raccolti. Motore/statistiche/costi/kit/salvataggi Draft e ritratti personali invariati. Consolidamento: pulsante Atlante → nuova Home unica, rimossa la voce «Interfaccia classica (a70)», Archivi tematici e Cronologie nel menu Impostazioni, router tvaGo verso i nuovi dossier; codice classico NON rimosso (dipendenze residue: Cronologie/Universi/Catalogo, router arc/att). Guardia T0 G13 ammette solo bootstrap `tva-a3-boot` + 2 righe router. Test: `at12_test` 31/31, T0 79/0, d/d3/d4/a7/f13/a3_unif/at11/g110_map/db_ui/q2_freeze/e3_palette/f_arcade_csp exit 0, packaging 21. Safari/iPad reali NON eseguiti. Report `docs/consolidamento/AT12_REPORT.md`. Non dichiarare «completata».


**AT1.3 — Consolidamento finale (25/12/2026, build `20261225-1300-at13`): IN TEST, in attesa di collaudo reale e approvazione; NON completata; R-001 APERTA; nessun deploy.** Collegamento dossier separato dal ritratto per i 120 combattenti (schema `portrait_map/2`), cinque ID risolti (Vision, Rune King Thor, Agent Venom, Drax, Nova Rider) senza assegnare immagini di altre incarnazioni, deep link `#atl=<id>` dal Draft, correzione di ~40 fonti sbagliate di AT1.2, mappa delle dipendenze classiche: nessun percorso ordinario verso il vecchio archivio; moduli classici (Catalogo, Cronologie, Universi, Mappa, Potenza, Reliquiario) ancora ospitati nell'Atlante unico, codice non rimosso. Motore/statistiche/salvataggi/ritratti invariati. Test `tests/at13_test.py` 68/68 + guardie verdi. Safari/iPad reali e due account non eseguiti. Report `docs/consolidamento/AT13_REPORT.md`. Non dichiarare «completata».

**AT1.3 — audit strutturale, fase CENSIMENTO (25/12/2026, nessuna build, nessun dato modificato):** `tools/at13_censimento.py` (sola lettura) → `data/atlante/at13/censimento.json` + `docs/consolidamento/AT13_CENSIMENTO.md`. Duplicati, interpreti/personaggi, classificazione (Guardiani della Galassia), universo/affiliazione/luogo (`uni-tva-fuori-dal-tempo`), famiglie varianti/hub, Kang e ritratto condiviso He Who Remains (causa nell'archivio privato, non nei dati; Loki S2 NON aggiunto: manca la fonte). **Nessuna fusione ambigua applicata: in attesa di approvazione dell'utente.** Ritratti personali intatti; R-001 APERTA; nessun deploy; non dichiarare «completata».


**AT1.3b — Bonifica strutturale (25/12/2026, build `20261225-1500-at13b`): IN TEST, in attesa di collaudo reale e approvazione; NON completata; R-001 APERTA; nessun deploy.** Overlay additivo (`data/atlante/at13/overlay.json` → `tools/at13_applica.py` → `atlante2/data/at13.json`): 24 alias di ID verificati (Odin/Odino, RDJ→Dottor Destino, Guardiani della Galassia, 21 squadre id-/org-), riclassificazioni (6 squadre, 5 specie; falsi positivi Wolverine/Reed Richards/Super-Skrull/Avengers Compound protetti), hub Kang (Ravonna e Kangaroo esclusi) + 17 hub di famiglia senza XP, Loki S2 ep. 6 per He Who Remains (documentata da fonte singola), campi universo/affiliazione/luogo, natura delle apparizioni dove dichiarata, diagnostica ritratti duplicati con confronto (nessuna cancellazione automatica), correzioni iPhone. Dubbi lasciati separati: Psyklop, Inhumans, Children of the Vault, Kree, Skrull. ID, ritratti, XP, salvataggi, motore Draft invariati. Test `tests/at13b_test.py` 24/24 + guardie verdi. Report `docs/consolidamento/AT13B_REPORT.md`. Safari/iPad reali e due account non eseguiti. Non dichiarare «completata».


**AT1.3c — Verifiche finali pre-congelamento + caso di riferimento Spider-Man (25/12/2026, build `20261225-1800-at13c`): CANDIDATA AL CONGELAMENTO, in TEST, in attesa di collaudo reale e approvazione; NON completata; R-001 APERTA; nessun deploy, nessun costo.** Corretti difetti reali: 21 schede doppie alias+canonica nell'archivio Miss Minutes (solo dati, engine/gateway invariati), co-apparizioni del Nexus indicizzate per alias, raccolte che mostravano alias e canonica insieme (nessun dato salvato riscritto, nessuna ricompensa duplicata), Guardiani della Galassia con una sola apparizione (ora 058/059/084/107/110 derivate dai membri e dichiarate tali), locandine nelle righe delle apparizioni e fascia locandine che apre l'opera. Spider-Man: tre scissioni per continuita' (Eddie Brock SSU, Gwen Stacy Garfield-Verse, Norman Osborn YFNSM; ID storici, ritratti e preferiti preservati, nessun interprete inventato), 8 hub di famiglia senza XP, Symbiote = specie; identita' dubbie lasciate separate. Lacune segnalate e non inventate: Peter Insomniac/Ultimate, hub Kaine/Ben Reilly 616; 12 violazioni dell'invariante apparizioni-universo fuori dalla famiglia, solo documentate. Test: at13c 39/39; T0 79/0, censimento ok, f13 98/0, a7 110, d 70, d3 114, d4 110, a3_unif, at11, at12, at13, at13b, g110_map 14/0, db_ui, q2_freeze, e3_palette, f_arcade_csp, a5 46, packaging 21 (Chromium emulato; Safari/iPad reali, due account e locandine TMDB reali NON eseguiti). Report `docs/consolidamento/AT13C_REPORT.md`. Non dichiarare «completata».


**AT1.3d — ultima fase di consolidamento dell'Atlante (25/12/2026, build `20261225-1202-at13d`): CANDIDATA AL CONGELAMENTO, in TEST, in attesa di collaudo reale e approvazione; NON completata; R-001 APERTA; nessun deploy, nessun costo.** Identità Peter Parker Terra-616/1610 (verificate, Wikidata+Wikipedia+Marvel Database) e Terra-1048 Insomniac (documentata da fonti secondarie, mai XP) con nuovo universo `uni-earth-1048`; hub Scarlet Spider (Kaine + Ben Reilly) e Ben Reilly; 12 contaminazioni: 7 errori scissi (Hulk 040, Betty Ross 049, Bullseye 082, Elektra 065, Ciclope/Gambit/Magneto/Rogue 131 → X-Men '97) e 5 presenze ospite legittime dichiarate; apparizioni dei Guardiani dalla fonte diretta della squadra (9, nessuna dedotta); navigazione membro→hub. ID, ritratti, preferiti, raccolte, XP, salvataggi, motore Draft invariati. Test: at13d 47/47 + guardie verdi; a7 109/110 identico sul commit precedente (long task sotto carico, non causato da AT1.3d). Aspettative aggiornate: Osservatorio 80 nodi, identità canoniche 1983. Safari/iPad reali, due account, locandine TMDB reali NON eseguiti. Report `docs/consolidamento/AT13D_REPORT.md`. Non dichiarare «completata».


**AT1.3d.1 — congelamento tecnico autorizzato con correzione preliminare (25/12/2026, build `20261225-1400-at13d1`): CANDIDATA AL CONGELAMENTO, in TEST; approvazione definitiva subordinata al collaudo reale; NON completata; R-001 APERTA; nessun deploy, nessun costo.** `id-peter-parker-earth-616` = alias dell'ID storico canonico `id-spider-man-earth-616` (stesso individuo/continuità/QID Q79037; entrambi gli ID, ritratti, preferiti, progressi preservati, nessuna ricompensa duplicata); hub e archivio Miss Minutes riallineati. Lacune residue registrate (apparizioni Peter 616/1610/1048, interpreti, QID 1048, Kaine/Ben Reilly 1610) e **test prestazionale `a7` ancora APERTO** (109/110, long task identico sul commit precedente, causa non accertata). Nessuna ulteriore espansione dell'Atlante. Dopo questa correzione: riprendere G2.0 — Who Am I? Evolution. Report `docs/consolidamento/AT13D_REPORT.md`. Non dichiarare «completata».


**Who Am I? — G2.0 «Evolution» (25/12/2026, build `20261225-1500-g20`): IN TEST, in attesa di collaudo reale e approvazione; NON completata; R-001 APERTA; nessun deploy, nessun costo, nessun nuovo XP/PC.** Sei modalità (Libera, Giornaliera, Contro il tempo, Sopravvivenza, Multiverso, Tematiche), motore puro `arcade/who-am-i/wai/engine.js`, 767 casi dalle identità documentate dell'Atlante (`tools/wai_g20_build.py`, nessun indizio inventato), 13 famiglie Multiverso, ripresa partite (`tva-who-v2-*`), record `tva-who-daily-v1-*` mantenuto, ritratti privati letti solo alla rivelazione, link al dossier. Atlante/Draft/Quiz/Tessera/Friends invariati. Test: engine 29/29, UI 34/34 (CSP reale), guardie e suite Arcade verdi (Chromium emulato; Safari/iPad reali non eseguiti). Sostituiti crediti-aiuto e identikit (decisione utente); 6 storici esclusi; difficoltà sbilanciata verso il livello 4. Report `docs/arcade/g20/G20_REPORT.md`. Non dichiarare «completata».


**Secret Wars Draft — G1.11 «UX dello Scontro tattico» (25/12/2026, build `20261225-1900-g111`): IN TEST, in attesa di collaudo su iPhone/iPad reali e approvazione; NON approvata, NON completata; nessun deploy; R-001 APERTA.** Richiesta dopo il collaudo reale (Draft «poco intuitivo»): solo presentazione, motore 4.1.0/bilanciamento/costi/kit/salvataggi/backup invariati. Tattica 4.1 come modalità principale (hub Arcade → Scontro tattico; versioni precedenti in «Modalità classiche»); barra squadra sempre visibile (slot, budget residuo, posti liberi, massimo per il prossimo); scelte che renderebbero impossibile completare la squadra disattivate con il motivo (modulo puro `ux.js`, verificato a forza bruta); filtro «Solo acquistabili»; «Auto» e suggerimenti di sinergia; elenco compatto; dossier come pannello non modale con navigazione e azioni; reclutamento e battaglia compatti con riepilogo del round; tutorial interattivo facoltativo non registrato (`tva-dux-v1`, fuori dal backup). Test: g111_ux 9/9, g111_ui 47/47 + regressioni Draft/Arcade verdi (Chromium emulato; Safari/iPad reali NON eseguiti). Report `docs/arcade/g16/G111_REPORT.md`. Non dichiarare «completata».


**Who Am I? — G2.1 «Rifinitura» (25/12/2026, build `20261225-2100-g21`): IN TEST, in attesa di collaudo reale e approvazione; NON completata; R-001 APERTA; nessun deploy, nessun costo.** Ripristinati i sei storici (Spider-Man, Spider-Gwen, Drax, Elektra, Morbius, Kitty Pryde) con indizi documentati; 786 casi con difficolta' bilanciata (172/221/220/173), primo indizio vario, temi Guardiani 16 e Cosmiche 15 ampliati con 13 schede editoriali dichiarate non verificate, identikit facoltativo (costo 100 punti proposto, da confermare), nessuna ripetizione di personaggi in sessione, barra di risposta fissa su smartphone, tutorial breve isolato dai salvataggi. Sei modalita', chiavi `tva-who-v2-*`, record giornaliero, XP/PC, Atlante, Draft invariati. Test: wai_g20/g21 engine 29+31, UI 34+52, T0 79/0, censimento, f_arcade_csp, e3_palette, arcade ux/offline/hub, packaging 21 (Chromium emulato; Safari/iPad reali NON eseguiti). Report `docs/arcade/g20/G21_REPORT.md`. Non dichiarare «completata».


**Secret Wars Draft — G1.12 «Gameplay Evolution» (25/12/2026, build `20261225-2330-g112`): prototipo IN TEST, in attesa di collaudo umano e approvazione; NON approvata, NON completata; nessun deploy; R-001 APERTA.** Prototipo separato (`arcade/draft/tattico/g112.html`, regole `4.2-proto`, 12 combattenti pilota; 108 NON estesi; motore 4.1.0 e salvataggi intatti; riferimento tag `release/draft-g111-ref`): 4 mosse+Suprema+passivo per pilota, stili A/D/C/Carica con rapporti chiari, Energia, anteprima a intervalli che non rivela la CPU, 7 sinergie narrative, arena a carte. Correzioni iPhone G1.11 (banner «Riprendi», intestazione compatta, slot 1-2-3, sovrapposizioni costi/×). Test: g112_engine 161/161, g112_ui 73/73 (CSP reale, Chromium emulato), regressioni G1.10/G1.11/G17-19 verdi; simulazioni in `docs/arcade/g16/G112_SIM_RESULTS.json`. Safari/iPad reali NON eseguiti. Report `docs/arcade/g16/G112_REPORT.md`. Non dichiarare «completata».


**Secret Wars Draft — G1.12.1 «Reclutamento intuitivo e consolidamento 4.2» (25/12/2026, build `20261225-2359-g1121`): IN TEST, in attesa di collaudo su iPhone/iPad reali e approvazione; NON approvata, NON completata; nessun deploy, nessun costo; R-001 APERTA.** Dopo il collaudo positivo del combattimento G1.12 (selezione dei combattenti ancora confusa): reclutamento ripensato (squadra in vista con tre slot numerati e budget, fino a 3 consigli con motivo concreto ricavato dai kit, composizione automatica Potenza/Equilibrio/Sinergie che conserva i già scelti, catalogo completo con filtri richiudibili, motivo esplicito del blocco, scheda con «Con la tua squadra») e schermata di ordine di schieramento con spiegazione fedele al motore. **Correzioni obbligatorie del motore 4.2** dall'audit indipendente: (a) `startDuel()` ora a due fasi — la sinergia Spider-Man–Deadpool non viene più cancellata dal reset dell'altro lato, simmetria verificata con squadre invertite per tutte e 7 le sinergie (rosso→verde); (b) `preview()` separa danno, cure, scudi, DoT ed eliminazione (KO/ai punti) sommando gli eventi, non la differenza di PV. Solo i 12 pilota: **i 108 restanti NON estesi, in attesa di approvazione**; motore 4.1 (`combat.js`), salvataggi, ritratti privati, XP/PC e altre sezioni invariati; bilanciamento non ritoccato (simulazione rieseguita: Galactus 0,508→0,587 nelle squadre, da osservare). Test (Chromium emulato, NON Safari/iPad reali): g112_engine 174/174, g1121_recruit 26/26, g1121_ui 166/166 (320/390/430/iPad/desktop/wide, CSP reale), g112_ui 73/73, arcade draft3 97, hub 13, offline 10, ux 20, f_arcade_csp 0, e3_palette, T0 79/0, censimento ok. Report `docs/arcade/g16/G1121_REPORT.md`, anteprime `docs/arcade/g16/g1121/`. Non dichiarare «completata».

**Secret Wars Draft — G1.13 «Cinematic Evolution» (26/12/2026, build `20261226-0200-g113`): IN TEST, in attesa di collaudo umano e approvazione; NON approvata, NON completata; nessun deploy, nessun costo; R-001 APERTA.** Collaudo G1.12.1 positivo; esteso il motore 4.2 ai 120 combattenti (`arcade/draft/tattico/g113.html`, kit generati dai dati 4.1 approvati con `tools/g113/gen_kits.js`, 84 sinergie, potenza calibrata per simulazione, solo i costi ricalibrati su 12 combattenti, statistiche e ritratti intatti; i 12 pilota e `g112.html` invariati, riferimento `release/draft-g1121-ref`). Nuova schermata finale cinematografica (`g112/finale.js`: MVP con formula dichiarata, confronto squadre, 6 schede, momenti decisivi solo dal registro reale, analisi). **Non fatto:** integrazione nelle modalità principali (libero/draft/coppa/simulatore) con ripresa e salvataggi, battaglia cinematografica ampliata, Card System definitivo; criticità di bilanciamento aperte (Hulk, Strange, Thanos, Phoenix forti in 1c1). Test: g113_engine 1129/0, g113_finale 601/0, g113_ui 38/38, g112_engine 174, g1121_recruit 26, g112_ui 73, g1121_ui 166, T0 79/0, Arcade 97/13/10/20, packaging 21 (Chromium emulato; Safari/iPad reali NON eseguiti). Report `docs/arcade/g16/G113_REPORT.md`, simulazioni `G113_SIM_RESULTS.json`. Non dichiarare «completata».

**Secret Wars Draft — G1.13b «Completamento dell'integrazione + Cinematic» (26/12/2026, build `20261226-1200-g113b`): IN TEST, in attesa di collaudo umano (iPhone/iPad reali) e approvazione; NON approvata, NON completata; nessun deploy, nessun costo; R-001 APERTA.** Correzioni dell'audit (CPU 3v3 sull'intero roster di 120 con budget/incompatibilità, attribuzione dei danni delle Suprema simultanee, cronologia duello/round, sinergie d'ingresso solo all'ingresso reale); motore 4.2 integrato in Scontro libero, Draft tattico, Coppa Battleworld e Simulatore con archivio `tva-draft-tattico-v42` (registrazione univoca, ripresa partita, archivi corrotti/versioni future gestiti, backup additivo; archivi 4.1 e motore 4.1.0 intatti); parte cinematografica solo di presentazione (`g112/cine.js/css`: sfondi animati per scenario, sequenze VS/Suprema/K.O., cornici di classe, scia PV, suoni sintetici opzionali spenti di default, reduced-motion). Test: `g113b_test.js` 421/0 (con prova di discriminazione), `g113b_ui_test.py` 48/0, regressioni Draft/Arcade verdi; Chromium emulato, Safari/iPad reali NON eseguiti. Squilibri noti (Hulk, Galactus, Strange, Thanos, Capitan America) non modificati. Report `docs/arcade/g16/G113B_REPORT.md`. Non dichiarare «completata».

**Secret Wars Draft — G1.13b.1 «Consolidamento finale» (26/12/2026, build `20261226-1800-g113b1`): IN TEST, in attesa del collaudo definitivo dell'utente; NON approvata, NON completata; nessun deploy, nessun costo; R-001 APERTA.** Corretti i sei difetti dell'audit indipendente, senza toccare gameplay, roster, estetica né aggiungere funzionalità: (1) esito + RID + avanzamento Coppa in UN solo salvataggio (`done` dentro l'archivio `tva-draft-tattico-v42`, chiave `…-done` solo letta); (2) copie di sicurezza integrali in 3 slot, originale mai cancellato/sovrascritto se la copia fallisce (stato `protected`); (3) ripresa del Draft al turno del giocatore (`S.screen='draft'`); (4) «Continua la Coppa» dall'hub con scenario di rotazione e RID nuovo, «Riprendi l'incontro» se la partita a metà è di quella Coppa; (5) conferma esplicita prima di sostituire una partita in corso, anche per la Coppa; (6) firma su tutto il registro dei round + validazione strutturale (salvataggi G1.13b ancora leggibili). Test nuovi: `node tests/g113b1_test.js` 50/0 (rosso 33 sullo store precedente), `python3 tests/g113b1_ui_test.py` 35/0 (rosso sui punti 3–4 sul codice precedente); regressioni Draft/Arcade/T0/packaging verdi; `g113_ui_test` reso non flaky (sceglie solo mosse abilitate). Chromium emulato; Safari/iPad reali e due account NON eseguiti. Report `docs/arcade/g16/G113B1_REPORT.md`. Non dichiarare «completata».


**Secret Wars Draft — G1.13b.2 «Chiusura del percorso mpClear» (26/12/2026, build `20261226-2300-g113b2`): IN TEST, in attesa del collaudo reale e dell approvazione; NON approvata, NON completata; nessun deploy, nessun costo; R-001 APERTA.** Caso residuo dell audit sulla G1.13b.1: `mpClear()` poteva eliminare un salvataggio illeggibile la cui copia integrale era fallita (anche da `recordResult()`). Ora `mpClear(st, known)` rimuove un contenuto non valido solo dopo una copia verificata, altrimenti ritorna false con stato `protected` e originale intatto; un solo helper `clearMp()` in `arena.js` per i cinque chiamanti; avviso esplicito in menu. Nessuna funzionalità, estetica o bilanciamento modificati; motore, roster, salvataggi storici, produzione invariati. Test: `g113b1_test` 60/60 (5 rossi sullo store precedente), `g113b1_ui_test` 40/40 (2 rossi sul codice precedente), regressioni Draft/Arcade/T0/CSP/palette/packaging verdi (Chromium emulato; Safari/iPad reali e due account NON eseguiti). Preparata, NON eseguita, la checklist di congelamento tecnico del Draft 4.2 (`docs/arcade/g16/G113B2_CONGELAMENTO_CHECKLIST.md`), subordinata al collaudo reale e all approvazione; nessuna ulteriore fase del Draft aperta. Report `docs/arcade/g16/G113B2_REPORT.md`. Non dichiarare «completata».


**FE.1 — Global Refinement (26/12/2026, build `20261226-0155-fe1`, IN TEST, NON completata, R-001 APERTA, FE.2 NON avviata):** Who Am I? archiviato (nessun accesso pubblico; dati, statistiche e ricompense storiche conservati), Home e coerenza globale rifinite solo in presentazione; dipendenza «Agente sul Campo» (sigillo a 3 giochi) segnalata e non modificata. Dettagli in `docs/consolidamento/FE1_REPORT.md` e nel paragrafo FE.1 di `CLAUDE.md`.


**FE.2 — Atlante Final Evolution (26/12/2026, build `20261226-0400-fe2`): IN TEST, in attesa di collaudo Apple reale e approvazione; NON completata; R-001 APERTA; nessun deploy, nessun costo; FE.3/FE.4 NON avviare senza autorizzazione.** Sigillo 3 «Agente sul Campo» = 5 completamenti + 2 giochi diversi (approvato dall'utente; sigilli già ottenuti e ricompense storiche preservati, 0 XP nuovi). Atlante: dossier a tutta larghezza su iPad/desktop, azioni ordinate, niente ID tecnici, Nexus senza pillole sovrapposte, segnaposto ricerca iPhone; Timeline con avanzamento per sezione (sola lettura); Miss Minutes con argomento contestuale al dossier (gateway/motore invariati). Skill integrate: solo le 3 di FE.2. Test: fe2 28/28, T0 79/0, d 70, d3 114, d4 110, a7 exit 0 (problema long task non riprodotto, non dichiarato risolto), m3 20/0, packaging 21/21; Chromium emulato, Safari/iPad reali non eseguiti. Report `docs/consolidamento/FE2_REPORT.md`. Non dichiarare «completata».


**FE.3 — TVA Arcade Cinematic Edition (26/12/2026, build `20261226-1200-fe3`): IN TEST, in attesa di collaudo Apple reale e approvazione; NON completata; R-001 APERTA; nessun deploy, nessun costo; FE.4 NON avviare.** Base fe2 `6520a90`. Solo presentazione: carte premium e arena del Draft (120 combattenti e proto 12), VS/Suprema/K.O./finale cinematografici, audio sintetico originale spento di default, Quiz con tensione del timer/palco boss/celebrazione risultati, hub Arcade rinnovato; corretto un difetto preesistente del finale (titolo/MVP compressi). Motori, roster, kit, costi, `quiz2/core.js`, `missioni2/core.js`, salvataggi, XP/PC e Ruota INVARIATI (impronte SHA-256 in `tests/fe3_protected_sha256.json`). Test: `python3 tests/fe3_test.py` 40/0 + guardie Draft/Arcade/Quiz/T0/CSP/packaging verdi (Chromium emulato; Safari/iPad reali, audio reale, fps, tema chiaro e 2560 NON verificati). ZIP `NETLIFY_TEST_20261226-1200-fe3.zip` 14,35 MB. Report `docs/consolidamento/FE3_REPORT.md`. Non dichiarare «completata».


**FE.4 — TVA Premium Identity & Evolution (26/12/2026, build `20261226-1500-fe4`): IN TEST, in attesa di collaudo Apple reale e approvazione; NON completata; R-001 APERTA; nessun deploy, nessun costo; FE.5 NON avviare.** Tessera con cornici per grado e Targa Prestigio (`tessera2/fe4.js`, file congelati intatti), cruscotto carriera e regole richiudibili nelle Missioni (`missioni2/fe4.js`), restyling Friends (`friends3/fe4.css`). Nessuna modifica a XP, PC, ranghi, ricompense, Rune, salvataggi, autenticazione, regole FC, palette. `tests/fe4_test.py` 43/43 + guardie verdi (Chromium emulato; Safari/iPad/due account reali e tema chiaro NON verificati). Report `docs/consolidamento/FE4_REPORT.md`. Non dichiarare «completata».
