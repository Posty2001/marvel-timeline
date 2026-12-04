# Prova del confronto — fallimenti preesistenti (Q1.1, 04/12/2026)

Due test falliscono **identicamente sul commit precedente a Q1** (`50db677`, solo documenti Q0, runtime = `85e42e8`) e sul codice di Q1.1: non sono regressioni di Quiz Marvel 2.0.
Metodo: worktree Git separato di `50db677` (`git worktree add /tmp/wt_prev 50db677`), stessi comandi `cd tests && python3 <test>.py` nei due alberi, in parallelo, log completi salvati qui.

| Test | Commit precedente (`50db677`) | Q1.1 | Esito del confronto |
|---|---|---|---|
| `friends_test.py` | 3 FAIL: «M6 il pacchetto ricevuto non modifica i dati di B»; «PRIVACY: … identici dopo tutti i flussi» (chiave `marvel-ultimate-timeline-missioni-v2-oggi`); «PRIVACY: le sole chiavi esterne modificate…» | stessi 3 FAIL | log **byte-identici** (md5 `c5a896df81636bf564b94b7f7369530b`) |
| `f2_t3_quiz_ritorno_test.py` | interrotto: `Page.click: Timeout 30000ms` su `#hhPlayQuiz` | stesso timeout | stessa causa (differisce solo il percorso nel traceback) |

Cause (nessuna toccata in questa fase): i test Friends descrivono ancora un perimetro di «chiavi modificabili» precedente alle Missioni v2 (la chiave `…-missioni-v2-oggi` è additiva e fuori dal profilo) e al ricevimento di pacchetti con l'identità Tessera 3.0; `f2_t3` cerca `#hhPlayQuiz`, selettore non più presente nella Home attuale. Entrambi vanno riscritti con la specifica corrente nella macro-fase Friends 3.0. **Funzionalità Friends non modificate.**
Registrati in `tests/KNOWN_FAILS.json` (`friends_test` con i tre controlli; `f2_t3_quiz_ritorno_test` in `_blocked`).
File: `friends_test.50db677.log`, `friends_test.q11.log`, `f2_t3_quiz_ritorno_test.50db677.log`, `f2_t3_quiz_ritorno_test.q11.log`.
