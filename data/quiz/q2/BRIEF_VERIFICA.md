# Brief verificatori Q2 (05/12) — evidenza PUNTUALE, non parole chiave

Obiettivo: per ogni domanda assegnata decidere se è davvero sostenuta da una fonte, con un riferimento preciso. Nessuna corrispondenza di parole chiave: devi LEGGERE il passaggio.

## Fonti
- Testo acquisito: `python3 tools/quiz_src_leggi.py <OPERA> --max 30000 --sez Plot,Premise,Synopsis,Cast,Production,Characters,Episodes,Story` (da /tmp/qraw; se manca: `mkdir -p /tmp/qraw && git fetch -q origin quiz-raw && git archive FETCH_HEAD | tar -x -C /tmp/qraw`). Serie: anche `/tmp/qraw/ep_<OPERA>.json` (riassunti per episodio). Leggi la fonte dell'opera UNA volta e verifica tutte le domande di quell'opera.
- Per opere trasversali/fumetti (MCX, SPX, AX, CF*) usa le pagine incluse in src_<CODICE>.json; se la fonte non contiene il fatto → `staging`.
- Mai usare la memoria come evidenza: se un fatto non è nella fonte né in una seconda fonte reale, NON è confermato.
- Seconda fonte indipendente (facoltativa ma preziosa): solo con WebSearch/WebFetch, URL realmente restituito; vietati marvel.com, Fandom/wiki collaborative, Wikipedia e siti che la copiano; niente login/paywall/robots non chiaro. Una sola fonte secondaria = «documentata», mai «verificata».

## Per ogni riga di `data/quiz/q2/assegnazioni/ass_<ID>.tsv` (chiave¦opera¦domanda¦corretta¦e1¦e2¦e3¦spiegazione)
Controlla: (1) la risposta corretta è esplicitamente sostenuta dalla fonte; (2) nessuna delle 3 alternative è vera nell'opera; (3) la domanda non è ambigua (titolo dell'opera chiaro, un'unica risposta giusta); (4) la spiegazione non aggiunge fatti non sostenuti.
Output `data/quiz/q2/ver/ver_<ID>.tsv` (crea la cartella se manca), UNA riga per chiave, 5 colonne separate da `¦`:
`chiave¦esito¦passo¦fonte2¦azione`
- **esito** ∈ `confermata` | `correggere` | `staging` | `ritirare`.
- **passo**: per `confermata` è OBBLIGATORIO: sezione + parafrasi (non copia) del passaggio che sostiene la risposta, almeno 40 caratteri, es. «Plot: Tony costruisce l'armatura nella grotta con l'aiuto di Yinsen». Per gli altri esiti: motivo.
- **fonte2**: URL reale + parafrasi di una riga, oppure vuoto.
- **azione**: per `correggere` una riga di revisione senza la chiave iniziale, in uno dei formati: `OPZ¦corretta¦e1¦e2¦e3[¦spiegazione]` | `Q¦nuovo testo` | `EX¦nuova spiegazione` (le correzioni devono essere sostenute dalla fonte; puoi emettere più righe per la stessa chiave, una per correzione). Vuoto altrimenti.
- `staging` = la fonte acquisita non dice né sì né no (resta fuori dal pool ufficiale finché non verificata). `ritirare` = errata, ambigua non correggibile o duplicato concettuale di un'altra domanda.
Non toccare altri file, non fare commit/push, non eseguire quiz_q2_build.py. Rispondi in max 6 righe con i conteggi per esito e gli errori più significativi trovati.

## Addendum ondata 2 (domande «documentata», lotti d1–d12)
Le domande del lotto sono già «documentate» (una sola fonte secondaria, Wikipedia). Il tuo compito è la verifica INDIPENDENTE: (a) rileggi il passaggio e conferma o correggi come sopra; (b) per ogni domanda di cui è realistico, cerca con WebSearch/WebFetch UNA seconda fonte davvero indipendente (Britannica, siti ufficiali di studio/emittente, recensioni di testate giornalistiche note; mai Wikipedia/Fandom/marvel.com né siti che le copiano) e riporta in `fonte2` l'URL realmente restituito + parafrasi di una riga. Se non la trovi lascia `fonte2` vuoto: non inventare mai URL. Priorità: prima tutte le chiavi con rischio di errore (date, numeri, nomi di attori/personaggi, scene post-credit), poi il resto; arriva a coprire tutto il lotto con la lettura della fonte anche se la ricerca web è parziale. Se i limiti d'uso ti fermano, scrivi comunque il file con ciò che hai verificato (scritture progressive ogni ~40 chiavi). Output `data/quiz/q2/ver/ver_<ID>.tsv`, stesso formato.

## Addendum campione stratificato (lotti c1–c3)
Revisione editoriale INDIPENDENTE di un campione stratificato (gruppo × difficoltà × macro-tema), da chi non ha scritto né verificato le domande. Formato input/output come sopra (`ass_c<N>.tsv` → `ver/ver_c<N>.tsv`, esiti confermata|correggere|staging|ritirare). In più, per ogni riga valuta anche la QUALITÀ editoriale: domanda chiara, risposta unica, distrattori plausibili ma falsi, spiegazione sostenuta; segnala con esito `correggere` (azione OPZ/Q/EX) ogni difetto, anche se il fatto è corretto. Elenca nella risposta finale il numero di errori reali trovati per tipologia (fattuale, ambiguità, distrattore vero, spiegazione non sostenuta, duplicato, forma).
