---
name: tva-data-guardian
description: Protezione dei dati personali e di salvataggio di TVA Archives (localStorage, IndexedDB, backup/import, sync account, Friends, Firebase Realtime Database, regole di sicurezza). Usare prima di toccare chiavi di salvataggio, profilo, backup/ripristino, ritratti privati, Friends, Firebase o qualunque dato dell'utente.
---

# TVA Data Guardian

Regola 4 della roadmap: **nessuna perdita di dati personali**. Precedenza: utente > `CLAUDE.md`/roadmap > questa skill > `owasp-security`/skill generiche.

## Dove vivono i dati (verificato)
- **Profilo** (esportabile, sincronizzabile): chiavi elencate in `PROFILE_OBJ_KEYS` / `PROFILE_STR_KEYS` di `index.html` (watched, favorites, notes, ratings, missioni, rewards, identity-v1, tessera-style-v1, live-v1, episodes-v1, spoiler-mode/cutoff, ecc.). Importazione = validazione completa PRIMA di scrivere, scrittura **transazionale** con ripristino dello stato precedente.
- **Additive fuori dal profilo** (non rinominare, non ripulire): `marvel-ultimate-timeline-tessera-v2` (Tessera 3.0), `tva-atlante-v2` e `tva-atlante-v2-bak` (progressione Atlas), `tva-mm-fab-y`/`tva-mm-fab-t` (linguetta), preferenze `tva-atlante-ui`, progressi di Arcade/Quiz/Rankings (backup propri: `arcade-backup.js`, `tvaRankingsBackup`).
- **IndexedDB** `tva-atlante-ritratti` / store `ritratti` (chiave = id identità): immagini **private**, mai nel repository, ZIP, deploy, sync o backup. Foto locale della Tessera: esclusa da sync/backup.
- Auto-backup locale (`…-auto-backup`, sospensione `…-backup-hold` in sessionStorage).

