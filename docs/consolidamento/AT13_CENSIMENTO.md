# AT1.3 — Censimento strutturale dell'Atlante (SOLA LETTURA)

Generato da `python3 tools/at13_censimento.py --scrivi` → `data/atlante/at13/censimento.json`. **Nessuna fusione, riclassificazione o modifica di dati è stata applicata.** Nessun ritratto personale è stato letto né toccato (l'archivio privato non è accessibile dal repository). Build `20261225-1300-at13` invariata.

Perimetro: 315 identità curate, 6670 voci del database, 2857 entità confrontate; hub esistenti 3, mantelli 2.

## 1. Duplicati (traduzioni, alias, nomi alternativi)

Gruppi: {'A-stesso-wikidata': 1, 'A-stesso-nome-stesso-universo': 58, 'B-stesso-wikidata-universi-diversi': 16, 'C-omonimi-universi-diversi': 261}. Il confronto normalizza i nomi (traduzioni IT→EN, articoli, parentesi) e usa Wikidata; **un nome uguale non basta per fondere**: omonimi e varianti restano separati.

**Classe A – stesso Wikidata/stesso nome e stesso universo (candidati alla fusione o riclassificazione)** — richiede il tuo OK per ogni sottogruppo:
- *Stessa entità con prefisso di tipo diverso* (`id-`/`org-`/`sp-`/`cos-`), es. `id-nova-corps` ↔ `org-nova-corps`, `id-dora-milaje` ↔ `org-dora-milaje`, `id-kree` ↔ `sp-kree`, `cos-celestials` ↔ `org-celestials`: duplicati di **classificazione** (stessa cosa registrata come personaggio e come organizzazione/specie). Proposta: una sola voce canonica (organizzazione/specie), l'altra come alias/redirect.
- *Stesso nome ma persone diverse* (NON da fondere): `id-black-knight-q…` (più cavalieri), `id-ghost-rider-earth-616` / Danny Ketch / Johnny Blaze, `id-white-tiger-q…`, `id-sentry-*`. Il nome comune non implica identità: restano voci distinte, collegate da un hub di nome.
- *Traduzioni*: `id-whizzer` ↔ «Trottola», `id-wraith` ↔ «Spettro», `id-gladiator` ↔ «Gladiatore», `id-conan` ↔ `id-conan-the-barbarian`, `id-stranger` ↔ «Straniero»: alias di una sola identità (da confermare uno per uno).

**Casi richiesti dall'utente:**
- **Odin / Odino**: `id-odino` (curata, MCU) e `id-odin` (database, MCU, Q24046126) sono la stessa identità MCU → proposta: fusione con canonica = `id-odino`, `id-odin` come alias; `id-odin-earth-616` resta separata (Terra-616) e confluisce nell'hub.
- **Robert Downey Jr. / Dottor Destino**: `id-robert-downey-jr-dottor-destino` fonde interprete e personaggio. Proposta: ritirarla come voce-personaggio, assegnare l'interprete come attore (scheda interprete) del personaggio **Doctor Doom (MCU)** `id-doctor-doom`; alias dell'ID vecchio → `id-doctor-doom`. Il ritratto personale eventualmente salvato sul vecchio ID va **migrato (copiato)** sul canonico solo se questo non ne ha uno, mai sovrascritto.
- **Guardiani della Galassia**: oggi `id-guardiani-della-galassia` è tipizzata come personaggio (MCU) mentre esistono `org-guardians-of-the-galaxy` (MCU) e due voci Terra-616. Proposta: un'unica **squadra** (organizzazione) per continuità, con componenti e apparizioni documentate dalle fonti presenti (nessun dato inventato), e hub di squadra che le collega.

**Classe B – stesso Wikidata in universi diversi** (verifica: variante legittima oppure errore di attribuzione):
- Q1841525: id-thaddeus-ross-mcu, id-thunderbolt-ross-earth-616
- Q28432946: id-robbie-reyes-earth-616, id-robbie-reyes-ghost-rider
- Q96379736: id-gorr, id-gorr-the-god-butcher-earth-616
- Q24050117: cos-bruce-banner-earth-69413, id-hulk
- Q2651308: id-illyana-rasputin-magik, id-magik-earth-616
- Q1872439: id-laura-x-23, id-x-23-earth-616
- Q840291: id-magneto, id-magneto-earth-616
- Q2092660: id-miguel-o-hara-spider-man-2099, id-spider-man-2099-earth-616
- Q106706981: id-mobius, id-mobius-m-mobius-earth-616
- Q638476: id-rocket, id-rocket-raccoon-earth-616
- Q431862: id-sabretooth, id-sabretooth-earth-616
- Q568267: id-viper, id-viper-earth-616
- Q1150975: id-ben-urich, var-ben-urich-daredevil-elektra-verse
- Q43073416: id-diamondback, var-diamondback-mcu
- Q2731643: id-new-warriors, var-new-warriors-marvel-animation-universe-2006-2017
- Q546340: id-thunderbird, var-thunderbird-the-gifted-verse

**Classe C – omonimi in universi diversi (NON fondere)**: 261 gruppi; di questi 10 hanno più ID anche *nello stesso universo* (candidati intra-universo, esaminare uno per uno):
- n:guardians of the galaxy: earth-199999-mcu: id-guardiani-della-galassia, org-guardians-of-the-galaxy; earth-616: id-guardians-of-the-galaxy-earth-616, id-guardians-of-the-galaxy-earth-616-q6653327
- n:groot: earth-199999-mcu: id-groot-originale, id-groot-successore
- n:nick fury: earth-616: id-nick-fury-earth-616, id-nick-fury-earth-616-q7880226
- n:odin: earth-199999-mcu: id-odin, id-odino
- n:viper: earth-616: id-viper-earth-616, id-viper-earth-616-q3560542
- n:psylocke: earth-616: id-betsy-braddock, id-psylocke
- n:diamondback: earth-616: id-diamondback, id-diamondback-q2555973
- n:mimo: earth-616: id-mimic, id-mockingbird
- n:new warriors: earth-616: id-new-warriors, org-new-warriors
- n:thunderbird: earth-616: id-thunderbird, id-thunderbird-q3874075

## 2. Interpreti vs personaggi

- `id-kevin-bacon-se-stesso` «Kevin Bacon (se stesso)» — nome-uguale-a-un-interprete
- `id-robert-downey-jr-dottor-destino` «Robert Downey Jr./Dottor Destino» — nome-composto-attore/personaggio
- `id-sebastian-shaw` «Sebastian Shaw» — nome-uguale-a-un-interprete
- `id-sebastian-shaw-earth-616` «Sebastian Shaw» — nome-uguale-a-un-interprete
- Placeholder `att-*` (tipo «x», 979 attori nel database) non sono personaggi: devono restare schede interprete, mai conteggiate come personaggi. Le due voci «Sebastian Shaw» sono omonime: il personaggio coincide col nome dell'attore (Kevin Bacon, Fox-Verse) → da distinguere con la sola scheda interprete.

## 3. Classificazione (squadre, organizzazioni, specie, entità)

37 voci tipizzate come personaggio hanno nome da squadra/organizzazione/specie; **16 sono casi sicuri**:
- `id-guardiani-della-galassia` → squadra/organizzazione (sicuro)
- `id-wolverine-x-men-97` → squadra/organizzazione (sicuro)
- `id-reed-richards-illuminati` → squadra/organizzazione (sicuro)
- `id-agents-of-atlas` → squadra/organizzazione (da verificare)
- `id-west-coast-avengers` → squadra/organizzazione (sicuro)
- `id-wrecking-crew` → squadra/organizzazione (da verificare)
- `id-new-warriors` → squadra/organizzazione (da verificare)
- `id-nova-corps` → squadra/organizzazione (da verificare)
- `id-secret-avengers` → squadra/organizzazione (sicuro)
- `id-skrull` → specie (da verificare)
- `id-super-skrull` → specie (da verificare)
- `id-the-new-avengers` → squadra/organizzazione (sicuro)
- `id-uncanny-avengers` → squadra/organizzazione (sicuro)
- `org-avengers` → squadra/organizzazione (sicuro)
- `luo-avengers-compound` → squadra/organizzazione (sicuro)
- `org-x-men` → squadra/organizzazione (sicuro)
- `org-defenders` → squadra/organizzazione (sicuro)
- `org-illuminati` → squadra/organizzazione (sicuro)
- `org-thunderbolts` → squadra/organizzazione (sicuro)
- `org-hydra` → squadra/organizzazione (da verificare)
- `org-tva-time-variance-authority` → squadra/organizzazione (da verificare)
- `id-asgardian` → specie (da verificare)
- `id-bob-agent-of-hydra` → squadra/organizzazione (da verificare)
- `id-chitauri` → specie (da verificare)
- `id-dora-milaje` → squadra/organizzazione (da verificare)
- `id-elders-of-the-universe` → squadra/organizzazione (da verificare)
- `id-faiza-hussain` → squadra/organizzazione (da verificare)
- `id-great-lakes-avengers` → squadra/organizzazione (sicuro)
- `id-howling-commandos` → squadra/organizzazione (sicuro)
- `id-hydra-buyer` → squadra/organizzazione (da verificare)
- `id-inhumans` → specie (sicuro)
- `id-invaders` → squadra/organizzazione (da verificare)
- `id-iron-legion` → squadra/organizzazione (da verificare)
- `id-kree` → specie (da verificare)
- `id-legion` → squadra/organizzazione (da verificare)
- `id-legion-of-the-unliving` → squadra/organizzazione (da verificare)
- `id-madame-hydra` → squadra/organizzazione (da verificare)
- Errori evidenti da correggere insieme: `luo-avengers-compound` (luogo, non squadra: falso positivo), `id-wolverine-x-men-97` e `id-reed-richards-illuminati` (persone con affiliazione nel nome → restano personaggi, l'affiliazione va nel campo affiliazioni), `id-bob-agent-of-hydra`, `id-faiza-hussain`, `id-hydra-buyer`, `id-madame-hydra` (personaggi: falsi positivi).

## 4. Universo vs affiliazione vs luogo narrativo

`uni-tva-fuori-dal-tempo` è dichiarato in `universi.json` «Luogo narrativo (non un universo)», ma è usato come `universo` da: `id-ravonna-renslayer`, `id-he-who-remains`, `id-mobius`, `id-sylvie`, `id-victor-timely-variante-kang`. Proposta: tre campi distinti — **universo/continuità di provenienza** (es. Sacred Timeline/MCU), **affiliazione** (es. TVA), **luogo narrativo** (Cittadella alla Fine del Tempo, sede TVA) — senza inventare: dove la fonte non indica l'universo si scrive «da verificare».

## 5. Famiglie di varianti e hub di identità

245 nomi di personaggio compaiono in ≥2 universi; solo 3 hub esistono (`senza_hub`: 241). Prime famiglie: dormammu (14), fandral (14), heimdall (14), volstagg (14), janet van dyne (13), elektra natchios (13), michael morbius (13), zabu (13), brock rumlow (13), hogun (13), leonard samson (13), ronan (13), doop (9), johann schmidt (8), cameron hodge (7). Proposta: hub di identità per le famiglie con ≥2 ID curati o verificati; le famiglie solo-database (omonimi non verificati) restano semplici raggruppamenti per nome senza hub.

**Famiglia Kang** (9 voci rilevate): `id-ravonna-renslayer` (tva-fuori-dal-tempo, LUOGO); `id-he-who-remains` (tva-fuori-dal-tempo, LUOGO); `id-kang-il-conquistatore` (earth-199999-mcu); `id-victor-timely-variante-kang` (tva-fuori-dal-tempo, LUOGO); `id-nathaniel-richards` (earth-616); `id-immortus` (earth-616); `id-iron-lad` (earth-616); `id-kang-the-conqueror-earth-616` (earth-616); `id-kangaroo` (earth-616)
- He Who Remains, Victor Timely e Ravonna hanno `universo = TVA fuori dal tempo` (luogo, non universo). Immortus/Iron Lad/Nathaniel Richards/Kang Terra-616 sono la continuità fumetti, **non** le versioni MCU.
- **Ritratto condiviso He Who Remains / Kang**: nei dati del repository i due ID non condividono alcuna immagine candidata (0/60) e il codice non ha alcun ripiego tra varianti (`paintRit` usa l'ID esatto). Quindi la causa è nell'archivio privato del tuo dispositivo: lo stesso ritratto è stato salvato su entrambi gli ID (editor con «Usa comunque» sulla stessa scena, oppure import). Non è visibile dal repository: propongo una **diagnostica in sola lettura** nel gestore ritratti che elenchi i ritratti identici su ID diversi (stessa scena/stessa immagine) senza cancellare nulla, e che permetta di scegliere tu quale ID tenere.
- **Loki S2 per He Who Remains**: le apparizioni curate sono solo «095» (Loki S1); nei dati raccolti non c'è alcuna fonte che documenti He Who Remains in Loki S2. **Non lo aggiungo senza fonte**; se ce l'hai (episodio e natura: effettiva, cameo, filmato d'archivio) la inserisco come «documentata-fonte-singola». Victor Timely ha già «112» (Loki S2).

## 6. Apparizioni

Nelle liste «continuità narrativa» del database: {'effettiva': 1604, 'cameo': 66, 'annunciata': 11}. Le voci annunciate (es. «unreleased») e i cameo/filmati d'archivio oggi sono mescolati alle apparizioni effettive nello stesso elenco; la distinzione effettiva / annunciata / cameo / variante è deducibile dal testo della fonte ma **non è un campo strutturato**. Proposta: aggiungere un campo `natura` calcolato dall'etichetta della fonte (mai dedotto da noi), mostrare le sezioni separate nel dossier e non attribuire a un'incarnazione le apparizioni dell'altra (le liste «alternativi» già esistono). Esempi: `{'id': 'luo-carter-residence', 'voce': 'Avengers: Doomsday (unreleased)'}`.

## 7. Sicurezza dei ritratti e dei dati

- Ritratti privati: IndexedDB `tva-atlante-ritratti`, chiave = ID identità. Ogni fusione usa **alias/redirect**: il vecchio ID resta risolvibile e il suo ritratto viene copiato nel canonico **solo se vuoto**; mai cancellazione né sovrascrittura; in caso di conflitto (due ritratti diversi) si mantengono entrambi e li presento a te.
- Progressi/preferiti/raccolte/XP: chiavi per ID → i redirect devono essere letti in A5/preferiti/raccolte/Draft bridge; il registro ID resta append-only; ricompense mai revocate.
- Draft: `portrait_map.json` e `at12_bridge.json` vengono rigenerati dagli stessi redirect; motore, statistiche e salvataggi invariati.

## 8. Piano dopo la tua approvazione

1. Fusioni classe A approvate (con elenco puntuale), alias e migrazione ritratti. 2. Squadra Guardiani + riclassificazioni sicure + RDJ/Destino + Odino. 3. Campi universo / affiliazione / luogo; correzione He Who Remains/Victor Timely/Ravonna. 4. Hub di identità per le famiglie confermate (Kang incluso). 5. Natura delle apparizioni. 6. UI: filtri su iPhone, intestazione dossier compatta, navigazione identità↔varianti. 7. Verifica Miss Minutes, Nexus, Osservatorio, Draft; test nuovi; ZIP.

**Decisioni che servono da te:** (a) approvare le classi A elencate (o escluderne); (b) conferma squadra Guardiani e riclassificazioni «sicure»; (c) fonte per Loki S2; (d) diagnostica ritratti duplicati; (e) conferma dei tre campi universo/affiliazione/luogo.
