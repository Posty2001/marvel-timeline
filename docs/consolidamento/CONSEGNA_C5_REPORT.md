# Consegna C — build C5 cumulativa (R-042, R-043, R-001 lato client)

**Stato: IN TEST, in attesa del collaudo reale con due account e dell'approvazione. Consegna C NON completata. R-001 APERTA.** Solo branch `test/tva-archives`; produzione congelata; nessun deploy; budget invariato. Regole FC (SHA-256 `0602328c…eef1`), kit FC c2.4, baseline F0–F3 e lockfile **invariati**; le regole FC risultano già pubblicate dall'utente su `tva-friends-test` (riferito dall'utente, non verificato da Claude): **non si richiede una nuova pubblicazione**.

La build contiene tutto C1–C5: Combinazioni e z-order dell'Atelier (C1), epoche di canale R-001 (c2–c2.4), Atelier a tre colonne e matrice di compatibilità (C3), Friends rev.3 e sezioni di Insieme con dati reali (C4), verifiche C5 (code, messaggi neutri, pesi dell'Affinità, matrice senza taglio) e le tre decisioni approvate il 20/12 (R-042, R-043, build unica).

## 1. Modello dei dati locali delle Attività (`friends3/act.js`)
Chiave invariata `marvel-ultimate-timeline-friends3-act-v1`, **versione 2**:
```
{ v: 2,
  a:  { <uid>: { <pid>: { pf:{…}, mq:{…}, ps:{…}, rem:{…} } } },   // ambito = account × Nexus
  lg: { pf:{<pid>:…}, mq:{<pid>:…}, ps:{…}, rem:{<pid>:…} } }       // quarantena dei dati storici
```
- **pf** preferenze Match (Sì/Forse/Non ora; «Forse/Non ora» restano locali e private), **mq** intenzioni in coda, **ps** punteggi di duello da inviare, **rem** promemoria già mostrati. Ogni voce porta l'epoca (`ep`) in cui è nata.
- Nulla è condiviso fra account sullo stesso dispositivo: un secondo account vede solo il proprio ambito.
- Chiavi `uid`/`pid` validate (`okKey`: 3–128 caratteri, niente `__proto__`/`constructor`/`prototype`).

### Migrazione dalla versione 1 (nessuna perdita, nessuna attribuzione arbitraria)
1. Prima di tutto si salva la copia `…-act-v1-v1bak` (identica all'originale). La versione 2 si scrive **solo se la copia è stata scritta**.
2. Voci con **account ed epoca verificabili** (timbrate dalla build C4+/C5) → ambito di quell'account (restano legittime e partono se l'epoca coincide).
3. Voci **senza** account o epoca → `lg` (quarantena): **mai eseguibili**, nemmeno in un Nexus senza epoca (nessuna scrittura automatica), mai attribuite all'account corrente.
4. L'utente può riprenderle con un gesto esplicito («Riprendile in questo account» + conferma): i «Sì» tornano **«Da riconfermare»** (mai inviati da soli), le scelte private restano private; le voci in quarantena non si cancellano (segnate come riprese).

### Backup (`friends3-bk-v1`, chiave `mp`)
Nuove voci per account: `mp["<pid>~<uid>"]`. Le chiavi storiche `mp["<pid>"]` restano nel file ma, al ripristino, vanno in quarantena (non adottate in automatico). Il ripristino non riattiva nulla: i «Sì» tornano «Da riconfermare». `sanitizeMp` (chatcore) accetta la chiave con `~` (fino a 12 chiavi, rifiuta `__proto__`).

