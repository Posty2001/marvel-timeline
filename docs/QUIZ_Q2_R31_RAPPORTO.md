# Quiz Marvel 2.0 — Q2 · R31 (07/12/2026) — Espansione qualitativa e blocco documentale

**IN TEST. Q2 NON completata. Q3 NON avviata. Nessun deploy. Nessun «verificata» nuovo.** Punto di partenza: `4fc7b05`.

## Correzioni agli errori di R30 (audit indipendente)
- **Promozioni**: il rapporto R30 indicava 21; le promozioni effettivamente applicate sono **49** (41+8, indicata→documentata, confermato su shard `041bc28` vs `4fc7b05`: indicata 399→350). Registro esatto con passo, permalink e stato prima/dopo: `r31/r31_promozioni_applicate.tsv` (49/49 passi presenti alla lettera nelle pagine acquisite). I candidati (`r30_candidati_lettura.tsv`, `r29_candidati_giudizi.tsv`) sono file separati e non sono promozioni.
- **Metriche R30 riconciliate**: 213 nuove = MCU 126, FUM 35, SPI 17, XMN 17, ALT 14, SER 2, ANI 2; difficoltà 2:149, 3:61, 4:3 (il «2:151/215» del rapporto era una versione precedente al ritiro di 2 duplicati). La somma degli stati «3.722» era il conteggio di concetti (`concetti.json`), non delle domande: gli stati sulle domande attive sommano 3.771 (documentata 3.345, indicata 350, verificata 73, catalogo 3).
- **Cast/regia R30**: 105 cast + 25 regia = 130/213 (61%): sospesa la generazione di questo tipo (R31: 0 nuove).
- **Pilota certificazione**: il registro R30 elencava 100 chiavi ma alcune non erano state importate; rigenerato su domande realmente attive (R30+R29): `r31/r31_fatti_candidati.tsv` (100 fatti con 1° e 2° permalink, 1° e 2° passo letterale, giudizio di indipendenza). Esito invariato: **0 verificati**.
- **6 passaggi riesaminati**: le pagine sostenevano i fatti, ma il passo registrato era troppo breve. Passi ampliati (letterali) per `im1-fury-iniziativa` («Avenger Initiative»), `vn3-strickland` (Area 51), `vn3-codex` (Xenophage/prigione), `wo-howlett` (1845), `mw-constance` (Amazzonia 1973). `jim83-titolo`: la domanda chiedeva più di quanto provi il solo titolo → riformulata sul titolo. Riesame di 4 promozioni deboli (`hel-padre`, `legion-genitori`, `ironmonger`, `ddf-actor`): passi sostituiti con frasi complete.

## Attività R31
1. Lint: 5 spiegazioni povere e 13 alternative sproporzionate corrette (`revisioni.tsv`); residuo 1+1 su nuove domande, da rivedere.
2. Difficoltà (scala del motore 1–4; il livello 5 **non esiste** nel motore e non è stato introdotto): 1:15,9% 2:45,2% 3:37,6% 4:1,3%. Nessuna quota forzata. 51 domande cast riclassificate per posizione nel cast. Segnalazioni in `r31/difficolta_audit.tsv`. Il lotto R31 è concentrato su livello 3 (80/107): non è una distribuzione 20/25/30/25 e va riequilibrato.
3. Tipologia vs universo: `q2.mezzo` (film/serie/anim/fumetto/trasv) separa già la tipologia dal gruppo del motore; le serie Disney+ risultano «serie TV» pur nel gruppo MCU (611 serie TV, di cui 188 MCU). Tabella `r31/tipologia_universo.tsv`. Categorie del motore invariate.
4. Terzo lotto: **107 nuove domande su 300** (Fumetti 36/100, Animazione 27/35, X-Men 16/30, Spider-Man 8/40, Altre produzioni 18/30, Serie TV 0/50, MCU 2/15), tutte lore con passo letterale (schede personaggio Marvel Database, Wikipedia fumetti, trame). Quote NON forzate: le pagine acquisite non coprono le serie TV e Spider-Man con la stessa ricchezza; servono nuove acquisizioni.
5. Cast/regia nel lotto: 0%.
6. Difficoltà del lotto: L1 2, L2 24, L3 80, L4 1 (non artificiali ma sbilanciate).
7. Registro fonti primarie: `r31/r31_fonti_primarie_necessarie.tsv` (100 fatti: documento/albo, fatto, riferimento ufficiale solo se letto: 2 link reali alla serie GCD di Fantastic Four presenti nelle pagine acquisite).
8. Blocco: marvel.com e comics.org 403; le opere non sono consultabili dalla sandbox. Protocollo invariato, nessun aggiramento.
9. Riconciliazione (`r31/riconciliazione.tsv`): emessi/attive/ritirate R27 3.648/3.371/277; R28 invariato; R29 +193 emesse, −5 ritirate (rapporto R29: 194/4/190 → netto reale +188); R30 +213 emesse, −1 ritirata (netto +212 = 3.559→3.771); R31 +107 emesse.
10. Metriche e duplicati: `r31/metriche.json`; similarità vedi sotto.

## Metriche finali
Domande attive **3.878** (+107), documentata 3.452, verificata 73, indicata 350, catalogo 3 (somma 3.878). Tipologia: film 2.869, serie TV 611, animazione 234, fumetto 134, trasversale 30.

## Residui
Nessuna fonte primaria accessibile; lotto sotto quota (serie TV, Spider-Man, MCU); difficoltà 4 quasi assente; livello 5 non disponibile nel motore; copertura per dimensione incompleta.
