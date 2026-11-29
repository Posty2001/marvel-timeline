# Missioni ed Evolution 2.0 — Simulazioni di bilanciamento

Generato da `python3 tools/missioni2_sim.py --md docs/missioni2/SIMULAZIONI_XP.md`. **Ogni numero è una simulazione su ipotesi dichiarate, non una misura**: serve a scegliere le soglie, non a prevedere un utente reale. Nessun blocco temporale artificiale: i giorni sono il tempo che servirebbe a quel profilo, e chi usa l'app di più arriva prima.

## 1. Ipotesi

- Titoli usciti: 130 (ipotesi; il vero stato di uscita lo fornisce l'app). Contenuto finito: le missioni classiche si esauriscono con la guida.
- Profili, azioni per **giorno attivo**: **occasionale** 3 gg/sett., 0.8 titoli, 4 dossier, 0.6 partite Quiz, 0.5 giochi Arcade, 0.4 episodi; **regolare** 5 gg/sett., 1.2 titoli, 6 dossier, 0.8 partite Quiz, 0.6 giochi Arcade, 0.6 episodi; **intensivo** 7 gg/sett., 2.5 titoli, 14 dossier, 1.5 partite Quiz, 1.0 giochi Arcade, 1.2 episodi; **veterano** 5 gg/sett., 0.1 titoli, 6 dossier, 0.8 partite Quiz, 0.6 giochi Arcade, 0.5 episodi. «Regolare» = utente attivo di riferimento. «Veterano» parte con Timeline completata (128 titoli, 30 note, 70 voti, 40 episodi, 30 dossier, 3 partite Quiz).
- XP dei titoli, voti, note, preferiti e distintivi del sistema storico **non sono inclusi** (restano invariati e reversibili); sono inclusi: Atlas (tetto 30/giorno), missioni classiche, Stagioni (+500) e tutte le novità 2.0.
- Decisione D-B (approvata): **tetto di 300 XP/settimana** per Rapporti + Ordine + sostitute (le sostitute riempiono il margine). Rapporti 5 XP, max 3/giorno; Ordine 100; capitolo 30 (media 20–40); campagna 150 (Incursione: solo il +300 esistente); sigilli 0/25/50 solo per Cronista e Cartografo (Quiz e Arcade: solo prestigio, nessun XP neppure indiretto oltre ai Rapporti del Quiz); mandati passo 3 = 30 (esclusi Quiz e Arcade); Archivio sigillato 10 a voce; capitoli e campagna **Incursione senza XP** (la Road to Doomsday dà già +300: nessun doppio credito); l'epilogo di ogni campagna è un'azione nuova su Atlante (percorso, confronto o relazione).

## 2. Tempi obiettivo (decisione utente 29/11: il veterano non impiega più del regolare)

| Profilo | Obiettivo catalogo | Simulato (catalogo) | Esito | Variante Prima | Prima Stagione | Tutte le campagne | Assiduità (a tempo, non blocca) |
|---|---|---|---|---|---|---|---|
| intensivo | 30–45 gg | 28 | ✗ | giorno 19 | giorno 6 | giorno 21 | giorno 30 |
| veterano | 30–45 gg | 35 | ✓ | giorno 30 | giorno 9 | giorno 12 | giorno 42 |
| regolare | 60–90 gg | 61 | ✓ | giorno 54 | giorno 9 | giorno 61 | giorno 42 |
| occasionale | 120–180 gg | 150 | ✓ | giorno 101 | giorno 14 | giorno 150 | giorno 70 |

**Verifiche**: veterano (35) ≤ regolare (61): ✓. Nessun traguardo di Variante Prima dipende da un obiettivo a tempo: l'**Assiduità** (5/14/30 giorni attivi) è fuori dal catalogo e dai requisiti di Variante Prima; nessun obbligo di rivedere titoli. Il veterano attivo ha la **stessa frequenza del regolare** (5 giorni/settimana); parte con la Timeline completata ed è quindi più veloce sui contatori, ma gli epiloghi delle campagne e i gesti restano azioni nuove.

Tempi del profilo regolare: primo sigillo giorno 2, prima campagna giorno 9, prima specializzazione giorno 13, prima Stagione giorno 9, tutte le specializzazioni giorno 37.

**Stagioni**: contano missioni classiche, sostitute, Ordini, campagne concluse, **capitoli di campagna** (decisione D-C) e i **Rapporti giornalieri** (una sola unità a settimana quando se ne completano almeno 10; contati una volta, non per ogni Rapporto). Con la sola regola stretta (senza capitoli) la prima Stagione del regolare arriva al giorno 12. **Ogni Stagione vale sempre +500 XP** (decisione D-D, regola esistente invariata).

## 3. Tutti i profili (soglie proposte v2)

| Profilo | 1° sigillo | 1ª campagna | 1ª spec. | Tutte spec. | Tutte campagne | 1ª Stagione | Variante Prima | Catalogo | Stagioni/anno |
|---|---|---|---|---|---|---|---|---|---|
| occasionale | 5 | 21 | 24 | 89 | 150 | 14 | 101 | 150 | 23 |
| regolare | 2 | 9 | 13 | 37 | 61 | 9 | 54 | 61 | 30 |
| intensivo | 1 | 3 | 5 | 13 | 21 | 6 | 19 | 28 | 29 |
| veterano | 0 | 3 | 0 | 30 | 12 | 9 | 30 | 35 | 31 |

Giorni dall'inizio; «—» = non completato entro 365 giorni. Il **veterano** riceve il riconoscimento retroattivo (titoli, note, voti, dossier già registrati) e deve compiere azioni nuove per gli epiloghi delle campagne, per i gesti del Cartografo e per Quiz/Arcade. Il profilo **occasionale** impiega mesi: nessuna penalità, il catalogo resta ad attenderlo.

## 4. Soglie precedenti e soglie proposte

Con le soglie della prima proposta (Cronista 10/40/100 titoli, Cartografo 10/60/200 dossier, Quiz 1/10/40, Arcade 1/4/12) il profilo regolare avrebbe: primo sigillo giorno 3, prima specializzazione giorno 30, tutte le specializzazioni giorno 118: **fuori dagli obiettivi** (contatori ripetitivi, centinaia di azioni identiche). Le soglie v2 diversificano i requisiti:

| Specializzazione | Provvisorio | Autorizzato | Certificato |
|---|---|---|---|
| Agente sul Campo | 1 giochi Arcade completati, 1 giochi diversi | 3 giochi Arcade completati, 3 giochi diversi | 5 giochi Arcade completati, 4 giochi diversi |
| Analista (Quiz) | 1 partite Quiz valide, 1 mondi Quiz diversi | 5 partite Quiz valide, 3 mondi Quiz diversi | 12 partite Quiz valide, 5 mondi Quiz diversi |
| Cartografo del Multiverso | 6 dossier, 2 universi diversi, 2 relazioni Nexus | 30 dossier, 7 universi diversi, 10 relazioni Nexus, 1 gesti (confronto, percorso, universo completato) | 70 dossier, 13 universi diversi, 25 relazioni Nexus, 3 gesti (confronto, percorso, universo completato) |
| Cronista del Tempo | 3 titoli, 2 saghe diverse, 1 note | 14 titoli, 5 saghe diverse, 4 note, 4 voti | 30 titoli, 8 saghe diverse, 8 note, 8 voti, 8 episodi |

## 5. Evoluzione nel tempo (7, 14, 30, 60, 90 giorni)

**Regolare**

| Giorno | Titoli | Dossier | Partite Quiz | Giochi Arcade | Sigilli (su 12) | Campagne (su 5) | Stagioni | XP cumulati* |
|---|---|---|---|---|---|---|---|---|
| 7 | 6 | 30 | 4 | 3 | 6 | 0 | 0 | 895 |
| 14 | 12 | 60 | 8 | 6 | 8 | 1 | 1 | 2,415 |
| 30 | 25 | 126 | 17 | 13 | 10 | 2 | 3 | 5,350 |
| 60 | 50 | 252 | 34 | 25 | 12 | 4 | 7 | 11,020 |
| 90 | 77 | 384 | 51 | 38 | 12 | 5 | 9 | 15,080 |
| 365 | 130 | 1560 | 208 | 156 | 12 | 5 | 30 | 41,609 |

**Veterano**

| Giorno | Titoli | Dossier | Partite Quiz | Giochi Arcade | Sigilli (su 12) | Campagne (su 5) | Stagioni | XP cumulati* |
|---|---|---|---|---|---|---|---|---|
| 7 | 128 | 60 | 7 | 3 | 8 | 3 | 0 | 1,043 |
| 14 | 129 | 90 | 11 | 6 | 11 | 5 | 1 | 2,209 |
| 30 | 130 | 156 | 20 | 13 | 12 | 5 | 2 | 3,495 |
| 60 | 130 | 282 | 37 | 25 | 12 | 5 | 5 | 6,535 |
| 90 | 130 | 414 | 54 | 38 | 12 | 5 | 7 | 9,095 |
| 365 | 130 | 1590 | 211 | 156 | 12 | 5 | 31 | 35,975 |

**Intensivo**

| Giorno | Titoli | Dossier | Partite Quiz | Giochi Arcade | Sigilli (su 12) | Campagne (su 5) | Stagioni | XP cumulati* |
|---|---|---|---|---|---|---|---|---|
| 7 | 18 | 98 | 10 | 7 | 10 | 2 | 1 | 2,365 |
| 14 | 35 | 196 | 21 | 14 | 12 | 3 | 2 | 4,440 |
| 30 | 75 | 420 | 45 | 30 | 12 | 5 | 5 | 8,510 |
| 60 | 130 | 840 | 90 | 60 | 12 | 5 | 7 | 12,764 |
| 90 | 130 | 1260 | 135 | 90 | 12 | 5 | 9 | 15,894 |
| 365 | 130 | 5110 | 548 | 365 | 12 | 5 | 29 | 46,069 |

**Occasionale**

| Giorno | Titoli | Dossier | Partite Quiz | Giochi Arcade | Sigilli (su 12) | Campagne (su 5) | Stagioni | XP cumulati* |
|---|---|---|---|---|---|---|---|---|
| 7 | 2 | 12 | 2 | 2 | 3 | 0 | 0 | 238 |
| 14 | 5 | 24 | 4 | 3 | 5 | 0 | 1 | 997 |
| 30 | 10 | 48 | 7 | 6 | 7 | 1 | 2 | 2,179 |
| 60 | 20 | 100 | 15 | 12 | 10 | 2 | 4 | 4,412 |
| 90 | 30 | 152 | 23 | 19 | 12 | 3 | 6 | 6,591 |
| 365 | 125 | 624 | 94 | 78 | 12 | 5 | 23 | 24,136 |

\* XP = Atlas (tetto 30/giorno) + classiche + Stagioni + novità 2.0; senza gli XP storici di titoli, voti, note, preferiti e distintivi. Il totale include anche, per il veterano, gli XP una tantum dei sigilli riconosciuti retroattivamente (v. §7).

## 6. Da dove arrivano gli XP (90 e 365 giorni sono nella tabella §5; composizione a 365 giorni)

| Profilo | rapporti | ordini | sostitute | classiche | atlas | capitoli | campagne | sigilli | mandati | archivio | stagioni | Totale |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| occasionale | 2,340 | 2,600 | 1,412 | 3,342 | 1,482 | 420 | 600 | 150 | 210 | 80 | 11,500 | 24,136 |
| regolare | 3,900 | 4,680 | 3,717 | 8,952 | 3,900 | 420 | 600 | 150 | 210 | 80 | 15,000 | 41,609 |
| intensivo | 5,475 | 5,200 | 4,473 | 4,012 | 10,950 | 420 | 600 | 150 | 210 | 80 | 14,500 | 46,069 |
| veterano | 3,900 | 4,680 | 7,020 | 35 | 3,900 | 0 | 600 | 50 | 210 | 80 | 15,500 | 35,975 |

**Lettura.** Le novità 2.0 non aprono una fonte infinita: Rapporti + Ordine + sostitute valgono al massimo 300 XP/settimana, pari a una sola missione classica da 250–300. La voce più grande resta la **Stagione** (+500, regola esistente non modificata): con più missioni utili le Stagioni arrivano più spesso. Decisione D-D: **+500 sempre**; l'equilibrio è garantito dal tetto settimanale e dal numero di unità richieste per Stagione, non dal valore della ricompensa.

## 7. Retroattività e veterano

- Riconoscimento retroattivo **solo** da dati già registrati e verificabili (titoli visti, note, voti, dossier esplorati con data, partite e giochi registrati). Nessun obbligo di rivedere nulla.
- XP retroattivi una tantum dei sigilli già soddisfatti dal veterano: **100 XP** (proposta: assegnati, perché sono certificazioni nuove, non titoli ricalcolati). I capitoli di campagna riconosciuti retroattivamente danno **solo prestigio**; l'XP dei capitoli si assegna solo ai progressi nuovi; così non si duplica l'XP già dato dal titolo visto.
- Gli XP reversibili del sistema storico non diventano permanenti: restano calcolati come oggi.

## 8. Catalogo iniziale e attività rinnovabili

- **Catalogo iniziale (finito)**: 5 campagne, 12 sigilli (4 specializzazioni × 3 livelli), 11 mandati permanenti (10 di volume + Assiduità a tempo, fuori dal catalogo), 8 voci di Archivio sigillato, 4 mandati leggendari incluso Variante Prima. Regolare: completo al giorno 61.
- **Rinnovabili (restano dopo la padronanza)**: Rapporti del giorno, Ordine della settimana, sostitute, Stagioni (ciclo di nomi e titoli, nessun azzeramento dei progressi permanenti), missioni classiche finché c'è contenuto, XP Atlas, obiettivi personali e **nuove campagne/capitoli** che arrivano con ogni nuova uscita o espansione dei dati.

## 8-bis. Veterano a esaurimento totale (m1d, 29/11)

Profilo sintetico verificato nel browser (`tests/m1_veterani_test.py`) e sul motore (`tests/m1_engine_test.js`): tutti i 138 titoli visti/votati/annotati/preferiti, tutti i dossier esplorati, tutte le relazioni seguite, tutti gli hub e le 351 coppie di universi già consumati, tutti i livelli Quiz superati, sfida di oggi fatta, vetrina completa. Risultato: **0 modelli «a scorta»**; restano R1–R4 (rinnovabili), A7, Q1 e (dal giorno dopo) Q4 → **3 Rapporti al giorno sempre composti** (verificato su 60 giorni consecutivi) e un **Ordine rinnovabile** (O11–O14) a settimana.

| Voce | Veterano a esaurimento totale | Note |
|---|---|---|
| Rapporti al giorno | 3 (15 XP) | solo consultazioni reali; un credito per modello e giorno |
| Ordine a settimana | 1 rinnovabile (100 XP) | uno solo, nessuna rigenerazione |
| Tetto settimanale | 300 XP (invariato) | 7 × 15 + 100 = 205 XP al massimo da Rapporti + Ordine |
| Costo in tempo (stima, non misurata su utenti) | ≈ 4–6 min/giorno | 2 dossier/hub ≥ 10 s + 1 confronto 2 s; Ordine ≈ 8–12 min/settimana |
| Segnali da Arcade | nessuno | verificato staticamente nel test |

Il costo in tempo è una stima delle soglie (10 s / 2 s) più la navigazione: da **calibrare col collaudo reale**. Per i profili regolare e medio non cambia nulla: i rinnovabili entrano solo come riserva, quindi le simulazioni §3–§7 restano valide.

## 9. Sensibilità (profilo regolare, tutte le azioni per giorno attivo moltiplicate)

| Ritmo | 1° sigillo | 1ª campagna | 1ª spec. | Tutte spec. | Tutte campagne | 1ª Stagione | Variante | Catalogo |
|---|---|---|---|---|---|---|---|---|
| ×0.7 | 3 | 13 | 17 | 51 | 86 | 10 | 76 | 86 |
| ×1.0 | 2 | 9 | 13 | 37 | 61 | 9 | 54 | 61 |
| ×1.5 | 2 | 6 | 9 | 24 | 41 | 7 | 37 | 41 |

A ritmo ×0,7 il catalogo supera i 90 giorni; a ×1,5 si chiude in poco più di 60 (e tutto il resto avviene prima): nessun blocco impedisce di andare veloci. Le soglie vanno ricalibrate sul collaudo reale (M16: il catalogo effettivo si approva prima dello sviluppo).

## 10. Regola di Stagione a sigilli — DECISIONE DEFINITIVA dell'utente (29/11 16:22): Opzione B

Sigilli: 3 Rapporti nello stesso giorno (max 1/giorno) · missione classica · sostitutiva · Ordine · capitolo · campagna conclusa; 10 sigilli = Stagione, +500 XP (invariato).

| Regola | Profilo | 1ª Stagione | Stagioni/anno | XP da Stagioni/anno | XP totale/anno | Quota Stagioni | Variante Prima | Catalogo |
|---|---|---|---|---|---|---|---|---|
| Regola v3 (unità settimanale Rapporti, superata) | intensivo | giorno 7 | 18 | 9,000 | 40,569 | 22% | giorno 19 | giorno 28 |
| Regola v3 (unità settimanale Rapporti, superata) | veterano | giorno 21 | 20 | 10,000 | 30,475 | 33% | giorno 30 | giorno 42 |
| Regola v3 (unità settimanale Rapporti, superata) | regolare | giorno 14 | 19 | 9,500 | 36,109 | 26% | giorno 54 | giorno 61 |
| Regola v3 (unità settimanale Rapporti, superata) | occasionale | giorno 35 | 7 | 3,500 | 16,136 | 22% | giorno 101 | giorno 150 |
| Sigilli senza tetto settimanale (proposta, non adottata) | intensivo | giorno 5 | 50 | 25,000 | 56,569 | 44% | giorno 19 | giorno 28 |
| Sigilli senza tetto settimanale (proposta, non adottata) | veterano | giorno 7 | 41 | 20,500 | 40,975 | 50% | giorno 30 | giorno 35 |
| Sigilli senza tetto settimanale (proposta, non adottata) | regolare | giorno 7 | 40 | 20,000 | 46,609 | 43% | giorno 54 | giorno 61 |
| Sigilli senza tetto settimanale (proposta, non adottata) | occasionale | giorno 14 | 23 | 11,500 | 24,136 | 48% | giorno 101 | giorno 150 |
| **DEFINITIVA — Opzione B: Rapporti max 1/giorno e 3/settimana** | intensivo | giorno 6 | 29 | 14,500 | 46,069 | 31% | giorno 19 | giorno 28 |
| **DEFINITIVA — Opzione B: Rapporti max 1/giorno e 3/settimana** | veterano | giorno 9 | 31 | 15,500 | 35,975 | 43% | giorno 30 | giorno 35 |
| **DEFINITIVA — Opzione B: Rapporti max 1/giorno e 3/settimana** | regolare | giorno 9 | 30 | 15,000 | 41,609 | 36% | giorno 54 | giorno 61 |
| **DEFINITIVA — Opzione B: Rapporti max 1/giorno e 3/settimana** | occasionale | giorno 14 | 23 | 11,500 | 24,136 | 48% | giorno 101 | giorno 150 |
| Alt. C (non adottata): 14 sigilli per Stagione | intensivo | giorno 7 | 20 | 10,000 | 41,569 | 24% | giorno 19 | giorno 28 |
| Alt. C (non adottata): 14 sigilli per Stagione | veterano | giorno 14 | 22 | 11,000 | 31,475 | 35% | giorno 30 | giorno 35 |
| Alt. C (non adottata): 14 sigilli per Stagione | regolare | giorno 12 | 21 | 10,500 | 37,109 | 28% | giorno 54 | giorno 61 |
| Alt. C (non adottata): 14 sigilli per Stagione | occasionale | giorno 21 | 17 | 8,500 | 21,136 | 40% | giorno 101 | giorno 150 |

**Esito della regola definitiva (Opzione B)**: il regolare ottiene ~30 Stagioni/anno (una ogni ~12 giorni; prima ~19) e le Stagioni valgono il 31–48% degli XP simulati (36% per il regolare). Resta il fatto che una Stagione (500 XP) vale più del tetto settimanale di 300 XP dei rinnovabili: è una conseguenza accettata dall'utente, da ricontrollare nel collaudo. Con «Nastro completo» a 4 Ordini il catalogo dell'intensivo si chiude al giorno 28, due giorni sotto l'obiettivo indicativo 30–45 (nessun obbligo: segnalato, non corretto). Gli altri profili restano nei range.

