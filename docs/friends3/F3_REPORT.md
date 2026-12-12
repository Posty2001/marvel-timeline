# Friends 3.0 — F3 «Attività condivise» e correzione F2-01 (build `20261212-0600-f3`)

Stato: IN TEST, in attesa di collaudo reale con due account e approvazione. F3 NON completata; F4 e Consolidamento Premium NON avviati; nessun deploy.

## 1. F2-01 (priorità)
- Sintomo (collaudo reale): crea Nexus senza partner → revoca codice → impossibile tornare a «Ho un invito»; nessun comando di annullamento.
- Causa radice: (a) la vista restava `solo` perché l'indice `userPairs` esiste; (b) nessun comando client di annullamento/ritiro; (c) le regole F2 non prevedevano cancellazioni di `meta`/`members`/`join`; (d) il vecchio «Annulla la richiesta» azzerava solo lo stato locale, lasciando `join` sul server; (e) dopo l'annullamento `nexusView` restituiva `kind:'none'` e la Home non mostrava la scelta iniziale (trovato dai test, corretto).
- Correzione: `ops.cancelPair` (scrittura atomica multi-percorso), `ops.dropJoin`, comandi «Annulla il Nexus», «Ritira la richiesta», «Rifiuta»; regole A1–A3 (solo creatore e solo senza partner / solo il richiedente o il creatore finché non è membro). Account, Tessera, XP, progressi e ricompense non vengono toccati.
- Prove: `tests/f3_ui_test.py` sezione F2-01 (riproduzione, annullamento negato con partner, ritiro reale, rifiuto, conferma, impossibilità di annullare con partner); `f3.rules.test.mjs` F3-00…F3-03 (simulatore).

## 2. Attività
Match Film · Serate · Duelli · Rankings/affinità DT6 · Live Room a due · Raccolte · Archivio condiviso (dettagli in roadmap). Nessun XP/PC; Quiz 2.0, motore Rankings, Tessera e nuclei congelati non modificati (unica aggiunta a `index.html`: `window.tvaFriendsQuiz`, ammessa dalla guardia G7).
Privacy Match: nel cloud solo i «Sì»; il partner legge il mio «Sì» solo se ha detto «Sì» sullo stesso film. Punteggio duello leggibile dall'altro solo dopo aver giocato.

## 3. Regole e sicurezza
`firebase/friends3-kit/f3/database.rules.f3.json` SHA-256 `2b28b93342c3940e65a0c7ca499ac1a8a55ccff0cd4e5f6a5c871eb43c2edff1`, generate da F2 (invariate). Baseline F0, F1, F2 e lockfile invariati. Unica deviazione di regressione: F1-02 (il creatore non poteva eliminare un `join`) ora permesso per A3. Pubblicazione e `f3/collaudo-f3.ps1` a cura dell'utente.

## 4. Test eseguiti da Claude (esiti reali)
- lint regole 155/0; simulatore NON ufficiale: F3 11/11, F2 14/14, F1 8/8, F0 49/49.
- `node tests/f3_core_test.mjs` 14 gruppi; `python3 tests/f3_ui_test.py` 72/0 (SDK finto, regole non applicate tranne tre condizioni emulate).
- Regressioni: Tessera T0 73/0, censimento, tessera2_core, f11_pubread, f1_core, config guard, f2_core, f2_backup, quiz_csp, f2_ui 110/0, f2_open 31/0 (le restanti nel log finale).
Limiti: simulatore ≠ emulatore ufficiale; Chromium emulato ≠ Safari/iPad; nessun collaudo reale a due account.

## 5. Riserve aperte
1) punteggi duello fidati lato client (nessun XP/PC); 2) `join` orfani possibili; 3) ascoltatori Match non staccati al cambio preferenza (lettura comunque negata dalle regole); 4) preferenze Match locali fuori dal backup D10 (da decidere); 5) interventi di design desktop OBBLIGATORI in F4 (spazio vuoto, pulsanti sproporzionati, tipografia, impatto); 6) «Funzioni classiche» da rimuovere solo dopo verifica; 7) collaudo ufficiale regole F3 e reale a due account.
