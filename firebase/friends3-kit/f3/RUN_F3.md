# Collaudo ufficiale delle regole F3 (Windows)

Le regole F3 (`f3/database.rules.f3.json`, generate da `f3/make-rules.mjs`) = regole F2 (collaudate, **invariate**, SHA-256 `5dbb09ed…f45ab`) + due gruppi di estensioni:

1. **F2-01 – annullamento e ritiro.** Il creatore può cancellare un Nexus **solo se attivo e senza partner** (`meta`, `members/<creatore>`, `userPairs`, richieste `join/*`, card, invito revocato: una sola scrittura atomica). L'invitato può ritirare la propria richiesta finché non è membro; il creatore può rifiutare una richiesta finché non c'è un partner. Nessun percorso consente di cancellare un Nexus a due membri, né chat, consensi, blocchi, archivio.
2. **Attività condivise.** `pm` (Match Film: nel cloud solo «Lo voglio vedere»; il partner legge la mia preferenza **solo** se ha detto «Sì» anch’egli sullo stesso film (e io posso ascoltare il suo nodo solo se ho detto «Sì»)), `ev` (Serate), `duel` + `dsc` (Duelli: punteggio scritto una volta, leggibile dall'altro solo dopo il proprio), `rk` (Rankings condivisi per singola classifica), `lr` (Live Room a due), `col` (raccolte). Tutte: solo membri verificati, Nexus attivo, nessun blocco.

## Come eseguirlo (dopo `npm ci`, come per F0–F2)
```
powershell -ExecutionPolicy Bypass -File .\f3\collaudo-f3.ps1
```
Esito in `f3\ESITO_COLLAUDO_F3.txt`. Passi: lettore esiti · baseline F0 · SHA-256 regole F2 · generatore · lint · **17 test F3** · **14 test F2** sulle regole F3 · **8 test F1** sulle regole F3 · **49 test F0** sulle regole F3, tutti sull'**emulatore ufficiale**. Atteso: `COLLAUDO F3: POSITIVO`.

Nota sulla regressione F1: la voce F1-02 pretendeva che il creatore *non* potesse cancellare una richiesta `join`; F3 lo consente **apposta** (rifiuto di una richiesta, solo senza partner). Lo script `regress-f1-on-f3.mjs` rimuove quella sola riga e si ferma se non la trova; il nuovo comportamento è provato da F3-03/F3-04.

## Pubblicazione (la fa l'utente, non Claude)
Solo dopo l'esito POSITIVO: Console Firebase → progetto **TEST** `tva-friends-test` → Realtime Database → Regole → incolla `f3/database.rules.f3.json` → Pubblica. Senza questa pubblicazione l'app mostra «regole non aggiornate» per annullamento/attività (nessun dato perso). Non toccare il progetto di produzione.

Backend non ufficiali: `RULES_BACKEND=sim node --test f3/f3.rules.test.mjs` (simulatore) serve solo a smascherare errori logici e **non vale come collaudo**.


## Correzioni dell'audit F3 (build `f3b`) — cosa è cambiato nelle regole
Le regole F3 sono state **rigenerate** (SHA-256 nello script e nel report; lo script si ferma se il file non coincide). Differenze rispetto alla prima consegna (`2b28b933…`):
1. **A01 – letture delle attività** (`pm`, `ev`, `duel`, `dsc`, `rk`, `lr`, `col`, nuovo `rt`): ora richiedono membro verificato **+ Nexus attivo + nessun blocco** (prima: solo appartenenza). Il ritiro del proprio «Sì» e della propria classifica resta possibile anche a Nexus chiuso/bloccato (solo privacy).
2. **A02 – annullamento atomico**: la cancellazione di `meta` è accettata solo se la stessa scrittura toglie anche l'ultimo membro, **tutte** le richieste `join` e l'indice `userPairs` del creatore; l'indice `userPairs` si può togliere solo insieme a `meta`. Nessuna cancellazione parziale. Se una richiesta arriva durante l'annullamento il server rifiuta e l'app riprova con l'elenco aggiornato.
3. **A03 – duelli dal vivo** (`rt/<id>`): sessione condivisa accoppiata al duello (`m:'r'`); presenza/«pronto» e avanzamento solo sul proprio nodo; avvio (`st:'g'` + `t0`) solo dal creatore e solo con entrambi pronti; `t0` entro ±120 s e immutabile; il risultato resta in `dsc/` (write-once, come prima).
4. **A04 – indice privato `pmi/<uid>/<film>`**: nasce e muore insieme a `pm/<film>/<uid>` (stessa scrittura); lo legge solo il proprietario; serve a riallineare più dispositivi.

Test nuovi (F3-11…F3-16): letture negate a Nexus chiuso/bloccato/estranei/e-mail non verificata per ogni nodo; ritiro; cancellazioni parziali di meta/membro/indice; richieste orfane; contesa annullamento↔invito↔conferma; ciclo completo del duello dal vivo (presenza, avvio, avanzamento, abbandono, chiusura); accoppiamento `pm`↔`pmi`. Verificato con la prova «rosso→verde»: contro le regole della prima consegna 7 di questi test falliscono; contro quelle nuove passano (simulatore NON ufficiale; l'emulatore ufficiale lo esegue l'utente).