## 2. Sicurezza delle code
- **Eseguibile solo se** stessa epoca della sessione corrente **e** stesso account (l'ambito); in più il canale globale (`tvaF3Core.epoch`) deve coincidere con l'epoca della voce.
- **`settle()`** (da `ensure`, `guard`, `flushMq`, `retryPending`, `leave`): quando il **contesto apprende** una chiusura/revoca (`kind` = `closed`/`solo`), un blocco, o una rotazione dell'epoca (`kind` = `active` con epoca diversa), le voci della sessione invalidata **non sono più eseguibili**: i «Sì» in coda diventano scelta locale «Da riconfermare»; le scelte private/ritiri in coda si applicano solo in locale; i punteggi dei duelli si scartano con un avviso. Nessun dato è cancellato di nascosto: l'utente è avvisato. Il segnale è il `kind` del Nexus (aggiunto in lettura al contesto, `ui.js`): l'assenza di dati non è mai interpretata come revoca.
- **Risposte asincrone**: ogni scrittura porta un token di sessione (`gen`, account, Nexus, epoca). La risposta aggiorna **solo l'ambito che l'ha avviata** (se la voce non è stata sostituita da una più recente), non tocca stato/flag/schermata della sessione corrente. I flag di occupato (`mbusy`, `busy`) si liberano solo se appartengono alla stessa sessione. Ascoltatori (`watch`, `matchWatch`, `mineIdx`) ignorano callback di sessioni superate; `guard()` ferma la sessione anche al cambio di account.
- **Duello**: nasce con epoca/account; se cambiano prima della fine il risultato non si invia. `reconcileMine` non rimette più in coda da solo alcun «Sì» locale non confermato (diventa «Da riconfermare»).
- **App chiusa / riavvio / offline**: la non-eseguibilità è strutturale (timbro di epoca + ambito per account), non dipende da una pulizia riuscita: una voce persistita di un Nexus chiuso o di un'epoca precedente non parte al riavvio e viene sistemata alla prima apertura di Attività.

## 3. Test (Chromium emulato, SDK Firebase finto: le regole NON sono applicate)
`python3 tests/fc_queue_test.py` — **60/60** (riscritto per la nuova struttura). Copre tutti i casi richiesti:
| Caso | Scenario | Esito |
|---|---|---|
| Q1–Q3 | intenzione/«Sì»/punteggio nati in E1 e ritorno online in E2 | nulla scritto in E1/E2; le intenzioni restano «da riconfermare» |
| T1 | duello iniziato in E1, concluso dopo la rotazione | nessun punteggio pubblicato né in E1 né in E2; l'utente è avvisato |
| T2/T2b | cambio di account mentre una scrittura è in corso | la scrittura resta di Alice; l'ambito di Bob non cambia; nessun flag orfano (**difetto trovato dal test e corretto**) |
| T3/T3b | preferenze private di Alice e coda di Alice sullo stesso dispositivo di Bob | Bob non vede nulla di Alice; la coda di Alice non parte né come Bob né come Alice |
| T4 | migrazione di dati senza proprietario (Nexus con epoca e senza) + dati attribuibili | quarantena + copia v1; nessuna scrittura; ripresa esplicita → «da riconfermare»; dati attribuibili migrano nell'ambito giusto |
| T5/T5b | revoca senza riattivazione; revoca appresa al riavvio | nessuna scrittura; intenzione conservata «da riconfermare»; nessuna perdita |
| T6 | ripristino del backup (con e senza account) | «Sì» da riconfermare; voci senza account in quarantena; nulla ripubblicato; chiavi storiche intatte |
| T7/T7b | ripetizione legittima (stessa epoca/account; anche Nexus senza epoca) | la coda parte e si svuota |

Regressioni eseguite sul codice finale: `f2_ui` 110/0, `f4_ui` 57/0, `fc_ui` 26/0, `f3_ui` 105/0, `f13_open` 98/0, `f4_sync` 11/0, `f2_backup_ui` 13/0, `f2_backup_test.mjs` 44, `f3_core_test.mjs` 15 gruppi, `f2_core_test.mjs` 20, `f1_core_test.mjs` 42/0. Test `f3_ui_test.py` aggiornato solo nella lettura dello stato locale (ora per account) e nel formato del backup (`pid~uid`).

**Non eseguito / non dimostrabile qui:** regole FC applicate da Firebase reale con due account (collaudo dell'utente: `CONSEGNA_C5_CHECKLIST_COLLAUDO_DUE_ACCOUNT.md`); Safari/iPad reali; locandine TMDB reali (sandbox senza rete); emulatore ufficiale per questo cambiamento (le regole non sono state toccate: non è richiesto).

## 4. Modifiche ai file
`friends3/act.js` (stato per account, migrazione, quarantena, `settle`, token di sessione, scheda «Scelte precedenti»); `friends3/ui.js` (solo `kind` nel contesto in lettura); `friends3/chatcore.js` (`sanitizeMp`: chiave `pid~uid`); `tests/fc_queue_test.py` (riscritto), `tests/f3_ui_test.py` (lettura stato/backup). Invariati: regole e kit FC, baseline, lockfile, `tessera2.css`, Tessera, Quiz, Atlas, Missioni, Miss Minutes.

## 5. Limiti dichiarati (non nascosti)
- `settle()` agisce quando il modulo Attività è attivo: se il Nexus viene chiuso mentre l'app è chiusa e l'utente non riapre Attività, le voci restano sul dispositivo **ma non sono eseguibili** (timbro di epoca); vengono sistemate alla prima apertura.
- Voci di altri Nexus (non quello corrente) non vengono toccate finché quel Nexus non è il corrente.
- «Forse/Non ora» ripresi dalla quarantena possono appartenere a una persona diversa da chi li riprende: per questo servono un gesto e una conferma esplicita.
- Il ripristino dei dati storici resta una scelta dell'utente; nessuna euristica attribuisce dati incerti.
- Chromium emulato ≠ Safari/iPad reali.


**Riferimento Git della build `20261220-1130-c5`: commit `605477b` (branch `test/tva-archives`).**


## Addendum C5.1 — build sostitutiva `20261220-1800-c51` (20/12/2026)
Origine: difetto indipendente segnalato da ChatGPT (`normF3 → mpSane` scartava le chiavi `pid~uid`). **Confermato** (rosso/verde con `tests/c5b_backup_test.py`: 7 FAIL sul codice precedente, 8/8 dopo). Interventi: (1) `mpSane` allineato (regex + limite 12), storico conservato; (2) export/import verificati dall'interfaccia reale (`#exportBtn`, `#importFile`); export solo account corrente (`cu`), nessuna preferenza nel cloud, nessuna chiave storica esportata; (3) R-045: scheda/pulsante di ripresa rimossi, dati in quarantena + `-v1bak`; (4) `MIGBLOCK`: con copia di migrazione fallita nessun `save()` sovrascrive la v1 (T9, guasto simulato su `setItem`); (5) R-044: T8 + correzione di `mineIt` (anche `u`). Guardia T0 G7: ammesse solo le tre chiamate additive `f3BkFiltra`. Test: `fc_queue` 63/63, `c5b_backup` 8/8, `f3_ui` 105/0, `f2_backup_ui` 13/0, `f2_backup_test` 44, `f3_core` 15 gruppi, `f13_open` 98/0, T0 76/0, censimento, `ca_innerhtml_guard`, `friends3_config_guard` 19/0. Non modificati: grafica, regole FC, kit c2.4, baseline, lockfile. Non eseguiti: due account reali, Safari/iPad, emulatore ufficiale; il costruttore del profilo per la sincronizzazione cloud non è raggiungibile dall'interfaccia senza account cloud (verificato solo per lettura del codice).

**Riferimento Git della build `20261220-1800-c51`: commit `d65abfe`.**