## Regole
1. **Mai riscrivere automaticamente dati salvati** per «sanarli»: i resolver leggono soltanto (personaggio preferito, origine universo/luogo). Una scelta esplicita dell'utente prevale sempre su un calcolo (`l'ultima scelta esplicita prevale`).
2. **Chiavi immutabili**: nuove chiavi additive e versionate; ogni nuova chiave va decisa se entra nel profilo (e quindi in backup/sync) o resta locale — dichiararlo nel report.
3. **Ricompense mai revocate**: ricalcoli (conteggi Atlas, regole sblocco) non tolgono XP/badge/sfondi già ottenuti; sblocchi retroattivi e permanenti.
4. **Dati sintetici nei test**: mai profili reali; i test usano profili seminati (`tests/t2_common.py`, `PERS`). **Mai eseguire ripristini cloud su dati reali** (causa storica dell'instabilità `b40c_test`: race nell'init di TVA Live, corretta nel test).
5. **Backup prima di migrazioni**: ogni migrazione di formato scrive prima una copia (`…-bak`) e ha test «prima/dopo» con confronto dei valori su profili con molti dati, con dati vuoti e con dati corrotti.
6. **Input = non fidato**: sanitizzare con whitelist (es. `sane()` in `tessera2/core.js`: id noti, date `YYYY-MM-DD`, titolo ≤ 40 caratteri); output sempre via `textContent`; mai `innerHTML` da dati utente/db.
7. **Privacy verso l'esterno**: dati personali mai inviati a AI online o terzi; verso fonti esterne solo nomi di entità/titoli normalizzati (vedi `tva-ai-engineering`).
8. **Firebase**: Realtime Database + Auth esistenti, `CLOUD_ENABLED=false` finché le regole non sono verificate; regole proposte in `firebase/rules.*.proposed.json` (**NON applicate**): default negato, `auth != null` + `email_verified`, scrittura solo del proprio `uid`, `.validate` su forma/lunghezza, `$other: false`, niente Firestore, niente Cloud Functions, niente servizi a pagamento. Test regole con emulatore (`firebase/emulator`, `fa2_rules_test`); nessuna modifica a Firebase reale senza autorizzazione esplicita.
9. **Friends = una sola identità digitale** (requisito vincolante): la Tessera è il centro; Friends legge la stessa fonte (nome agente, VAR-ID, avatar, motto, titolo, emblema, livello/rango/XP, vetrina, universo/luogo, preferiti, privacy); vietati secondo profilo, doppia personalizzazione, sync artificiali; visibilità nel rispetto della privacy.
10. **Protezioni di consegna**: i ritratti non entrano mai in `NETLIFY_TEST_*` (allowlist) né nel repo; il manifest di packaging non contiene dati personali.

## Guardie da eseguire quando si tocca un dato
`python3 tests/tessera_t0_test.py` (56), `python3 tools/tessera_censimento.py --verifica` (catalogo congelato), `node tests/tessera2_core_test.js`, i test dell'area (profilo/backup: suite `td*`/`fa*` in `tests/SUITES.json`; XP: `tests/a5_test.js`).

## Stato 29/11/2026
Tessera 3.0 congelata: `tessera-v2`, `identity-v1`, `tessera-style-v1`, `tva-mm-fab-t` sono definitive; la foto locale resta esclusa da sync/backup. Missioni ed Evolution 2.0 dovranno usare chiavi additive versionate e ledger idempotenti (vedi progetto) senza toccare quelle esistenti.

## M0 (29/11/2026)
Il profilo (export/backup/sync) include `missioniV2` (`marvel-ultimate-timeline-missioni-v2`), `atlanteV2`, `tesseraV2`, `quiz`; protezione in `sostituisciProfilo` (`proteggiRegistri`, nucleo `missioni2/core.js`): registri a sola crescita (unione/massimo), modificabili con strategia a tre vie (rimozione voluta rispettata); campo assente = dato locale intatto; Quiz non importa la partita in corso; migrazione tecnica (nessun XP) separata dai crediti retroattivi; mai ripristini su dati reali. Test: `tests/m0_core_test.js`, `tests/m0_ui_test.py`.

## Aggiornare questa skill
Dopo ogni macro-fase approvata: aggiungere le nuove chiavi/store (con decisione profilo/locale), le regole Firebase effettivamente adottate e gli incidenti nuovi. Non annotare mai valori di dati personali.
**Aggiornamento 03/12:** il ledger `marvel-ultimate-timeline-missioni-v2` (profilo: `missioniV2`) contiene anche `evo-*`, `sgs:`, `sgi:`, `stg-<n>`; unione grow-only per import/sync; nessun dato retroattivo creato da importazioni.
**Aggiornamento 03/12 (M4.1):** ledger v2 con `sgi:`/`sgs:`/`sge:`/`sgu:1`/`stg-<n>` (grow-only); la unificazione stagionale legge solo-lettura i dati classici (bank, festeggiata, titoli) e non li riscrive mai; protezione import/sync dei titoli di Stagione via `tvaCampGuard` (chiavi `stg-`).

## M5 (03/12/2026)
Nuove chiavi nel registro `missioni-v2`: `arc-<id>`, `arc:init`, `sge:`/`sgs:` continui. Nessuna chiave nuova esterna. Caso due dispositivi: nessun progresso legittimo perso, nessun doppio premio.

**Aggiornamento 03/12/2026 (Missioni ed Evolution 2.0 congelata):** chiave registro `marvel-ultimate-timeline-missioni-v2` (con `-bak`; a sola crescita, senza tetto; voci `ob`, `evo-*`, `sgs:/sgi:/sge:/sgu:1/stg-<n>`), stato locale `…-missioni-v2-oggi` fuori dal profilo; profilo esteso con `missioniV2`/`atlanteV2`/`tesseraV2`/`quiz` (backup/sync/import/export, merge commutativo, mai ripristini su dati reali). Ricompense mai revocate; ricompense esclusive protette anche in validatori/import/sync.

**Aggiornamento 09/12/2026 — Quiz Marvel 2.0 chiuso operativamente con riserve (build `20261209-1200-q7dp`, commit `59da69b`, branch `release/quiz-marvel-2.0-q7dp`, ZIP `QUIZ_MARVEL_2_0_APPROVATA_q7dp.zip`).** Chiavi Quiz: `tvaquiz-lab-v1` (legacy, mai riscritto) + `tvaquiz-v2` (soli progressi nuovi; archivio storico + registro permanente senza tetto, `-corrupt` per recupero), `quizV2` nel profilo (backup/import/ripristino/sync/reset). Tema `tva-quiz-theme` solo locale. Chiavi Arcade dei giochi esclusi (`tva-crisis-*`, `tva-escape-*`) da conservare e leggere (D-ARC-1). Friends: `…tvafriends-v1`, `friends3-link-v1`, `friends3-recovery-v1`, `friends3-off` fuori dal profilo (v. `docs/FRIENDS_3_0_MASTER_PLAN.md`). Criticità aperte: crescita `qp:`, `er:`/`qa:`, compattazione storico tra dispositivi, capacità 3 MiB.

### Aggiornamento Consegna E (E4)
I registri additivi v2 (`marvel-ultimate-timeline-missioni-v2` `cons`, `tvaquiz-v2` `led`) scrivono voci-marcatore all'avvio: nei test di integrità confrontare i VALORI esistenti (`ric/hist/agg/mem`), non l'intero blob. Nessuna chiave nuova in E4.

