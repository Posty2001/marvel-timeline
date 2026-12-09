# TVA Image Resolver — Fase 1: sonda di fattibilità (09/12/2026)

**Stato:** sonda eseguita su dati reali (GitHub Actions, run `48293698257`), solo TEST, 0 €, nessuna immagine scaricata/archiviata, nessun dato narrativo, ritratto salvato, Friends o produzione toccati. Non «completata»: serve la tua decisione sulle conclusioni.

## Cosa è stato fatto
- `tools/image_resolver_probe.py` (solo metadati): Wikidata (QID, P18), API Commons (`imageinfo`: licenza, autore, URL), Wikipedia (`pageimages`), ricerca alternativa per nome/alias per le voci senza identificatore. Job additivo `image-probe` in `tmdb-sync.yml` (si avvia con `atlante_job=img-probe`: il workflow è al limite GitHub di 25 input). Test offline: `python3 tests/image_resolver_probe_test.py` (15 controlli).
- **Connettori sospesi** (termini non verificabili/non conformi): TMDB, Comic Vine, Marvel API, Fandom, IMDb. Nessuna chiamata a questi servizi.
- Risultati grezzi: `data/image_resolver/sonda/` (+ branch `db-raw`).

## Risultati reali (100 identità del campione)
| Strato | n | con QID nel canon | con un riferimento immagine | proposte «alta» |
|---|---|---|---|---|
| principali | 20 | 0 | 6 | 0 |
| MCU | 20 | 10 | 2 | 0 |
| solo fumetti | 20 | 18 | 0 | 0 |
| varianti | 15 | 0 | 0 (bloccate per regola) | 0 |
| secondari | 25 | 3 | 7 | 0 |
| **Totale** | 100 | 31 | **15** | **0** |

- I 31 QID del canon sono tutti validi su Wikidata, ma **nessuno ha un'immagine** (P18) né una pagina Wikipedia con immagine.
- Le 15 proposte arrivano tutte dalla ricerca alternativa, tutte a punteggio 0,60 («in revisione»), con licenza libera. **Dai soli nomi dei file, nessuna sembra un ritratto del personaggio**: foto di attori (es. Andrew Garfield proposto per due identità, Patrick Stewart), cosplay/convention (Comikaze, Dragon Con, SDCC) oppure omonimi (Titan = luna di Saturno, Seraph = immagine medievale, Steve Hopkins = compositore). *Questa è una lettura dei metadati, non una verifica visiva: la correttezza visiva resta **non verificata** per tutte.*
- Soglia 0,85: **0 falsi positivi ad alta fiducia**; i filtri hanno scartato 33 foto probabilmente reali, 14 immagini di altri personaggi per le varianti, omonimi («Death → pena capitale», «Ronan → nome proprio»). Ma la fascia «media» è rumorosa: **non va mai mostrata come proposta** senza ulteriori controlli (immagine lead di una pagina del personaggio, non foto).
- Duplicati: 1 file proposto a più identità (Garfield). Ambigue: 2.
- Immagini non libere: nessuna tra i riferimenti trovati; le immagini dei fumetti/film (fair use) non compaiono su Commons e non sono utilizzabili in remoto (D-IR-2).
- Limiti/costi: 128 richieste (Wikidata 107, Wikipedia 5, Commons 3, upload 13), 4,8 MB di JSON, **19 risposte 429** (rate limit), 1.190 s per 100 voci (≈ 2 s/voce con pausa 0,6 s); **le HEAD verso `upload.wikimedia.org` ricevono 429 (4 su 8)** → un controllo di massa della disponibilità sull'host immagini non è praticabile; costo 0 €.

## Conclusioni
1. **Le fonti libere (Wikidata/Commons/Wikipedia) non forniscono ritratti dei personaggi Marvel**: le immagini ufficiali sono protette e assenti; quelle libere sono foto di persone reali. Copertura utile stimata ≈ 0 % sul campione.
2. L'architettura «riferimenti, non file» resta valida, ma per avere ritratti veri servono sorgenti con regole che consentano l'uso: **TMDB** (scene dei film; i 287 candidati già calcolati offline restano la base per la modalità C, importazione privata scelta dall'utente) e **Comic Vine** (fumetti). Entrambe restano sospese finché i termini non sono chiariti (decisione tua).
3. La ricerca alternativa per le 448 voci senza identificatore funziona tecnicamente (15/69 hanno un candidato), ma, con sole fonti libere, produce soprattutto falsi candidati: va abbinata a TMDB/Comic Vine e a un controllo del tipo di immagine.
4. Soglia 0,85: tenuta (provvisoria, D-IR-5); non spostarla finché non ci sono approvazioni reali da misurare.
5. Euristica «foto reale»: corretta dopo la sonda (aggiunti cosplayer/Comikaze/SDCC/Dragon Con); da rieseguire se vuoi.

## Decisioni per te
- **D-IR-7** Proseguire con le sole fonti libere (resa ≈ 0) o chiarire TMDB/Comic Vine (e quale via: contatto con le fonti o lettura dei termini da parte tua)?
- **D-IR-8** Confermi che le proposte «media» non vengano mai mostrate come candidati ritratto, ma solo come «da cercare»?
- **D-IR-9** Foto di interpreti (CC) in remoto solo nelle schede interpreti (già regola Atlante) e mai come ritratto del personaggio?

## Centro Approvazione Ritratti — anteprima (solo grafica, non implementato)
`docs/imageresolver/anteprima_centro_approvazione.html` (+ `anteprime/` iPhone, iPad verticale/orizzontale). Dati: 100 voci reali + 14 voci **DEMO** simulate (marcate) + 3 ritratti già approvati preservati. Funzioni mostrate: selezione di gruppo dell'alta affidabilità, filtri (affidabilità, fonte, universo, categoria, ambigui/duplicati, ricerca), sostituzione con candidati o QID, rifiuto, annullamento con cronologia, casi mancanti con emblema TVA, ritratti approvati bloccati, banner per nuove identità. Segnaposto al posto delle immagini; palette e font TVA; bersagli ≥ 44 px; nessun overflow orizzontale (verificato con Chromium emulato: non è Safari/iPad reale).

## Rispetto dei vincoli
Solo TEST; produzione congelata; 0 €; nessun aggiramento né scraping; nessuna modifica ai dati narrativi, a Friends 3.0 o ai ritratti salvati; nessuna importazione massiva; nessun deploy.
