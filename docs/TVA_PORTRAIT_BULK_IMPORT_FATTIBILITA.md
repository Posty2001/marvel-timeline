# TVA Image Resolver — Revisione strategia IR2: Portrait Bulk Import (analisi di fattibilità)

**09/12/2026 · solo analisi · nessuna implementazione, nessun connettore attivato, nessun download, 0 €, solo TEST, produzione congelata.** Decisioni confermate: D-IR-7 (nessuna estensione Wikidata/Commons), D-IR-8 (media = «Da cercare», non approvabile), D-IR-9 (foto interpreti solo nelle loro schede, mai come ritratto).

## 1. Verdetto
Il **Portrait Bulk Import è fattibile** con tecnologie già presenti nell'app (IndexedDB `tva-atlante-ritratti`, Blob, Canvas) più una piccola libreria ZIP da includere nel repository. Sposta il problema dei diritti dall'app all'utente (importa solo ciò che possiede) e riduce il lavoro manuale a: preparare un archivio con nomi/manifest corretti, rivedere solo i casi ambigui. **La copertura finale dipende interamente dall'archivio fornito**: il sistema non crea immagini. Con un manifest basato sugli ID canonici la copertura raggiungibile è teoricamente 2.147/2.147; senza manifest, il riconoscimento dai nomi dei file darà risultati sicuri solo per nomi esatti (stima da misurare, non promessa).

## 2. Fonti: condizioni d'uso e autorizzazioni (stato verificato oggi)
| Fonte | Link ufficiali | Cosa ho potuto leggere | Stato |
|---|---|---|---|
| **TMDB** | FAQ API: https://developer.themoviedb.org/docs/faq · API Terms of Use: https://www.themoviedb.org/api-terms-of-use · Terms of Use: https://www.themoviedb.org/terms-of-use · Supporto/forum: https://www.themoviedb.org/talk · Rate limit: https://developer.themoviedb.org/docs/rate-limiting | FAQ: API gratuita per uso **non commerciale** con **attribuzione** di TMDB (logo nella sezione «About/Credits»). Testo integrale dei Terms **non leggibile** (robots) né da WebFetch né dalla sandbox. Un moderatore sul forum scrive che i dati si possono «cache» con attribuzione; un altro utente, leggendo i Terms, conclude il contrario → **contraddizione non risolta**. | Visualizzazione remota: consentita con attribuzione (FAQ). Tutto il resto: **non verificabile** → connettore sospeso |
| **Comic Vine** | API: https://comicvine.gamespot.com/api/ · Terms (Fandom): https://www.fandom.com/terms-of-service-pp1 · Forum sviluppatori: https://comicvine.gamespot.com/forums/api-developers-2334/ · Partnership: sales@fandom.com | Solo uso **non commerciale**; 200 richieste/risorsa/ora; link di ritorno a Comic Vine; «non modificare, manipolare o riprodurre i dati su un altro supporto»; accesso revocabile; **nessuna regola esplicita sulle immagini/archiviazione**. | Visualizzazione remota: plausibile ma non regolata per le immagini. Archiviazione/ottimizzazione: **vietate dalla clausola di riproduzione** salvo permesso → sospeso |
| **Marvel API** | Portale: https://developer.marvel.com/ · Help/contatto (modulo): https://developer.marvel.com/help · Getting started: https://developer.marvel.com/documentation/getting_started · Terms: https://developer.marvel.com/terms (indicato da indici di terze parti, non riletto) · Disney: www.DisneyTermsofUse.com | Pagine ancora raggiungibili da copia memorizzata; il portale si dichiara **in beta**; nessun avviso di dismissione ma **stato operativo non verificabile** (la sonda precedente segnalava reindirizzamenti/errori 500 secondo fonte terza). Fonti di terzi: uso non commerciale, attribuzione («Data provided by Marvel. © Marvel»), 1.000 chiamate/giorno. Regole di caching/immagini nella pagina «Attribution & Rate Limits»: **non lette**. | **Non verificabile** → sospeso |

