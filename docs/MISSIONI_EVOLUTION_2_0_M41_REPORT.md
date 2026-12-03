# Missioni ed Evolution 2.0 — M4.1 «Sistema stagionale unico» (03/12/2026, build `20261203-2100-m41`)
Stato: **IMPLEMENTATA in TEST, in attesa di collaudo Apple e approvazione. NON completata.** M5 NON avviata. Produzione non toccata. Partenza: commit `ee5b976` (M4).

## 0. Approvazioni
Grafica M4 APPROVATA (9,4/10): design delle Stagioni, anello, percorso e celebrazioni **invariati**. Scelta di unificazione approvata dall'utente: **«v2 unico + trasferimento»**.

## A. Unificazione (un solo sistema stagionale)
- Dalla build M4.1 solo le Stagioni v2 assegnano il +500. La Stagione TVA classica (blocco `STAGIONI_TVA` in index.html) **non assegna più nulla di nuovo** dopo la unificazione (`cons['sgu:1']`): niente nuovo +500, niente nuovi titoli classici, niente nuova celebrazione classica. La card «Stagione TVA» della Home mostra la Stagione v2 corrente.
- **Preservato integralmente**: totale XP classico, elenco `ricompensate`, Stagioni classiche festeggiate, `titoliStagione`, celebrazioni già viste (verificato da test: valori identici dopo la unificazione).
- **Trasferimento una tantum** del tratto classico in corso (le 0–9 chiavi dopo l'ultima Stagione classica completata, in ordine di registro) come sigilli **ereditati** (`sgs:<chiave>` + marcatore `sge:<chiave>`):
  - **disgiunto da ciò che il sistema v2 ha già contato**: sono ereditabili solo le chiavi di settimane NON successive all'attivazione (le successive contano già per regola ordinaria) e non già registrate come sigillo → nessuna attività conteggiata due volte (test dedicato);
  - mai più di 9 ereditati (limite anche in lettura): la sola migrazione non può coniare una Stagione né XP;
  - se una Stagione classica è già matura ma non ancora assegnata, la unificazione **attende** che il blocco classico la assegni (nulla va perso);
  - chiavi non rappresentabili come sigillo (es. mandati speciali) sono contate nel risultato (`nonRapp`) e **mai convertite né inventate**;
  - permanente, idempotente, commutativo tra dispositivi (due dispositivi che migrano in modo indipendente convergono senza duplicazioni; test).
- Nessun azzeramento punitivo; 10 sigilli, +500 una sola volta, max 3 Rapporti/settimana invariati.
- **Casi non distinguibili**: se l'ordine del registro classico differisse tra dispositivi, il tratto potrebbe differire di alcune chiavi; l'unione ne limita comunque gli effetti a ≤ 9 ereditati e nessun XP. I numeri della numerazione v2 ripartono da «Stagione 01» (le Stagioni classiche sono mostrate come archivio, non rinumerate). Le Stagioni classiche concluse NON contano come «Stagioni compiute» per Variante Prima / Due Stagioni (non specificato: nessun credito inventato → decisione dell'utente).

## B. Revisione tecnica indipendente (ChatGPT su `stagioni.js`)
1. **Sync con attivazioni diverse**: la settimana di attivazione è ora la **più antica** tra i dispositivi (prima la più recente → perdita di attività autentiche). Test: merge commutativo, nessuna perdita, nessun doppio.
2. **Autenticità**: `src:'v2'` non basta. Un sigillo richiede giorno valido, istante > 0 (le copie migrate hanno ts 0), non futuro (anche il giorno della chiave dei Rapporti). Test dedicato.
3. **Coerenza dopo unione di registri divergenti**: Stagioni concluse = max(⌊sigilli/10⌋, `stg-n` assegnate); percorso = sigilli − 10·concluse, mai negativo; numero di Stagione, storico e anello coerenti. Il tetto 3/settimana dopo l'unione può ridurre i sigilli mostrati, ma mai le Stagioni già assegnate.
4. **Classiche della settimana di attivazione**: **non riconosciute**. Non esiste evidenza affidabile (le copie migrate hanno ts 0/d null; un'importazione crea copie indistinguibili). Documentato e testato; riconoscimento a partire dalla settimana successiva.
5. **Nomi stagionali**: la rotazione reale (`NOMI`) coincide con `STAGIONI_TVA` (test confronta il codice di index.html). «Il Concilio dei Kang» su «Stagione 07» era **solo l'anteprima del test** (credito scritto a mano); nel codice reale la 07 è «La Guerra delle Incursioni» (7 ≡ 1 mod 6). Lo screenshot ora usa il nome reale.

## C. Titoli di prestigio (additivi, nessun XP)
Veterano delle Incursioni (1 Stagione), Custode delle Stagioni (3), Signore delle Linee Temporali (6), Eterno del Multiverso (10). Nel catalogo ricompense come nuove voci additive (`titolo-veterano-delle-incursioni`, `titolo-custode-delle-stagioni`, `titolo-signore-delle-linee-temporali`, `titolo-eterno-del-multiverso`), sbloccati dal registro canonico (`stg-1/3/6/10` con `src:'v2'`), protetti da `tvaCampGuard` (importazione/sincronizzazione), equipaggiabili. Titoli esistenti invariati. Pannello «Titoli delle Stagioni» nella scheda Stagione (stesso stile).

## D. Test legacy
- **tva_test**: selettore obsoleto della riga personaggio corretto (`.a2-lrow-t`); il controllo «localStorage non modificato» ora ignora SOLO `missioni-v2-oggi`/`-bak` e i crediti `rap-`/`sigillo-` generati dalle consultazioni che il test stesso esegue (+5 XP, scrittura autorizzata M1); ogni altra voce del registro e ogni altra chiave restano confrontate. Esito: 3 viewport verdi.
- **fy_test**: «cap0 tag» **non era un difetto**: il tag è stato rimosso di proposito da M3.3 (Prologo compatto). Sostituito con la verifica dell'intestazione attuale («5 letture» + sottotitolo). 132/132.
- **tva_old.py**: **non eseguibile**: richiede `/home/claude/work/old_base`, una baseline storica non conservata né ricostruibile da un riferimento Git univoco. Provati `main` (82a73c7) e `release/atlante-baseline-a0`: build con funzionalità diverse, falliscono i controlli di setup. Documentato in `tests/KNOWN_FAILS.json`; lo script accetta `TVA_OLD_BASE`.
- `tessera2_core_test`, `m0_ui_test`, ecc.: vedi report M4 (attese obsolete aggiornate senza indebolire le guardie).

## Chiavi del registro (additive, nel ledger `marvel-ultimate-timeline-missioni-v2`)
`sgi:<settimana>` attivazione · `sgs:<chiave>` sigillo registrato · `sge:<chiave>` sigillo ereditato · `sgu:1` unificazione · `stg-<n>` Stagione conclusa (+500). Nessuna nuova chiave di salvataggio.

## Verifiche e limiti
Tabella nel messaggio di consegna. Chromium emulato: nessuna verifica su Safari/iPad reali. Decisioni aperte: (1) le Stagioni classiche già concluse contano per i mandati Variante Prima / Due Stagioni? (2) numerazione unificata? (3) M5: integrazione nella Centrale TVA.
Commit M4.1: `4074328`
