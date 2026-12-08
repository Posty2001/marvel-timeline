# Quiz Marvel 2.0 — Q6 «Carriera e Ricompense»: piano unico di progettazione

**Stato (08/12/2026):** SOLO PROGETTAZIONE. Nessun codice Q6 scritto. In attesa di revisione e approvazione.
**Checkpoint:** commit `c85c0af` + `042aa7f`, build `20261208-2000-q5` (Q5 chiusa operativamente dall'utente, con riserve — v. §8). Branch `test/tva-archives`. Produzione ferma, 0 €.
**Dopo l'approvazione:** un unico macro-intervento cumulativo → audit indipendente → collaudo finale. Q7 non avviare.

Convenzione: **[DEC]** = decisione già presa dall'utente (non si reinventa) · **[PROP]** = proposta di questo piano da approvare · **[DATO]** = misura fatta sul repository per questo piano.

---

## 1. Requisiti originali recuperati

Fonti consultate: `QUIZ_MARVEL_2_0_Q0_PROGETTO.md` (§0.2, §0.3, §8, §10, tabella R01–R31), `CLAUDE.md`, `MASTER_ROADMAP.md`, piani/report Q1–Q5.

| ID | Requisito | Fonte | Stato | Trattamento in Q6 |
|---|---|---|---|---|
| R03 | Nessun XP diretto/indiretto nuovo; **PC (Punti Carriera) separati dall'XP TVA** | Q0 R03, D7 | [DEC] | invariato: nessuna scrittura su XP, Tessera, ranghi |
| D6 | Gradi interni del Quiz, **chiaramente distinti dai ranghi Tessera**; nessuna duplicazione di identità/progressione generale | Q0 D6 | [DEC] | «Grado Quiz» ≠ «rango»; nessun nome uguale a Tessera/Missioni (§3.5) |
| R17/D7 | Carriera a **8 gradi in PC**; formula: concetto nuovo Principiante +1 / Intermedia +2 / Esperto +3 / Leggenda +4 · errore realmente consolidato +2 · primo completamento livello +5 · ripetizione di concetti padroneggiati 0 PC | Q0 §0.2 | [DEC] (valori «preliminari», da misurare) | implementata come da §3 |
| D7 bonus | Per **ciascuna delle 9 Prove**: primo superamento +25 · primo oro +15 · prima vittoria Leggenda +30 (max 9×70 = **630 PC**), registro permanente `pv:*`, una sola volta per chiave | Q0 §0.2 | [DEC] confermati | §3.2 |
| D7 soglie | Soglie indicative **0/100/250/500/850/1.500/2.500/4.000**; raddoppio indiscriminato NON approvato; **Onnisciente** con requisiti qualitativi (da definire in Q6) | Q0 §0.2 | [DEC] indicative | §3.4 + simulazione sul motore reale |
| D7 aperti | Definizione di «concetto padroneggiato» e «errore realmente consolidato»; regole di deduplica (unità = concetto) | Q0 §0.3 | da definire in Q6 | §3.3 [PROP] |
| Anti-farming | PC una sola volta per concetto e per livello/prova (registro permanente idempotente), **nessun tetto giornaliero rigido**, ripetizioni = 0 PC | Q0 §10 | [DEC] | §3.6 |
| R18 | **60 nuovi trofei** (12 conoscenza / 8 precisione / 10 campagna / 9 specializzazioni / 6 combo / 5 prove / 5 duelli / 5 esplorazione), solo titoli/trofei/medaglie estetiche, **nessun XP**; elenco nominale da approvare prima dell'implementazione | Q0 R18, §8 | [DEC] struttura; elenco non scritto in Q0 | §4 [PROP] |
| Q4 | I **10 trofei «Campagna»** si assegnano anche retroattivamente dai marcatori `cp:<livello>`; nessuna ricompensa con nome in Q4 | Q4 piano D-Q4-3, report | [DEC] | §4.3, §6 |
| Q5 | Prove Supreme: 0 PC/XP/ricompense in Q5; marcatori `pv:<boss>|pass|gold|legend` (`-1` = non ricostruibile, `rt:1` = retroattivo) | Q5 piano/report | [DEC] | §3.2, §6 |
| R19 | **Maestria per categoria**, registro errori con ripetizione spaziata locale | Q0 R19, Q3 | [DEC]; dati raccolti da Q3 (`mem`) | §5 |
| R25 | Titoli di prestigio coordinati con i ranghi Tessera | Q0 R25 | [DEC] | §3.5 |
| Q1.1 | Protezione delle ricompense permanenti «da garantire in Q6» | Q1.1 report, CLAUDE.md | residuo registrato | §7 |
| Compatibilità | Tessera (ranghi/XP), Missioni/Evolution, Atlas, Rankings/Friends: nessuna modifica | CLAUDE.md, Q3–Q5 | [DEC] | §7.5 |

Non esiste alcuna regola approvata su: nomi degli 8 gradi, requisiti qualitativi di Onnisciente, elenco nominale dei 60 trofei, PC retroattivi per marcatori `cp:`/`pv:`. Sono le uniche vere decisioni mancanti (§11).

---

## 2. Censimento delle funzionalità esistenti

### 2.1 Cosa esiste oggi (verificato nel codice)

| Area | Dato / funzione | Dove | Note per Q6 |
|---|---|---|---|
| Stato legacy | `tvaquiz-lab-v1`: `stats` (games, wins, answered, correct, bestCombo, byCat{c,a}, byDiff, byT, bestByMode, hist, ords, spins, dailyDone, bossWins, levelsCleared), `seen{id:{n,l}}`, `wrong{id}`, `skill`, `campaign{levels{stars,best,plays,first},bosses{…}}`, `duels{…}`, `unlocked`, `equipped` | `quiz/index.html` `freshState` | fonte canonica legacy: **mai riscritta dal nucleo v2** |
| Realizzazioni | `ACH` (9 + 8 «Esperto: <categoria>» = 17), titoli dei 9 mondi, medaglie boss/Leggenda, 8 medaglie segrete | `ACH`, `REWARDS` | **preservati**; i nuovi trofei non li duplicano |
| Registro v2 | `tvaquiz-v2`: `hist` (storico dettagliato), `agg` (mensile), `led` (permanente: `cp:<livello>`, `pv:<boss>|pass|gold|legend`), `mem` (modificabile: `sr:<concetto>` scatole 1–6, `ma:<categoria>` = [corrette, tentate, ts]) | `quiz2/core.js` (protetto) | `led` cresce soltanto; unione commutativa/idempotente |
| Allenamento 2.0 (Q3) | `sr:` aggiornato **solo** in Allenamento/ripasso; `ma:<cat>` aggiornato a **ogni** risposta idonea | `quiz2/engine2.js` `q3answer` | dati reali di apprendimento dal rilascio Q3 |
| Marcatori Q4/Q5 | `cp:` (primo completamento livello), `pv:` (pass/gold/legend), `reconcileMarkers()` | `quiz/index.html` | base della retroattività dimostrabile |
| Modalità idonee/escluse | idonee: sfida, categoria, misto, allenamento, ruota, duello, cpu, campagna, rapida, ascesa; escluse: giornaliera, boss, sopravvivenza, ripasso; minimo 10 domande | `quiz2/core.js` `ELIGIBLE_MODES`, `EXCLUDED_MODES`, `MIN_Q` | riuso identico per i PC da concetti |
| API nucleo | `grant` (una-tantum idempotente), `raise`, `remember` (mem), `award(items)`, `load`, `has`, `status`, `protect`/`merge`, `validate` | `quiz2/core.js` | **sufficienti** (§7.4) |
| Carriera / PC / trofei nuovi | **non esistono** (nessun codice, nessuna chiave) | — | tutto da creare |
| Maestria | statistiche per categoria `byCat` (legacy, cumulative) e `ma:` (da Q3); nessuna schermata «Maestria» | `quiz/index.html` statistiche | §5 |
| Raccordi | segnali Quiz→Missioni in `missioni2/segnali.js` (whitelist D4); Rankings/Friends leggono i duelli legacy (hash golden) | — | Q6 non li tocca |

### 2.2 Dati di apprendimento realmente disponibili (limiti)

- **Per concetto prima di Q3: nessun esito.** Il legacy conserva `seen` (conteggio e ultimo istante di *visualizzazione*) e `wrong` (stato corrente, cancellato alla risposta esatta): non permette di sapere quali concetti furono risposti correttamente né quali furono sbagliati in passato.
- **Per categoria:** `byCat` (cumulativo, tutta la storia) e `ma:` (dal rilascio Q3).
- **Per concetto da Q3:** solo `sr:` e solo per Allenamento/ripasso.
- **Concetti del catalogo [DATO]:** negli shard Q2 sono 4.791 concetti-domanda (ogni `tag` distinto; tutte le chiavi sono sicure per il registro: 0 su 5.348 fuori norma, ≤ 90 caratteri) + 557 profili a indizi (non domande, 0 PC). Somma dei PC «nuovo concetto» sui 4.791: **11.517** (media 2,40; difficoltà 1×591, 2×1.934, 3×2.006, 4×260; euristica non forzata). I concetti legacy si aggiungono (non misurati qui).

---

## 3. Economia completa dei PC

### 3.1 Principio strutturale (garanzia anti-duplicato)
Il totale PC **non è un contatore salvato**: è **derivato** dalla somma di voci permanenti del registro, ciascuna con chiave unica. Rieseguire un calcolo, importare, ripristinare, aprire da due dispositivi o ripartire non può creare un secondo accredito per lo stesso risultato: la chiave esiste già (`grant` → «già registrata»). Nessun «+N» è mai scritto due volte; nessun ricalcolo può far scendere il totale (il registro cresce soltanto).

### 3.2 Fonti di PC (valori [DEC], invariati)

| Fonte | PC | Chiave permanente | Quando |
|---|---|---|---|
| Nuovo concetto, risposta **corretta**, difficoltà della domanda servita: Principiante / Intermedia / Esperto / Leggenda | +1 / +2 / +3 / +4 | `pc:n|<concetto>` (valore = PC, numero 1–4) | una sola volta per concetto, per sempre; solo partite idonee |
| Errore realmente consolidato (§3.3) | +2 | `pc:e|<concetto>` | una sola volta per concetto |
| Primo completamento di un livello Campagna | +5 | marcatore **esistente** `cp:<livello>` (nessuna chiave nuova) | una volta per livello (90 livelli → max 450) |
| Prova Supreme: primo superamento | +25 | marcatore esistente `pv:<boss>|pass` | una volta per Prova |
| Prova Supreme: primo oro | +15 | `pv:<boss>|gold` | una volta per Prova |
| Prova Supreme: prima vittoria Leggenda (≥ 85) | +30 | `pv:<boss>|legend` | una volta per Prova (9×70 = 630 max) |

Nessuna altra fonte. **0 PC** da: ripetizioni di concetti già accreditati (qualunque variante/formato dello stesso `tag`), Giornaliera, Sopravvivenza, ripasso, partite < 10 domande, medaglie, trofei, ricompense legacy, replay di livelli/Prove, risposte errate. **Nessun XP TVA** in nessun punto.

`concetto` = il `tag` della domanda (fallback `id`), la stessa unità già usata dal motore per evitare ripetizioni. Una funzione di chiave sicura (iniettiva: il `tag` così com'è se conforme, altrimenti slug + hash) è verificata su tutto il pool: 0 collisioni, 0 chiavi non valide (test T-KEY).

### 3.3 Definizioni (da approvare — [PROP], derivano da Q0 §10)
- **Concetto nuovo:** primo concetto con risposta corretta in una partita idonea; l'accredito dipende dalla difficoltà della domanda servita in quel momento (non cambia mai dopo).
- **Concetto padroneggiato:** concetto già accreditato **e** risposto correttamente in un *giorno successivo* a quello dell'accredito. Effetti: nessun PC aggiuntivo; conta per Maestria e per i requisiti di Onnisciente. (La ripetizione di un concetto accreditato rende comunque 0 PC.)
- **Errore realmente consolidato:** concetto per cui è stato registrato almeno un errore e poi una risposta corretta in un *giorno successivo all'ultimo errore* → +2 una sola volta. Richiede un **registro errori nuovo**: oggi l'errore per concetto non è conservato (`wrong` si cancella alla risposta esatta e `sr:` esiste solo in Allenamento). Dal rilascio Q6 ogni risposta errata in modalità idonea scrive `er:<concetto>` in `mem` (stato modificabile, ultima scrittura vince). **Nessun errore passato è ricostruibile → nessun accredito retroattivo di questo tipo.**
- Il giorno è il giorno locale del dispositivo (l'orologio non crea PC: non è mai un fattore di accredito, solo un confronto «giorno successivo»; manipolarlo permette al più di anticipare un +2 già meritato, mai di duplicarlo).

### 3.4 Gradi e soglie
8 gradi [DEC]; soglie indicative [DEC] **0 / 100 / 250 / 500 / 850 / 1.500 / 2.500 / 4.000 PC**, tenute come costanti configurabili e **ricalibrate dalla simulazione sul motore reale** (sostituisce l'ipotesi «75 % di concetti nuovi» di Q0 con il tasso misurato; strumento `tools/quiz_q6_sim.js`, 0 €). Le soglie non diventano definitive senza l'esito della simulazione mostrato nel report; il raddoppio indiscriminato resta escluso.

Raggiungibilità [DATO]: i soli concetti Q2 valgono ~11.517 PC; 4.000 PC = ~35 % di quel potenziale (più 1.080 PC deterministici da livelli e Prove) → raggiungibile senza esaurire il pool; per questo Onnisciente ha requisiti qualitativi e non solo di volume.

**Onnisciente — requisiti qualitativi [PROP]:** ≥ 4.000 PC **e** tutti i 90 livelli completati **e** le 9 Prove superate **e** in ciascuna delle 8 categorie della Ruota almeno 25 concetti padroneggiati con precisione ≥ 75 % su ≥ 50 risposte (dati `ma:`/`pc:`, da Q6 in poi; i valori sono parametri di configurazione).

### 3.5 Nomi dei gradi e coordinamento con Tessera/Missioni (D6/R25) — [PROP]
Esclusi tutti i nomi già usati da Tessera (Recluta, Analista Junior/TVA, Agente Junior/Specializzato, Cacciatore di Varianti, Veterano del Multiverso, Quasi Leggendario) e da Missioni (Custode delle Stagioni, Veterano delle Incursioni, Signore delle Linee Temporali, Eterno del Multiverso). Mostrati sempre come **«Grado Quiz»** con i PC, mai come «rango» né «livello».

| Grado | PC | Nome proposto |
|---|---|---|
| 1 | 0 | Iniziato del Multiverso *(Q0)* |
| 2 | 100 | Apprendista dell'Archivio |
| 3 | 250 | Custode della Conoscenza *(Q0; differisce da «Custode delle Stagioni»)* |
| 4 | 500 | Ricercatore dell'Archivio |
| 5 | 850 | Maestro del Multiverso *(Q0)* |
| 6 | 1.500 | Erudito Marvel |
| 7 | 2.500 | Enciclopedia Vivente *(Q0)* |
| 8 | 4.000 | Onnisciente *(Q0; + requisiti qualitativi)* |

I gradi non scrivono nulla in Tessera/Missioni/Rankings; nessun nuovo titolo equipaggiabile in Tessera senza richiesta esplicita.

### 3.6 Valutazione dei rischi di abuso

| Vettore | Esito | Protezione |
|---|---|---|
| Ripetere lo stesso concetto / variante / formato | 0 PC | chiave per concetto |
| Abbandonare e rigiocare partite | nessun beneficio | accredito per chiave, non per partita; partite < 10 domande escluse |
| Due dispositivi, import, ripristino, riavvio | nessun doppio accredito | unione idempotente del registro; totale derivato |
| Replay di livelli/Prove | 0 PC | `cp:`/`pv:` una sola volta |
| Falsi positivi «nuovo» per fallimento di scrittura | nessuna perdita né duplicato | se `award` fallisce il concetto resta non accreditato e si accredita al prossimo incontro (retry naturale); stato di errore dichiarato (`status()`) |
| Duplicati semantici in catalogo (stesso fatto con `tag` diversi) | **rischio residuo** (doppio accredito di un fatto) | audit di similarità Q2 già eseguito; manutenzione incrementale A1–A5; dichiarato, non risolto |
| Manomissione locale (DevTools) | fuori ambito | app locale a costo 0; nessun valore economico; dichiarato |
| Duelli (domande condivise) | concetto una volta | stessa chiave |

---

## 4. Catalogo dei trofei e condizioni — [PROP] da approvare

Regole comuni [DEC]: nessun XP, nessun PC; ricompensa **estetica** (trofeo/titolo/medaglia); registro permanente `tr:<id>` = `{ts, rt?}` una sola volta, mai revocato; una condizione si valuta **solo da dati esistenti e misurabili**. Colonna **Retro**: **R** = dimostrabile da dati già registrati (assegnato una volta alla riconciliazione, `rt:1`, nessun istante inventato → `ts:0`); **N** = solo da partite successive al rilascio Q6. Le soglie sono parametri di configurazione. Nomi sobri, nessun termine di Tessera.

### 4.1 Conoscenza (12)
| Id | Nome | Condizione | Retro |
|---|---|---|---|
| K01–K04 | «Archivista Attento / Metodico / Instancabile / Monumentale» (250 / 500 / 1.000 / 2.500 risposte esatte) | risposte esatte cumulative | R (`stats.correct`) |
| K05–K08 | «Primo Centinaio / Cinquecento / Mille / Duemilacinquecento Concetti» | concetti accreditati 100 / 500 / 1.000 / 2.500 | N |
| K09 | Palato Fine | 100 risposte esatte a domande Esperto | R (`byDiff[3]`) |
| K10 | Prova di Leggenda | 50 risposte esatte a domande Leggenda | R (`byDiff[4]`) |
| K11 | Panorama | ≥ 25 concetti accreditati in ciascuna delle 8 categorie | N |
| K12 | Memoria Lunga | 50 concetti padroneggiati | N |

### 4.2 Precisione (8)
| Id | Nome | Condizione | Retro |
|---|---|---|---|
| P01–P03 | Dieci su Dieci (1 / 5 / 25) | partite idonee ≥ 10 domande concluse senza errori | R nei limiti dello storico `hist` migrato |
| P04–P05 | Mira Costante (500 / 2.000) | precisione ≥ 90 % su 500 / 2.000 risposte cumulative | R (`stats.answered/correct`) |
| P06 | Ascesa Pulita | Ascesa (20) senza errori | N |
| P07 | Resistenza Perfetta | Sopravvivenza 30/30 senza perdere vite | N |
| P08 | Leggenda Impeccabile | partita idonea ≥ 10 con tutte le domande Leggenda esatte | N |

### 4.3 Campagna (10) — assegnazione retroattiva già decisa (Q4)
| Id | Nome | Condizione | Retro |
|---|---|---|---|
| C01 | Primo Varco | 1 livello completato | R (`cp:`) |
| C02 | Dieci Varchi | 10 livelli | R |
| C03 | Venticinque Varchi | 25 livelli | R |
| C04 | Percorso Principale | 45 livelli principali | R |
| C05 | Sentieri Nascosti | 45 livelli facoltativi | R |
| C06 | Campagna 90 | tutti i 90 livelli | R |
| C07 | Primo Mondo Conquistato | tutti i livelli di un mondo (10) | R |
| C08 | Nove Mondi | tutti e 9 i mondi | R |
| C09 | Cento Stelle | 100 stelle (su 270) | R (`campaign.levels[].stars`) |
| C10 | Firmamento Completo | 270 stelle | R |

### 4.4 Specializzazioni (9)
**S01–S08 «Specialista <categoria>»** (MCU, Fumetti, Spider-Man, X-Men, Avengers e cosmico, Multiverso, Non-MCU, Animazione): ≥ 50 concetti accreditati nella categoria **e** precisione ≥ 80 % su ≥ 100 risposte nella categoria (`ma:`+`pc:`) — **N**; la parte «risposte» ha base legacy (`byCat`) ma i concetti no, quindi nessuna retroattività. **S09 «Poliedrico»:** 8 specializzazioni ottenute — **N**.

### 4.5 Combo (6)
| Id | Nome | Condizione | Retro |
|---|---|---|---|
| B01–B04 | Serie di 15 / 20 / 30 / 50 | miglior combo | R (`bestCombo`) |
| B05 | Ruota Fortunata | 50 giri della Ruota | R (`spins`) |
| B06 | Rapida Impeccabile | Rapida da 30 senza errori | N |

### 4.6 Prove (5)
| Id | Nome | Condizione | Retro |
|---|---|---|---|
| V01 | Prima Prova | 1 Prova superata | R (`pv:pass`) |
| V02 | Cinque Prove | 5 Prove superate | R |
| V03 | Nove Prove | 9 Prove superate | R |
| V04 | Prima Leggenda | 1 `pv:legend` | R (solo se Leggenda ≥ 85 dimostrata) |
| V05 | Collezione d'Oro | 9 `pv:gold` | R (solo dove l'oro è dimostrato; `-1` ⇒ non assegnato) |

### 4.7 Duelli (5)
D01–D03 «Sfidante» (1 / 10 / 25 duelli giocati, da `duels[].played`) — **R**, sola lettura, **hash golden dei duelli Friends invariati**. D04 «Avversario Superato» (vittoria su CPU livello 3) e D05 «Maestro dei Duelli» (livello 4) — **N** (il livello CPU non è nello storico).

### 4.8 Esplorazione (5)
E01 «Esploratore» (5 modalità diverse, da `hist`) — R; E02 «Cartografo» (≥ 1 risposta in tutte le 8 categorie, `byCat`) — R; E03 «Poliglotta» (6 formati diversi) — N; E04 «Ripetizione Dilazionata» (10 concetti in scatola ≥ 4) — N; E05 «Costanza» (7 giorni distinti con partita idonea) — R nei limiti dello storico.

**Totale 60.** Trofeo e grado non si influenzano: i trofei non danno PC.

---

## 5. Maestria e statistiche

### 5.1 Principio
Si mostra **solo ciò che si può misurare**; ogni cifra riporta la sua base («dati dal rilascio Q3», «dal rilascio Q6», «tutta la storia»); nessuna «percentuale di preparazione» composita. Dove manca il dato: «Non disponibile prima di …».

### 5.2 Scheda per categoria (8 categorie della Ruota)
| Elemento | Base reale | Stato mostrato |
|---|---|---|
| Precisione storica | `byCat` legacy (corrette/tentate, tutta la storia) | cifra se tentate ≥ 20, altrimenti «campione insufficiente (n)» |
| Precisione recente | `ma:<cat>` (da Q3) | idem, con data di avvio |
| Copertura concetti | concetti accreditati nella categoria ÷ concetti idonei del catalogo con le impostazioni correnti (spoiler incluse) | disponibile **dal rilascio Q6**; prima: «da Q6 in poi» |
| Concetti consolidati | `sr:` scatola ≥ 4 (solo Allenamento) | cifra + nota «solo da Allenamento» |
| Da ripassare oggi | `sr:` scadute | cifra |
| Categoria non esplorata | nessuna risposta in `byCat` | «Non ancora esplorata» (nessun 0 %) |

### 5.3 Registro errori
Elenco dei concetti con errore aperto (`er:`) e di quelli consolidati; pulsante «Ripassa» che avvia il ripasso già esistente (modalità `ripasso`, esclusa dai PC). Solo lettura delle voci, nessuna modifica dei dati legacy.

### 5.4 Statistiche personali
Riuso di quanto esiste (partite, risposte, precisione, miglior combo, `bestByMode`, tempi per modalità) + PC totali e **scomposizione per fonte** (concetti / errori consolidati / livelli / Prove / da attività passata). Nessun confronto con altri utenti (Rankings fuori ambito).

---

## 6. Regole di retroattività

Principio: **si recupera solo ciò che è dimostrabile da dati già registrati; mai istanti, punteggi, modalità o esiti inventati**.

| Dato storico | Retro? | Regola |
|---|---|---|
| `cp:<livello>` (con `rt:1` se ricostruito da stelle ≥ 1) | sì | +5 PC una volta per livello; `ts` = istante noto oppure 0 |
| `pv:<boss>|pass` | sì | +25 se presente; |
| `pv:<boss>|gold` | sì **solo se** `-1` non presente (oro dimostrato) | +15 |
| `pv:<boss>|legend` | sì **solo se** Leggenda ≥ 85 dimostrata | +30; il flag legacy `legendDefeated` (≥ 70) non basta e non si tocca |
| Concetti già visti/risposti prima di Q6 | **no** | impossibile dimostrare la risposta esatta e la difficoltà; nessun PC retroattivo |
| Errori passati | **no** | non conservati |
| Trofei con colonna **R** (§4) | sì | assegnati alla riconciliazione, `rt:1`, `ts:0` se ignoto |
| Trofei con colonna **N** | no | solo da partite nuove |
| Ricompense legacy (titoli, medaglie, ACH) | mai convertite | restano com'erano; nessuna revoca |

**Idempotenza:** la riconciliazione retroattiva scrive solo chiavi mancanti (`grant`), poi verifica la presenza di ognuna (§8.B). Ripeterla non scrive nulla. I PC retroattivi sono un sottoinsieme *già derivato* da marcatori esistenti: vedi decisione D-Q6-2 (se negata, i marcatori `rt:1` valgono 0 PC e il resto del piano è invariato).

---

## 7. Strategia di persistenza e protezione dai duplicati

### 7.1 Chiavi (tutte additive; nessuna rinominata)
| Chiave | Registro | Contenuto |
|---|---|---|
| `pc:n|<concetto>` | `led` | numero 1–4 (PC del concetto) |
| `pc:e|<concetto>` | `led` | `{ts}` oppure 2 |
| `tr:<id>` | `led` | `{ts, rt?}` |
| `er:<concetto>` | `mem` | `[errori, giorno ultimo errore, ts]` |
| `cp:` / `pv:` | `led` | **esistenti, invariate** |
| `sr:` / `ma:` | `mem` | **esistenti, invariate** |

Prefissi nel formato `^[a-z]{1,6}:[A-Za-z0-9_.|\-]{1,100}$` accettato dal nucleo; valori entro i limiti di `ledVal`/`memVal`. Totale PC, grado, avanzamento = **derivati in lettura** (mai salvati).

### 7.2 Compatibilità
Salvataggi Q1–Q5 invariati e letti così come sono; un backup senza le nuove chiavi resta valido (campi additivi). Backup, import, ripristino e sync usano già `quizV2` (`protect`/`merge` = unione senza perdite): un ripristino di un backup più vecchio **non riduce** il registro (unione) e per `mem` vince l'ultima scrittura per `ts`. Capacità: ~5,5 mila voci `pc:n|` ≈ 0,3 MB, entro il tetto di 3 MiB del nucleo; da rimisurare con `tools/quiz_q11_sim_capacita.js` esteso.

### 7.3 Dati incompleti, corrotti, offline
Registro corrotto → recupero esistente (`tvaquiz-v2-corrupt` conservato) e stato di errore dichiarato: la Carriera mostra «Dati non verificabili» e **non** presenta cifre come registrate. Tutto avviene in locale: nessuna rete, funziona offline. Mai ripristini cloud su dati reali nei test; dati sintetici.

### 7.4 Il nucleo protetto basta? — **Sì, nessuna modifica a `quiz2/core.js`**
Operazioni necessarie e API esistenti: accredito una-tantum idempotente → `grant`/`award`; stato modificabile → `remember`/`award({mem})`; verifica indipendente → `load` + `has`; stato di salute → `status()` e evento `tva:quiz2-status`; fusione → `protect`. Il totale derivato non richiede nuove API. Se durante l'implementazione emergesse una necessità sul nucleo, **si fermerà il lavoro e si documenterà** la richiesta di approvazione, senza modificarlo.
Modifiche previste **fuori dal nucleo** (moduli non protetti): `quiz2/engine2.js` (aggancio additivo in `q3answer`: accredito PC e registro errori), nuovo `quiz2/carriera.js` (calcolo puro, Node-testabile), `quiz2/carriera-ui.js/.css` (lazy), righe additive minime in `quiz/index.html` (§8) e `sw.js` solo per il precache dei nuovi file.

### 7.5 Compatibilità con gli altri sistemi
Tessera, Missioni, Evolution, Atlas, Rankings/Friends: nessuna lettura/scrittura nuova; nessun nuovo segnale in `missioni2/segnali.js`; nessun XP; `tvaRankInfo` non toccato; Ruota, Q2, Q3, Campagna 90 e Prove invariati (guardie di congelamento). Dipendenza già registrata: soglie di «Agente sul Campo» (Time Crisis/Multiverse Escape) restano da rivedere in Arcade.

---

## 8. Soluzione alle due riserve tecniche di Q5 (prerequisiti, **prima** di qualunque PC/trofeo)

### 8.A Capienza delle Prove — garanzia sulla partita realmente avviata
**Causa radice [DATO]:** `trialCapacity()` prova 8 semi-sonda fissi (`cap|<boss>|<n>`) e consente l'avvio se almeno uno costruisce i 3 atti; ma `startBoss()` usa `newGame()`, che estrae un seme casuale diverso e, **prima** di sapere se gli atti si costruiscono, esegue `ST.game = g; save()`. Un seme reale può quindi fallire anche quando le sonde riescono; oggi `buildAct(g,0)` fallito azzera `ST.game`, ma gli atti 1–2 vengono costruiti pigramente dopo e un fallimento a metà partita lascia la Prova bloccata. Misura Q5: 306/324 configurazioni pienamente costruibili sulle sonde (`docs/quiz5/capienza_prove.tsv`).

**Soluzione — «prepara e poi conferma» ([PROP], additiva):**
1. `trialPrepare(wid, opts)` crea un gioco **distaccato** (stesso contenuto di `newGame` ma senza `ST.game`, `save()`, `gid`, tentativi o record).
2. Parte da un seme casuale `s₀` e prova fino a K = 24 semi deterministici `s₀, s₀+1, …`: per ciascuno costruisce **tutti e 3 gli atti** con `buildAct` (che dipende solo da seme, variante, Leggenda/senza tempo, profili usati e filtri correnti: non dai risultati degli atti precedenti).
3. Al primo seme con 3 atti costruiti: `ST.game = g` con **seme e atti già pronti** (`acts[i].ch`), un solo `save()`. Il gioco che si gioca è quello verificato: nessuna costruzione successiva può fallire, e riprendere la partita dopo un riavvio dà gli stessi atti.
4. Nessun seme valido: restituisce `{ok:false, reason, provati}` **senza alcun effetto** (ST, tentativi, record e ricompense identici a prima).
5. `trialCapacity()` resta come **indicatore preventivo** per la schermata (etichettato «stima»); non è più la garanzia.
6. Giochi già in corso creati prima di Q6 (costruzione pigra): se un atto non si costruisce, la Prova è dichiarata «non proseguibile», chiusa **senza consumare tentativi né alterare record**, con messaggio che indica come cambiare le impostazioni.
Costo atteso: pochi ms; da misurare (mediana su 3 esecuzioni) e dimensione di `ST.game` prima/dopo (limite da rispettare).

**Test (T-A):** (a) 9 boss × 3 modalità spoiler × Leggenda/senza tempo × 200 partenze reali con seme casuale: ogni partenza `ok` ha 3 atti costruiti e giocabili fino in fondo; (b) caso avverso: sonde riuscite ma seme reale forzato (CFG.random iniettato) non costruibile → `trialPrepare` riprova con il seme successivo o rifiuta; (c) rifiuto = snapshot profondo di `ST`, tentativi e `led` **identici**; (d) riavvio a metà Prova → stessi atti; (e) gioco legacy pigro con atto non costruibile → chiusura senza tentativi consumati; (f) nessuna scrittura nel registro v2 durante la preparazione.

### 8.B Riconciliazione dei marcatori — mai «ok» senza verifica
**Causa radice [DATO]:** `cpHasAll()` restituisce `null` quando non c'è verifica indipendente; `reconcileMarkers()` tratta `null` come nessuna chiave mancante e dichiara `ok` (`_cpDone = true`) sulla sola base di `res.ok && res.saved`, cioè sull'esito del *writer* stesso.

**Soluzione ([PROP]):**
- Nuovo stato **`non-verificabile`** per «scrittura dichiarata riuscita ma nessuna verifica indipendente». `ok` è raggiungibile **solo** se la verifica (`tvaQuiz2.load()` + `has` per ogni chiave attesa, o `CFG.q5verify`) risponde positivamente. `_cpDone` resta `false` in ogni altro stato; i tentativi sono limitati (come oggi `q2note`, max 5 per sessione) con ripresa a `init()`, evento `storage` su `tvaquiz-v2` e ripristino/import.
- `cpHasAll` distingue «tutte presenti» / «mancanti: [..]» / «non verificabile» (non più `null` ambiguo); un'eccezione durante la verifica = `non-verificabile`, mai «presenti».
- La stessa funzione di riconciliazione è estesa ai trofei retroattivi e ai PC (stessa macchina a stati). La UI della Carriera non mostra mai cifre come «registrate» se lo stato non è `ok` (mostra «da verificare»).

**Matrice di test (T-B), tutti con registro reale del nucleo in memoria:**
| # | Caso | Atteso |
|---|---|---|
| B1 | Successo | stato `ok`, `missing = 0`, `_cpDone` true; seconda esecuzione = 0 scritture |
| B2 | Errore di scrittura (`ok:false`) | `errore`, nessun `ok`, ritenta al prossimo evento |
| B3 | Scrittura non salvata (`saved:false`) | `errore` |
| B4 | Verifica non disponibile (`load/has` assenti o eccezione) | **`non-verificabile`**, `_cpDone` false, mai `ok` |
| B5 | Verifica parziale | `incompleto` con conteggio delle mancanti |
| B6 | Ripristino di un backup (più vecchio e più nuovo) | registro mai ridotto; riconciliazione rieseguita; stato finale `ok`; nessun doppio accredito |
| B7 | Import/merge ripetuto due volte | idempotente (0 scritture alla seconda) |
| B8 | Riavvio (nuova istanza sullo stesso storage) | stato ricalcolato; `ok` solo dopo verifica; 0 nuove scritture |
| B9 | Registro corrotto | `errore`/recupero, originale conservato, nessuna cifra «registrata» |
| B10 | Offline | identico (tutto locale) |

---

## 9. Piano unico di implementazione (un solo macro-intervento cumulativo)

| Fase | Contenuto | Guardie/test |
|---|---|---|
| P0 | §8.A `trialPrepare` + §8.B stato `non-verificabile` **per primi**, con T-A/T-B verdi prima di procedere | `q5_core_test`, `q5_ui_test`, nuovi T-A/T-B |
| P1 | `quiz2/carriera.js` (puro): chiave sicura, derivazione PC, gradi, valutatore trofei, Maestria; configurazione di soglie/parametri | test Node: unità, proprietà (idempotenza, commutatività dell'unione), T-KEY su tutto il pool |
| P2 | Aggancio additivo in `quiz2/engine2.js` `q3answer`: accredito concetti (solo modalità idonee, ≥ 10 domande), registro errori `er:` | test con registro reale: nessun doppio accredito, esclusioni, fallimento di `award` |
| P3 | Riconciliazione retroattiva (marcatori + trofei R) con la macchina a stati §8.B | matrice T-B estesa, T-RETRO (idempotenza, dati non dimostrabili ⇒ nulla) |
| P4 | Simulazione: `tools/quiz_q6_sim.js` sul motore reale → tasso reale di concetti nuovi e tempi per grado | tabella nel report (sostituisce l'ipotesi del 75 %) |
| P5 | UI «La mia Carriera» (lazy `carriera-ui`): Grado e PC con scomposizione, Trofei (60, filtri, condizione e stato), Maestria (8 schede), Registro errori; stati vuoti/errore/«da verificare»; iPhone, iPad, riduzione movimento | TVA Design System: baseline prima/dopo, rubrica a 10 criteri, contrasto AA; nessuna nuova direzione artistica |
| P6 | Regressioni pertinenti (Q1–Q5, congelamento Q2, offline a freddo, packaging), report, roadmap/CLAUDE.md, ZIP con Release Packaging System | v. §10 |

Fuori ambito: Q7 (design Quiz), Friends/Rankings, XP, Ruota, nuove modalità, ridisegni globali, Arena 2.0, Squadre Marvel.

---

## 10. Criteri di accettazione

1. **PC:** nessun accredito duplicato in nessuno scenario (stessa partita, due dispositivi, import, ripristino, riavvio): verificato con registro reale del nucleo.
2. Nessuna scrittura su XP TVA, Tessera, Missioni, Evolution, Atlas; guardie `tessera_t0_test`, censimento, `q2_freeze_test`, `m2_guard_test` verdi.
3. Il totale PC coincide con la somma derivata delle voci; non scende mai; un backup senza le nuove chiavi si importa senza errori.
4. Retroattività: solo da dati dimostrabili; con dati non dimostrabili il risultato è «nulla», non un valore inventato; 2 riconciliazioni consecutive = 0 scritture.
5. T-A e T-B (§8) tutti verdi, prima del resto.
6. T-KEY: 0 chiavi non valide e 0 collisioni sull'intero pool.
7. 60 trofei approvati implementati con condizione visibile, base dati dichiarata (R/N) e nessun XP/PC.
8. Maestria: ogni cifra con base e data; categorie senza dati = «Non ancora esplorata»; nessuna percentuale composita.
9. Stati di errore/«da verificare» mai mascherati; nessuna cifra «registrata» se la verifica non è `ok`.
10. Nome «Grado Quiz» e nomi dei gradi senza collisioni con Tessera/Missioni (test su elenco).
11. Quiz esistente, Ruota, Campagna 90 e Prove invariati (confronto prima/dopo su profili sintetici); catalogo Q2 non alterato.
12. Offline a freddo e packaging (`sw_cold_offline_test`, `release_packaging_test`) verdi; nessun nuovo ZIP intermedio.
13. UI: nessun overflow orizzontale, bersagli ≥ 36 px, contrasto AA, riduzione movimento; rubrica a 10 criteri compilata (target ≥ 9, giudizio finale dell'utente); limiti Safari/iPad reali dichiarati, mai «verificato» con il solo Chromium.
14. Capacità del registro rimisurata; avviso se vicina al tetto.
15. Approvazione esplicita dell'utente prima di qualunque dichiarazione di «completata».

---

## 11. Decisioni realmente mancanti (con raccomandazione)

| ID | Decisione | Raccomandazione |
|---|---|---|
| **D-Q6-1** | **Nomi degli 8 gradi** (§3.5) e **requisiti qualitativi di Onnisciente** (§3.4) | approvare la tabella proposta e i parametri (≥ 4.000 PC, 90 livelli, 9 Prove, 8 categorie con ≥ 25 concetti padroneggiati e ≥ 75 % su ≥ 50 risposte) |
| **D-Q6-2** | I marcatori **retroattivi** (`cp:`/`pv:` con `rt:1`) valgono PC (+5/+25/+15/+30)? e i livelli facoltativi contano per il +5? | **Sì** ai soli marcatori dimostrabili (sono il primo completamento già avvenuto), tutti i 90 livelli; mostrati a parte come «da attività passata»; nessun PC retroattivo da concetti ed errori |
| **D-Q6-3** | **Elenco nominale dei 60 trofei** (§4): nomi, soglie, base dati | approvare/modificare l'elenco; le soglie restano parametri |
| **D-Q6-4** | Definizioni di **«concetto padroneggiato»** e **«errore realmente consolidato»** (§3.3) e registro errori in **tutte** le modalità idonee (oggi solo Allenamento) | approvare le definizioni; il registro errori parte da Q6 (nessun dato passato) |

Soglie dei gradi: **non** è una decisione da prendere ora — restano quelle indicative e il report Q6 mostra la simulazione sul motore reale per la conferma.

---

## 12. Criticità ereditate (registrate, **nessuna dichiarata risolta**)

- Verifiche Apple reali di Q3, Q4 e Q5 (`QUIZ_MARVEL_2_0_VERIFICHE_IN_SOSPESO.md` §A–C): non eseguite.
- `q2_test`: guardia «motore Quiz non toccato (Q3)» obsoleta (confronta con la baseline `6398ebf`), registrata in `tests/KNOWN_FAILS.json`.
- Missioni: `m2_ui_test` #13/#15, causa storica non accertata; Veterani #9 intermittente.
- 5 avvisi del crawl del packaging (preesistenti).
- Manutenzione incrementale Q2 e Q3 (A1–A5, R1–R4, M1–M5); classificazione degli spoiler dei profili Q2 (S1–S3); collegamento puntuale domanda→episodio.
- Residui Q1.1: compattazione storico tra dispositivi (macro-fase 12), quota/Safari iOS non misurati, capacità fisica 3 MiB.
- `friends_test.py` (3 FAIL) e `f2_t3_quiz_ritorno_test.py`: preesistenti.

## 13. Vincoli permanenti confermati
Solo TEST e branch `test/tva-archives`; produzione ferma; ≤ 1 €/mese; catalogo Q2 protetto; Q3, Campagna 90 e Prove Supreme preservate; Ruota del Multiverso invariata; nessuna nuova fonte di XP TVA; Friends, Tessera, Atlas, Evolution, Missioni, Miss Minutes, Arcade preservati; Arena 2.0 e Squadre Marvel escluse; nessun ridisegno globale anticipato; Q7 non avviare; Master Roadmap preservata integralmente.
