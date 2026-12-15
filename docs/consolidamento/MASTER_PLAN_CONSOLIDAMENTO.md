# MASTER PLAN CONSOLIDAMENTO PREMIUM (CP0 → CP13)

Strategia approvata dall'utente: chiudere il collaudo funzionale F4 → revisione profonda di tutte le macro-fasi → perfezionare l'app esistente → collaudo integrato → pubblicazione consolidata sull'app reale SOLO con approvazione esplicita → ripresa delle macro-fasi rimanenti. CP0–CP13 è organizzazione, non sostituisce le 13 macro-fasi. Vincoli: solo TEST, produzione congelata, ≤1 €/mese, Arena 2.0 e Squadre Marvel esclusi, nessun deploy autonomo, nessuna regola XP/soglia/ricompensa modificata senza approvazione, aree congelate toccate solo in modo additivo e dichiarato.

## Fasi
| CP | Obiettivo | Esito atteso | Congelamenti toccati |
|---|---|---|---|
| CP0 | Master audit (questo) | 8 documenti + evidenze | nessuno |
| CP1 | Design System globale | token runtime unici, componenti condivisi, spec adottata | solo variabili additive |
| CP2 | Home e navigazione | layout dedicati iPhone/iPad v/o/desktop; elementi fluttuanti sistemati | guscio (guardie G6, f13_open) |
| CP3 | Miss Minutes | set ≥50 domande con esiti reali, link schede, UI | eccezione solo su richiesta |
| CP4 | Atlante/Database/Immagini | coerenza conteggi, link, associazioni; piano ritratti con diritti | Atlas/DB congelati: solo correzioni dati autorizzate |
| CP5 | Tessera e Atelier | livelli indipendenti compatibili, anteprima/applica/annulla, indagine bug slot | Tessera congelata: richiesta già data dal CP0; guardie T0 |
| CP6 | Missioni/Evolution/Centrale | rifinitura, specifica Obiettivi personali (se approvata), soglie solo con approvazione | Missioni congelata |
| CP7 | Quiz Marvel 2.0 | revisione di ogni modalità/schermata, collaudo reale, manutenzione Q2/Q3 | Quiz congelato; Ruota D11 intatta |
| CP8 | Arcade | D-ARC-1 + redesign 3 giochi | — |
| CP9 | Rankings | redesign UI/UX, motore invariato | — |
| CP10 | Friends 3.0 | privacy ascoltatori, F3-R3 (se approvato), revisione grafica per schermata, collaudo reale | regole: nuovo collaudo ufficiale |
| CP11 | Timeline/Episodi | audit dati, target tattili, link | — |
| CP12 | Ottimizzazione globale | misure reali, SRI/CSP, audit innerHTML, accessibilità, backup/migrazioni | — |
| CP13 | Release consolidata | pacchetto, collaudo Apple reale, rollback, approvazione | — |

## Proposta di consegne raggruppate (poche, dense; niente micro-lotti)
- **Consegna A — Fondazioni (CP1 + parte essenziale CP12)**: token/componenti + SRI/CSP/Firestore residuo + audit `innerHTML`. Motivo: sblocca tutto e chiude i bloccanti di sicurezza (R-006/R-007) subito.
- **Consegna B — Perimetro e ingressi (CP8 + CP9 + CP2)**: Arcade D-ARC-1 + redesign, Rankings, Home/navigazione. Tutti dipendono solo da CP1 e condividono ingressi e shell.
- **Consegna C — Identità (CP5 + CP10)**: Tessera/Atelier a livelli indipendenti + Friends (privacy ascoltatori, revisione schermate). Dipendenza reciproca sull'identità unica.
- **Consegna D — Contenuti e conoscenza (CP4 + CP3 + CP11)**: Atlas/DB/immagini, Miss Minutes, Timeline: dati coerenti, link, misure.
- **Consegna E — Gioco e progressione (CP6 + CP7)**: Missioni e Quiz con collaudo reale, manutenzione.
- **Consegna F — Chiusura (CP12 residuo + CP13)**: misure prestazioni, accessibilità, backup/migrazioni, pacchetto consolidato, checklist, rollback.
Ordine consigliato: collaudo F4 (utente) → A → B → C → D → E → F. A–E possono essere ordinate diversamente dall'utente tranne i vincoli della matrice.

## Decisioni richieste all'utente (non inventate)
1. F3-R3: autorizzare la modifica regole `rt` (nuovo collaudo ufficiale)?
2. Soglie «Agente sul Campo» dopo D-ARC-1.
3. D12 varianti (promozione/politica) e D-IR-14…16 (immagini).
4. Specifica «Obiettivi personali» (M5 residuo).
5. Approvazione dell'eccezione al congelamento per CP3 (Miss Minutes) e CP5/CP7 dove servono righe additive.
6. Conferma di cosa significa «dati reali integri» per congelare M0/M1/M2.

## Criteri di qualità dichiarati (CP13)
Design ≥9,5; uniformità grafica ≥9,5; iPhone/iPad ≥9; funzionalità ≥9; contenuti ≥9; prestazioni ≥9 — ciascuno motivato con evidenze (misurate vs stimate); nessun bloccante noto; nessuna vulnerabilità critica nota; nessuna perdita dati nei test; backup/migrazioni verificati; approvazione esplicita; piano di rollback. Il punteggio non sostituisce l'approvazione dell'utente.

## Regole di esecuzione
Un solo macro-intervento per consegna, con report breve; guardie T0/censimento ad ogni intervento che sfiori Tessera; `f13_open_test`+suite Friends ad ogni modifica del guscio; `quiz_csp_test` ad ogni modifica della pagina Quiz; baseline Firebase e lockfile immutati salvo decisione; confronto prima/dopo (`visual_check.py`, `compare_shots.py`) per ogni lavoro grafico.
