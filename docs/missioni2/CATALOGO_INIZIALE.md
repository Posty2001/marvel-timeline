# Missioni ed Evolution 2.0 — Catalogo iniziale (APPROVATO dall'utente il 29/11/2026, revisione 3)

Stato: **catalogo APPROVATO (M16)** con le precisazioni del 29/11 15:37 incorporate qui: 24 Rapporti, 10 Ordini, 8 sostitute, 5 campagne, 4 specializzazioni, 11 Mandati permanenti, 4 leggendari, 8 obiettivi segreti (= «Archivio sigillato»). Le soglie sono state **ricalibrate** sui tempi obiettivo (v. `SIMULAZIONI_XP.md` §2). Nessuna interfaccia Missioni è ancora in runtime (M0 = solo dati). I numeri dei titoli (N°) vengono dalla guida reale dell'app (`marvelGetAltTimelineData`, 138 voci); le soglie vengono da `tools/missioni2_sim.py` (v. `SIMULAZIONI_XP.md`). Nessun contenuto Marvel è inventato: i capitoli indicano **blocchi di titoli della guida** e **dossier collegati** («un'identità che compare in uno dei titoli del capitolo», risolta dai dati dell'Atlante). Nomi dei capitoli = titoli di lavoro, da rifinire con te.

## 0. Regole valide per tutto il catalogo
1. **Mai una richiesta impossibile**: ogni obiettivo conta solo titoli *già usciti* (stato di uscita dai dati dell'app) e dossier *verificati* (D12). Un blocco con meno titoli disponibili del necessario chiede solo quelli disponibili.
2. **Spoiler**: i capitoli futuri mostrano solo il numero e il blocco; i titoli si rivelano secondo la modalità spoiler scelta.
3. **Retroattività**: i progressi già presenti (titoli, note, voti, dossier con data, partite e giochi registrati) valgono subito. **Nessuno deve rivedere nulla.** Nei capitoli retroattivi: solo prestigio; l'XP del capitolo si assegna ai progressi *nuovi* (il titolo visto ha già dato il suo XP). L'**epilogo** di ogni campagna è sempre un'azione nuova.
4. **Nessun obbligo e nessuna penalità**: tutto è avanzabile in parallelo, in qualunque ordine, senza scadenze punitive; un progresso non si azzera mai.
5. **Quiz e Arcade** (M7/M8): niente XP diretto. Il Quiz dà XP solo attraverso i Rapporti; i sigilli, i mandati e le ricompense legati a Quiz e Arcade sono **solo prestigio**. Nessun confronto competitivo da dati locali.
6. **Arcade non entra in nessun Rapporto, Ordine o capitolo che dia XP** (decisione D-A approvata: Arcade solo prestigio e ricompense esclusive).
7. Limiti: nessuna ricompensa richiede centinaia di azioni identiche; ogni requisito mescola volume, varietà e un gesto qualitativo.

## 1. Dove si trova ogni cosa nell'interfaccia
| Elemento | Che cos'è | Dove | Visibile? |
|---|---|---|---|
| **Rapporti del giorno** | 3 azioni naturali al giorno, 5 XP ciascuno (max 15), rinnovabili | tab **Oggi** | sì |
| **Ordine della settimana** | catena su 2–3 sezioni, 100 XP, rinnovabile; sostituisce le classiche non più raggiungibili | tab **Oggi** (carta grande) | sì |
| **Obiettivi personali** | fino a 3 traguardi scelti da te (un passo di mandato, una saga, un universo, una campagna) | tab **Oggi**, card «I miei obiettivi» | sì, scelti da te |
| **Campagne (Operazioni)** | percorsi a capitoli su più sezioni, con epilogo | tab **Campagne** | sì (titoli futuri protetti) |
| **Stagione** | fascicolo con 10 sigilli di missione; ciclo di 6 nomi/titoli | tab **Stagione** | sì |
| **Archivio sigillato** | 8 voci con condizioni oneste ma testo nascosto fino alla scoperta | tab **Stagione**, sezione «Archivio» (contatore «3 di 8 aperti») | titolo sigillato, descrizione dopo la scoperta |
| **Specializzazioni e sigilli** | 4 specializzazioni × 3 sigilli; **Variante Prima** | tab **Evoluzione** | sì, requisiti sempre visibili |
| **Mandati permanenti** | 11 traguardi a 3 passi su contatori reali | tab **Evoluzione**, sezione «Mandati» | sì |
| **Mandati leggendari** | 4 traguardi di prestigio, solo ricompense esclusive | tab **Evoluzione**, sezione «Leggendari» | sì, requisiti visibili |

**Differenze in una riga**: i *mandati permanenti* misurano quanto hai fatto (contatori a 3 passi, sempre aperti); i *leggendari* certificano combinazioni rare (sempre visibili, solo prestigio); l'*Archivio sigillato* è da scoprire (voci nascoste ma oneste); gli *obiettivi personali* li scegli tu (nessuna ricompensa propria: danno solo la soddisfazione di completare, e il prestigio/XP del passo che stai inseguendo).

## 2. Rapporti del giorno — 24 modelli «a scorta» + 4 rinnovabili di riserva (5 XP, 3 al giorno, max 15 XP/giorno, separati dal tetto Atlas)
Ogni giorno ne vengono offerti 3 (scelta deterministica, mai irrealizzabili, mai tre della stessa sezione se esiste alternativa). Un Rapporto conta solo per un'**azione nuova** (v. «Segnali» nel progetto): mai per una semplice differenza di contatori.

| Sezione | Modelli |
|---|---|
| **Timeline (6)** | segna come visto un titolo non ancora visto · scrivi una nota a un titolo che non ne ha · vota un titolo mai votato · aggiungi un preferito · segna un titolo di una saga già iniziata · apri la scheda di un titolo di una saga mai iniziata |
| **Episodi (3)** | guarda un episodio di una serie · vota un episodio · scrivi la recensione di un episodio |
| **Atlante / Nexus (9)** | esplora un dossier mai esplorato · esplora un hub · esplora un dossier di artefatto o evento · segui una relazione del Nexus mai seguita · confronta due universi mai confrontati · aggiungi una voce a una raccolta · apri un percorso tra due identità · esplora un dossier di un universo non ancora visitato · esplora un dossier collegato a un titolo che hai visto di recente |
| **Quiz (4)** | completa una partita valida · gioca un mondo mai giocato · supera un livello nuovo · apri il Sigillo giornaliero (se disponibile) |
| **Tessera (2)** | scegli o cambia il titolo in vetrina · aggiungi un elemento alla vetrina (solo se ne hai di nuovi) |

**Riserva rinnovabile — 4 modelli (m1d, richiesta dell'utente del 29/11 18:33).** Non dipendono da scorte di contenuti unici: contano solo ciò che hai già esplorato e visitato, e si rinnovano ogni giorno (una sola ricompensa per modello e per giorno, chiave legata al giorno). Sono offerti **solo quando i 24 modelli «a scorta» non bastano a comporre tre Rapporti**: finché hai contenuti nuovi da scoprire, l'esplorazione ha sempre la precedenza.

| ID | Rapporto | Segnale reale | Soglia |
|---|---|---|---|
| R1 | Rileggi un dossier già esplorato | vista dossier dell'Atlante, dossier già esplorato *prima* dell'apertura | ≥ 10 s, schermata visibile |
| R2 | Rivisita un hub già esplorato | vista hub dell'Atlante, hub già esplorato | ≥ 10 s, schermata visibile |
| R3 | Ripeti un confronto tra universi già confrontati | vista Confronto dell'Atlante, coppia già confrontata | ≥ 2 s dopo l'azione |
| R4 | Consulta la scheda di un titolo di una saga già iniziata | pagina scheda del titolo aperta (nessuna visione richiesta) | ≥ 10 s, schermata visibile |

Con R1–R4 più A7 (percorso tra identità), Q1 (partita Quiz valida) e Q4 (Sigillo giornaliero) restano **almeno 7 modelli** realizzabili in 3 sezioni anche dopo l'esaurimento totale di dossier, relazioni, universi, hub, opere e livelli Quiz. Nessun segnale proviene da Arcade; nessuno dipende da voti, note, preferiti o raccolte.

## 3. Ordini di servizio settimanali
**Le 4 missioni classiche restano invariate** (250/150/300/500). Quando una non è più raggiungibile (guida completata, categoria o saga esaurite) lascia il posto a una **sostituta da 100 XP** (una per tipo non raggiungibile, entro il tetto di **300 XP/settimana** per Rapporti + Ordine + sostitute: decisione D-B approvata). **Il tetto è sempre mostrato** (es. «210/300 XP questa settimana»); raggiunto il tetto le missioni restano completabili e **registrate** (prestigio, progressi, Stagioni, mandati) con 0 XP dichiarato: non diventano inutili.

**Ordine della settimana (100 XP)** — 10 catene «a scorta» da 3 passi su sezioni diverse, tutte compiute naturalmente, più 4 catene rinnovabili di riserva (v. sotto):
1. un titolo di una saga in corso → il dossier di un personaggio che vi compare → una partita Quiz valida
2. una nota a un titolo visto → una relazione del Nexus tra due identità dello stesso titolo → un voto
3. due titoli della stessa categoria → un hub collegato → una raccolta con almeno tre voci
4. un episodio → il dossier di un'identità della serie → una nota
5. un universo nuovo → un confronto con un universo già visitato → un percorso tra due identità
6. un titolo non ancora visto → la sua voce nell'Atlante → un preferito
7. tre dossier di tre universi diversi → una partita Quiz → un voto
8. un titolo di uscita recente → un dossier collegato → una nota
9. una saga con almeno un titolo visto → completare un altro titolo della stessa → un dossier
10. un hub → una relazione → un confronto

**4 Ordini rinnovabili (m1d)** — scelti solo quando nessun Ordine «a scorta» è realizzabile (esaurimento dei contenuti unici); stessa ricompensa (100 XP), **uno solo a settimana**, tetto 300 XP invariato, nessuna rigenerazione, requisiti = sole consultazioni reali (mai voti/note/preferiti, mai visioni obbligatorie, mai Arcade):
11. **Protocollo conoscenza** — tre partite Quiz valide (≥ 10 domande, ≥ 80 %) → il Sigillo giornaliero del Quiz
12. **Indagine multiversale** — due confronti tra coppie di universi → un hub consultato ≥ 10 s → un percorso tra due identità
13. **Revisione degli archivi** — tre dossier già esplorati di tre universi diversi (≥ 10 s ciascuno) → un hub consultato ≥ 10 s
14. **Analisi temporale** — tre schede di titoli usciti in anni diversi (≥ 10 s ciascuna) → il dossier di un'identità che compare nei titoli

**Pool delle sostitute (8)** — per essere reale ogni sostituta chiede 3 azioni vere: esplora tre universi non ancora visitati · completa un hub · chiudi un capitolo di campagna · vota tre titoli mai votati · scrivi due note · apri due percorsi tra identità · segui cinque relazioni nuove · esplora cinque dossier di artefatti o eventi.

## 4. Campagne iniziali (5) — XP: capitolo 20–40 (media 30), chiusura 150 (**Incursione: nessun XP di capitolo né di chiusura**, solo il +300 esistente della Road to Doomsday)
Ogni capitolo: **obiettivi su almeno due sezioni** (Timeline + Atlante; l'epilogo è sempre su Atlante). Il capitolo conta come missione per la Stagione (D-C approvata).

| Campagna | Blocco di titoli (N° reali) | Capitoli (lavoro) | Obiettivo totale | Ricompensa esclusiva |
|---|---|---|---|---|
| **Operazione Spider-Verse** *(entrata, la più corta)* | 001–005, 025–027, 039, 075, 090, 099, 120, 132, 134 (tutti i titoli Spider-Man della guida) | I «Linee storiche»: 3 titoli tra 001–005 + 2 dossier · II «Il ragno animato»: 2 titoli tra 025–027 + 1 dossier · III «Nel Multiverso»: 3 titoli tra 075, 090, 099, 120, 134 + 2 dossier · IV «Epilogo»: un'azione nuova su Atlante | 8 titoli, 5 dossier, 1 epilogo | emblema di campagna + sfondo «Rete di Ragnatele» (nuovo, originale) |
| **Operazione Genesi Mutante** | 012–024 (Fox-Verse) + 117, 130, 131, 138 | I: 3 titoli tra 012–016 + 2 dossier · II: 3 tra 017–021 + 2 dossier · III: 2 tra 022–024 + 1 dossier · IV: 3 tra 117, 130, 131, 138 + 2 dossier · V «Epilogo» | 11 titoli, 7 dossier, 1 epilogo | emblema + titolo «Custode del Gene X» (bozza) |
| **Operazione Oltre il Tempo** *(bozza editoriale)* | selezione dalla Multiverse Saga N°093–139 | I: 3 titoli tra 095, 112 (Loki) e collegati + 2 dossier · II: 3 tra 096, 114, 119 (What If…?) + 1 dossier · III: 3 tra 099, 102, 109, 113 + 2 dossier · IV: 2 tra 117, 118, 120, 121 + 1 dossier + epilogo | 11 titoli, 6 dossier, 1 epilogo | emblema + sfondo «Orologio Spezzato» |
| **Operazione Infinito** | Infinity Saga N°041–092 (52 titoli, se ne richiedono 10) | I «Le origini» N°041–050 · II «La squadra» N°051–062 · III «La frattura» N°063–078 · IV «Verso la fine» N°079–087 · V «Il dopo» N°088–092 + epilogo; in ogni capitolo 2–3 titoli a scelta + 1–2 dossier | 14 titoli, 8 dossier, 1 epilogo | emblema + titolo «Archivista dell'Infinito» (bozza) |
| **Operazione Incursione** | **Road to Doomsday esistente**: 16 titoli, livelli Essenziale/Consigliato/Facoltativo | 3 capitoli = i 3 livelli esistenti, +1 dossier ciascuno, **senza XP** (solo prestigio) | i 16 titoli (regola esistente) + 4 dossier | titolo «Sorvegliante delle Incursioni» e +300 **invariati**; nessun doppio XP (la campagna e i suoi capitoli non danno XP) |

Nota: i titoli di lavoro dei capitoli e le due campagne «bozza» (Oltre il Tempo, nomi dei titoli onorifici) sono **decisioni editoriali tue**: i blocchi di titoli sono reali, i nomi no. Tutte le ricompense esclusive sono nuove, additive e originali (M9); nessun elemento del catalogo esistente cambia.

## 5. Specializzazioni (4 × 3 sigilli) — requisiti diversificati
Volume + varietà + gesto qualitativo. Ricompense: Provvisorio 0 XP, Autorizzato 25, Certificato 50 **solo per Cronista e Cartografo**; Quiz e Arcade solo prestigio.

| Specializzazione | Provvisorio | Autorizzato | Certificato |
|---|---|---|---|
| **Cronista del Tempo** (Timeline) | 3 titoli, 2 saghe diverse, 1 nota | 14 titoli, 5 saghe, 4 note, 4 voti | 30 titoli, 8 saghe, 8 note, 8 voti, 8 episodi |
| **Cartografo del Multiverso** (Atlante) | 6 dossier, 2 universi, 2 relazioni | 30 dossier, 7 universi, 10 relazioni, 1 gesto* | 70 dossier, 13 universi, 25 relazioni, 3 gesti* |
| **Analista** (Quiz) | 1 partita valida, 1 mondo | 5 partite, 3 mondi | 12 partite, 5 mondi |
| **Agente sul Campo** (Arcade) | 1 gioco completato, 1 gioco diverso (refuso «1 titolo» corretto in M3.1) | 3 giochi completati, 3 diversi | 5 completamenti, tutti e 4 i giochi |

\* gesto = un confronto tra universi, un percorso tra identità o un universo completato (definizione A5). **Variante Prima** (leggendario): i 12 sigilli + 2 campagne concluse + 1 Stagione + 15 note.

## 6. Mandati permanenti (11 × 3 passi; passo 3 = 30 XP, passi 1–2 prestigio; Quiz e Arcade solo prestigio)
Visionario (6/16/32 titoli) · Cronista di bordo (3/6/12 note) · Giudice del Multiverso (4/9/16 voti) · Serialista (4/9/18 episodi) · Esploratore di dossier (10/40/90) · Tessitore del Nexus (5/15/32 relazioni) · Viaggiatore tra universi (3/8/14 universi) · Allievo del Quiz (3/8/16 partite) · Mondi del Quiz (2/3/4 mondi) · Agente di campo (2/4/8 giochi) · **Assiduità** (5/14/30 giorni attivi; giorni *totali*, mai consecutivi: nessuna penalità). **L'Assiduità è un obiettivo a tempo: non blocca nessun requisito di Variante Prima né il completamento del catalogo**, e non obbliga a rivedere nulla. I contatori contano **azioni distinte** (titoli, dossier, partite diversi), non ripetizioni della stessa azione.

## 7. Archivio sigillato (8 voci, 10 XP ciascuna tranne quelle di Quiz/Arcade) — testo nascosto, condizione onesta
Doppio sguardo (un confronto tra universi) · Ultimo capitolo (una campagna conclusa) · Tre su tre (3 Rapporti in un giorno) · Giornate piene (10 giorni con 3 su 3) · Nastro completo (4 Ordini della settimana, anche non consecutivi) · Prima stagione · Cinque sigilli · Tre campagne.

## 8. Mandati leggendari (4, solo prestigio, 0 XP)
**Variante Prima** · **Custode della Linea** (tutte le campagne iniziali) · **Due Stagioni** · **Certificazione totale** (12 sigilli + tutti i mandati di volume almeno al passo 2; l'Assiduità non è richiesta). Ricompense: titoli, emblemi e sfondi esclusivi.

## 9. Dopo la padronanza: alternative davvero rinnovabili
Quando dossier, voti, note o universi sono esauriti, nessun Rapporto, Ordine o sostituta resta irrealizzabile. Regole del selettore (deterministico):
1. Un modello è **offerto solo se esiste almeno un'azione nuova eseguibile oggi**; altrimenti viene sostituito da uno della stessa sezione, poi di un'altra.
2. **Alternative che restano sempre disponibili**: confronta due universi *già visitati* in coppia mai confrontata · apri un percorso tra due identità in coppia nuova · segui una relazione del Nexus mai seguita · rileggi un dossier dopo un aggiornamento dei dati · gioca un mondo Quiz con un livello non superato · scegli o cambia il titolo in vetrina con un titolo mai usato · una partita Quiz valida.
3. Se anche queste sono esaurite il giorno mostra **meno di 3 Rapporti** (mai un Rapporto impossibile); i nuovi dati e i nuovi capitoli (a ogni uscita o espansione) rigenerano le alternative.
4. Restano comunque disponibili: Stagioni (ciclo di nomi, nessun azzeramento dei permanenti), classiche finché c'è contenuto, XP Atlas, obiettivi personali.

## 10. Regole anti-sfruttamento (farming)
- Un Rapporto conta solo per una **azione nuova e irreversibile** (primo dossier esplorato, primo voto, prima nota, prima relazione seguita…). **Mai** per azioni reversibili o ripetibili: cambiare e ripristinare Tessera o vetrina, aggiungere/togliere preferiti, modificare o cancellare voti e note, cancellare e rifare una raccolta.
- Ogni segnale consumato è registrato (`cons` nel registro permanente): annullare e rifare **non rigenera** il Rapporto né l'XP.
- «Aggiungi un preferito», «voto», «nota» contano al massimo **una volta per titolo/identità**; Tessera/vetrina conta una volta per elemento mai usato, mai per ogni cambio.
- Tetto settimanale 300 XP e 3 Rapporti/giorno (15 XP) in ogni caso; mostrati sempre all'utente.

## 11. Road to Doomsday e Incursione: nessun doppio XP
La Road to Doomsday esistente dà **+300 XP una volta** (flag + registro permanente, già protetto da M0). La campagna «Operazione Incursione» e i suoi 3 capitoli **non danno XP**: conta come progresso e prestigio (titolo «Sorvegliante delle Incursioni»). I 16 titoli dell'Incursione danno XP di Stagione/mandati solo se già previsto da quelle regole, mai un secondo +300.

## 12. Coerenza tra documenti e anteprime (verificata il 29/11)
Corrispondenze controllate tra questo catalogo, `docs/MISSIONI_EVOLUTION_2_0_PROGETTO.md`, `tools/missioni2_sim.py` e le anteprime `docs/missioni2/v2/`: titoli/N° dei blocchi, numero e nomi delle campagne (5), capitoli per campagna (4/5/4/5/3), soglie delle campagne e dei mandati, ricompense, tetto 300 XP, Stagione +500 sempre. Le soglie di campagna e dei mandati sono quelle **ricalibrate** sopra; eventuali valori diversi nelle anteprime sono testi di esempio e vanno allineati in M1 (nessuna interfaccia in M0).

## 13. Decisioni approvate (29/11 15:37)
D-A Arcade solo prestigio · D-B tetto 300 XP/settimana (mostrato chiaramente, missioni non inutili dopo il tetto) · D-C i capitoli contano per le Stagioni · D-D Stagione **+500 sempre** (10 sigilli per Stagione: 3 Rapporti completati nello stesso giorno = 1 sigillo, max 1/giorno e 3/settimana — Opzione B —, missione classica, sostitutiva, Ordine settimanale, capitolo, campagna conclusa = 1 sigillo ciascuno) · D-E XP retroattivi dei sigilli (100 XP al veterano) e solo prestigio per i capitoli retroattivi · i Rapporti contribuiscono alle Stagioni come sopra (sostituisce la «unità settimanale con 10 Rapporti» della revisione 3) · Quiz: percorso di backup dedicato integrato nell'export generale (M0). Titoli di lavoro dei capitoli e delle ricompense: restano **da rifinire con l'utente** (editoriali).
