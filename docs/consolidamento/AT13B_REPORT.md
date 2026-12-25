# AT1.3b — Bonifica strutturale dell'Atlante (build `20261225-1500-at13b`)

Stato: **IN TEST, in attesa di collaudo reale e approvazione; NON completata; R-001 APERTA; nessun deploy.** Solo `test/tva-archives`, 0 €.

## Metodo
Livello **overlay additivo**: sorgente `data/atlante/at13/overlay.json` → `python3 tools/at13_applica.py --scrivi` → `atlante2/data/at13.json` (caricato da `a3.js` dopo l'indice). Nessun ID, dato generato, ritratto o salvataggio viene riscritto; gli ID storici restano validi come **alias** (`IDX.redirect`, già usato da `a5.js` per contare un'identità una volta sola). Verifica del generatore: `python3 tools/at13_applica.py --verifica`.

## Decisioni dell'utente applicate
1. **Fusioni** (24 alias, ognuna verificata: stessa continuità, stesso nome normalizzato, tipo coerente con descrizione/QID; mai su solo nome, traduzione o QID): Odin → Odino (MCU); correzione RDJ/Dottor Destino → `id-doctor-doom` (l'interprete resta sul personaggio, non è più un personaggio); Guardiani della Galassia (curata + org MCU → scheda unica «Guardiani della Galassia (MCU)»); 21 coppie `id-`/`org-` della stessa squadra (Nova Corps, Dora Milaje, Wrecking Crew, New Warriors, Invaders, …). Le sezioni e le apparizioni dell'alias confluiscono nel canonico («Altre schede unificate»). Omonimi, titolari di mantelli e incarnazioni diverse restano distinti (Black Knight, Ghost Rider, White Tiger, Sentry, Nova, Hawkeye, …).
   - **Lasciate separate per dubbio** (da decidere): Psyklop (personaggio vs specie), Inhumans (specie vs org), Children of the Vault, Kree (QID diversi), Skrull.
2. **Classificazione**: 6 squadre curate → Organizzazioni (Vendicatori Costa Ovest/Segreti/Nuovi/Uncanny, Howling Commandos, Legion of the Unliving); 5 specie → «Specie e civiltà» (Skrull, Asgardian, Chitauri, Kree, Inhumans). **Falsi positivi esclusi e protetti da test**: Wolverine X-Men '97, Reed Richards (Illuminati), Super-Skrull, Avengers Compound.
3. **Kang / He Who Remains**: hub `hubf-kang` con ruoli per incarnazione (He Who Remains, Kang il Conquistatore, Victor Timely, Nathaniel Richards, Immortus, Iron Lad, Kang Terra-616); **Ravonna e Kangaroo esclusi** (dichiarati nell'hub). Aggiunta a He Who Remains l'apparizione **Loki S2 ep. 6 «Glorioso proposito»**, indicata dall'utente e riscontrata in una fonte secondaria: stato «documentata da fonte singola», nessun dettaglio aggiuntivo inventato.
4. **Ritratti**: nessuna cancellazione/sovrascrittura. Ritratto salvato su un ID storico mostrato **in sola lettura** sul canonico. Nuova **Diagnostica duplicati** nel gestore ritratti (`tvaRit.duplicati/diagnostica`): gruppi di identità con la stessa immagine (stessa scena o stesso file), confronto affiancato, comando esplicito «Rimuovi da questa identità» a doppia conferma con «Annulla». Causa del ritratto condiviso He Who Remains/Kang: sta nell'archivio privato del dispositivo (nei dati non esistono candidati condivisi); la diagnostica lo mostra sul dispositivo dell'utente.
5. **Struttura**: campi distinti *Universo di provenienza / Affiliazione / Luogo narrativo* per i cinque ID che usavano `uni-tva-fuori-dal-tempo` come universo (il luogo non è un universo; l'ID universo resta per non alterare Osservatorio/progressione). Hub di famiglia generati dalle famiglie di varianti documentate (≥3 membri, omonimie nella stessa continuità escluse): 17 + Kang. **Gli hub nuovi non assegnano XP** (a5 non li conta). Natura delle apparizioni (annunciata / cameo-scena nei titoli / archivio) dichiarata dove l'etichetta della fonte lo permette; per le altre resta «da verificare», nessuna deduzione.
6. **Interfaccia (iPhone)**: filtri a scorrimento con dissolvenza e margine finale (nessun elemento più tagliato), intestazione dossier compatta (azioni su griglia a 2 colonne), badge distinti, navigazione rapida tra varianti (`.d-vsw`), singolare/plurale corretto. Nomi italiani uniformati solo dove il dato esiste (Odino, Dottor Destino, Guardiani della Galassia); gli originali restano nella ricerca. Un'uniformazione estesa richiede traduzioni documentate: non inventate.

## Progressione e salvataggi
`eligible()` esclude gli alias (un'identità conta una volta); i preferiti salvati su un alias valgono per il canonico (nessuna riscrittura finché l'utente non agisce); ricompense già ottenute mai revocate; nessuna ricompensa duplicata (XP chiavi idempotenti). Motore Draft, statistiche, registro ID append-only e catalogo Q2 invariati.

## Verifiche eseguite (Chromium emulato; Safari/iPad reali NON eseguiti)
`tests/at13b_test.py` 24/24 (nuovo) · `at13_test`, `at12_test`, `at11_test`, `a3_unif_test`, `d_test`, `d3_test`, `d4_test`, `a7_test`, `g110_map_test`, `db_ui_test`, `q2_freeze_test`, `e3_palette_test`, `f_arcade_csp_test` exit 0 · `f13_open_test` 98/0 · T0 79/0 + censimento OK · `a5_test.js` 46/0 · packaging 21 ok.

## Limiti e riserve
- Collegamenti del Nexus: i nodi seguono gli alias (relazioni ridotte a una per coppia/tipo); Miss Minutes (archivio) e Osservatorio non sono stati riscritti: leggono gli ID attraverso `IDX.redirect`; verifica reale da fare.
- Raccolte che contengono un alias e il canonico possono mostrare entrambe le voci (nessuna riscrittura dei dati).
- Casi dubbi sopra elencati; Loki S2 ep. 6 da confermare con fonte primaria; interprete di He Who Remains non aggiunto (fuori richiesta).
- Collaudo Apple reale e due account: non eseguiti.
