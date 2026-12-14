# F4-05 — Censimento Friends classico → Friends 3.0

Fonte: `index.html` (modulo Friends classico, chiave `marvel-ultimate-timeline-tvafriends-v1`, schede Varianti · Nexus · Serate · Duelli · Archivio · Comunicazioni · Squadre). Nessun dato né codice classico è stato cancellato.

| # | Funzione classica | Esito in Friends 3.0 |
|---|---|---|
| 1 | Editor identità (nome, emblema, colore, finitura, motto, universo, personaggio) | **Coperta**: identità unica = Tessera/Atelier (stessa fonte `ID2`); Friends 3.0 la legge, nessun secondo profilo (requisito vincolante) |
| 2 | Caselle di privacy (emblema, motto, universo, personaggio, VAR-ID) | **Coperta e superata**: 12 campi di visibilità per Nexus, nulla condiviso di default |
| 3 | Nexus a codici, offline, con blocco | **Sostituita**: Nexus privato a due persone su Realtime Database + Auth (invito, conferma doppia, blocco, riattivazione). I vecchi legami restano leggibili in «Storico classico» |
| 4 | Serate a codici | **Sostituita**: Serate Marvel sincronizzate; le vecchie restano nello storico |
| 5 | Duelli a codici | **Sostituiti**: duelli asincroni e dal vivo; i vecchi restano nello storico |
| 6 | Archivio: pacchetti titoli (≤ 12), ordine Timeline condiviso, ricevuti | **Coperta per uso**: Raccolte condivise + Archivio condiviso; i pacchetti già scambiati restano conteggiati nello storico (sola lettura) |
| 7 | «Sala storica» (TVA Live Room legacy) | **Coperta**: Live Room a due (D2). La sala storica classica resta nel codice classico, non cancellata |
| 8 | Comunicazioni (posta in arrivo) | **Coperta**: Comunicazioni in-app di Friends 3.0; le vecchie sono contate nello storico |
| 9 | Esporta backup Friends classico (`tva-friends-backup.json`) | **MIGRATA in F4**: Archivio → «Storico classico» → «Esporta il backup classico» (file identico, sola lettura sulla chiave classica) |
| 10 | Ripristina backup Friends classico (file) | **Residuo dichiarato (R-C1)**: resta nel solo Friends classico, raggiungibile da «Storico classico → Ripristina un backup classico…» (apre il classico e non crea una voce permanente in navigazione). Non riscritto per non duplicare un validatore di dati utente |
| 11 | Pubblicazione cloud classica | già disattivata (`CLOUD.enabled()` falso) |
| 12 | Squadre / gruppi / TVA Group | **Escluse** (D1); codice e dati conservati, mai in interfaccia |

Nota di sicurezza dei dati: la chiave classica **non** fa parte del backup generale del profilo (verificato in `PROFILE_OBJ_KEYS`): l'esportazione di cui al punto 9 è l'unico modo per conservarla ed è ora raggiungibile dal nuovo Friends.

Conclusione: la voce «Funzioni classiche» è stata **rimossa** dalla navigazione del nuovo Friends. Il Friends classico resta (a) come ripiego se il servizio non è disponibile (schermata di errore) e (b) per il ripristino del backup classico (R-C1). Nessuna dipendenza del nuovo Friends da funzioni non migrate.
