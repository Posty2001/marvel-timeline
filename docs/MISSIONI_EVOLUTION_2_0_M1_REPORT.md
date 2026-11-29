# Missioni ed Evolution 2.0 — M1 «Oggi e missioni ricorrenti» (build `20261129-2000-m1b`)

Stato: **implementata in TEST, in attesa di collaudo Apple e approvazione. NON dichiarata completata.** M2–M5 non avviate; M0 non congelata (attende la conferma dell'utente sui dati reali).

## Cosa è stato completato (richiesta del 29/11 17:03)
1. **Catalogo integrale: 24/24 Rapporti, 10/10 Ordini, 8/8 sostitute.** 41 attività su 42 sono operative ora (segnale reale). Unica non operativa: **S3** (capitolo di una campagna) → dipende dalle Campagne di **M2** (non da M4); il contratto `tvaM1Segnali.emit({k,id,g})` è pronto. Nessuna attività dipende da M4; nessun segnale simulato. Matrice completa: `docs/MISSIONI_EVOLUTION_2_0_M1_MATRICE_42.md` (generata da `tvaM1.matrice()`).
2. **Ordini**: legami logici applicati (stessa saga/serie/universo/personaggio dove richiesto), passi ordinati solo dove significativo (passo bloccato mostrato come tale), **un solo Ordine per settimana** (chiave `ord-<sett>`, nessuna rigenerazione).
3. **Disponibilità reale** (`missioni2/segnali.js`): ogni modello è offerto solo se esiste un'azione nuova realizzabile oggi; alternative rinnovabili (nuovi titoli in uscita, altre saghe, altri hub…); un veterano non riceve mai missioni impossibili (può avere meno di 3 Rapporti al giorno).
4. **Archivio segreto (sostitutiva)**: assegnata solo se la classica non è più raggiungibile; nessuno spoiler (nome neutro), ricompensa distinta (`sost-<sett>-<tipo>`), una per tipo e settimana.
5. **Protezione dei progressi**: tutto lo stato M1 è nel registro permanente `marvel-ultimate-timeline-missioni-v2` (`st.cons`: offerta `sel:`, avanzamenti `op:`/`sp:`, segnali consumati `r-…`), merge commutativo e solo-crescita → cambio dispositivo, ripristino di backup e rigenerazione dello stato locale non perdono progressi, non cambiano le missioni assegnate (vince la versione più alta, poi il minimo lessicografico) e non duplicano crediti (chiavi idempotenti). L'unico stato locale è l'istantanea del Quiz (fuori dal profilo): se si perde, nessun credito retroattivo. Regole XP approvate invariate (+5 Rapporto, +100 Ordine, +100 sostitutiva, tetto 300/settimana, 3 Rapporti/giorno, sigillo 0 XP).
6. **Qualità grafica**: design v2 invariato. Anteprime REALI dell'implementazione (Chromium emulato, non Safari) in `docs/missioni2/m1b/`: iPhone 390×844 (3 Rapporti, 2 Rapporti, Ordine con passo bloccato) e iPad 820×1180.
7. **Matrice dei 42**: vedi file sopra (stato, fonte, disponibilità, alternativa, anti-farming).

## Difetto trovato e corretto (causa radice)
L'apertura di una scheda dalla Timeline non è `details[open]`: l'app la monta come **pagina** (`li.card-wrap.td-page`) e richiude subito il `<details>`. L'osservatore basato su `toggle` non riceveva mai l'apertura reale (T6 mai accreditata). Ora si osserva la comparsa della classe `td-page` (con `toggle` come ripiego).

## Definizioni provvisorie — da approvare (non inventate, dichiarate)
Hub esplorato = vista ≥ 10 s; confronto/percorso = vista ≥ 2 s (percorso con risultato non vuoto); «recente» = 7 giorni (visione) / 12 mesi (uscita); «voce nell'Atlante» di un titolo = dossier di un'identità che vi compare; O9: primo passo «saga in corso» auto-assegnata e registrata; X1 al massimo una volta a settimana; raccolta ≥ 3 voci; Quiz valido = modalità non giornaliera/boss, ≥ 10 domande, ≥ 80 %, entro 12 h.

## Limiti onesti
- Solo 3 hub (A2 finito) e 56 emblemi + distintivi/ricompense (X2 finito): le alternative rinnovabili coprono il resto; quando si esauriscono la missione non viene offerta.
- Coppie di universi già confrontate prima di M1 non sono note (conteggio parte da M1).
- Osservazione sul comportamento classico (NON modificato): se la saga/segreto scelta è già interamente vista, la missione classica si completa gratis ogni settimana (+300/+500).
- Progressi transitori della v1 (`…-oggi` precedente) non migrati.
- Verifiche Apple reali (Safari iPhone/iPad) da fare dall'utente.

## Verifiche (fresche, build m1b)
`node tests/m1_engine_test.js` 19 · `python3 tests/m1_ui_test.py` 17/17 · `node tests/m1_relkey_test.js` (1276/1276 relazioni, parità con Atlas A5) · `python3 tools/missioni2_dati.py --verifica` · `node tests/m0_core_test.js` 32 · `node tests/a5_test.js` 46 · `node tests/tessera2_core_test.js` · `python3 tests/tessera_t0_test.py` 56/56 · `python3 tools/tessera_censimento.py --verifica`.

## Rubrica 10 criteri (autovalutazione; il giudizio estetico finale è dell'utente)
Identità visiva 9 · composizione 9 · tipografia 9 · coerenza cromatica 9 · gerarchia 9 · usabilità 9 · responsive 9 (iPhone/iPad emulati) · animazioni 9 (nessuna nuova) · cura dei dettagli 9 · accessibilità/leggibilità 9. Nessuna modifica grafica rispetto al design v2 approvato.
