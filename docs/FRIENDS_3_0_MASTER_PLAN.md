# TVA Friends 3.0 — Master Plan (progettazione, 09/12/2026)

**Stato: SOLO PROGETTAZIONE.** Nessuna funzionalità Friends implementata, nessun file dell'app modificato, nessun servizio toccato, nessun deploy. Il documento va approvato (struttura, decisioni del §12, poi anteprime grafiche) prima di qualsiasi sviluppo. Build di riferimento analizzata: `20261209-1200-q7dp`.

Sigle delle fonti: **R7** = roadmap §07 · **DU** = «Decisioni dell'utente» 24/11 · **RV** = requisito vincolante identità unica 28/11 · **REG** = `docs/REGISTRO_MASTER_TVA_ARCHIVES.md` A7 · **RF** = `docs/REPORT_TVA_FRIENDS.md` · **FA** = `docs/REPORT_FA2_FA3.md` + `firebase/PIANO_FA2_FA3.md` · **FS** = `docs/REPORT_FA2_FA3_SICUREZZA.md` · **C:friends-js** = `index.html` righe ~40664–41606 · **C:friends3-js** = righe ~41607–41870 · **C:auth** = ~40536–40611 · **C:sync** = ~29152–29411 · **C:rank** = `rankings-*` (~41873–43500) · **CAT** = catture `docs/friends3/censimento/`.

---
## 1. Requisiti storici recuperati

