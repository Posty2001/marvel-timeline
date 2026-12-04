# Quiz Marvel 2.0 — Q1.1 «Consolidamento tecnico» · Report (04/12/2026)

Build TEST `20261204-0300-q11` · stato: **in attesa di collaudo e approvazione (NON completata)** · Q2 NON avviata · produzione intoccata · 0 €.
Recepisce la revisione tecnica di Q1 (punti A–F, 04/12 01:48). Moduli congelati e funzioni Friends non modificati; decisioni D4 e collegamenti con Missioni ed Evolution invariati.

## A — Storico esteso: mai più un arresto silenzioso
**Difetto confermato:** raggiunto `maxHist` (8.000) `archiveHist` scartava le nuove partite. **Corretto** con una strategia esplicita:
- `hist` = dettaglio **senza perdita** (chiave = `gid`, oppure `ts:modo` per le voci storiche).
- `agg` = **aggregati mensili per modalità** `YYYYMM:modo → [partite, domande, corrette, punti]`, creati SOLO dalla compattazione.
- **Compattazione locale** (`compact`): se il dettaglio supera 3.000 voci si piegano i mesi interi più vecchi (esclusi mese corrente e precedente) fino a 2.000. Non scarta mai una partita, non impedisce mai di registrarne altre; oltre 6.000 senza nulla di piegabile NON si scarta niente e si segnala `overflow`.
- Vista effettiva `stats()` identica prima e dopo la compattazione (200 stati casuali); 20.000 partite su ~20 mesi: 0 rifiutate, totali esatti (partite, domande, corrette, punti).
- Statistiche cumulative e traguardi **non dipendono** da `hist`: restano in v1 (statistiche) e nel registro `led` (traguardi).
- **Garanzia dichiarata:** esatta su un dispositivo; tra dispositivi divergenti la vista di un mese compattato è un **limite inferiore** (si sceglie la voce più completa, mai somma ⇒ nessun doppio conteggio, mai in calo). Caso residuo noto: partite di un mese già compattato giocate con l'orologio del dispositivo spostato indietro restano nel dettaglio ma non aumentano la vista di quel mese (conservate, non perse).

## B — Registro permanente senza tetto
- Rimossi `maxLed=20.000` e l'espulsione lessicografica nel `merge`: il registro **cresce soltanto**. `grant` non rifiuta più per «registro pieno»; l'unico limite è la dimensione del payload in ingresso (3 MiB, ≈4× lo stato massimo atteso), applicato solo a dati esterni.
- Nuove operazioni atomiche e idempotenti: `award()`/`raise()` (livelli e punti per chiave, solo verso l'alto ⇒ deduplica per concetto), `remember()` (stato di apprendimento modificabile `mem`, vince l'ultima scrittura), tutte con `saved` esplicito.
- **Layout scalabile (raccomandato, non vincolante finché le fasi non lo usano):** `cn:<concetto>` = numero impacchettato (giorno×10+livello); punti conoscenza **derivati** dal livello (nessuna riga `pc`); **nessuna riga per fatto** (il catalogo non entra nei salvataggi personali); trofei `tr:`, bonus Prove `pv:`, livelli `lv:`; ripetizione dilazionata ed errori in `mem` (`sr:`, `er:`) con tempo in giorni.
- **Leggi di fusione verificate al limite** (stati vuoti/enormi/in conflitto, 400 casi casuali + 60.000 voci): commutativa, associativa, idempotente, nessuna voce persa; mem = ultima scrittura con spareggio deterministico.

## C — Identificativi
- Le partite nuove sono registrate **al termine** (`finish`/`finishTrial` → `q2rec`) con il **`gid` del motore** e gli stessi valori della voce v1 (verificato nel browser). Voci storiche `ts:modo` convivono; la stessa partita in due forme resta **una sola** (vince il `gid`) in qualunque ordine, anche dopo la fusione e l'archiviazione da v1.
- 400.000 `gid` (formato reale) a due «dispositivi»: 0 collisioni; ogni `gid` è accettato dallo schema. Stesso `gid` con valori diversi: scelta deterministica, una sola partita.
- Tre dispositivi (gid / storico / compattato) convergono allo stesso stato in ogni ordine di fusione.
- **Difetto trovato e corretto:** aprendo il Quiz prima della shell la prima partita poteva far scorrere fuori dalla finestra di 30 una partita non ancora archiviata → ora sincronizzazione al caricamento del motore e migrazione alla prima registrazione.

