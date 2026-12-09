# Friends 3.0 — Decisioni D1–D13 (stato al 09/12/2026 16:25)

Solo progettazione. Nessun codice, nessun deploy, produzione non toccata. **Approvata = deciso esplicitamente dall'utente. Le decisioni non ancora discusse NON sono approvate**: la «raccomandazione» è una proposta di Claude, non una decisione.

Requisiti trasversali confermati dall'utente (09/12 16:25), validi per tutte le decisioni:
- **R-A. Identità**: l'identità Friends è collegata integralmente alla **Tessera TVA**, all'**identità Variante** e a **Evolution** (una sola fonte; Friends non ha un secondo profilo modificabile).
- **R-B. Privacy**: basata sull'**appartenenza autorizzata a uno spazio Nexus privato**. Non è accettabile che un utente verificato qualsiasi possa leggere profili o dati di altri. Dunque le regole proposte `handles/$vid` e `profiles/$uid` (lettura per ogni verificato) sono **scartate**.

| ID | Stato | Decisione | Alternative | Raccomandazione | Conseguenze |
|---|---|---|---|---|---|
| **D1** Scheda Squadre in UI | non discussa | cosa fare della scheda Squadre ancora visibile (la programmazione di Squadre è già esclusa dal 24/11) | (a) nasconderla, codice conservato; (b) rimuovere codice; (c) lasciarla | (a) | (a) nessun rischio sui dati preesistenti; resta codice morto. (b) rischio regressioni sui test/backup storici (`friends-group-*`). (c) contraddice la decisione del 24/11 |
| **D2** TVA Live Room | non discussa | destino della Live Room (conservata il 24/11, adattamento alla coppia da valutare) | (a) «Sala storica» secondaria invariata; (b) adattarla alla coppia; (c) nasconderla | (a) | (a) zero lavoro, regole `rooms` esistenti con limiti noti restano; (b) lavoro extra in F3/F4 |
| **D3** Chat: conservazione | non discussa | quanti messaggi, per quanto, chi cancella | (a) ultimi 200 / 30 giorni / cancellazione propria; (b) illimitata; (c) cancellazione di entrambi | (a) | (a) quota trascurabile (≈100 KB per coppia); (b) cresce senza tetto; (c) richiede regola di cancellazione sui messaggi altrui (più superficie d'attacco) |
| **D4** Duelli / Quiz | **direzione favorevole** (utente): usare il generatore duelli esistente, **senza modificare il motore congelato di Quiz Marvel 2.0**; modalità asincrona e realtime = **proposte da approvare** | generatore + modalità | v. «Proposte D4» sotto | generatore attuale; ponte verso Quiz 2.0 solo di sola lettura e con autorizzazione separata | nessuna modifica a `quiz2/*`; impronte «golden» dei duelli da non rompere; spoiler D8 non applicati dal generatore attuale (limite da dichiarare) |
| **D5** Match film | **proposta dell'utente** (Nexus Match), dettagli da approvare | semantica del match | v. «Nexus Match» sotto | schema dell'utente con le precisazioni sulla privacy | specifica ora esistente ma con 3 punti aperti (M1–M3) |
| **D6** Rankings condivisi | **proposta dell'utente**, dettagli da approvare | cosa si condivide e come si confronta | v. «Rankings» sotto | schema dell'utente, nessun secondo motore | richiede API di sola lettura additiva in Rankings (coordinare col redesign della fase 11) |
| **D7** Visibilità predefinita al partner | non discussa (R-A/R-B fissano solo il principio) | cosa vede il partner senza azione dell'utente | (a) nome, emblema, titolo; resto a scelta; (b) tutto il profilo Tessera; (c) niente finché non attivato per campo | (a) | (a) minimo necessario, coerente con R-B; (b) espone XP/rango/vetrina senza consenso; (c) la carta del partner sarebbe vuota. Con R-A va deciso anche se i campi **Evolution** (titolo di prestigio, specializzazione, sigilli) rientrano tra i visibili |
| **D8** Formazione della coppia | non discussa (coerente con R-B) | come due persone formano lo spazio Nexus | (a) codice d'invito monouso + conferma del creatore; (b) ricerca per VID/e-mail; (c) link | (a) | (a) nessuna directory, nessuna enumerazione; (b) **incompatibile con R-B**; (c) come (a) ma il link è più facile da inoltrare per errore |
| **D9** Account | non discussa | autenticazione | (a) e-mail/password con verifica (F-A1 esistente); (b) link e-mail; (c) provider esterni | (a) | (a) già implementato; Auth senza costo su Spark (v. quote); (b)/(c) lavoro nuovo |
| **D10** Dati Friends nel backup | non discussa | includere lo stato Friends nel backup/ripristino | (a) sì, chiave additiva dichiarata, senza dati scaduti del partner; (b) no (resta backup manuale `.tvafriends`) | (a) | (a) evita perdite al cambio dispositivo; chiave nuova da decidere se entra nel profilo; (b) rischio perdita |
| **D11** Notifiche | non discussa | canale | (a) solo in-app; (b) push | (a) | (b) richiede server/Blaze: fuori budget |
| **D12** Firebase TEST separato | **APPROVATA** (utente 09/12 16:25): separazione completa del progetto Firebase TEST dalla produzione; piano gratuito; produzione non modificata; configurazione concreta nei vincoli di sicurezza e budget | — | progetto separato (decisione presa) | v. `FIREBASE_SEPARAZIONE_TEST_PRODUZIONE.md` | richiede azioni dell'utente sulla console; nessuna esecuzione da parte di Claude senza autorizzazione |
| **D13** Anteprime grafiche | non discussa | quali schermate | v. `ANTEPRIME_PROPOSTA.md` | elenco proposto | le anteprime non sono prodotte finché l'elenco non è approvato |

## Proposte D4 (da approvare)
- **P4-A Asincrono (raccomandato come prima modalità)**: un utente genera la sfida (seme + impronta, come oggi), l'altro la gioca quando vuole; i risultati tornano nella casella della coppia; impronta verifica che le domande siano le stesse. Nessun requisito di presenza contemporanea; funziona offline-first.
- **P4-B Realtime**: entrambi online; un nodo `duel/{id}` con domanda corrente, tempi server e risposte; punteggio calcolato localmente da entrambi e confrontato. Richiede F2 (canale realtime) e gestione di disconnessioni/abbandono; nessun arbitro server (nessuna Cloud Function): possibile solo fiducia reciproca + controllo dell'impronta. Consumo: pochi KB per sfida.
- **P4-C Ponte con Quiz 2.0** (non raccomandato ora): sola lettura di domande/progressi del Quiz congelato; richiede decisione separata e non è nel perimetro finché non autorizzato.
Limite dichiarato: il generatore attuale non applica la politica spoiler D8 del Quiz 2.0 e non assegna PC/ricompense Quiz; nessun nuovo XP.

## Nexus Match (D5 — proposta dell'utente)
Per ogni titolo della Timeline ciascuno sceglie: **Voglio vederlo / Forse / Non ora**. **Match** quando entrambi esprimono interesse positivo; il match può diventare una **serata Marvel condivisa** (riuso delle Serate esistenti).
Punti aperti, NON inventati:
- **M1 — «interesse positivo»**: solo «Voglio vederlo» da entrambi, oppure anche «Forse»? Raccomandazione: match = Voglio+Voglio; Voglio+Forse = «quasi match» non vincolante.
- **M2 — riservatezza**: senza funzioni server (niente Cloud Functions, vincolo approvato) l'intersezione non può essere calcolata in modo «cieco». Se i dati vivono nello spazio della coppia, ognuno può leggere i segnali dell'altro. Raccomandazione: condividere con il partner **solo «Voglio vederlo»**; «Forse» e «Non ora» restano **locali** e non vengono mai scritti nel cloud. Va confermato dall'utente.
- **M3 — scadenza/azzeramento** delle scelte e comportamento se un titolo viene poi visto.

## Rankings (D6 — proposta dell'utente)
Condivisione **selettiva** delle classifiche esistenti (opt-in per singolo ranking), **confronto affiancato**, **indicatori di affinità**, senza duplicare il motore TVA Rankings. Si condividono solo ID titolo + ordine + fasce (mai immagini né note). Indicatori di affinità: da definire con l'utente prima dell'implementazione (proposta: sovrapposizione dei titoli in comune + differenza media di posizione); nessuna formula è considerata approvata.
