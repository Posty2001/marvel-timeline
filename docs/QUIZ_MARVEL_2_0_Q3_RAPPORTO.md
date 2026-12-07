# Quiz Marvel 2.0 · Q3 «Modalità e formati» — Rapporto tecnico finale

**Stato: IMPLEMENTATA in TEST, in attesa di collaudo nell'app TEST e di approvazione. NON completata (lo diventa solo con la tua approvazione).** Build `20261207-2359-q3`, ZIP `NETLIFY_TEST_20261207-2359-q3.zip` (16,51 MB, 859 elementi, 0 errori bloccanti). Partenza dal commit `2cfb332`, un solo macro-intervento. Autorizzazione ricevuta: approvazione di Q2 e del piano, ID `rapida`/`ascesa` e decisioni §8 confermati (07/12). Nessun deploy, nessun Q4.

## 1. Cosa è stato fatto (rispetto alla specifica)
| Specifica | Esito |
|---|---|
| Catalogo Q2 congelato integrato | 4.791 domande caricate in lazy (8 shard, nessun parse all'avvio), 0 non valide, hash dei file = manifest di congelamento (verificato). Nessuna riga del catalogo modificata. |
| Rapida 5/10/20/30 | ✔ (`rapida`; vale per la Missione da 10 domande, ≥80 %) |
| Ascesa 20 | ✔ (`ascesa`; 5 domande per livello 1→4; capienza verificata per fascia) |
| Sopravvivenza (3 vite) | ✔ (`sopravvivenza`; difficoltà +1 ogni 5 domande; fine all'ultima vita o a pool esaurito con nota esplicita; mai Missione) |
| Allenamento 2.0 (ripetizione dilazionata) | ✔ scatole 1–6 (1/2/4/8/16/32 giorni) in `tvaquiz-v2.mem` (`sr:<concetto>`), conteggio «da ripassare oggi»; maestria per categoria come SOLO dato (`ma:<cat>`), nessuna carriera/PC (Q6) |
| Ruota 2.0 | ✔ codice della Ruota NON toccato (16 path/8 spicchi identici a prima); cambia solo il pool da cui pesca. Esito deciso prima, categoria sorteggiata = categoria della domanda (test) |
| Duelli CPU (4 livelli) | ✔ invariati, sul nuovo pool e con i filtri |
| Giornaliera | ✔ deterministica, 5 domande, nessuna penalità; usa un insieme NEUTRO (solo domande senza spoiler, indipendente dalle preferenze) → stesso giorno = stesse domande su ogni dispositivo con la stessa build (test con preferenze opposte) |
| Campagna, Prove Supreme | ✔ preservate (codice invariato; primo livello avviabile sul nuovo pool) |
| Duelli Friends | ✔ creazione in modalità neutra; hash golden dei duelli invariati (`q1_core_test.js`) |
| Formati (7 meccaniche) | scelta multipla ✔ · vero/falso ✔ (derivato) · ordinamento ✔ · associazione ✔ · intruso ✔ · indizi progressivi ✔ · **risposte multiple ✖ disattivate con motivo** |
| Ordinamento con criterio esplicito | ✔ «ordine della Timeline TVA (N°)» o «data di uscita» scritto nel testo; **cronologia narrativa ✖ disattivata** (nessun dato distinto) |
| Tipologie tematiche | citazioni 47 ✔ · personaggi/poteri/artefatti 361 ✔ · ricostruzione eventi 1.566 ✔ · varianti 33 ✔ · **identificazione universo 22 ✖ (<30, dati insufficienti, dichiarato)** — classificazione editoriale (`st`/`dim` + parole chiave) |
| D8 spoiler | tre livelli: già visti / **moderato (predefinito)** / nessuna restrizione; sola lettura di Timeline (`watched` + `watched-anim`); «già visti» = solo domande con collegamento certo (N° Timeline) a titoli visti, le altre escluse; controllo fumetti dedicato (automatico/sì/no); il filtro non si disattiva mai da solo |
| Capienza dinamica | niente soglia 50: minimo = n (concetti distinti), consigliato 2n (avviso, non blocco); Ascesa per fascia; Sopravvivenza min 4 / consigliate 30; difficoltà 1–4; avvio bloccato SOLO se non si può completare la partita, con messaggio e scelta all'utente |
| D4 / whitelist / 80 % / conteggio unico / nessun XP | ✔ `quiz2/core.js` e `missioni2/core.js` NON modificati (verificato con git); `rapida`/`ascesa` già in whitelist; nessuna ricompensa nuova |

## 2. Numeri
Pool del motore 14.434 istanze (legacy + Q3): Q2 4.791 + vero/falso derivati 4.791 + ordinamenti 320 (160 Timeline, 160 uscita) + associazioni 160 + intrusi 200 + indizi da 557 profili. Concetti giocabili distinti invariati (i derivati condividono il `tag` della domanda sorgente: nessun doppio conteggio; test 3d). Il vero/falso derivato è smorzato (peso ×0,2): ≈ minoranza nel mix (< 30 % su 360 estratte, test 7g). Classi spoiler del catalogo: 1.393 / 2.798 / 600; 3.891 domande con collegamento Timeline certo, 366 fumetti senza collegamento.

## 3. Punti di aggancio nel motore (quiz/index.html, solo additivi)
`extendPool` (+ stato `Q3`), hook `CFG.q3filter/q3weight/q3answer`, modalità `rapida|ascesa|sopravvivenza` (etichette, `targetFor`, vite in `answer/advance/finish`), filtri `fmt/tipo`, modalità neutra per Giornaliera e duelli condivisi, tre pulsanti in Home, pannello Impostazioni (spoiler/formato/tipologia/capienza), nota di esaurimento nel risultato, tag `<script>` dei nuovi moduli. Nessuna modifica alla Ruota, alle Prove Supreme, ai punteggi, alla persistenza `tvaquiz-lab-v1` (formato invariato). Nuovi moduli: `quiz2/spoiler.js`, `formats.js`, `engine2.js`. Service Worker: moduli + precache non bloccante degli 8 shard (4,3 MB), avvio offline a freddo verificato. Preferenze in chiave additiva `tvaquiz-q3-prefs` (locale, fuori da profilo/backup: sono solo preferenze d'uso, nessun progresso).

## 4. Verifiche (log in `data/quiz/q3/esiti/`)
`q3_core_test.js` 61/61 · `q3_ui_test.py` 28/28 (iPhone 320/390, iPad 820, nessun overflow) · `q3_offline_test.py` 4/4 · `q2_freeze_test.py` ok (catalogo e core invariati) · `q1_core_test.js` 21/21 (hash golden duelli) · `q11_core_test.js` 31/31 · `q1_ui_test.py` 16/16 · `q11_ui_test.py` 14/14 · T0 Tessera 62/62 · censimento catalogo congelato OK · `release_packaging_test.py` 17/17 · pacchetto: 0 errori, 5 avvisi `crawl … FAILED` identici nel repository (preesistenti, sandbox). Non rieseguite: suite non pertinenti a codice invariato.

## 5. Limiti dichiarati e decisioni residue
1. **Safari/iPad reali non verificati** (solo Chromium emulato): da collaudare, in particolare il caricamento di ≈4,3 MB di shard al primo avvio del Quiz e la scrittura di `mem` a ogni risposta.
2. **Risposte multiple, cronologia narrativa, universo (22)** disattivati con motivo: servono dati che il catalogo non ha; non inventati.
3. «Già visti» usa lo stato dei **titoli** della Timeline (non quello dei singoli episodi): una serie conta come vista se il titolo è segnato visto. Con pochi titoli visti la capienza è bassa (dichiarata) e l'utente decide.
4. Il vero/falso derivato ha la forma «Alla domanda «…» la risposta è «X». Vero o falso?»: onesta ma meccanica; la qualità editoriale dei V/F nativi è lavoro di manutenzione.
5. La Giornaliera è uguale per tutti solo a parità di build/catalogo; usa solo domande senza spoiler (scelta di prudenza).
6. Difficoltà 1–4 ancora euristica (M3); maestria e ripetizione sono dati: nessuna schermata di carriera (Q6).
7. Le cinque segnalazioni d'audit (A1–A5) restano in manutenzione incrementale; catalogo non alterato.

## 6. Come collaudare (5 minuti)
Home → Rapida/Ascesa/Sopravvivenza → in Impostazioni: livelli spoiler, formato «Vero o falso», tipologia, messaggio di capienza; «Già visti» con pochi titoli segnati (avvio disattivato con il perché); Allenamento («da ripassare oggi»); Ruota, Duello, Giornaliera e Campagna come prima; offline dopo la prima visita.