| # | Requisito | Fonte | Natura |
|---|---|---|---|
| 1 | Esperienza **privata per due persone**, non un social pubblico | DU 24/11, R7 | decisione approvata |
| 2 | Squadre TVA e gruppi 2–6 eliminati dalla programmazione; **TVA Group non necessario**; **TVA Live Room conservata** (adattamento alla coppia da valutare); nessuna rimozione dal codice in quella fase | DU 24/11 | decisione approvata |
| 3 | **Squadre Marvel escluse** definitivamente; Arena 2.0 cancellata | R7, 09/12 | decisione approvata |
| 4 | Tecnologia: **Realtime Database + Auth esistenti**, niente Firestore, niente Cloud Functions, niente servizi a pagamento | DU 24/11 (supera l'ipotesi Firestore `/f3/test` del 12/11) | decisione approvata |
| 5 | Elenco funzioni: account personali · identità Variante collegata alla Tessera · Legame Nexus permanente · chat in tempo reale · confronto TVA Rankings · quiz e duelli 1v1 · serate Marvel · match sui film · archivio privato condiviso · centro comunicazioni · sincronizzazione cloud | R7 (elenco minimo) | approvato |
| 6 | **Identità digitale UNICA**: la Tessera è il centro di gestione; Friends usa la stessa fonte (nome agente, VAR-ID, avatar e foto, motto, titolo, emblema, livello/rango/XP, Tessera personalizzata, badge e vetrina, universo e luogo di origine, universo e personaggio preferiti, privacy); vietati secondo profilo, doppia personalizzazione, sync artificiali; visibilità nel rispetto della privacy; integrazione con TVA Rankings | RV 28/11 | requisito vincolante |
| 7 | Privacy: default privato, consensi espliciti, nessun dato di Diario/note/voti/progressi condiviso senza opt-in per campo | REG (4.0B), RF | vincolo approvato |
| 8 | Prerequisiti cloud: verifica SRI degli script Firebase e regole di sicurezza per utente (F-A2) | roadmap §11 | aperto |
| 9 | Recuperare e migliorare i moduli già sviluppati; non ricostruire da zero | R7, 09/12 | approvato |
| 10 | Rispetto del TVA Design System (scuro predefinito, antracite/oro, SVG, layout iPhone/iPad) | 09/12 | approvato |
| 11 | Nessuna perdita di dati; budget ≤ 1 €/mese; solo TEST | vincoli permanenti | approvato |
| 12 | «Match sui film», «Archivio condiviso», «Centro comunicazioni», «Quiz e duelli»: **nessuna specifica scritta oltre la riga d'elenco** (REG lo dichiara per Quiz/Archivio/Comunicazioni; per il match non esiste alcuna specifica) | REG, ricerca 09/12 | **specifica mancante: non inventata (§12)** |

---
## 2. Stato reale dell'implementazione (verificato nel codice e con i test)

### 2.1 Architettura presente
- **Friends 2.0** (`friends-js`, ~940 righe): UI a 7 schede (Varianti, Nexus, Squadre, Serate, Duelli, Archivio, Comunicazioni) + «Sala storica» (TVA Live Room legacy) e backup. Dati locali in `marvel-ultimate-timeline-tvafriends-v1` (**fuori dal profilo sincronizzato**). Un unico **bus di messaggi** `TVA1.<base64url>.<checksum>` con due trasporti: *manuale* (copia/incolla, file `.tvafriends`, Condividi — attivo) e *cloud* (`inbox/{uid}` — **pronto ma `CLOUD_ENABLED = false`**). Ricezione con whitelist, limiti di lunghezza, anti-replay, testo solo via `textContent`.
- **Friends 3.0 Fase 2** (`friends3-js`, ~260 righe): collegamento UID Firebase ↔ Tessera ↔ Variante, proiezione controllata del profilo, recupero identità. **Basato su Firestore** (`firebase-firestore-compat`, `f3/{env}/members/{uid}`) → **in contrasto con la decisione del 24/11**; attivo solo sugli host di TEST (`TEST_HOSTS`), kill-switch `friends3-off`.
- **Auth F-A1** (email/password + verifica e-mail): implementata (C:auth). **Sync account F-A2/F-A3** (`users/{uid}`, CAS, backup cloud): implementata ma `ACCT_SYNC_ENABLED = false` (C:sync).
- **Identità**: Friends 2.0 legge/scrive `window.tvaIdentity` e `tvaEmblems` (identità condivisa con la Tessera: nome, emblema, motto, universo, personaggio); `tvaFriends.bridge` (`F3B`) espone profilo, adozione VID e applicazione di una carta.
- **Rankings**: il record ha già `share {visibility:'private', ownerVid, shareId:null, remoteRev:0}` «presente e validato, MAI usato in V1» (C:rank ~42003).
- **Firebase**: un solo progetto (Realtime DB + Auth) condiviso con l'app in produzione; regole `rooms`/`sync` esistenti; regole `users`, `handles/profiles/links/inbox/blocked` **solo proposte, NON applicate**; emulatore (`firebase/emulator`) **mai eseguito** (sandbox senza rete). SRI degli script Firebase **non calcolato**.

### 2.2 Test eseguiti il 09/12/2026 (codice invariato dal 12/11; sandbox senza Firebase reale)
| Suite | Esito | Nota |
|---|---|---|
| `f2b_f1_friends_test.py` (Friends cinematic, Nexus/Squadre/Serate) | PASS 54 / FAIL 0 | emulazione Chromium |
| `friends_cloud_test.py` (trasporto cloud, SDK **mock**) | FAILS [] | non è Firebase reale |
| `friends_rules_test.py` (regole proposte, **simulatore**) | 40 PASS / 0 FAIL | non è l'emulatore ufficiale |
| `friends_release_test.py` | 0 FAIL | |
| `friends_test.py` | **3 FAIL** (M6 pacchetto ricevuto, PRIVACY ×2) | preesistenti in `tests/KNOWN_FAILS.json`: il test presuppone che Friends non scriva nulla fuori da `tvafriends-v1`, ma Friends 2.0 scrive l'identità condivisa (comportamento voluto, test da riallineare, **non risolto**) |
| `fa2_test.py`, `fa2_rules_test.py`, `restyle_friends2a_test.py`, `f2b_f0_identity_test.py` | v. §2.3 | 1 timeout + 3 FAIL non analizzati |

### 2.3 Esito suite aggiuntive (09/12/2026)
| Suite | Esito | Nota |
|---|---|---|
| `fa2_rules_test.py` | 54 / FAIL 0 | simulatore, non emulatore ufficiale |
| `f2b_f0_identity_test.py` | PASS 24 / FAIL 0 | identità Tessera↔Friends |
| `restyle_friends2a_test.py` | PASS 81 / **FAIL 3** | 3 fallimenti **non analizzati** in questo intervento (probabile correlazione con i 3 FAIL di `friends_test`, NON accertata): da classificare in F1 |
| `fa2_test.py` | **TimeoutError** su `#syncRestoreBtn` (30 s) | **non analizzato**: l'interfaccia di sync è dietro `ACCT_SYNC_ENABLED=false`; causa non accertata, nessuna ipotesi dichiarata come fatto |
Nessun test è stato modificato né nascosto; i due casi sopra restano **criticità aperte** da indagare (causa radice) prima di F1.

---
## 3. Inventario delle funzionalità

Legenda stati: **IMPL-OK** implementata e funzionante (in locale, con test) · **IMPL-INC** implementata ma incompleta · **APPR-NI** approvata non implementata · **DA-VER** da verificare · **ESCLUSA**.

| Funzione | Stato | Evidenza / lacuna |
|---|---|---|
| Account email/password + verifica | IMPL-OK (da verificare dal vivo) | C:auth; Firebase reale non raggiungibile da qui |
| Varianti (dossier, emblemi 56, privacy per campo, anteprima) | IMPL-OK | RF, CAT; usa `tvaIdentity` |
| Identità unica (RV) | **IMPL-INC** | condivisi nome/emblema/motto/universo/personaggio; **mancano** livello/rango/XP, Tessera personalizzata, titolo, foto, badge/vetrina, luogo di origine, mappa privacy unificata |
| Collegamento UID↔Tessera↔Variante | **IMPL-INC** | `friends3-js` su **Firestore** (da riprogettare su RTDB) |
| Legame Nexus (doppio consenso, nonce, scadenza 14 g, blocco) | IMPL-OK locale / cloud disattivato | RF; 86 test storici |
| Chat in tempo reale | **APPR-NI** | nessun modulo; la Live Room è una classifica, non una chat |
| Confronto TVA Rankings | **APPR-NI** | solo il campo `share` predisposto e inutilizzato |
| Quiz singolo + Duelli asincroni | IMPL-OK locale, **IMPL-INC** | generatore dal catalogo (anno, interprete, livello di potere, curiosità), seme condiviso + impronta; **non usa il motore Quiz 2.0** (congelato); 3 FAIL storici di privacy |
| Serate Marvel (inviti, risposte, promemoria <24 h, `.ics`) | IMPL-OK locale | RF |
| Match sui film | **APPR-NI** | nessuna specifica scritta (§12 D5) |
| Archivio condiviso (pacchetti ≤ 12 titoli / ordine Timeline, sola lettura, «già visto» solo locale) | IMPL-OK locale | whitelist rigida, mai Diario/note/voti |
| Centro Comunicazioni (in-app, non letti, filtri, promemoria) | IMPL-OK locale | nessuna push |
| Sincronizzazione cloud dei dati Friends | **IMPL-INC** | trasporto `inbox` pronto, spento; dati Friends fuori dal profilo (backup manuale) |
| Sync profilo per account (`users/{uid}`) | IMPL-INC / spenta | FA; regole non applicate |
| TVA Live Room (stanze con codice) | IMPL-OK (legacy), **DA-VER** adattamento alla coppia | raggiungibile da «Sala storica»; regole `rooms` esistenti con limiti noti (impersonificazione/quote) |
| Squadre TVA | **ESCLUSA** dalla programmazione; codice e **scheda ancora visibile in UI** | contraddizione da risolvere (D1) |
| Gruppi 2–6 / TVA Group / Squadre Marvel / Arena 2.0 | ESCLUSE | codice legacy `friends-group-*` non rimosso (DU) |
| Notifiche push | non approvata | richiederebbe server/Blaze: fuori budget |

---
## 4. Criticità tecniche

1. **Privacy delle regole proposte**: `handles/$vid` e `profiles/$uid` sono **leggibili da qualunque utente verificato** → enumerazione di profili e di VID; incompatibile con «spazio privato per due». Da riprogettare con lettura limitata ai due membri della coppia.
2. **Firestore** in `friends3-js` contro la decisione 24/11; l'SDK extra è caricato a richiesta.
3. **Progetto Firebase unico per TEST e produzione**: pubblicare nuove regole incide sulle regole condivise con l'app in produzione (congelata). Servono un progetto Firebase **separato di TEST** (gratuito) o regole rigorosamente additive verificate: richiede autorizzazione dell'utente (§12 D12).
4. **Sicurezza solo simulata**: regole provate su simulatore e mock, **mai su emulatore ufficiale né su Firebase reale** (FS). SRI Firebase non calcolato.
5. **Doppia identità residua**: `tvafriends-v1` (Friends) ≠ `identity-v1`/`tessera-v2` (Tessera): ogni campo duplicato va ricondotto a una sola fonte.
6. **Dati Friends fuori dal profilo**: non coperti da backup/sync/ripristino standard; rischio di perdita al cambio dispositivo.
7. **Duelli**: generatore proprio, scollegato dal Quiz 2.0 e dalle sue regole di spoiler (D8); le impronte «golden» dei duelli non vanno rotte.
8. **Spam di inviti**: con regole RTDB non è possibile un rate limit (RF).
9. **UI**: scheda Squadre ancora visibile; icone miste (SVG + emoji 🍿🗂️🔔); su iPhone la barra delle schede esce dallo schermo («Serate» tagliata); la linguetta Miss Minutes si sovrappone al contenuto (CAT: `iphone_varianti.png`); intestazione «FRIENDS» con titolo interno diverso («TVA Friends»).
10. **Test**: `friends_test.py` 3 FAIL preesistenti non risolti.

---
## 5. Architettura proposta (su Realtime Database + Auth esistenti)

**Principio**: riusare il bus `TVA1` (codec, anti-replay, whitelist) e i moduli locali; aggiungere solo ciò che manca. Modello a **coppia**: una `pair` ha esattamente due membri.

```
pairs/{pairId}/members/{uid}      true            (esattamente due chiavi; creato con handshake a doppio consenso)
pairs/{pairId}/card/{uid}         proiezione Tessera (stringa ≤ 2 KB, scritta solo dal proprietario)
pairs/{pairId}/chat/{msgId}       {from, t, ts}   (solo testo, ≤ 500 car., ultimi N)
pairs/{pairId}/inbox/{uid}/{mid}  messaggi TVA1 (inviti serata, sfide, pacchetti, risposte)
pairs/{pairId}/rank/{uid}/{rid}   snapshot di un ranking condiviso (solo ID titoli + ordine + fasce; mai immagini)
pairs/{pairId}/match/{uid}        elenco ID titoli «da vedere»
userPairs/{uid}/{pairId}          true            (indice per ritrovare la coppia)
```
- **Nessuna directory pubblica**: la coppia si forma con **codice di invito** (handshake Nexus esistente) — niente ricerca per VID/e-mail.
- **Identità unica**: `pairs/*/card/{uid}` è una **proiezione in sola lettura** calcolata da `tvaIdentity` + Tessera (+ `tvaRankInfo`, vetrina, privacy) — mai un secondo profilo modificabile in Friends; la modifica avviene solo nella Tessera (Atelier/Identità). Friends mostra e consente solo i controlli di visibilità, che stanno nella stessa mappa privacy della Tessera.
- **Chat**: `on('child_added')` limitato (`limitToLast`), presenza minima opzionale con `onDisconnect`; solo testo, nessun allegato; conservazione limitata (D3).
- **Offline**: il locale resta fonte primaria; invii in coda; stato di sincronizzazione onesto (riuso del motore 4.0C/4.0E e CAS di F-A2).
- **Conflitti**: messaggi **create-only** (nessun conflitto); snapshot Rankings per proprietario con `rev`; mai applicazione automatica di dati altrui al proprio profilo.
- **Backup/ripristino**: includere lo stato Friends locale nel backup JSON verificato (chiave additiva dichiarata, decisione D10) senza i dati del partner scaduti; ripristino transazionale come per gli altri moduli.
- **Moduli**: `friends3-js` riscritto (rimozione di Firestore) come modulo lazy `friends3/` (additivo, `window.tvaFriends3` conservato); `friends-js` mantenuto come base, con la scheda Squadre nascosta (D1).

## 6. Sicurezza e privacy
- Regole **deny-by-default**; `auth != null && email_verified`; lettura/scrittura di `pairs/$pid/**` solo se `auth.uid` è membro (`root.child('pairs/'+$pid+'/members/'+auth.uid).exists()`); messaggi create-only con `from == auth.uid` e `ts == now`; limiti di lunghezza e formato (`.validate`), `$other:false`.
- **Limite strutturale**: RTDB non conta i figli in una regola; il «massimo due membri» va garantito dalla forma (`members` con due chiavi fisse create nell'handshake e poi immutabili) e **provato sull'emulatore ufficiale**, non solo sul simulatore.
- Nessun dato di Diario, note, voti, progressi; XP/livello/rango visibili al partner **solo se l'utente lo consente** (impostazione unica della Tessera). Immagini private (ritratti, foto locale) **mai** inviate.
- Credenziali: nessuna chiave privilegiata nel repository; la `apiKey` web di Firebase è pubblica per progetto, ma l'accesso dipende dalle regole e da (opzionale) App Check. SRI per gli script gstatic da calcolare e applicare (azione dell'utente/autorizzazione).
- Output sempre via `textContent`; whitelist e anti-replay del codec invariati; blocco/segnalazione/uscita dalla coppia con cancellazione dei dati propri.
- OWASP: broken access control (regole per membro), injection/XSS (nessun innerHTML), spam (limite lunghezza/frequenza lato client; rate limit non possibile nelle regole), logging (nessun dato personale nei log).

## 7. Analisi dei costi (limiti verificati sul sito Firebase il 09/12/2026)
| Voce | Spark (no-cost) | Stima per 2 persone |
|---|---|---|
| Realtime Database – archiviazione | 1 GB | < 5 MB (chat ultimi N, snapshot ≤ 20 KB) |
| Realtime Database – download | 10 GB/mese | ≪ 100 MB/mese |
| **Connessioni simultanee** | **100, non aumentabili** | 2–4 |
| Authentication e-mail/password | senza costo nel piano Spark (da riconfermare in console) | 2 utenti |
| Hosting dell'app | Netlify (già in uso) | invariato |
| Cloud Functions / push server-side | richiedono Blaze | **non usati** |
**Costo ricorrente previsto: 0 €.** Rischi di costo: passaggio a Blaze (vietato senza autorizzazione), uso eccessivo della console Firebase, immagini nel DB (escluse). Nota: con le regole condivise tra TEST e produzione il tetto di 100 connessioni è del progetto intero.

## 8. Integrazioni con TVA Archives
| Ecosistema | Integrazione | Stato |
|---|---|---|
| **Tessera** | fonte unica dell'identità; carta/vetrina/rango proiettati in sola lettura; «Variante» della Tessera = VAR-ID di Friends | **già autorizzata** (RV); parte implementata |
| **Rankings** | condivisione di un ranking (snapshot) e confronto tra i due utenti (sovrapposizione, differenze di posizione); usa il sistema esistente e il campo `share` | **già autorizzata** (R7, RV); richiede API di sola lettura in Rankings (modifica additiva, da autorizzare; coordinare col redesign fase 11) |
| **Quiz Marvel 2.0** | duelli 1v1 | autorizzata in elenco; **Quiz congelato**: due opzioni in D4 |
| **Missioni ed Evolution** | nessuna modifica; eventuali segnali futuri solo con approvazione | nuova proposta (nessuna) |
| **Atlante / Timeline / Episodes** | serate, match e archivio usano gli ID del catalogo (sola lettura); «già visto» calcolato in locale | autorizzata (RF); da estendere |
| **Miss Minutes** | nessun dato Friends all'AI (privacy); nessuna integrazione | esclusa |
| **Comics Library / TVA Live** | predisposizioni future solo come contratti dati; Live Room conservata | non anticipate |
Non si creano identità, profili, classifiche o archivi duplicati; nessuna regola XP/PC modificata.

## 9. Struttura delle schermate (proposta, da approvare prima delle anteprime)
**iPhone** (barra inferiore ≤ 5 voci, scuro, antracite/oro, SVG):
1. **Insieme** (Home della coppia): carta del partner (da Tessera), stato del legame, novità, prossima serata, sfida in corso.
2. **Chat**.
3. **Attività**: Serate · Match film · Duelli.
4. **Rankings**: i miei condivisi · del partner · confronto.
5. **Archivio**: pacchetti condivisi; «Sala storica» (Live Room) come voce secondaria.
Campanella (Comunicazioni) nell'intestazione; **Legame e privacy** in Impostazioni di Friends (Nexus, visibilità, blocco, backup). Scheda **Squadre assente dalla UI** (codice conservato).
**iPad**: due pannelli (elenco + dettaglio), chat a destra; verticale con rail laterale.
Principi: nessuna sovrapposizione con la linguetta Miss Minutes, titoli uniformi, parole non spezzate, stati vuoti informativi, riferimenti grafici = Quiz 2.0, Centrale TVA, Tessera. Censimento attuale: `docs/friends3/censimento/` (16 catture iPhone/iPad, emulazione Chromium).

## 10. Piano di implementazione per macro-interventi (nessun frammento; una consegna ciascuno)
- **F0 — Approvazione** (nessun codice): struttura, decisioni §12, poi anteprime grafiche. Azioni dell'utente: valutazione del progetto Firebase separato (D12), esecuzione dell'emulatore regole sul suo PC.
- **F1 — Fondazioni, identità e coppia**: riscrittura di `friends3` su RTDB (via Firestore), progetto/regole su emulatore, handshake di coppia, proiezione unica da Tessera, privacy unificata, scheda Squadre nascosta, riallineamento di `friends_test`. Guardie: T0 Tessera, `friends_*`, `fa2_*`, nuove suite regole.
- **F2 — Realtime e comunicazioni**: chat, presenza minima, Centro comunicazioni su canale pair, offline/coda.
- **F3 — Attività condivise**: Rankings condivisi e confronto, Duelli (secondo D4), Serate e Match film (secondo D5), Archivio condiviso.
- **F4 — Design, iPhone/iPad e hardening**: UI secondo anteprime approvate, accessibilità, prestazioni, backup/ripristino Friends, collaudo.
Ogni macro-intervento: test pertinenti, nessuna regressione su Tessera/Quiz/Missioni/Rankings, report breve, **approvazione esplicita** dell'utente.

## 11. Criteri di accettazione (per macro-intervento)
- **F1**: una sola fonte per ogni campo identitario (test di coerenza Tessera↔Friends); nessun secondo editor; regole `pairs` superano l'emulatore ufficiale con matrice di autorizzazioni (membro/estraneo/non verificato); nessun riferimento a Firestore; nessuna perdita di dati preesistenti; T0 56/56 e censimento invariati.
- **F2**: messaggi consegnati tra due account reali; offline→online senza duplicati né perdite; limiti rispettati; nessun innerHTML; consumo entro i limiti Spark.
- **F3**: ranking condiviso visibile solo al partner; confronto corretto su dati sintetici; duelli con stesso seme e risultati validati; serate/match secondo la specifica approvata; archivio in sola lettura.
- **F4**: layout iPhone/iPad dedicati senza sovrapposizioni (linguetta Miss Minutes inclusa), contrasto AA, tap ≥ 44 px, parole non spezzate, tema scuro predefinito, offline preservato.
- Trasversali: 0 € ricorrente, XP/PC invariati, nessuna dichiarazione «verificato su Safari/iPad» senza collaudo reale.

## 12. Decisioni ancora necessarie (con raccomandazione)
| ID | Decisione | Raccomandazione |
|---|---|---|
| D1 | Scheda **Squadre** ancora visibile | nasconderla dalla UI, codice conservato |
| D2 | **Live Room**: adattamento alla coppia | tenerla come «Sala storica» secondaria; nessun lavoro finché non richiesto |
| D3 | Chat: conservazione e cancellazione | ultimi 200 messaggi, 30 giorni, cancellazione propria; solo testo |
| D4 | **Duelli**: generatore del catalogo (attuale) oppure Quiz 2.0 | mantenere il generatore attuale (Quiz congelato); un ponte di sola lettura verso Quiz 2.0 solo con autorizzazione esplicita |
| D5 | **Match film**: semantica (specifica assente) | ognuno segna «da vedere» dal catalogo; match = intersezione, con proposta di serata |
| D6 | **Rankings condivisi**: cosa si condivide e come si confronta | snapshot per singolo ranking con opt-in, senza immagini; confronto = sovrapposizione + differenze di posizione |
| D7 | Visibilità predefinita al partner (livello/rango/XP, vetrina, foto) | nome, emblema, titolo visibili; il resto a scelta dell'utente |
| D8 | Formazione della coppia | solo codice di invito, nessuna ricerca pubblica |
| D9 | Account | e-mail/password con verifica (F-A1 esistente) |
| D10 | Dati Friends nel backup/ripristino | sì, con chiave additiva dichiarata |
| D11 | Notifiche | solo in-app (niente push) |
| D12 | **Progetto Firebase separato di TEST** (gratuito) o regole additive sul progetto condiviso | progetto separato: richiede la tua autorizzazione; non eseguito |
| D13 | Anteprime grafiche: quali schermate | Insieme, Chat, Attività, Rankings, iPad a due pannelli |

## 13. Strategia di collaudo
Automatica: Playwright a due contesti (due profili) con SDK mock per la logica; **matrice di autorizzazioni sull'emulatore Firebase ufficiale (sul PC dell'utente)**; suite di non regressione (T0, censimento, `tessera2_*`, Quiz, Rankings). Manuale reale: due persone con due account verificati su iPhone e iPad (consegna, offline, tastiera, safe-area, Condividi). Nessuna verifica Apple dichiarata senza esito riferito dall'utente. Evitare test ridondanti: rieseguire solo le suite toccate.

## 14. Rischi e dipendenze
- Firebase condiviso con la produzione (D12); regole non provate su emulatore; email di verifica non recapitate; limite 100 connessioni; Safari iOS (eviction, IndexedDB); coesistenza col redesign di Rankings e di Tessera/Stile (fase 11, **prioritaria**) — Friends F3 dipende dall'API Rankings e dal catalogo Tessera stabile; `friends_test` da riallineare; linguetta Miss Minutes; due persone reali necessarie al collaudo.
- Dipendenze: chiusura operativa Quiz 2.0 (**avvenuta con riserve, 09/12**), D-ARC-1, Design System aggiornato, approvazione del presente piano.
