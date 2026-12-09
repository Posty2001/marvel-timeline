# Friends 3.0 — Proposta delle anteprime grafiche (D13, da approvare)

**Non sono state prodotte anteprime.** Questo documento propone cosa realizzare, dopo l'approvazione dell'elenco. Nessuna nuova direzione artistica: TVA Design System, coerenza cromatica M5.2, riferimenti Quiz 2.0 / Centrale TVA / Tessera. Dati sintetici, emulazione Chromium (non Safari reale).

## Problemi attuali da risolvere (dalle 16 catture)
Barra delle schede iPhone che esce dallo schermo (Serate tagliata), 7 schede + Sala storica, Squadre ancora visibile, icone miste SVG/emoji, titolo «FRIENDS»/«TVA Friends» incoerente, linguetta Miss Minutes sovrapposta al contenuto, iPad senza layout dedicato.

## Schermate proposte (iPhone 390×844 + iPad verticale/orizzontale)
1. **Insieme** (Home della coppia): carta del partner (da Tessera/Variante/Evolution), stato del legame, novità, prossima serata, sfida in corso.
2. **Chat**: elenco messaggi, composer sopra la tastiera, stato di invio/offline.
3. **Attività**: Serate · **Nexus Match** (tre stati per titolo + elenco match) · Duelli (asincrono; realtime solo se approvato).
4. **Rankings condivisi**: i miei condivisi · del partner · confronto affiancato con indicatori di affinità.
5. **Archivio** condiviso + «Sala storica» come voce secondaria.
6. **Legame e privacy**: invito a codice, conferma del creatore, mappa di visibilità unica (la stessa della Tessera), blocco/uscita, backup.
7. **Stati**: vuoto (nessun legame), invito in attesa, offline, errore di sincronizzazione, partner bloccato.
8. **iPad**: due pannelli (elenco + dettaglio, chat a destra); verticale con rail laterale.
Navigazione iPhone: 5 voci (Insieme, Chat, Attività, Rankings, Archivio); campanella delle comunicazioni nell'intestazione; Squadre assente dalla UI.

## Controlli di qualità previsti (alla produzione delle anteprime)
Baseline e confronto con `visual_check.py`/`compare_shots.py`, rubrica a 10 criteri, tap ≥ 44 px, contrasto AA, nessuna sovrapposizione con la linguetta Miss Minutes, parole non spezzate. Il giudizio estetico finale è dell'utente.
