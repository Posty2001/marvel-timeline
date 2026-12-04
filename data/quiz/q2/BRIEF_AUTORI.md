# Brief per autori di lotti Q2 (Quiz Marvel 2.0) — leggere per intero

Lavori SOLO sulle opere assegnate. Per ogni opera produci, in un'unica lettura della fonte: domande, profili a indizi, fatti/collegamenti.

## Fonte
- Testo: `python3 tools/quiz_src_leggi.py CODICE --max 9000 --sez Plot,Premise,Synopsis,Cast,Production` (da /tmp/qraw; se manca: `mkdir -p /tmp/qraw && git fetch -q origin quiz-raw && git archive FETCH_HEAD | tar -x -C /tmp/qraw`). Usa `--max` alto e più chiamate con `--sez` diverse per leggere TUTTO il Plot: non scrivere su parti non lette.
- Serie: se esiste `/tmp/qraw/ep_CODICE.json` (riassunti per episodio da Wikipedia: campi n, titolo, riassunto) usalo come fonte principale degli eventi, episodio per episodio.
- Scrivi SOLO ciò che la fonte documenta. Niente memoria personale, niente Fandom/marvel.com/altri siti. Niente date/numeri non presenti nella fonte. Formula in parole tue (mai testo copiato). Una fonte secondaria singola = «documentata», non «verificata»: non scrivere mai «verificato».

## File da produrre (nomi con il tuo ID agente, es. `c1`)
1. `data/quiz/q2/src_doc/doc_<ID>.tsv` — domande. Colonne separate da `¦` (10): `opera¦diff¦tema+spoiler[:dim]¦chiave¦domanda¦corretta¦err1¦err2¦err3¦spiegazione`
   - opera = codice opera; diff 1–3 (60% diff 1–2, 35% diff 3... vedi sotto); tema T/P/W/V/C/X + spoiler 0/1/2 (2 = rivela finale/morti); dim opzionale tra tr ev sc pe mo re ba po ar lu co cl cu (NON `ca`).
   - chiave = `<ID>-<opera>-<slug>` unica globalmente (prefisso ID agente!), minuscola.
   - domanda 10–300 car., spiegazione 10–400, opzione ≤120. La risposta corretta è sempre la prima opzione.
2. `data/quiz/q2/src/profili/pd_<ID>.tsv` — profili a indizi (9–11 colonne): `GRUPPO¦diff¦nome¦err1¦err2¦err3¦indizio1¦indizio2¦indizio3[¦indizio4[¦indizio5]]`. GRUPPO ∈ MCU SPI XMN SER ALT ANI FUM (come l'opera). Personaggi/entità presenti nelle opere assegnate; 3 errate = personaggi plausibili della stessa opera/universo; indizi dal più vago al più specifico, MAI contenenti il nome; indizi basati su fatti della fonte (poteri, ruolo, eventi), non su cast. Non ripetere nomi già presenti: controlla con `grep -ih "^GRUPPO¦.*¦nome¦" data/quiz/q2/src/profili/*.tsv`. Obiettivo: ≥ 3 profili per opera con personaggi diversi.
3. `data/quiz/q2/fatti/<ID>.tsv` — fatti strutturati (7 colonne): `opera¦soggetto¦tipo¦relazione¦oggetto¦tipo¦evidenza`. Tipi: personaggio evento artefatto universo luogo gruppo potere organizzazione. Relazioni (vocabolario chiuso): controlla ha-potere ha-ruolo alleato-di nemico-di parente-di uccide salva crea possiede appare-in avviene-a appartiene-a causa scopre tradisce si-allea-con sconfigge trasforma-in mentore-di ama rapisce contiene proviene-da distrugge. Evidenza = parafrasi 12–220 car. di ciò che la fonte dice. Obiettivo: ≥ 40 fatti DISTINTI per film (≥ 15 per episodio-serie importante); soggetti/oggetti con nome canonico coerente (es. «Tony Stark», non «Iron Man» e «Stark» alternati).

## Quantità e mix (per film; le serie per episodio/arco)
- Film: 30–40 domande per opera, a seconda della ricchezza della fonte. Mix: trama/eventi/battaglie/scene ~40%, poteri/armi/artefatti ~20%, personaggi-relazioni-motivazioni ~20%, varianti/universi/collegamenti ~10%, citazioni/scene ~5%, produzione/cast/date ≤ 5% (al massimo 1 domanda di cast per opera).
- Distribuisci tra: cause e conseguenze narrative, motivazioni, battaglie, artefatti, poteri, relazioni, luoghi, svolte, finale, scene dopo i titoli.
- Difficoltà: ~30% diff 1, ~40% diff 2, ~25% diff 3, ~5% diff 4 (solo se davvero specialistica; formato accettato 1–4).
- Spoiler: 0 se non rivela la trama principale, 1 se rivela eventi importanti, 2 se rivela finale/morti.

## Qualità (non negoziabile — il lotto sarà scartato se viola)
- NIENTE domande riformulate sullo stesso concetto (stessa cosa chiesta in due modi, domanda inversa o simmetrica: se hai «chi uccide X?» non fare «chi è ucciso da Y?»).
- NIENTE raffiche di «Chi è X?» (max 10% del lotto), NIENTE risposte scontate (il nome del titolo/protagonista come risposta alla domanda ovvia), NIENTE alternative palesemente errate o assurde: le tre errate devono essere plausibili, della stessa categoria e di LUNGHEZZA SIMILE alla corretta (la corretta NON deve essere la più lunga né la più dettagliata).
- NIENTE domande metanarrative (sulla produzione, sul marketing, sul «quante volte»), NIENTE domande ambigue («nel film» senza titolo se il personaggio compare in più film: scrivi il titolo).
- Un concetto = una sola domanda in tutto il lotto. Se due opere assegnate condividono un personaggio, chiedi cose diverse.
- Le alternative errate non devono essere vere nel film (non usare per errata un fatto che accade davvero).
- Spiegazione: aggiunge un dettaglio utile, non ripete la risposta.

## Controlli prima di consegnare (obbligatori, sola lettura)
`python3 tools/quiz_q2_autocheck.py data/quiz/q2/src_doc/doc_<ID>.tsv data/quiz/q2/src/profili/pd_<ID>.tsv data/quiz/q2/fatti/<ID>.tsv`
Correggi finché «RISULTATO: OK» (accettabili poche segnalazioni «alternative sproporzionate» motivate). Poi `python3 tools/quiz_q2_build.py --verifica` e correggi gli ERR che riguardano i tuoi file (quasi-duplicato di un file esistente = riformula o elimina).
NON eseguire `quiz_q2_build.py --scrivi`, NON toccare altri file, NON fare commit/push, NON modificare revisioni.tsv/similarita_ok.tsv: il consolidamento lo fa il coordinatore.
Rispondi con: n. domande, profili, fatti per opera e le segnalazioni residue (max 8 righe).