## D — Capacità, quota, corruzione (`tools/quiz_q11_sim_capacita.js`, dati sintetici, `docs/quiz2/q11_simulazione_capacita.json`)
| Scenario | Risultato |
|---|---|
| Obiettivi D1 al 100 % (5.000 concetti, 10.000 fatti, carriera/trofei, SR, errori, storico 3.000 + 360 aggregati), **layout compatto** | **685 KB**, margine 4,5× sul limite d'ingresso; validate 10 ms, merge 70 ms, `recordGame` 21 ms (Node; iPhone ≈ ×3–5) |
| Stesso con **layout conservativo** (riga per fatto e per punti) | 1,3 MB, margine 2,4× |
| Capienza compatto | ≈ 28.000 concetti (5,6× l'obiettivo); stress 3×: 1,27 MB valido |
| Profili divergenti (70 % di sovrapposizione, ~20.000 righe) | commutativa, idempotente, 0 perdite |
| Backup del profilo con lo stato pieno | 685 KB = 13 % del limite di 5 MiB |
| Quota esaurita | **ok:false/saved:false, errore «quota»**, stato in memoria, avviso a schermo; al ritorno dello spazio la partita in attesa e la nuova arrivano (nulla perso); prima si libera la copia `-bak` |
| Scrittura non confermata alla rilettura / archivio non leggibile / non disponibile | errore dichiarato, **nessuna sovrascrittura** di dati esistenti |
| Corruzione (troncato) | recupero dalla copia `-bak` **e riscrittura** della chiave principale (difetto trovato dalla simulazione e corretto), originale conservato in `tvaquiz-v2-corrupt`; senza copia: `azzerato` dichiarato + originale conservato; voci invalide scartate e **contate** |
Avvisi (non confermano mai un salvataggio non riuscito): evento `tva:quiz2-status` → toast nella shell e banner `role=alert` chiudibile nel Quiz. `status().warn` oltre 1,5 MiB (preventivo, nessun rifiuto). «Resetta tutto» elimina anche `-corrupt`.
**Stima prudente, da collaudare:** la quota reale di Safari iOS non è misurata qui; se fosse ~2,5 M caratteri, lo stato pieno (principale + copia) la consumerebbe: la copia `-bak` si libera per prima e `warn` avvisa. IndexedDB resta una via futura (richiederebbe backup completo, D5).

## E — D7 (Carriera): decisioni recepite in Q0, nulla implementato
Bonus una tantum **per ciascuna delle 9 Prove**: primo superamento +25, primo oro +15, prima vittoria Leggenda +30 PC (max **630 PC**). Raddoppio indiscriminato NON approvato; soglie da simulare in Q6: 0/100/250/500/850/1.500/2.500/4.000 PC; Onnisciente con requisiti qualitativi (Q6). Q0 §0.2/§0.3/§10 aggiornato.

## F — Regressioni preesistenti
`friends_test.py` (3 FAIL, log **byte-identici**) e `f2_t3_quiz_ritorno_test.py` (timeout su `#hhPlayQuiz`) falliscono identici sul commit precedente a Q1 (`50db677`, worktree separato) e su Q1.1. Registrati in `tests/KNOWN_FAILS.json` con le prove in `docs/quiz2/regressioni/`. Friends non modificato.

## Verifiche
`q1_core_test.js` 21/21 · `q11_core_test.js` 31/31 · `q11_capacity_test.js` 9/9 · `q1_ui_test.py` 16/16 · `q11_ui_test.py` 14/14 · `m0_core_test.js` 32 · `m1_engine_test.js` 31 · `a5_test.js` 46 · Tessera T0 62/62 + censimento OK. **Prove rosso→verde** su 4 mutazioni (somma al posto di scelta, compattazione che scarta, scrittura senza rilettura, tetto sul registro): ciascuna fa fallire i test attesi. Duelli Friends: hash golden invariato. Limiti: Chromium emulato (non Safari/iPad reali); sync cloud reale non esercitata; tempi misurati in Node.

## Decisioni/aperti
Nessuna bloccante. Confermare in Q3 gli ID `rapida`/`ascesa`; in Q2 verificare se serve `mem` per i fatti o solo per i concetti (raccomandato: solo concetti).

## Limiti residui registrati (04/12/2026)
1. **Compattazione dello storico tra dispositivi**: garanzia esatta su un solo dispositivo; tra dispositivi divergenti la vista è una stima per difetto (mai per eccesso). Una partita giocata in un mese già compattato con orologio arretrato resta nel dettaglio ma non alza la vista di quel mese. I problemi dello storico sincronizzato sono rinviati alla **macro-fase 12**.
2. **Quota esaurita**: nessun dato sovrascritto; stato mantenuto in memoria con avviso a schermo (`tva:quiz2-status`); si libera prima `-bak`. La quota reale di localStorage su Safari iOS non è misurata (da collaudare su dispositivo).
3. **Capacità fisica**: limite d'ingresso 3 MiB; agli obiettivi D1 la simulazione stima 685 KB (compatto) – 1,3 MB (conservativo); localStorage ≈5 MB condiviso con il resto dell'app.
4. **Ricompense permanenti**: la loro protezione deve essere garantita già in **Q6**.

Q1.1 resta in attesa della conferma del collaudo da parte dell'utente: la build NON è congelata e Q2 NON è avviata.

