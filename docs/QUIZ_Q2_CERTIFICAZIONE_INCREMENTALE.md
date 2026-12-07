# Quiz Marvel 2.0 · Q2 — Certificazione incrementale dei fatti (obiettivo permanente)

**Stato (07/12/2026):** processo implementato e consolidato nell'architettura esistente; costo 0 €; nessuna fonte inventata, nessun aggiramento di accessi negati.

## Obiettivo permanente
**10.000+ fatti verificati** resta un obiettivo di crescita continua del database e **non è più un requisito bloccante per chiudere Q2**. Non è stato eliminato dalla roadmap. Oggi: 73 domande con stato «verificata» (relazioni Atlas verificate documentalmente), 4.368 «documentata» (fonte singola secondaria con passo letterale + permalink), 350 «indicata».

## Standard di certificazione (invariati, db9)
- «verificata» = **≥ 2 fonti indipendenti concordi** oppure **una fonte primaria inequivocabile**.
- Wikipedia, MCU Wiki, Marvel Database = fonti **secondarie** e non indipendenti tra loro (CC BY-SA, derivate): una wiki da sola, o due wiki, NON certificano.
- Fonti primarie (marvel.com, comics.org) oggi rispondono 403: non si aggira il blocco.

## Flusso incrementale (gratuito, riprendibile, idempotente)
1. **Acquisire** nuove fonti solo via GitHub Actions (modalità `quiz-r30`, branch `quiz-raw`), rispettando licenze e limiti.
2. **Documentare**: registrare in `data/quiz/q2/cert/seconde_fonti.tsv` — chiave, permalink 1ª e 2ª fonte, tipo (primaria/secondaria), giudizio di indipendenza, **passo letterale** della 2ª fonte.
3. **Controllare**: `python3 tools/quiz_q2_cert_incrementale.py [/tmp/qr]` verifica che (a) la domanda sia già «documentata», (b) la 2ª fonte abbia URL e passo, (c) 2ª ≠ 1ª, (d) la regola db9 sia soddisfatta, (e) il passo compaia **alla lettera** nella pagina grezza acquisita. Scrive `data/quiz/q2/cert/cert_report.json` (idonee / scartate con motivo). Senza `--applica` non modifica nulla.
4. **Applicare**: `--applica` accoda a `verifiche.tsv` solo le promozioni idonee; poi `python3 tools/quiz_q2_build.py --scrivi`.
5. **Deduplicare**: già garantito dalla build (quasi-duplicati = errore), dalla chiave `q2.cn` e dal registro ID append-only.

## Stato del registro
`seconde_fonti.tsv` è vuoto per costruzione: nessuna seconda fonte indipendente o primaria è oggi acquisibile. Nessuna promozione è stata fatta. Il registro si popola solo con fonti realmente lette.