**Autorizzazioni da ottenere (per fonte) prima di attivare un connettore** — ottenerle per iscritto (forum TMDB / modulo Marvel / mail Fandom) e archiviare la risposta in `docs/`:
| Uso | TMDB | Comic Vine | Marvel API |
|---|---|---|---|
| Visualizzazione remota (hotlink + attribuzione) | Dichiarata nella FAQ; chiedere conferma per ritratti di personaggi | Chiedere conferma esplicita per le immagini | Verificare pagina Attribution; chiedere conferma |
| Uso personale non commerciale | Dichiarato (FAQ) | Dichiarato | Dichiarato (fonti terze) |
| Archiviazione locale privata (Blob su dispositivo) | **Da chiedere** (contraddizione sul caching) | **Da chiedere** (clausola «riprodurre») | **Da chiedere** |
| Cache offline (Service Worker/IndexedDB) | **Da chiedere** | **Da chiedere** | **Da chiedere** |
| Ottimizzazione (ridimensionamento/ricompressione) | **Da chiedere** (modifica del file) | **Da chiedere** («non manipolare») | **Da chiedere** |
| Backup privato/esportazione | **Da chiedere** | **Da chiedere** | **Da chiedere** |

Nota: la richiesta va fatta alla fonte; io non posso scrivere a terzi né accettare termini per tuo conto. Il Bulk Import **non richiede nessuna di queste autorizzazioni** perché non preleva nulla da quei servizi: la responsabilità sui file importati è dell'utente (dichiarazione esplicita all'import).

## 3. Portrait Bulk Import — progetto di fattibilità
**Principi:** solo locale; nessuna chiamata di rete nel modulo (test: zero `fetch`); nessun caricamento su GitHub/Netlify/Firebase; i ritratti restano fuori da profilo, sync, backup standard, ZIP di rilascio (regola esistente); ritratti già salvati **mai** sovrascritti implicitamente.

