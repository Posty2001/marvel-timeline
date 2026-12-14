# F4-01 — Tessera del partner non sincronizzata: causa radice, correzione, prove

**Sintomo (collaudo reale 14/12):** il secondo account (PC) vede il nome di Posty ma «In attesa della sua Tessera» anche dopo che Posty ha condiviso dall'iPhone.

## Catena verificata (account → consensi → pubblicazione → lettura)
| Anello | Esito dell'analisi |
|---|---|
| Collegamento account↔VAR-ID, consensi, `tvaTesseraPublic`, `buildCard` | corretti: la card si pubblica solo con `consent.minimal`, Tessera leggibile e VAR-ID coerente (prova: la card compare sul server) |
| Regole F3 su `pairs/$pid/card` | corrette (88/88 sul collaudo ufficiale); lettura = membro verificato + Nexus attivo + nessun blocco |
| Pubblicazione (`reconcile`, `pubBusy`) | **difetto A**: un'eccezione sincrona (`needOnline()` lanciava fuori dalla promessa) lasciava `pubBusy` bloccato: nessun nuovo tentativo, nessun errore visibile |
| Ascolto della card del partner (`on()` in `net.js`) | **CAUSA RADICE B**: l'SDK Firebase *cancella* un ascoltatore rifiutato dal server e non lo riaggancia mai. Un solo `PERMISSION_DENIED` transitorio all'aggancio (token/appartenenza non ancora propagati, legame in transizione) lasciava `cards = {}` per sempre → «In attesa della sua Tessera». Il nome compariva comunque dalla cache `pn`. Stessa classe di difetto in chat, attività e sessioni dal vivo |
| Interfaccia | **difetto C**: un solo testo («In attesa…») copriva «non condivisa», «in sincronizzazione», «revocata» ed «errore» |

## Correzione
- `friends3/net.js`: `on()` riaggancia da solo dopo un errore con attesa crescente (1,5 / 4 / 10 / 30 / 60 s) finché non viene chiamato `off`; il chiamante azzera comunque i dati a ogni rifiuto (nessun dato non più autorizzato resta in memoria). `upd()`/`setv()` non lanciano più in modo sincrono.
- `friends3/ui.js`: stati espliciti **Non condivisa / In sincronizzazione / Condivisa / Errore di sincronizzazione / Condivisione revocata**. «Condivisa» compare **solo** quando la card letta dal server coincide con quella attesa (`cardKey`); l'errore di scrittura è registrato (`S.pubErr`) e ritentato; per il partner: nessuna card = «non condivisa» (o «revocata» se l'aveva condivisa), mai un'attesa indefinita. Nessun aggiornamento manuale richiesto.
- Regole, baseline, lockfile: **invariati**. Identità, XP, sigilli, titoli, ricompense, privacy per campo: invariati.

## Prove (Chromium EMULATO + SDK Firebase FINTO)
`python3 tests/f4_sync_test.py` — **11/0**: rosso→verde verificato (prima del fix: 3 FAIL, il partner restava in attesa con ascoltatore negato una volta); ascoltatore negato una volta → si riaggancia e la card arriva; revoca → «Condivisione revocata» sull'altro dispositivo; scrittura rifiutata → mai «Condivisa» e nulla sul server; ritentativo → card sul server → «Condivisa» → il partner la vede senza ricaricare.

## Limite onesto
La causa esatta sul **vostro** collaudo reale (iPhone + PC, Firebase TEST vero) non è riproducibile dalla sandbox: la classe di difetto è confermata e corretta con SDK finto; serve il ricontrollo su due dispositivi reali (checklist in `F4_CHECKLIST_COLLAUDO_REALE.md`). Se il sintomo persistesse, il passo successivo è leggere `S.errors.cards` e `S.pubErr` (visibili nello stato della Tessera) per distinguere rifiuto delle regole da assenza della card.
