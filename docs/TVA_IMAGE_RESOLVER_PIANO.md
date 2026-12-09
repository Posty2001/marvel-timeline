# TVA Image Resolver — Piano e prova di fattibilità (09/12/2026)

**Stato: SOLO PROGETTAZIONE + censimento e campione da metadati.** Nessuna immagine scaricata, nessuna chiamata a servizi esterni, nessun codice nell'app, nessuna modifica ai dati narrativi, nessun deploy. Solo `test/tva-archives`. Friends 3.0 (`docs/FRIENDS_3_0_MASTER_PLAN.md`) non toccato.
Strumento: `python3 tools/image_resolver_censimento.py --scrivi|--verifica` → `data/image_resolver/censimento.json` e `campione_100.json` (deterministico, senza rete).

## 1. Verdetto in breve
1. **La parte difficile non è tecnica ma di diritti.** Ogni immagine di un personaggio Marvel (illustrazione, copertina, fotogramma) è protetta da copyright di Marvel/Disney. Nessuna delle fonti esaminate concede licenza per **archiviare o ridistribuire** quelle immagini: Wikimedia Commons le rifiuta (niente fair use), i wiki Fandom le tengono come fair use e non sotto CC, Comic Vine vieta di «modificare o riprodurre su altro mezzo», IMDb vieta lo scraping, l'API Marvel risulta non più utilizzabile.
2. Perciò il Resolver **non può essere un «importatore di file nel repository/ZIP»**. Può essere un **risolutore di riferimenti**: associa a ogni identità un *riferimento verificato* (fonte, ID, URL, licenza dichiarata, punteggio) e lascia la visualizzazione a tre modalità già coerenti con le regole del progetto (§4).
3. **Copertura potenziale misurata sui dati** (non sulle immagini): 1.699 identità su 2.147 (79 %) hanno almeno una rotta di ricerca (interprete, Comic Vine o Wikidata); 448 (21 %) non ne hanno e restano con l'emblema originale TVA. Copertura *effettiva* di immagini corrette: **non misurata** (nessun accesso di rete dalla sandbox; sonda pronta, §6).
4. Il rischio dominante è l'**errore di associazione**: 572 identità condividono il nome base con un'altra (omonimi/varianti); nel campione 44/100. Qui la regola è: nessuna immagine è meglio di un'immagine sbagliata.

