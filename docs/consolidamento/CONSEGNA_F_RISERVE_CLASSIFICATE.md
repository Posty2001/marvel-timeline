# Consegna F — Riserve aperte: bloccanti reali vs limitazioni accettabili (23/12/2026)

Criterio. **Bloccante** = impedisce di proporre la release in produzione finché non è chiuso con una prova reale o una decisione dell'utente (nessuno blocca la RC in TEST). **Accettabile** = limite noto, documentato, senza rischio per dati/privacy/costi, con destinazione. «Chiusa in TEST» = corretta e coperta da guardie automatiche, ma l'ultima parola è del collaudo reale e dell'approvazione. Nessuna voce è dichiarata «risolta» senza prova; Claude non ha eseguito collaudi Apple, due account reali né l'emulatore ufficiale Firebase.

## A. Bloccanti per la pubblicazione (restano aperti, serve l'utente)
| ID | Cosa | Perché blocca | Prova richiesta |
|---|---|---|---|
| R-001 / R-046 / R-005 | Privacy degli ascoltatori Friends dopo blocco/revoca (epoche del canale) e comportamento reale del client | È l'unica riserva di privacy su dati di un'altra persona; regole FC verificate solo su emulatore ufficiale (118/118) e simulatore, non con due account reali | Checklist F §Friends (due account reali, iPhone + PC/iPad) |
| R-023 / R-012 / R-015 / R-D7 / R-025 / R-029 / R-034 | Nessuna area è stata provata su Safari/iPad reali (solo Chromium emulato) | Layout, safe-area, font web, locandine, offline reale, Service Worker su WebKit non sono dimostrabili dall'emulazione | Checklist F §Installazione, §Interfaccia |
| R-010 | Integrità dei dati reali non confermata → Missioni M0/M1/M2 non congelate | Qualunque migrazione/aggiornamento va provato sul backup reale dell'utente | Checklist F §Dati e progressi (confronto prima/dopo con backup) |
| R-044 / R-045 | Code offline di Nexus chiusi e ripresa delle «scelte precedenti» su dispositivo condiviso | Decisione di prodotto richiesta (nessun dato viene inviato nel frattempo: voci non eseguibili, ripresa solo con gesto e conferma) | Decisione dell'utente; verifica con due account |

## B. Chiuse in TEST nella Consegna F (con prova automatica)
- **Pagine Arcade senza CSP** (trovato dall'audit statico `tools/rc_static_audit.py`): aggiunta CSP restrittiva (`default-src 'none'`, solo risorse locali) alle tre pagine attive; guardia `tests/f_arcade_csp_test.py` (8 caricamenti/flusso Draft, 0 violazioni) e tutte le suite Arcade verdi con CSP applicata.
- **I tre test falliti preesistenti**: `m51_ui_test` O14 ora passa (24/0, era intermittente); `b2_test` T12 e `r3_ui_test` B21 erano test obsoleti (dopo F1.3 Friends si apre con `f3Root`; il feed TVA Live è già approvato in CSP) → riallineati, app invariata. Aggiunto un quarto, `q5_core_test` (confronto storico con q4 reso obsoleto dai lavori successivi autorizzati) → ristretto ai nuclei Quiz/Missioni e catalogo Q2.
- **Test dipendenti dall'ambiente** (non difetti dell'app): `tessera_contrasto_t91.py` (cartella `/tmp/ct91` non creata) e `c4_contrast.py` (percorso assoluto fuori dal repository) corretti.
- R-008 (D-ARC-1), R-009 (Agente sul Campo 1/2/3 con Quiz), R-020 (palette unica), R-011 (z-order Tessera), R-007 (147 `innerHTML`: sink con dati utente/db coperti da `ca_innerhtml_guard`), R-006 parziale (SDK locali con SRI, CSP senza gstatic/Firestore): **chiuse in TEST nelle consegne A–E** come da registro; non ri-verificate oltre le guardie in questa consegna.

## C. Limitazioni accettabili (non bloccanti, documentate)
| ID | Limite | Motivo dell'accettazione |
|---|---|---|
| R-006 residuo | `unsafe-inline` in CSP; ramo Firestore dormiente nel guscio | `index.html` è un singolo file con script inline per scelta architetturale; nessuna richiesta a Firestore (audit: 0 riferimenti a `firestore.googleapis`) |
| R-002 / R-003 | Sessioni `rt` dei duelli non cancellabili; punteggi dei duelli fidati lato client | Richiede una modifica alle regole e un nuovo collaudo ufficiale; nessuna posta in gioco (nessun XP/PC dai duelli); costo di archiviazione trascurabile sul piano gratuito |
| R-013 / R-016 / R-017 / R-018 | 0/10.000+ fatti verificati, varianti/universi/relazioni sotto obiettivo, ritratti senza diritti verificati, valutazione Miss Minutes non raccolta | Obiettivi di crescita futura dichiarati; nessun dato inventato |
| R-014 | Chiavi `qp:` in crescita; `er:/qa:` non monotoni tra dispositivi; compattazione storico; capacità 3 MiB | Limiti dichiarati; nessuna perdita osservata; rivalutare con dati reali |
| R-019 / R-028 | 7 locandine e logo mancanti; long task A7 intermittente (≈700 ms) | Cosmetici/prestazioni marginali |
| R-021 | `KNOWN_FAILS.json`: 19 suite storiche | Fallimenti identici a prima delle modifiche, con motivazione per voce; non regressioni |
| R-022 / R-024 | Avviso crawl `index.html` (ERR_ABORTED, non file mancante); push dei tag Git rifiutato (403) | Strumentali; tag locali |
| R-D1…R-D6 | 2.171 vs 2.174 non riconciliabile; Nexus/Osservatorio piccoli su schermi stretti; titoli non ridisegnati; Resolver non collegato ad altre aree | Documentati nel report D; da osservare nel collaudo reale |
| R-037 / R-040 / R-041 | Audit visivi AV/S non tutti riprodotti | Le sezioni interessate sono state riviste in C–E; da confermare dal collaudo reale |
| R-042 / R-043 | Preferenze/code per account (corrette in C5/C5.1) | Chiuse in TEST; coperte da `fc_queue_test` 63/63 |
| R-033 | Obiettivo estetico 9,5/10 | Il giudizio è dell'utente; nessun restyling riaperto in F |

## D. Rinviate per decisione dell'utente
- **HUD «Agente sul Campo» nell'hub Arcade (R-027)**: rinviato finché non è approvato il contratto di lettura Missioni→Arcade. Non implementato. Le regole restano invariate.
- **Obiettivi personali**: nessuna espansione (esistono dalla M5.1).
- Nuove funzionalità: nessuna introdotta in F.
