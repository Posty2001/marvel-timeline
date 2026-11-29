# Missioni ed Evolution 2.0 — Simulazioni di bilanciamento

Generato da `python3 tools/missioni2_sim.py --md docs/missioni2/SIMULAZIONI_XP.md`. **Ogni numero è una simulazione su ipotesi dichiarate, non una misura**: serve a scegliere le soglie, non a prevedere un utente reale. Nessun blocco temporale artificiale: i giorni sono il tempo che servirebbe a quel profilo, e chi usa l'app di più arriva prima.

## 1. Ipotesi

- Titoli usciti: 130 (ipotesi; il vero stato di uscita lo fornisce l'app). Contenuto finito: le missioni classiche si esauriscono con la guida.
- Profili, azioni per **giorno attivo**: **occasionale** 2 gg/sett., 0.7 titoli, 3 dossier, 0.6 partite Quiz, 0.5 giochi Arcade, 0.4 episodi; **regolare** 5 gg/sett., 1.2 titoli, 6 dossier, 0.8 partite Quiz, 0.6 giochi Arcade, 0.6 episodi; **intensivo** 7 gg/sett., 2.5 titoli, 14 dossier, 1.5 partite Quiz, 1.0 giochi Arcade, 1.2 episodi; **veterano** 4 gg/sett., 0.1 titoli, 6 dossier, 0.8 partite Quiz, 0.6 giochi Arcade, 0.5 episodi. «Regolare» = utente attivo di riferimento. «Veterano» parte con Timeline completata (128 titoli, 30 note, 70 voti, 40 episodi, 30 dossier, 3 partite Quiz).
- XP dei titoli, voti, note, preferiti e distintivi del sistema storico **non sono inclusi** (restano invariati e reversibili); sono inclusi: Atlas (tetto 30/giorno), missioni classiche, Stagioni (+500) e tutte le novità 2.0.
- Proposta nuova: **tetto di 300 XP/settimana** per Rapporti + Ordine + sostitute (le sostitute riempiono il margine). Rapporti 5 XP, max 3/giorno; Ordine 100; capitolo 30 (media 20–40); campagna 150 (Incursione: solo il +300 esistente); sigilli 0/25/50 solo per Cronista e Cartografo (Quiz e Arcade: solo prestigio, nessun XP neppure indiretto oltre ai Rapporti del Quiz); mandati passo 3 = 30 (esclusi Quiz e Arcade); Archivio sigillato 10 a voce; l'epilogo di ogni campagna è un'azione nuova su Atlante (percorso, confronto o relazione).

## 2. Tempi obiettivo — profilo regolare (utente attivo)

| Traguardo | Obiettivo | Simulato | Esito |
|---|---|---|---|
| Prima ricompensa | 5–15 minuti | prima sessione (1° Rapporto 5 XP e sigillo Provvisorio) | ✓ |
| Primo sigillo Evolution | 1–3 giorni | giorno 2 | ✓ |
| Prima campagna | 3–7 giorni | giorno 7 | ✓ |
| Prima specializzazione completa | 7–14 giorni | giorno 13 | ✓ |
| Prima Stagione (capitoli contano) | 7–14 giorni | giorno 14 | ✓ |
| Prima Stagione (solo regola M5 stretta) | 7–14 giorni | giorno 21 | ✗ |
| Tutte le specializzazioni | 30–45 giorni | giorno 37 | ✓ |
| Tutte le campagne iniziali | 30–60 giorni | giorno 48 | ✓ |
| Variante Prima | 45–60 giorni | giorno 54 | ✓ |
| Catalogo iniziale completo | 60–90 giorni | giorno 76 | ✓ |

**Con la regola M5 stretta** (le Stagioni contano solo missioni classiche, sostitute, Ordini e campagne concluse) la prima Stagione arriva al giorno 21: fuori dall'obiettivo 7–14. Contando anche i **capitoli di campagna** (proposta da approvare) arriva al giorno 14. I Rapporti giornalieri non contano in nessuna delle due.

## 3. Tutti i profili (soglie proposte v2)

| Profilo | 1° sigillo | 1ª campagna | 1ª spec. | Tutte spec. | Tutte campagne | 1ª Stagione | Variante Prima | Catalogo | Stagioni/anno |
|---|---|---|---|---|---|---|---|---|---|
| occasionale | 7 | 28 | 35 | 151 | 207 | 42 | 175 | 301 | 6 |
| regolare | 2 | 7 | 13 | 37 | 48 | 14 | 54 | 76 | 14 |
| intensivo | 1 | 3 | 5 | 13 | 17 | 7 | 19 | 45 | 13 |
| veterano | 0 | 4 | 0 | 37 | 14 | 42 | 42 | 79 | 9 |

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
| 7 | 6 | 30 | 4 | 3 | 6 | 1 | 0 | 1,055 |
| 14 | 12 | 60 | 8 | 6 | 8 | 2 | 1 | 2,625 |
| 30 | 25 | 126 | 17 | 13 | 10 | 3 | 2 | 5,130 |
| 60 | 50 | 252 | 34 | 25 | 12 | 5 | 4 | 9,460 |
| 90 | 77 | 384 | 51 | 38 | 12 | 5 | 5 | 13,170 |
| 365 | 130 | 1560 | 208 | 156 | 12 | 5 | 14 | 33,699 |

**Veterano**

| Giorno | Titoli | Dossier | Partite Quiz | Giochi Arcade | Sigilli (su 12) | Campagne (su 5) | Stagioni | XP cumulati* |
|---|---|---|---|---|---|---|---|---|
| 7 | 128 | 54 | 6 | 2 | 7 | 2 | 0 | 819 |
| 14 | 129 | 78 | 9 | 5 | 10 | 5 | 0 | 1,503 |
| 30 | 130 | 132 | 17 | 10 | 11 | 5 | 0 | 2,237 |
| 60 | 130 | 234 | 30 | 20 | 12 | 5 | 1 | 4,027 |
| 90 | 130 | 336 | 44 | 31 | 12 | 5 | 2 | 5,827 |
| 365 | 130 | 1278 | 169 | 125 | 12 | 5 | 9 | 21,637 |

**Intensivo**

| Giorno | Titoli | Dossier | Partite Quiz | Giochi Arcade | Sigilli (su 12) | Campagne (su 5) | Stagioni | XP cumulati* |
|---|---|---|---|---|---|---|---|---|
| 7 | 18 | 98 | 10 | 7 | 10 | 2 | 1 | 2,395 |
| 14 | 35 | 196 | 21 | 14 | 12 | 4 | 2 | 4,590 |
| 30 | 75 | 420 | 45 | 30 | 12 | 5 | 3 | 7,560 |
| 60 | 130 | 840 | 90 | 60 | 12 | 5 | 4 | 11,354 |
| 90 | 130 | 1260 | 135 | 90 | 12 | 5 | 5 | 13,984 |
| 365 | 130 | 5110 | 548 | 365 | 12 | 5 | 13 | 38,159 |

**Occasionale**

| Giorno | Titoli | Dossier | Partite Quiz | Giochi Arcade | Sigilli (su 12) | Campagne (su 5) | Stagioni | XP cumulati* |
|---|---|---|---|---|---|---|---|---|
| 7 | 1 | 6 | 1 | 1 | 2 | 0 | 0 | 179 |
| 14 | 3 | 12 | 2 | 2 | 3 | 0 | 0 | 378 |
| 30 | 6 | 24 | 5 | 4 | 5 | 1 | 0 | 956 |
| 60 | 12 | 51 | 10 | 8 | 8 | 1 | 1 | 2,319 |
| 90 | 18 | 75 | 15 | 12 | 10 | 2 | 2 | 3,820 |
| 365 | 73 | 312 | 62 | 52 | 12 | 5 | 6 | 13,338 |

\* XP = Atlas (tetto 30/giorno) + classiche + Stagioni + novità 2.0; senza gli XP storici di titoli, voti, note, preferiti e distintivi. Il totale include anche, per il veterano, gli XP una tantum dei sigilli riconosciuti retroattivamente (v. §7).

## 6. Da dove arrivano gli XP (90 e 365 giorni sono nella tabella §5; composizione a 365 giorni)

| Profilo | rapporti | ordini | sostitute | classiche | atlas | capitoli | campagne | sigilli | mandati | archivio | stagioni | Totale | Stagioni con +250 dalla 7ª |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| occasionale | 1,560 | 2,600 | 0 | 3,900 | 728 | 480 | 600 | 150 | 240 | 80 | 3,000 | 13,338 | 3,000 |
| regolare | 3,900 | 4,680 | 3,717 | 8,952 | 3,900 | 480 | 600 | 150 | 240 | 80 | 7,000 | 33,699 | 5,000 |
| intensivo | 5,475 | 5,200 | 4,473 | 4,012 | 10,950 | 480 | 600 | 150 | 240 | 80 | 6,500 | 38,159 | 4,750 |
| veterano | 3,120 | 4,680 | 5,200 | 47 | 3,120 | 0 | 600 | 50 | 240 | 80 | 4,500 | 21,637 | 3,750 |

**Lettura.** Le novità 2.0 non aprono una fonte infinita: Rapporti + Ordine + sostitute valgono al massimo 300 XP/settimana, pari a una sola missione classica da 250–300. La voce più grande resta la **Stagione** (+500, regola esistente non modificata): con più missioni utili le Stagioni arrivano più spesso. Decisione per te: mantenere +500 sempre, oppure +500 per le prime sei Stagioni narrative e +250 dalla settima (ultima colonna).

## 7. Retroattività e veterano

- Riconoscimento retroattivo **solo** da dati già registrati e verificabili (titoli visti, note, voti, dossier esplorati con data, partite e giochi registrati). Nessun obbligo di rivedere nulla.
- XP retroattivi una tantum dei sigilli già soddisfatti dal veterano: **100 XP** (proposta: assegnati, perché sono certificazioni nuove, non titoli ricalcolati). I capitoli di campagna riconosciuti retroattivamente danno **solo prestigio**; l'XP dei capitoli si assegna solo ai progressi nuovi; così non si duplica l'XP già dato dal titolo visto.
- Gli XP reversibili del sistema storico non diventano permanenti: restano calcolati come oggi.

## 8. Catalogo iniziale e attività rinnovabili

- **Catalogo iniziale (finito)**: 5 campagne, 12 sigilli, 11 mandati (3 passi), 8 voci di Archivio sigillato, 4 mandati leggendari incluso Variante Prima. Regolare: completo al giorno 76.
- **Rinnovabili (restano dopo la padronanza)**: Rapporti del giorno, Ordine della settimana, sostitute, Stagioni (ciclo di nomi e titoli, nessun azzeramento dei progressi permanenti), missioni classiche finché c'è contenuto, XP Atlas, obiettivi personali e **nuove campagne/capitoli** che arrivano con ogni nuova uscita o espansione dei dati.

## 9. Sensibilità (profilo regolare, tutte le azioni per giorno attivo moltiplicate)

| Ritmo | 1° sigillo | 1ª campagna | 1ª spec. | Tutte spec. | Tutte campagne | 1ª Stagione | Variante | Catalogo |
|---|---|---|---|---|---|---|---|---|
| ×0.7 | 3 | 10 | 17 | 51 | 69 | 14 | 76 | 108 |
| ×1.0 | 2 | 7 | 13 | 37 | 48 | 14 | 54 | 76 |
| ×1.5 | 2 | 5 | 9 | 24 | 33 | 10 | 37 | 63 |

A ritmo ×0,7 il catalogo supera i 90 giorni; a ×1,5 si chiude in poco più di 60 (e tutto il resto avviene prima): nessun blocco impedisce di andare veloci. Le soglie vanno ricalibrate sul collaudo reale (M16: il catalogo effettivo si approva prima dello sviluppo).
