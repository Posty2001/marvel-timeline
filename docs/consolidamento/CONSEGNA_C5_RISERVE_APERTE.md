# Consegna C — build C5 (`20261220-1130-c5`): riserve ancora aperte

Nessuna riserva è dichiarata chiusa da Claude: la decisione è dell'utente dopo il collaudo reale. Elenco completo e storico in `REGISTRO_RISERVE_PRE_RELEASE.md` (append-only).

## Direttamente collegate alla C5
| ID | Stato dopo la C5 | Cosa manca per chiuderla |
|---|---|---|
| **R-001** privacy degli ascoltatori / epoche di canale | **APERTA.** Lato client: epoche, code, risposte asincrone e dati per account corretti e provati su simulatore (60/60). Regole FC: kit c2.4 collaudato 118/118 dall'utente e pubblicato su `tva-friends-test` (riferito, non verificato da Claude). | Collaudo reale con due account (`CONSEGNA_C5_CHECKLIST_COLLAUDO_DUE_ACCOUNT.md`) e approvazione dell'utente. |
| **R-042** preferenze locali per account | **Corretta in TEST** (ambito account × Nexus, backup `pid~uid`, quarantena dei dati storici). | Collaudo reale (passi 5–7 della checklist). |
| **R-043** code dopo revoca/blocco/rotazione | **Corretta in TEST** (`settle()`, voci non più eseguibili, intenzione conservata «da riconfermare»). | Collaudo reale (passi 2–4). |
| **R-044** *(nuova)* | La pulizia (`settle`) agisce quando il modulo Attività è attivo; per il Nexus chiuso mentre l'app è chiusa le voci restano sul dispositivo ma NON sono eseguibili (timbro di epoca). Voci di Nexus non correnti non vengono toccate. | Decisione se serve una pulizia anche all'avvio per tutti i Nexus. |
| **R-045** *(nuova)* | La ripresa delle «scelte precedenti» (quarantena) richiede un gesto con conferma; su un dispositivo condiviso potrebbero appartenere ad altra persona. | Decisione dell'utente sul testo/uso; nessuna euristica automatica. |
| **R-046** *(nuova)* | Prova delle regole FC con **due account reali** e Safari/iPad reali per questo comportamento (sul simulatore le regole non sono applicate). | Collaudo dell'utente. |

## Consegna C e sezioni collegate (invariate)
- R-003 punteggi dei duelli fidati lato client e sessioni `rt` non cancellabili; R-002 F3-R3 (modifica regole + nuovo collaudo ufficiale).
- R-005/R-023 collaudo Apple reale e Friends F4; R-025 aspetto con font/locandine reali; R-033 obiettivo 9,5/10 non raggiunto.
- R-032 revisione completa Rankings; R-037/R-040/R-041 audit visivo (AV-01 non riprodotto) e segnalazioni S1–S12 di ChatGPT.
- Restyling Friends rev.3 completo e storico delle epoche tra dispositivi (richiede modifica regole: solo dopo l'esito del collaudo).

## Fuori Consegna C (preservate, non toccate)
Consegna **D** (Atlante/Mappa: progettazione condivisa prima del codice, R-039), **E** (Arcade, Who Am I?, Draft, HUD, R-027/R-038, R-008/R-009), **F**; RES-B1…B9; microfasi future; tutte le riserve R-004…R-024 e R-026, R-028…R-031, R-034…R-036.

## Aree congelate non toccate
Produzione, kit FC c2.4 (regole SHA `0602328c…eef1`), baseline F0–F3, `package-lock.json`, Tessera 3.0 (`tessera2.css` identico), Miss Minutes, Atlas a70, Database Expansion db9, Quiz Marvel 2.0, Missioni ed Evolution 2.0.


## Aggiornamento C5.1 (20/12/2026, build `20261220-1800-c51`)
- **R-044 — accettata provvisoriamente, con prova:** `tests/fc_queue_test.py` T8 dimostra che al riavvio non parte nessuna operazione invalidata (epoca precedente, campo `u` di un altro account, coda di un altro account, Nexus chiuso). Difetto trovato e corretto dal test: `mineIt` verificava solo l'epoca; ora richiede **epoca E account** coincidenti.
- **R-045 — chiusa in TEST:** le scelte storiche di proprietario incerto restano in quarantena (`lg`) e nella copia `…-v1bak`; **nessuna interfaccia** le mostra o le attribuisce (rimossa la scheda «Riprendile»); non sono usate, inviate né esportate nel backup.
- **Copia di migrazione fallita:** se la copia `…-v1bak` non è confermata, `save()` non scrive più la versione 2 (`MIGBLOCK`): il salvataggio v1 resta identico (T9). Conseguenza dichiarata: finché la copia non riesce, le scelte nuove vivono solo in memoria.
- **Backup:** validatori/importatori allineati a `pid~uid` (`mpSane` in `index.html`: regex e limite 12), compatibilità col formato storico `pid`; export (file e backup locale) = solo l'account corrente tramite marcatore locale `cu` (mai esportato), cloud = nessuna preferenza Match.
- **R-047 (nuova):** il marcatore `cu` è scritto da Friends quando l'account è riconosciuto e rimosso quando non lo è; se l'app viene chiusa senza passare da Friends dopo un cambio di persona sul dispositivo, `cu` può restare quello dell'ultimo account (l'export resterebbe comunque limitato a quell'unico account). Da verificare sul dispositivo reale.

- **R-047 (C5.2): RISOLTA IN TEST.** L'account del backup si verifica dalla sessione Friends viva con e-mail verificata (`tvaF3UI.state()`), non dal marcatore `cu`; senza identità verificabile nessuna preferenza Match è esportata (`tests/c5b_backup_test.py` 1d/1e, red‑green). Da riconfermare su dispositivo reale.
- **R-048 (nuova):** la Tessera condivisa in Friends mostra avatar + emblema (finitura predefinita) + testi dei campi autorizzati, non una carta completa; la carta intera richiederebbe un renderer senza XP (da decidere in una consegna successiva).
