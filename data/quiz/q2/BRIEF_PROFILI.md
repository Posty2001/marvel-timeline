# Brief revisione profili a indizi Q2 (05/12)

Per ogni profilo di `data/quiz/q2/assegnazioni/ass_<ID>.tsv` (riga: `file:riga¦GRUPPO¦diff¦nome¦err1¦err2¦err3¦indizio1..5`) verifica, leggendo la fonte (`python3 tools/quiz_src_leggi.py <OPERA> --max 30000`, /tmp/qraw; fatti in data/quiz/q2/fatti/*.tsv; se /tmp/qraw manca: `mkdir -p /tmp/qraw && git fetch -q origin quiz-raw && git archive FETCH_HEAD | tar -x -C /tmp/qraw`):
1. **documentato**: ogni indizio è sostenuto da fonte/fatti acquisiti (no conoscenza generale non verificabile);
2. **non ambiguo**: nessun indizio, preso da solo o con i precedenti, vale ugualmente per una delle 3 errate o per un altro personaggio dello stesso universo (se lo fa deve essere un indizio iniziale vago, non uno finale);
3. **progressivo**: dal vago al decisivo, nessun indizio ripete un altro (stesso contenuto con parole diverse) né ripete indizi di altri profili della stessa opera;
4. **non troppo rivelatore**: l'indizio 1–2 non deve identificare da solo il personaggio; nessun alias/soprannome/titolo di film univoco che equivale al nome; indizi non basati su cast/regista/data;
5. **errate plausibili** e davvero diverse dal nome (non alias dello stesso personaggio).
Output `data/quiz/q2/ver/pr_<ID>.tsv`, una riga per profilo: `file:riga¦esito¦problema¦azione` con esito `ok` | `correggere` | `ritirare`; per `correggere` l'azione è la RIGA COMPLETA corretta (stesse colonne del profilo, separatore `¦`); per `ritirare` il motivo. Non modificare i file dei profili. Rispondi in max 6 righe con conteggi e tipologie di errori.