| Requisito | Fattibilità | Soluzione e rischio |
|---|---|---|
| Importazione ZIP | Sì | Libreria ZIP minimale (es. `fflate`, MIT, ~8 KB) inclusa nel repository (niente CDN: CSP e offline). Lettura in streaming con `File.slice`, un'immagine alla volta (limite memoria iOS). Difese: max 5.000 voci, 1 GB decompresso, 20 MB per file, percorsi con `..` ignorati, **SVG/HTML rifiutati**. |
| Manifest JSON con ID canonici | Sì | `tva-portraits.json`: `{schema, voci:[{file, id, tipo:"identita"\|"variante", fonte?, licenza?, attribuzione?}]}`. L'app esporta un **modello** (elenco delle 2.147 identità con ID, nome, universo, tipo, stato ritratto) per compilarlo o per rinominare i file. |
| Riconoscimento dai nomi dei file | Sì, a livelli | (1) manifest; (2) nome file = ID canonico; (3) nome normalizzato esatto; (4) alias; (5) nome + suffisso universo (`peter-parker__raimi`); (6) fuzzy ≥ soglia → **ambiguo**. Solo i livelli 1–3 sono «sicuri». |
| Identità vs varianti | Sì | Filtri duri: una variante non si associa mai da un nome base; il suffisso universo deve combaciare con quello dell'ID; stesso nome in più continuità = ambiguo; mai fusione di omonimi. |
| Associazione automatica + approvazione collettiva | Sì | Anteprima a contact sheet; si approvano in blocco i livelli sicuri; **l'approvazione resta una scelta dell'utente** (correttezza visiva non verificabile dal sistema). |
| Report dei soli casi ambigui | Sì | Lista con candidati ordinati e motivo (duplicato, omonimo, incompatibilità universo, nome ignoto); file non riconosciuti in elenco separato. |
| Ottimizzazione locale | Sì, «quando consentita» | `createImageBitmap` + canvas → JPEG (WebP in encode non affidabile su Safari), lato lungo ≤ 1024 px, qualità ~0,82, orientamento EXIF applicato, metadati rimossi. Opzione «mantieni originale». Stima 2.147 × 60–100 KB ≈ 130–215 MB. HEIC: decodificabile su Safari, non altrove → segnalato come non riconosciuto. |
| Conservazione dei ritratti esistenti | Sì | Default = salta se esiste; sostituzione solo per scelta esplicita; la versione precedente va in uno store `versioni` con annullamento. |
| Backup/esportazione dedicati | Sì | Archivio `.zip` (immagini + manifest + registro associazioni) scaricato/condiviso dal foglio di condivisione di iOS; mai nel backup profilo. |
| Ripristino iPhone/iPad | Sì | IndexedDB è per-dispositivo: il passaggio avviene con lo stesso ZIP (AirDrop/File/iCloud Drive scelti dall'utente), con la stessa procedura di import; nessun cloud applicativo. |
| Offline | Sì | I Blob in IndexedDB sono già offline; `navigator.storage.persist()` per ridurre il rischio di rimozione di Safari (nota: l'app installata in Home è meno esposta). Quota/eviction **da collaudare su Apple reale**. |
| Importazione incrementale | Sì | Hash SHA-256 per file (`crypto.subtle`), registro delle importazioni; i file già importati o identici si saltano; nuove identità del database compaiono nel modello esportato. |
| Nessun upload automatico | Sì | Nessun endpoint, nessun `connect-src` nuovo, test dedicato. |

**Rischi residui:** memoria su iPhone con ZIP molto grandi (mitigata dallo streaming, da collaudare); quota IndexedDB; coerenza dei nomi dei file lasciata all'utente; diritti sulle immagini importate (dichiarazione + campo fonte/licenza locale, mai pubblicato).
**Lavoro manuale stimato (ipotesi da misurare):** con manifest/ID esatti ≈ 0 azioni per voce; con nomi liberi, i casi ambigui andranno rivisti uno per uno. Non fornisco percentuali: dipendono dall'archivio.
**Fasi proposte (non avviate):** B0 specifica e modello esportabile · B1 nucleo puro (matching, filtri, hash) con test Node · B2 import con anteprima e report · B3 backup/ripristino/versioni · B4 incrementale e collaudo Apple. Skill da usare: `tva-data-guardian`, `tva-architecture`, `tva-performance`, `tva-design-system`.

## 4. Analisi dei 287 candidati TMDB già calcolati (solo metadati, nessun download)
- **Natura:** 21.585 immagini, **tutte `backdrop`** (fotogrammi/scene del titolo, non del personaggio): 0 foto profilo di interpreti, 0 locandine, 0 immagini con tag persona.
- **Distribuzione:** 283 identità + 3 varianti multiversali + 1 copia artificiale; mediana 60 candidati/identità (min 7, max 349); 5.310 file unici, **4.575 condivisi da più identità** (stesso fotogramma proposto a personaggi diversi); 18.543 ≥ 1920 px.
- **Classificazione richiesta:** (a) *foto di interpreti*: 0 (i dati non contengono `/person/images`; vanno solo nelle schede interpreti, D-IR-9); (b) *fotogrammi dei personaggi*: i candidati sono fotogrammi del film, ma **non è determinabile dai metadati** quali inquadrino davvero il personaggio; il motore A3.2 (CLIP/SigLIP) sul pilota ha ridotto 1.272 candidati a ~44 proposte (−96,5 %) con accordo tra i due modelli del 41 %: precisione **non misurata**, solo l'utente può confermare; (c) *altre immagini* (titoli, scene d'insieme, testi): quota non misurabile senza visione delle immagini.
- **Uso:** restano **candidati per scelta privata dell'utente** (modalità C) e non sono archiviati (si salvano solo i percorsi); diritti d'archiviazione TMDB non chiariti. Non sono ritratti automatici: un fotogramma non è un ritratto e 10 identità sono già approvate (preservate).

## 5. Correzioni del prototipo (da applicare prima di ogni implementazione)
1. **Media affidabilità non approvabile:** stato «Da cercare», nessuna casella di selezione, nessun pulsante di approvazione; passa ad «alta» solo se soddisfa i criteri (≥ 0,85 + licenza + nessun blocco). *Già riflesso nell'anteprima aggiornata.*
2. **Incompatibilità identità/universo bloccanti:** variante ↔ nome base, universo diverso, omonimi, immagine di un'altra continuità ⇒ stato «Incompatibile», mai approvabile (regola già nel motore della sonda: da portare nel nucleo).
3. **Licenza libera ≠ correttezza:** la licenza abilita *l'uso*, non conferma *chi* è ritratto; la correttezza visiva resta «non verificata» fino all'approvazione dell'utente (nel modello dati: campi separati `licenza` e `correttezza`).
4. **DEMO esclusi dai conteggi reali:** *già applicato* (contatori calcolati sulle sole voci reali, DEMO in un contatore separato); in produzione i dati dimostrativi non esistono.
5. **Persistenza, annullamento, ripristino:** registro append-only delle associazioni (assegna/sostituisci/rifiuta/annulla, con valore precedente e data) in uno store IndexedDB dedicato; annullamento anche dopo la chiusura dell'app; esportazione/importazione del registro nel backup ritratti; ripristino idempotente; ritratti approvati mai sovrascritti.

## 6. Raccomandazione e decisioni per te
Procedere con il **Bulk Import** (copertura massima con il minimo lavoro, 0 € e senza autorizzazioni di terzi) e tenere **TMDB, Comic Vine e Marvel API sospesi** finché non arrivano risposte scritte alla matrice di §2.
- **D-IR-10** Approvi il Portrait Bulk Import come direzione (fasi B0–B4, nessun codice prima del tuo ok sul piano)?
- **D-IR-11** Vuoi che io prepari il **modello esportabile** (elenco 2.147 identità con ID canonici) per rinominare/compilare il manifest, anche con altri strumenti?
- **D-IR-12** Invii tu le richieste di autorizzazione a TMDB/Comic Vine/Marvel (testo-base disponibile su richiesta), oppure rinunciamo a questi connettori?
- **D-IR-13** Formato di ottimizzazione preferito: JPEG ≤ 1024 px (consigliato) oppure originali intatti?

Vincoli rispettati: nessuna modifica a Friends 3.0, a dati narrativi o ritratti salvati; nessun deploy.


## Conferme D-IR-10…13 (09/12/2026 13:10)
- **D-IR-10**: Portrait Bulk Import approvato solo come strumento **complementare** (non soluzione definitiva del reperimento); implementazione NON avviata. Obiettivo principale: automatizzare il reperimento, non solo l'importazione.
- **D-IR-11**: modello esportabile delle 2.147 voci pronto: `data/image_resolver/modello/modello_voci.{csv,json}` (`python3 tools/image_resolver_modello.py --scrivi|--verifica`); `nome_file_suggerito` = ID canonico.
- **D-IR-12**: tre richieste di autorizzazione in inglese in `docs/imageresolver/richieste_autorizzazione/` (NON inviate; connettori sospesi fino a risposta scritta).
- **D-IR-13**: ottimizzazione JPEG, lato lungo ≤ 1024 px, qualità 0,82, opzione «conserva originale», mai ingrandire immagini più piccole.
- Centro Approvazione: non sviluppare oltre finché non esiste una fonte utilizzabile. Illustrazioni AI: `docs/TVA_IMAGE_RESOLVER_IA_ILLUSTRAZIONI_FATTIBILITA.md`.