## 2. Censimento (dati verificati nel repository, 09/12/2026)
| Voce | Valore |
|---|---|
| Personaggi censiti (identità 1.976 + varianti 171) | **2.147** (livelli A 315 / B 269 / C 1.563) |
| Universo: Terra-616 / MCU / Fox-Verse / senza universo / altri | 1.386 / 396 / 32 / 48 / resto |
| Con almeno un alias / con interprete documentato | 910 / 467 |
| Identificatori: Wikidata QID / Marvel Database / Comic Vine / MCU Wiki / articolo Wikipedia | 1.420 / 1.085 / 772 / 213 / 1.218 |
| Omonimi (stesso nome base di un'altra identità) | 572 |
| Nessun identificatore né interprete | 277 |
| Rotta TMDB (interprete) / Comic Vine / Wikidata-Commons | 467 / 772 / 1.420 |
| **Almeno una rotta / nessuna rotta** | **1.699 / 448** |
| Candidati «scena TMDB» già calcolati (metadati, A3.2) | 287 |
| Ritratti nel repository | **0 per progetto** |
**Immagini valide / mancanti:** i ritratti approvati vivono nell'IndexedDB privata di ogni dispositivo (`tva-atlante-ritratti`), perciò il repository non può contarli; il numero reale è il contatore «senza ritratto» dell'Atlante sul tuo iPhone. Non lo stimo.
Nota: i dati narrativi non sono stati modificati; per i livelli A (315) interpreti e alias provengono dal registro identità A2 e non dal canon.

## 3. Fonti: disponibilità, condizioni, limiti, costi (verifica web 09/12/2026)
| Fonte | API / accesso | Condizioni rilevanti per le immagini | Costo | Uso proposto |
|---|---|---|---|---|
| **TMDB** | API gratuita con chiave | Gratuita per uso non commerciale con attribuzione (sezione «About/Credits»); ~40 richieste/10 s. I **termini integrali non sono leggibili da qui** (robots) e sulle regole di archiviazione/cache i riscontri sono contraddittori (risposta dello staff «si può fare cache con attribuzione» vs lettura opposta di un utente). Già deciso in precedenza: nessun nuovo metadato TMDB archiviato finché non chiarito | 0 € | Rotta per personaggi *live-action* (467): fotogramma/scena di un titolo + foto dell'interprete **solo per le schede interpreti**; visualizzazione dalla CDN con attribuzione, mai nel repository |
| **Comic Vine** | API con chiave gratuita | Solo non commerciale; 200 richieste/risorsa/ora + rilevamento a raffica; solo lato server (niente CORS); link a Comic Vine; **«non modificare, manipolare o riprodurre su altro mezzo»** (incompatibile con ritaglio/WebP e ridistribuzione); nessuna regola specifica sulle immagini | 0 € | Rotta per i soli-fumetti (772): **solo riferimento (ID + URL)** per verifica e, eventualmente, visualizzazione in sola hotlink con link alla fonte. Nessuna conversione/copia finché non confermato |
| **Marvel API** | Portale sviluppatori con chiave | Storicamente solo non commerciale, attribuzione obbligatoria, 3.000 chiamate/giorno. Una fonte terza segnala che il portale ora reindirizza a marvel.com e il gateway risponde errore 500: **da considerare non disponibile** finché non lo verifichi tu dal portale | 0 € | Non usata |
| **MCU Wiki / Marvel Database (Fandom)** | MediaWiki API (già usata per fatti) | Testo CC BY-SA; **le immagini non sono coperte dalla CC BY-SA** (in genere fair use, licenza per file) | 0 € | Solo come *segnale di identità* (pagina, alias); **nessuna immagine** |
| **Wikimedia Commons / Wikidata** | API aperte, dati CC0 | Accetta solo contenuti liberi, **mai fair use**: illustrazioni/fotogrammi Marvel quasi assenti; utili foto di persone reali (attori) con licenza esplicita, ricavabili con metadati di licenza per file | 0 € | Rotta per attori e per rarissimi file liberi; licenza e autore registrati per ogni file |
| **IMDb** | Nessuna API pubblica gratuita | Conditions of Use: **vietati robot e scraping** senza consenso scritto; licenze commerciali a pagamento | — | **Esclusa** |
| Altre possibili | Grand Comics Database (dati; copertine fair use), Wikipedia non-free (solo sulla pagina) | Non offrono licenza di riuso | — | Solo come segnale di identità, non per immagini |
Conclusione: **nessuna fonte gratuita fornisce immagini di personaggi Marvel liberamente archiviabili**. Fonti: developer.themoviedb.org/docs/faq, comicvine.gamespot.com/api, jentic.com (stato API Marvel), community.fandom.com/wiki/Help:Licensing, commons.wikimedia.org (Fair use, Licensing, Character copyrights), IMDb Conditions of Use.

## 4. Principio architetturale: riferimenti, non file
| Modalità | Cosa contiene | Dove vive | Stato |
|---|---|---|---|
| **A. Emblema originale TVA** | monogramma/composizione generata | repository, sempre | già esistente; resta il ripiego e **non è mai presentato come ritratto** |
| **B. Riferimento remoto** | URL della CDN della fonte + attribuzione + hash di controllo | *manifest* nel repository (solo metadati); l'immagine viene letta dalla CDN al momento dell'uso | possibile per TMDB (attribuzione) e, previa conferma, Comic Vine; visualizzazione online |
| **C. Importazione privata locale** | copia ritagliata/WebP nell'IndexedDB del dispositivo | dispositivo dell'utente, mai nel repository/ZIP/deploy/sync/backup | già esistente (A3.1/A3.2); resta la via per l'uso offline |
La cache progressiva lato client (C) è l'unico punto con rischio di termini (TMDB: da chiarire; Comic Vine: «non riprodurre su altro mezzo»): finché non confermato, **la copia locale parte solo da scelta dell'utente**, come oggi.

## 5. Sistema proposto
**Pipeline (tutto incrementale e riprendibile, GitHub Actions gratuito, solo metadati nel repository):**
1. **Anagrafica**: per ogni identità, ID, universo, tipo, alias, interpreti, identificatori esterni (già nel registro).
2. **Ricerca** per rotta, con rispetto di limiti e termini: TMDB (titoli dell'identità → scene/profili), Comic Vine (ID già abbinati, 772), Wikidata/Commons (QID → file e metadati di licenza). Ogni risposta è salvata come *candidato* con URL, dimensioni, licenza dichiarata, data.
3. **Associazione e punteggio** (0–1) con filtri duri prima del punteggio:
   - *Filtri duri (scartano)*: universo/continuità diversi; variante diversa (stessa persona, interprete o versione diversi); locandina/logo/gruppo di persone; titolo condiviso con un'altra identità omonima senza elementi distintivi.
   - *Punteggio*: conferma incrociata di ≥ 2 fonti sullo stesso ID (peso massimo), corrispondenza esatta di ID (QID/CV/MDB), nome normalizzato, alias, interprete↔titolo↔anno, qualità (nitidezza, risoluzione, proporzioni), classe di licenza.
   - *Soglie proposte (da tarare sul campione)*: ≥ 0,85 «alta» (proposta automatica); 0,60–0,85 «media» (coda di revisione); < 0,60 scartata.
4. **Deduplicazione**: hash percettivo; la stessa immagine su due identità = conflitto in coda (regola già presente in A3.1: le varianti devono avere immagini distinte).
5. **Controllo file**: raggiungibilità, tipo, dimensioni minime, rapporto, immagine non vuota; ricontrollo periodico dei riferimenti morti.
6. **Ottimizzazione**: ritaglio/WebP (q≈0,82, già usata dal pilota) **solo nella copia privata locale e solo dove i termini lo consentono**; nessuna conversione di immagini di fonti che la vietano.
7. **Manifest permanente** `data/image_resolver/manifest.json` (append-only per ID): `{entita, continuita, fonte, id_fonte, url, licenza_dichiarata, attribuzione, punteggio, classe, stato, rilevato_il, hash, note}`; stati: `proposta-alta`, `in-revisione`, `approvata`, `rifiutata`, `morta`, `nessuna`. Una voce `approvata` **non viene mai sostituita** automaticamente: un candidato migliore diventa solo una nuova proposta.
8. **Aggiornamento incrementale**: nuove identità o nuovi identificatori attivano solo le righe interessate (stesso schema di `tools/db_ricostruisci.py`); backoff e checkpoint per i limiti API.
9. **Lazy e cache progressiva (app)**: nessun caricamento all'avvio; miniatura al primo ingresso nella scheda, immagine intera solo nel dossier; cache del browser per B, IndexedDB per C; nessun peso nuovo nel pacchetto Netlify (il manifest va in shard lazy come `atlante2/data/db/`).
10. **Report delle associazioni dubbie** `docs/…_DUBBIE.md` generato: media confidenza, conflitti di omonimia, immagini condivise, riferimenti morti, voci senza rotta.
**Regole non negoziabili**: mai sovrascrivere ritratti approvati/salvati; mai immagini generiche, di altra variante o di altro universo per far salire la copertura; nessun riconoscimento facciale; nessun servizio a pagamento; nessun dato narrativo modificato; la progressione/XP non cambia.

## 6. Prova di fattibilità sul campione di 100
**Campione** (`campione_100.json`, scelta deterministica per hash, strati disgiunti): 20 principali (livello A con interprete), 20 MCU, 20 solo-fumetti (Terra-616, senza interprete), 15 varianti, 25 secondari/poco noti (livello C, senza Wikipedia).
**Misurato (da metadati, 09/12):**
| Strato | n | Con almeno una rotta | TMDB (interprete) | Comic Vine | Wikidata | Con omonimi |
|---|---|---|---|---|---|---|
| Principali | 20 | 20 | 20 | 0 | 0 | 17 |
| MCU | 20 | 10 | 9 | 0 | 10 | 5 |
| Solo fumetti | 20 | 20 | 0 | 11 | 18 | 5 |
| Varianti | 15 | **0** | 0 | 0 | 0 | **15** |
| Secondari | 25 | 25 | 3 | 22 | 3 | 2 |
| **Totale** | **100** | **75** | 32 | 33 | 31 | 44 |
Letture: (a) le **varianti non hanno alcuna rotta** (sono «documentate da fonte singola», senza ID esterni) e hanno tutte un omonimo: per loro l'unica strada onesta è l'emblema TVA o una scelta manuale; (b) i **principali** non hanno QID/Comic Vine nel registro: la rotta TMDB c'è, ma l'incrocio Wikidata va prima completato; (c) il 25 % del campione resta senza rotta.
**Dati di correttezza già disponibili:** il pilota A3.2 sulla rotta TMDB ha prodotto, per identità, 120–216 candidati → ~170–195 dopo dedup → 4–5 proposte (riduzione ≈ 97 %), con 1,8–2,2 GB di RAM e 10–13 minuti per 10 identità. La **precisione visiva non è mai stata misurata nel repository** (le valutazioni `scena.rk` dell'utente non risultano esportate): resta l'unico dato mancante per tarare le soglie.
**Non misurato (e perché):** copertura effettiva di immagini, correttezza, pesi in KB. La sandbox non raggiunge TMDB, Comic Vine, Wikidata né Commons. Predisposta la sonda: un job *solo-metadati* (nessun download di immagini) sul campione, da aggiungere al workflow esistente con gli **esclusioni** necessarie per non attivare gli altri job; **non l'ho eseguita né modificato il workflow** per non rischiare di innescare job di sincronizzazione.
**Dimensioni (stima, non misura):** miniature WebP ≈ 8–15 KB, immagine da dossier ≈ 40–90 KB (parametri del pilota: WebP 0,82 / ritaglio). Per 1.700 identità: ~70–150 MB *sul dispositivo*, 0 nel pacchetto; il solo manifest ≈ 1–2 MB (shard lazy).
**Costi:** 0 € (API gratuite non commerciali, Actions gratuito, nessun archivio esterno). Limiti: Comic Vine 200 richieste/risorsa/ora → ~772 identità ≈ 4 ore a ritmo prudente; TMDB ~40/10 s.

## 7. Strategia di estensione (dopo approvazione, a fasi con verifica a ogni passo)
- **R0 – Chiarimenti (prima di qualsiasi recupero)**: lettura integrale dei termini TMDB da parte tua; conferma Comic Vine sulle immagini (contatto con la redazione) ; verifica del portale Marvel; decisione D-IR-1…5.
- **R1 – Sonda di fattibilità sul campione** (metadati): coverage, conflitti, tempi, taratura delle soglie con le tue valutazioni.
- **R2 – Completamento identificatori** (QID/CV per i livelli A e per le 277 voci senza ID), senza toccare i dati narrativi.
- **R3 – Onda 1**: 467 identità live-action (rotta TMDB) in modalità B/C; revisione a tappeto in una sola passata.
- **R4 – Onda 2**: 772 identità con Comic Vine (solo se i termini consentono B); **R5 – Onda 3**: Wikidata/Commons per attori e file liberi; **R6**: coda dubbie e consolidamento.
- Le varianti e le 448 voci senza rotta restano con emblema TVA salvo scelta manuale.
Criterio di avanzamento: ogni onda si ferma se la precisione misurata sulle tue approvazioni scende sotto la soglia concordata (proposta: ≥ 70 % entro la 3ª proposta e < 25 % di scelte manuali, come in A3.2).

## 8. Decisioni necessarie
| ID | Decisione | Raccomandazione |
|---|---|---|
| D-IR-1 | «Automatico» vs regola A3.1/A3.2 «scelta sempre dell'utente» | proposta automatica solo ≥ 0,85, mostrata come «proposta»; approvazione in blocco da te; mai applicata in silenzio |
| D-IR-2 | Modalità B (hotlink con attribuzione) accettabile? | sì per TMDB con attribuzione; Comic Vine dopo conferma |
| D-IR-3 | Copia locale (C) senza tua scelta, per uso offline | no finché i termini TMDB/Comic Vine non sono chiariti |
| D-IR-4 | Varianti e voci senza rotta | emblema TVA o scelta manuale |
| D-IR-5 | Ordine delle onde (R3→R5) e soglie | come in §7 |
| D-IR-6 | Sonda R1: autorizzi la modifica *additiva* del workflow con esclusioni? | sì, con test dei job esclusi |

## 9. Rischi e dipendenze
Termini TMDB non leggibili integralmente (robots) → verifica manuale tua; Comic Vine con 200 richieste/ora e «non riprodurre»; stato dell'API Marvel da verificare; falsi positivi tra omonimi (44 % del campione) ; fair use non trasferibile fuori dall'app; rischio reputazionale di immagini non attribuite; Safari iOS e IndexedDB (eviction) per la cache locale; dipendenza dal completamento degli identificatori (R2); nessuna interferenza con Friends 3.0, Tessera/Stile (fase 11) e Atlas congelato (modifiche solo additive in modulo lazy).

## 10. Non eseguito
Importazione di immagini; chiamate di rete a qualunque fonte; modifica di workflow, app, dati narrativi o ritratti esistenti; misura di correttezza, copertura effettiva e pesi reali. Nessuna criticità dichiarata risolta; non dichiarare «completata».
