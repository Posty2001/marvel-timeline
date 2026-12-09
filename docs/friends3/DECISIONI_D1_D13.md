# Friends 3.0 — Registro definitivo delle decisioni D1–D13

**Stato: APPROVATE INTEGRALMENTE dall'utente (09/12/2026 17:19).** Non si riaprono e non si ricomincia la progettazione. Riferimento: commit `414d44b`. Sostituisce la versione del 16:25 (decisioni «non discusse» e proposte). Solo progettazione: nessuna implementazione, nessuna configurazione Firebase reale, produzione congelata, nessun deploy.

Requisiti trasversali già vincolanti: **R-A** identità unica (Tessera = fonte; Friends non ha un secondo profilo); **R-B** privacy per appartenenza autorizzata allo spazio Nexus privato (nessuna lettura di dati altrui da parte di utenti verificati qualsiasi; nodi `handles`/`profiles` scartati).

| ID | Decisione definitiva | Dettaglio operativo (dove è specificato) |
|---|---|---|
| **D1** Squadre | Squadre Marvel e gruppi **eliminati dalla nuova interfaccia**. Codice legacy, dati esistenti e compatibilità dei backup conservati. **Nessuna cancellazione automatica.** | Spec. §9 (nodi/chiavi legacy) |
| **D2** TVA Live Room | **Adattata alla coppia Nexus**: funzionalità esistenti e classifica realtime recuperate; **nessuna stanza pubblica** né accessibile a estranei; accesso dalla sezione **Attività**; dati legacy preservati. | Spec. §8 |
| **D3** Chat | Cronologia **persistente** con limiti sostenibili, **senza cancellazione automatica generalizzata a 30 giorni**. Approvati: risposte, reazioni, conferme di lettura, ricerca nella conversazione, stati di invio/errore/sincronizzazione. Da definire: paginazione, conservazione, cancellazione dei propri messaggi, quote. **Niente cancellazioni silenziose.** | Spec. §4–§6 |
| **D4** Duelli | Modalità **asincrona e realtime** entrambe approvate. Generatore esistente riusato (seme, impronte, regole, compatibilità storica). Gestione disconnessioni, risultati, storico, rivincita. **Nessuna modifica** al motore congelato di Quiz Marvel 2.0, a XP, PC, ricompense. Dichiarati i limiti: arbitraggio senza server; politica spoiler esistente. | Spec. §10 |
| **D5** Nexus Match | Tre preferenze: **Lo voglio vedere / Forse / Non ora**. Match **solo** con due preferenze positive esplicite. **Forse e Non ora restano solo locali.** Le preferenze positive condivise **non sono segrete** al partner (dichiarato in UI). Collegamento diretto alle Serate Marvel; riuso dei titoli Timeline. Scadenze, modifiche e titoli già visti: proposta definitiva in Spec. | Spec. §11 |
| **D6** Rankings | Confronto delle classifiche esistenti, Top, Tier List, indicatori di affinità; **condivisione selettiva per singola classifica**; **nessun secondo motore Rankings**. Formule trasparenti; gestione di classifiche incomplete / lunghezze diverse / dati non comparabili; coordinamento con il redesign globale (fase 11). | Spec. §12 |
| **D7** Identità unica | Tessera TVA completa con visibilità configurabile, unica fonte (Tessera + Variante + Evolution). Campi: nome, VAR-ID, avatar, foto (ove tecnicamente compatibile), motto, titolo, emblemi, rango, livello, XP, vetrina, personalizzazioni, sigilli, badge, specializzazione, origine, preferenze Marvel. **Default privato**, consenso esplicito per campo; nessuna seconda personalizzazione; foto gestita localmente. | Spec. §3 |
| **D8** Legame Nexus | Codice **monouso**, accettazione dell'invitato, **conferma del creatore**; **massimo 2 membri**; nessuna directory, ricerca globale o enumerazione; scadenza, revoca, anti-replay, blocco, uscita. | Spec. §1–§2 |
| **D9** Account | E-mail e password **con verifica**; Auth esistente riusato ove compatibile; recupero password, sessioni, collegamento sicuro dell'identità. | Spec. §13 |
| **D10** Backup | Friends **nel backup generale TVA**; compatibilità dei backup storici; conflitti, revisioni, migrazione, ripristino senza duplicazioni; **il ripristino locale non aggira le autorizzazioni cloud né riapre accessi revocati**. | Spec. §7 |
| **D11** Comunicazioni | **Solo notifiche in-app.** Nessuna push, Cloud Function o servizio aggiuntivo a pagamento. | Spec. §6 |
| **D12** Firebase | Progetto TEST **completamente separato** dalla produzione; **Spark** (gratuito); **Realtime Database + Auth**; niente Firestore né Cloud Functions; **nessun passaggio automatico a Blaze**. | `PROCEDURA_FIREBASE_TEST_ED_EMULATORE.md` |
| **D13** Design | Redesign completo. **Cinque sezioni:** Insieme · Chat · Attività · Rankings · Archivio. Comunicazioni e impostazioni nell'intestazione; identità e privacy dall'Hub Nexus; Live Room, Match, Duelli, Serate dentro Attività. Direzione: TVA Design System + coerenza cromatica M5.2 (antracite, oro, ambra; scuro predefinito; SVG uniformi; Legame Nexus reso dalle due Varianti; tap ≥ 44 px; safe area iOS; layout dedicati iPhone/iPad; su iPad navigazione laterale e pannelli multipli). | Prototipo `prototipo/index.html` |

