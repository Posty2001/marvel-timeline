# Tessera TVA 3.0 — Release Candidate t8 (`20261129-0230-t8rc`)

Stato: **TEST, in attesa di approvazione definitiva dell'utente. Macro-fase NON conclusa.** Base: t7 (`20261129-0100-t7`). Nessuna nuova direzione artistica: design approvato conservato; interventi solo su difetti concreti.

## Modifiche (additive)
| # | Intervento | File |
|---|---|---|
| 1 | **Microtexture verticale della carta ridotta**: opacità 0,028 → 0,009 e passo 3 px → 5 px; resta la finitura metallica data da bisello, luce di taglio e riflesso. Confronto: `anteprime/t8/confronto_microtexture_t7_t8.png` | `tessera2.css` |
| 2 | **Riflesso olografico solo `transform`** (compositor, non più `background-position`), legato all'inclinazione tramite `--hxn`; ferma durante il tilt | `tessera2.css`, `tessera2.js` |
| 3 | **Link «Apri nell'Atlante» dal Passaporto — difetto reale corretto**: `tvaA3` è lazy e non era mai caricato con la Home classica, quindi il dossier non si apriva. Ora usa l'API ufficiale `tvaAtlasOpen` e, se la preferenza `v2` non è attiva, il banner «TVA Atlas» già presente. Atlante non modificato | `tessera2.js` |
| 4 | Focus visibile esteso a summary/link/select/textarea/tile; campi testo con `autocomplete=off`, `spellcheck=false` | `tessera2.css`, `tessera2.js` |
| 5 | Test Rankings N1: whitelist estesa al feed TVA Live (v. sotto) | `tests/f2_t3_rankings2_test.py` |

## Rankings — causa del controllo fallito (N1)
Il feed `posty2001.github.io/tva-live-scheduler/v1/current.json` viene richiesto **all'avvio dal modulo TVA Live** (`index.html`, `REMOTE`, riga ~37298), anche senza aprire Rankings (verificato: richiesta presente con la sola app avviata). **Non è un difetto dell'app né di Rankings: il controllo era troppo stretto** (non ammetteva un'origine già prevista). Corretta solo la whitelist del test; il modulo Live non è stato toccato. Esito: Rankings 77/77.

## Verifiche funzionali con dati sintetici (profilo di test, nessun dato personale)
| Verifica | Esito |
|---|---|
| Ritratto privato del personaggio preferito (record sintetico in IndexedDB) sostituisce il monogramma | OK |
| Link Atlante → dossier di «A-Bomb» aperto (dopo la correzione 3) | OK |
| Persistenza `tessera-v2` dopo ricarica | OK |
| Nessuno scorrimento orizzontale a 320, 375, 438, 507, 678, 700, 744, 1024, 1133 px (Split View/iPad emulati) | OK |
| Apertura Atelier (2 frame) | 214 ms; 2 animazioni attive a riposo |
| Capovolgimento, Personalizza/Salva/Annulla, anteprima e sblocchi, foto locale, ordine barre | coperti da `tessera2_ui_test.py` (110) |
| Pagina senza errori | OK |

## Guardie e regressioni (build RC)
Vedi riga finale «Esiti» nel registro di avanzamento della roadmap; esiti riportati in chat.

## Rubrica a 10 criteri (evidenze, non punteggi arbitrari)
| Criterio | Evidenza | Stato |
|---|---|---|
| Identità visiva | palette/font invariati; `tokens_audit`: 13 colori fuori palette in 15 occorrenze, tutti nelle scene/finiture già approvate (non modificati) | conforme |
| Composizione | `visual_check` su 7 sezioni × iPhone/iPad V/O: 0 fuori-schermo | conforme |
| Tipografia | font invariati; nessuna regressione nei confronti | conforme |
| Coerenza cromatica | nessun colore nuovo introdotto | conforme |
| Gerarchia | invariata, confronto t7→t8 sotto soglia | conforme |
| Usabilità | tap<36 px: 0; focus visibile esteso | conforme |
| Responsive | 9 larghezze senza overflow; iPad V/O senza scarto | conforme (emulato) |
| Animazioni | riflesso solo transform; 2 animazioni a riposo; reduced-motion invariato | conforme |
| Cura dei dettagli | microtexture ridotta (confronto affiancato) | da giudicare dall'utente |
| Accessibilità/leggibilità | contrasto<4,5: 0 elementi; focus-visible | conforme |
Il giudizio estetico finale è dell'utente: nessun punteggio numerico assegnato.

## Limiti dichiarati
- Safari iOS, iPad reale, Split View reale, prestazioni su dispositivo: **non verificabili con Chromium emulato**.
- Cornici e temi di Atelier non ridisegnati (design approvato conservato).

## Controlli che richiedono l'intervento dell'utente (collaudo unico su dispositivi Apple)
1. iPhone: microtexture della carta (finitura premium, non filtro), riflesso con inclinazione, fluidità 3D e animazioni sfondo.
2. iPhone: Passaporto → «Apri nell'Atlante» sul personaggio preferito.
3. iPad verticale/orizzontale e Split View reale: layout e fluidità.
4. Giudizio estetico finale (cornici, temi, effetti, sfondi) e approvazione.

Invariati: XP, ranghi, rarità, requisiti, ricompense, catalogo congelato, chiavi di salvataggio. Friends 3.0 mantiene il requisito di identità digitale unica. Missioni ed Evolution NON avviate.
