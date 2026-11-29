# Missioni ed Evolution 2.0 — M1 «Oggi e missioni ricorrenti» (build `20261129-1830-m1`)
Stato: **implementata in TEST, in attesa di collaudo e approvazione. Non dichiarata completata.** M0 resta approvata tecnicamente ma NON congelata (attesa conferma integrità dati reali). M2–M5 non anticipate.

## Cosa c'è
- `missioni2/engine.js` (motore puro, Node-testabile): segnali per differenza di istantanee (solo-crescita), offerta deterministica (giorno + dispositivo, sezioni diverse, mai irrealizzabile), Rapporti 5 XP (max 3/giorno), Ordine della settimana 100 XP, missioni sostitutive 100 XP, sigillo del giorno (3 Rapporti = 1; max 1/giorno, 3/settimana; solo registrato, nessuna UI di Stagione).
- `missioni2/missioni2.js/.css`: schermata **Oggi** (design v2: fascicoli perforati, timbro COMPIUTA, passi, tetto 300 XP/settimana sempre mostrato), scheda d'ingresso «Centrale Operazioni» in cima al pannello Missioni della Centrale TVA, sentinella (avvio inattivo, ritorno in primo piano, controllo leggero ogni 20 s a pagina visibile; nessuna rete), avviso a comparsa.
- Integrazione minima in `index.html`: loader lazy; `leggiXpMissioni2()` (una riga additiva nel totale XP, solo crediti `v2`); listener che aggiorna la Tessera dopo un credito. SW: 3 file in precache.
- Chiavi: registro permanente `marvel-ultimate-timeline-missioni-v2` (M0, in profilo/backup/sync); **stato locale transitorio** `marvel-ultimate-timeline-missioni-v2-oggi` (istantanea, offerta del giorno, progressi Ordine/sostitute): NON nel profilo (si rigenera; i risultati vivono nel registro).

## Regole applicate
Nessun credito retroattivo al primo avvio (baseline). Un segnale conta una volta (`consume` nel registro): togliere e rimettere preferiti/voti/note, annullare e rifare, non rigenera il credito; il confronto è solo-crescita. Tetti: 3 Rapporti/giorno, 300 XP/settimana (Rapporti+Ordine+sostitute); oltre il tetto il completamento è registrato con 0 XP, mai negato. Orologio: politica M0 verificata in esercizio (data avanti di 3 giorni poi corretta: app operativa, nessun doppio credito). Conflitti tra dispositivi: invariata la risoluzione esplicita (nessuna fusione a tre vie finché non c'è snapshot affidabile); il registro v2 è solo-crescita e le chiavi `rap-<giorno>-<modello>`, `ord-<settimana>-<catena>`, `sost-<settimana>-<tipo>`, `sigillo-<giorno>` sono idempotenti.

## Limiti dichiarati (nessuna specifica inventata)
1. **Rapporti riconoscibili: 13 su 24.** Mancano (segnali non ancora affidabili): saga già iniziata, scheda di saga mai iniziata, esplora un hub, confronto universi, percorso tra identità, mondo Quiz mai giocato, Sigillo giornaliero Quiz, Tessera (titolo/vetrina), ecc. Non offerti finché non esiste un segnale vero.
2. **Ordini: 7 catene su 10.** Escluse O3, O5, O10 (hub, confronto, percorso). I vincoli di legame tra i passi (stessa saga/serie/universo) NON sono applicati; i passi valgono in qualunque ordine. Un solo Ordine per settimana (il «rinnovabile» oltre la settimana non è specificato).
3. **Sostitute: 4 su 8** (voti×3, note×2, relazioni×5, hub completato). Rilevata l'irraggiungibilità di settimanale, tematica e saga dallo stato della Centrale TVA; **Archivio segreto non rilevabile** (non indistinguibile da «non ancora completato»): nessuna sostituta per quel tipo.
4. Disponibilità Episodi/Atlante/Quiz assunta sempre vera (contenuti ben oltre l'uso realistico); Timeline calcolata sui conteggi reali.
5. Gli XP appaiono nel totale/rango della Tessera al successivo aggiornamento (evento `tva:m1-xp` subito dopo il credito).
6. Verifica visiva su Chromium emulato (iPhone 390, iPad 820): non è Safari/iPad reale. Font reali non disponibili nel sandbox (fallback).
7. Garda T0: il blocco XP era confrontato per identità con il riferimento Git; la guardia E1 ora ignora **solo** la riga `leggiXpMissioni2()` (modifica dichiarata); il resto del blocco resta identico.

## Verifiche
`node tests/m1_engine_test.js` 13 · `python3 tests/m1_ui_test.py` 16 · `node tests/m0_core_test.js` 32 · `python3 tests/m0_ui_test.py` 17 · `python3 tests/tessera_t0_test.py` 56 · censimento OK · `tessera2_core_test.js` 12 · `a5_test.js` 46 · `release_packaging_test.py` 17 · `sw_cold_offline_test.py` 0 fail. ZIP `NETLIFY_TEST_20261129-1830-m1.zip` 15,69 MB, 826 file, errori 0 (avviso crawl index.html preesistente).

## Rubrica 10 criteri (autovalutazione, giudizio finale dell'utente)
identità 9 · composizione 9 · tipografia 9 · coerenza cromatica 9 · gerarchia 9 · usabilità 9 · responsive 9 · animazioni 8 (solo un avviso a comparsa) · dettagli 8 (nessuna schermata Stagioni/Campagne per scelta) · accessibilità 9. Controllati: nessun overflow, bersagli ≥ 44 px, Esc chiude, focus visibile, reduced-motion.