## Vincoli non negoziabili (invariati)
Solo `test/tva-archives` · produzione congelata · budget complessivo ≤ 1 €/mese, **Friends 3.0 = 0 €/mese previsto** · Arena 2.0 e Squadre Marvel escluse · Image Resolver indipendente · nessuna perdita di dati · nessun deploy · nessuna configurazione Firebase reale in questo intervento · nessuna implementazione nel runtime · **F1 NON avviata.**

## Residui da approvare (non ancora decisioni)
Le raccomandazioni nella specifica (`SPECIFICA_DETTAGLI_TECNICI_APERTI.md`, sezione «Da approvare» di ogni punto) sono proposte di Claude. Le anteprime vanno approvate prima di F1.

## Residui tecnici DT1–DT9 — APPROVATI (09/12/2026 17:40, F0 Final Polish)
Non si riaprono D1–D13. Le DT precisano i dettagli tecnici; dove modificano la specifica precedente, vale la DT (sezione 17 di `SPECIFICA_DETTAGLI_TECNICI_APERTI.md`).

| ID | Decisione | Effetto sulla specifica precedente |
|---|---|---|
| **DT1** Invito | 24 h, monouso, alta entropia, accettazione + conferma del creatore, max 2 membri, protezione da riuso e concorrenza | conferma §2; regole `join/` + `members/` (kit) |
| **DT2** Riattivazione Nexus | Uscita non definitiva: chiusura con revoca immediata degli accessi cloud; riattivazione tra le **stesse due identità** con nuovo consenso esplicito di entrambi e nuova autorizzazione (`meta/rev`+1); storico condiviso recuperabile se ancora disponibile; mai automatica via backup; mai con blocco; nessun accesso allo storico a un nuovo partner. Uscita, blocco, riattivazione ed eliminazione sono azioni distinte | **sostituisce** «chiusura irreversibile» (§2) |
| **DT3** Modifica messaggi | L'autore modifica il proprio messaggio («Modificato», timestamp originale + ultima modifica); «Messaggio eliminato» (tombstone) visibile; nessuno modifica contenuto o autore dell'altro | **sostituisce** «create-only» (§4): regole di sola modifica autorizzata |
| **DT4** Limite chat | 20.000 messaggi attivi per Nexus, avviso al 90 %, caricamento progressivo, archiviazione + esportazione verificata (impronta), recupero dell'archivio, liberazione della capacità cloud **solo dopo verifica**, nessuna cancellazione silenziosa o blocco permanente; incluso nel backup generale | integra §4/§7 |
| **DT5** Match | Solo due preferenze positive; Forse/Non ora solo locali; promemoria in-app a 60 giorni, nessuna scadenza automatica; preferenze modificabili; link diretto a Serate | conferma §11 |
| **DT6** Affinità | 40 % sovrapposizione · 40 % posizioni · 20 % fasce Tier; pesi ripartiti in proporzione se una componente non è confrontabile; assenza di dati ≠ incompatibilità; formule e casi limite in §17.3 | integra §12 |
| **DT7** Visibilità Tessera | Nessun campo condiviso prima del consenso esplicito; ogni campo disattivabile; la Tessera del partner è l'identità TVA effettiva; esclusi foto locale, diario, note | integra §3 (12 campi, §17.4) |
| **DT8** SDK locale | Copia locale versionata degli script Firebase: versioni bloccate, provenienza, licenza, integrità SHA-384, compatibilità CSP, aggiornamenti controllati, funzionamento offline; nessuna CDN non necessaria | **sostituisce** «SRI su gstatic» (§14) |
| **DT9** Verifica regole | Emulatore ufficiale **obbligatorio**; se la sandbox lo impedisce: kit riproducibile (comandi, dipendenze, test, report). **Nessuna verifica non eseguita va dichiarata superata** | `firebase/friends3-kit/` |
