# Addendum W3 al brief autori (04/12, direttiva «concentrati su…») — leggere DOPO BRIEF_AUTORI.md

Il mix cambia (prevale su BRIEF_AUTORI): NON produrre altre domande generiche di trama. Priorità:
1. **Poteri e abilità** (cosa può fare un personaggio, limiti, origine del potere), **armi, gadget, artefatti** (funzione, chi li possiede/crea), **motivazioni** (perché agisce così), **varianti/universi/collegamenti tra film o personaggi**, **scene iconiche** (con il titolo dell'opera nella domanda). Tag tema: W (poteri/artefatti), P (personaggi/motivazioni), V (varianti/universi), C (citazioni/scene), T solo per eventi di trama con conseguenza non ovvia (max 25% del lotto).
2. Il numero di domande NON è limitato dalle percentuali: se un concetto è realmente distinto e documentato, va scritto. Ma ogni concetto una sola volta (anti-ripetizione A–E invariata).
3. Difficoltà: assegna quella che ritieni onesta (1 ovvia per chi ha visto il film, 2 richiede attenzione, 3 dettaglio, 4 specialistica). NON adattarla a percentuali.
4. Profili a indizi: ≥ 12 per agente (obiettivo globale 500). 4–5 indizi PROGRESSIVI (il primo non identifica da solo, ognuno restringe; l'ultimo quasi decisivo ma senza il nome), DISTINTIVI (nessun indizio vale per più di due dei personaggi plausibili della stessa opera). Mai indizi solo su cast, data o titolo del film; le 3 errate sono personaggi dello stesso universo/opera.
5. Fatti: ≥ 40 per opera con soggetti/oggetti canonici; privilegia relazioni diverse da «appare-in» (ha-potere, possiede, crea, tradisce, nemico-di, trasforma-in, causa…).
6. Fonte: solo i sorgenti Wikipedia già acquisiti in /tmp/qraw (se manca: `mkdir -p /tmp/qraw && git fetch -q origin quiz-raw && git archive FETCH_HEAD | tar -x -C /tmp/qraw`). Se una pagina ha poco testo, scrivi poche domande: mai inventare.
7. Per non ripetere concetti già presenti: `grep -il "<parola chiave>" data/quiz/q2/src_doc/*.tsv data/quiz/q2/src_gen/* 2>/dev/null` e leggi le domande già scritte per la tua opera (`grep "^<COD>¦" data/quiz/q2/src_doc/*.tsv | cut -d¦ -f4-7`) PRIMA di scrivere: non riformulare, aggiungi concetti nuovi.
8. Distrattori: stessa categoria, lunghezza simile, plausibili, MAI veri nell'opera. Risposta corretta mai la più lunga.
9. Chiavi: prefisso agente (es. `w3a-<opera>-<slug>`).

## Verifica indipendente (solo agenti «verificatori»)
Output `data/quiz/q2/verifiche_w3_<ID>.tsv`, una riga per chiave esaminata, 4 colonne `¦`: `chiave¦esito¦evidenza¦nota`.
- esito `documentata`: la fonte Wikipedia dell'opera (già in /tmp/qraw) sostiene la risposta corretta e NON sostiene nessuna alternativa; evidenza = `wp` (il build genera il permalink con revid). Una sola fonte secondaria = documentata, mai verificata.
- esito `verificata`: SOLO se trovi con WebSearch/WebFetch una SECONDA fonte realmente indipendente (editore diverso, non Wikipedia, non Fandom/wiki collaborative, non marvel.com, non un sito che cita/copia Wikipedia) che conferma lo stesso fatto: evidenza = URL esatto restituito dalla ricerca (mai inventato, mai da memoria) + nel campo nota una parafrasi di una riga di ciò che dice. Non usare fonti con accesso condizionato/login/paywall o robots non chiari. In caso di dubbio sull'indipendenza: documentata.
- esito `errata`: la risposta corretta contraddice la fonte o un'alternativa è vera → nota con la correzione (il coordinatore la applicherà in revisioni.tsv).
- esito `non-supportata`: la fonte acquisita non dice né sì né no → resta `indicata`.
Elenco chiavi assegnate: `data/quiz/q2/staging/ind_<ID>.txt` (una chiave per riga). Testo domanda: `grep "¦<chiave>¦" data/quiz/q2/src_doc/*.tsv data/quiz/q2/src_gen/* ` (la chiave è la colonna 4).
Per le riscritture nel codice: NON toccare revisioni.tsv. Rispondi con i conteggi per esito (max 6 righe).
