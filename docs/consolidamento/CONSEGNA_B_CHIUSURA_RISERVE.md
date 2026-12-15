# Consegna B — chiusura delle riserve (decisioni dell'utente, 15/12/2026 20:25)

Stato: **build B `20261215-1530-b` (commit `d427aea`) IN TEST, NON completata.** Direzione generale favorevole; redesign non integralmente completato. Solo TEST, produzione congelata, nessun deploy autonomo, budget ≤ 1 €/mese. Collaudo Apple e Friends F4 **non** dichiarati superati. La Consegna C resta subordinata all'autorizzazione dell'utente.

## Decisioni
| # | Tema | Decisione |
|---|---|---|
| 1 | «Rete Ragnatele» | Il requisito (anteprima dello sfondo Tessera) è trasferito alla **Consegna C**, nella revisione completa di Tessera e Atelier. Preservare ricompensa, emblema e sblocchi (12 sfondi, sblocchi retroattivi e permanenti, nessun XP nuovo). |
| 2 | Maniglia Miss Minutes | Approvata la rimozione dalle schermate Rankings a tutto schermo. Da verificare: ricomparsa all'uscita e nessuna copertura di contenuti nelle altre sezioni (esito sotto). |
| 3 | HUD «Agente sul Campo» | Approvato nell'hub Arcade tramite **contratto di sola lettura** con Missioni/Evolution. Non duplicare il calcolo dei progressi; nessun XP assegnato dall'hub. |
| 4 | Who Am I? / Secret Wars Draft | Autorizzata l'armonizzazione grafica e la compatibilità con il tema unico. Conservare personalità, motori, regole e salvataggi. |

## Interventi residui e destinazione (proposta di assegnazione; si confermerà all'autorizzazione di ciascuna consegna)
Regola: **nessuna micro-release esclusivamente grafica**; gli interventi confluiscono nelle build delle consegne indicate.

| ID | Intervento | Destinazione | Note/vincoli |
|---|---|---|---|
| RES-B1 | «Rete Ragnatele»: anteprima sfondo Tessera | **Consegna C** (CP5, revisione Tessera/Atelier) | Tessera 3.0 oggi congelata: si scongela solo con l'autorizzazione di C; T0 e censimento come guardie |
| RES-B2 | Rankings: revisione completa di Archivio, Podio, Top, Tier List, Modelli, Immagini, Statistiche, Filtri, Cestino, Backup (non solo palette), valorizzando classifiche, immagini disponibili e risultati; confronto reale vs anteprime approvate | **Consegna E** (area Gioco/Rankings) | Motore `tvaRankings` e classifiche personali invariati; alternative accessibili al trascinamento da preservare |
| RES-B3 | Rankings: **Confronto Friends** | **Consegna C** (CP10 Friends, identità unica) | Dipende da F4 e dalla privacy ascoltatori (R-001) |
| RES-B4 | Home: miglior uso dello spazio su iPad e desktop | **Consegna C** (Home come hub di identità) | Mantenere gli attuali layout A7 come baseline |
| RES-B5 | Home: locandine reali, font, leggibilità, navigazione, sovrapposizioni Miss Minutes | **Collaudo Apple dell'utente** (B) + **Consegna D** per le locandine mancanti (CP11 Timeline) | Non verificabile in sandbox (rete assente) |
| RES-B6 | Arcade: tre identità distinte, progressi, sigilli, HUD «Agente sul Campo», D-ARC-1 | **Consegna E** (CP6/CP8) | Contratto di lettura Missioni→Arcade da approvare prima dell'implementazione; D-ARC-1 intatta |
| RES-B7 | Who Am I? e Draft: armonizzazione al tema unico | **Consegna E**, nello stesso intervento di RES-B6 | Nessuna modifica a motori/regole/salvataggi |
| RES-B8 | Obiettivo estetico 9,5/10 | Tutte le consegne | Non abbassato a 9/10; autovalutazione B ≈ 8,8 (non autorevole): scarto da colmare con RES-B1…B7 |
| RES-B9 | Atlante / Mappa Multiverso | Progetto condiviso dedicato **prima** della Consegna D | Invariato |

## Verifica richiesta dalla decisione 2 (eseguita, Chromium emulato — NON Safari/iPad reali)
Test `tests/b6_mmfab_test.py` (iPhone 390×844, iPad verticale 820×1180, desktop 1440×900): FAIL totali 0 dopo le correzioni sotto. Ha rivelato **due difetti reali introdotti dalla build B**:
- **R-030 (corretto nel branch, non nello ZIP consegnato):** dopo l'uscita da Rankings la maniglia **restava nascosta fino al ricaricamento** (`close()` mette `hidden` sulla radice ma la lascia nel DOM; la regola `html:has(.rk-root)` continuava a valere). Corretto in `assets/rankings-b.css` con `html:has(.rk-root:not([hidden]))`.
- **R-031 (corretto nel branch, non nello ZIP consegnato):** nella schermata introduttiva la maniglia agganciata in basso copriva il bordo destro (≈10 px) del pulsante «Inizia il viaggio» su iPhone 390×844. Corretto in `assets/home-b.css`: finché il viaggio non è iniziato la maniglia non si aggancia in basso (resta al 42 % dell'altezza, a meno che l'utente l'abbia trascinata).
Esito misurato: maniglia visibile e nel viewport in Home, Timeline, Missioni, Atlante; nascosta in Rankings; visibile e agganciata in basso all'uscita (due cicli apri/chiudi con posizione identica); nessun controllo con centro coperto o >35 % dell'area coperta nelle sezioni raggiunte. Sovrapposizioni marginali (≤18 %) con link in scorrimento (es. «Tutte ›» in Missioni) restano, inerenti a un pulsante trascinabile. Non verificate: Tessera e Friends (voci non presenti nella barra in questi viewport), Arcade (pagina separata senza maniglia), Safari/iPad reali.

## Conseguenza per lo ZIP già consegnato
`NETLIFY_TEST_20261215-1530-b.zip` **contiene R-030 e R-031**. Le correzioni sono nel branch e confluiranno nella prima build successiva; **non** è stata prodotta una nuova build (nessuna micro-release). Se l'utente vuole collaudare su dispositivo senza questi due difetti prima di C, può chiedere una build di sola correzione.


### Home — accessi prioritari TVA Arcade / TVA Rankings (richiesta dell'utente 15/12/2026 20:56): IMPLEMENTATO nel branch (solo CSS `assets/home-b.css`), NESSUNA nuova build; non completata
Solo due accessi rapidi in alto, affiancati, subito sotto l'intestazione dell'agente e prima di «Prossimo titolo» (iPhone: 2 colonne verticali; iPad verticale/orizzontale e desktop: due banner larghi a tutta larghezza con icona, titolo, sottotitolo e motivo grafico proprio — ruota per Arcade, podio per Rankings). Nessun pulsante Quiz separato (Quiz Marvel 2.0 è dentro Arcade); nessuna duplicazione (la nav «Accessi rapidi» resta vuota/nascosta); markup, id, JS e destinazioni invariati (`index.html` non modificato, T0 non toccata). Righe di griglia riordinate nei 4 layout. Test `tests/b7_home_access_test.py` (ordine, affiancamento, visibilità senza scorrere, ≥44 px, nessun overflow, apertura Rankings) 0 FAIL; regressioni: b1, b2, b6, `a7_test` 110/110, `f13_open_test` 98/0. Chromium emulato, locandine reali non verificabili in sandbox; Safari/iPad reali NON eseguiti. Confluisce nella prima build successiva insieme a R-030/R-031. Collaudo Apple e F4 NON superati; produzione congelata; nessun deploy.
