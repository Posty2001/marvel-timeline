# DECISIONI CP0.1 — registro (15/12/2026 01:37) — nessuna implementazione, solo registrazione

Fonte: messaggio dell'utente «CP0.1, decisioni e preparazione Consegna A». Solo TEST, produzione congelata, ≤1 €/mese, nessun deploy autonomo.

## Riferimento build F4 (conservato)
2.171 personaggi consultabili · 79 universi consultabili · 6.801 voci · 8.372 relazioni narrative (993 verificate). Le discrepanze residue canon/runtime/classificazioni/livelli/contatori si risolvono in **CP4**.

## Decisioni approvate (le proposte di `PROPOSTE_TECNICHE_CP0_REV.md` diventano decisioni, con le precisazioni)
1. **Agente sul Campo**: equivalenza **1/2/3 giochi diversi** includendo Quiz Marvel 2.0; completamenti richiesti, XP, ricompense e progressi storici invariati. Implementazione **solo nella fase pertinente** (Arcade/CP8), non ora.
2. **D12**: pipeline incrementale approvata; tutto lo staging preservato; standard storico integrale (≥2 fonti indipendenti OPPURE 1 primaria inequivocabile); nessuna promozione automatica non verificata.
3. **SDK Firebase**: preferito il **vendoring locale** delle versioni già in uso (10.13.0). Prima di applicarlo verificare provenienza, licenza, integrità (hash) e compatibilità; evitare duplicazioni degli SDK quando tecnicamente possibile **senza compromettere l'isolamento tra Firebase classico e Friends** (app con nome `tva-friends3`); nessun aggiornamento arbitrario. Nota tecnica da verificare in A: gli SDK classici sono UMD *compat* e quelli di Friends sono moduli/compat vendorizzati separatamente → la condivisione è possibile solo se le versioni coincidono e l'isolamento delle istanze resta garantito; altrimenti due copie locali documentate (costo ~peso).
4. **Missioni M0–M2 C1–C7**: approvati. Prima dati sintetici rappresentativi, poi confronto **non distruttivo** su dati reali di prova (copie/esportazioni, mai scrittura sul profilo reale).
5. **Obiettivi personali**: specifica CP6 confermata; nessun nuovo XP/ricompensa senza approvazione.
6. **F3-R3**: accorpata alla prossima modifica regole necessaria; **privacy degli ascoltatori obbligatoria prima della release**.
7. **Eccezioni al congelamento**: consentite le revisioni del Consolidamento Premium, con baseline, guardie, salvataggi e rollback.

## Image Resolver — riconciliazione
- **D-IR-14**: pilota iniziale di **10 personaggi**. **D-IR-15**: hardware **ancora da accertare** (nessuna azione). **D-IR-16**: indicazione **discreta** delle immagini AI (badge «AI» non invadente; provenienza in file separato). **Nessuna produzione massiva.**
- **Riconciliazione 2.147 ↔ 2.171** (calcolo, `censimento_db_f4.json`): modello Image Resolver = 1.976 identità canon + 171 varianti = **2.147**. Catalogo «Personaggi» = 2.147 + **24 entità cosmiche** (canon 22: Δ2 già in CP4) = **2.171**. Dunque le **entità cosmiche** (es. figure cosmiche/divinità) non sono nel modello ritratti. Decisione di inclusione = da prendere in CP4 (proposta: includerle nel modello come categoria separata, senza produzione massiva). Le 4 voci storiche variante/cosmica classificate come identità nel canon restano già nelle 1.976.
- Ritratti approvati, decisioni sull'importazione privata (ZIP+manifest, nessun upload), pilota (Maggott, Hypno-Hustler al posto di Knull/Doom), badge «AI», 0 immagini nel repository/ZIP/deploy: **tutti preservati**; importazione ancora sospesa.

## NUOVO REQUISITO OBBLIGATORIO CP4 — Atlante e Osservatorio (Mappa del Multiverso)
L'utente revisionerà **personalmente con ChatGPT** l'intera struttura dell'Atlante e soprattutto la Mappa del Multiverso: l'attuale Osservatorio (decine di piccoli nodi in cerchio) è giudicato graficamente e strutturalmente insoddisfacente. **CP4 (Consegna D) prevede una revisione progettuale specifica PRIMA dell'implementazione**, da valutare:
organizzazione e gerarchia dei dati · distinzione tra universi, dimensioni, realtà alternative e raggruppamenti editoriali · navigazione progressiva per livelli · scalabilità oltre i 79 universi · ricerca, filtri, collegamenti narrativi · schede degli universi · confronto tra universi · integrazione con personaggi, varianti, opere, Timeline · layout dedicati iPhone/iPad/desktop · direzione artistica premium coerente con TVA Archives.
Vincoli: **non inventare collegamenti canonici**; presentare **struttura funzionale e anteprime da approvare** prima di implementare; CP4 NON anticipata (Consegna D).

## Consegna A
Preparazione mantenuta. **Avvio subordinato** a: conferma dell'utente sul collaudo funzionale F4 + approvazione delle decisioni sopra (ricevuta) → resta mancante la **conferma del collaudo funzionale F4**. Micro Roadmap post-consolidamento preservata integralmente.
