# CENSIMENTO DATABASE SUI DATI DISTRIBUITI — build `20261214-2230-f4` (15/12/2026)

**Motivo**: l'utente segnala >2.000 personaggi e >70 universi nell'app TEST; il CP0 aveva citato i soli report storici DB9 (varianti 171, universi «43/100+»). Questo censimento parte dai file effettivamente distribuiti.
**Metodo [riproducibile]**: `python3 tools/cp_censimento_db.py --json docs/consolidamento/evidenze/censimento_db_f4.json` (lettura diretta di `atlante2/data/index.json`, `atlante2/data/db/{meta,stub,rel}.json`, `miss-minutes/knowledge/{core,atlas_db}.json`, `quiz2/data/q2/*`, canon via `tools/db_conteggi.py`, righe di `data/atlante/espansione/staging/*.jsonl` — solo repository, NON distribuito). Contatori dell'interfaccia letti con `python3 tests/cp0_conteggi_ui.py` (Chromium EMULATO, profilo sintetico, nessuna rete). Nessun dato modificato.

## 1. Esito sintetico
I numeri dell'utente e dell'audit 11/12 sono **corretti**: l'Atlas v2 mostra **2.171 «identità, varianti, incarnazioni»**, **79 universi**, **6.801 voci**. Il CP0 era **incompleto/errato** su due punti: (a) «universi 43/100+» e «varianti 0 verificate/171» erano conteggi DB9 per stato di verifica, non i totali consultabili; (b) non distingueva i livelli (consultabile / canonico / verificato / documentato / staging). Errata applicata in MASTER_AUDIT, REGISTRO_REQUISITI, MICRO_ROADMAP (sezione «Errata CP0.1»). Nessun dato è stato eliminato o ridotto.

## 2. Tabella dei conteggi (fonte · metodo)
| Grandezza | Valore | Fonte e metodo |
|---|---|---|
| **Voci consultabili (runtime)** | **6.801** = 452 storiche (`index.json`) + 6.349 nuove (`db/meta.json: nuove`) | somma file distribuiti; = canon `voci_canoniche` (6.801) ✔ |
| Voci storiche arricchite (non nuove) | 357 | `db/meta.json: arricchite` |
| **Personaggi consultabili (UI «Personaggi»)** | **2.171** | 315 storiche tipo `p` (311 identità + 1 cosmica + 3 varianti) + 1.661 identità db + 171 varianti db + 24 entità cosmiche db = 2.171 ✔ (= contatore UI) |
| — Identità uniche (canon) | 1.976 | `db_conteggi: per_categoria.identita`; runtime: 311 storiche + 1.661 db = 1.972, i 4 restanti = 3 varianti storiche + 1 cosmica storica classificate come identità nel canon (§3-b) |
| — Varianti (voce autonoma, «fonte singola», mai verificate) | 171 (+3 storiche marcate `pv`) | canon `variante`=171; runtime `db.tipi.variante`=171 |
| — Entità cosmiche | 22 canon / 24 runtime | Δ2 (vedi §3-b) |
| — Hub di identità / Mantelli | 3 / 2 | `hh`/`mm` in index; non contati come personaggi |
| Personaggi + varianti (= modello Image Resolver) | 2.147 | 1.976 + 171 ✔ (coincide con `modello_voci`, 2.147) |
| **Universi consultabili (UI)** | **79** | 27 storici (`index.meta.universi`) + 52 db (`stub.uni`) ✔ = contatore UI e Osservatorio («79 universi in una mappa») |
| Universi canon | 77 = 43 verificati + 34 «fonte singola» | `db_conteggi` (stati) — Δ2 vs UI (vedi §3-c) |
| Universi in staging «da verificare» | 4.088–4.089 | righe staging (non deduplicate) |
| Dimensioni / realtà alternative | **non contate separatamente** | il modello dati ha un'unica categoria `universo` (continuità, Terre, dimensioni); «Pianeti» = «mondi e dimensioni» (UI: 18 = 11 pianeti + 7 luoghi riclassificati). Una classificazione dimensione/realtà alternativa richiede una decisione (CP4); non inventata |
| Voci canoniche per stato | 6.588 verificate · 205 documentate fonte singola (171 varianti + 34 universi) | `db_conteggi.stati_verifica` |
| Livelli canon | A 449 · B 469 · C 5.875 (somma 6.793) | `db_conteggi.per_livello` (somma ≠ 6.801: 8 voci senza livello o scartate per QID; da riconciliare in CP4) |
| **Dati in staging** | 13.456 righe (universo 4.089, variante 2.520, artefatto 1.568, specie 1.534, evento 1.391, identità 662, organizzazione 626, opera 488, entità cosmica 218, attore 117…) | conteggio righe; **non deduplicate** per entità, solo repository |
| **Relazioni narrative documentate** | **8.372** = 8.127 db + 245 storiche | `relazioni_db`+`relazioni.json` |
| — verificate | **993** = 786 db + 207 storiche | idem; 7.341 db «una sola fonte», 705+81 db verificate automaticamente (metodo `Wikidata+riscontro`), 38 storiche da verificare |
| — escluse (non narrative) | 1.027 editoriali + 5 controparti | co-apparizioni ≠ relazioni |
| Miss Minutes (archivio statico) | 6.411 schede = `core` 62 + `atlas_db` 6.349 | `miss-minutes/knowledge/*` |
| Quiz (catalogo congelato Q2) | 4.791 domande · 557 profili · 5.031 concetti (guardia `q2_freeze_test`) | shard `quiz2/data/q2/*` |

## 3. Discrepanze spiegate
**a) Atlas «classico» ≠ Atlas v2 (F06 dell'audit 11/12, ancora aperto)**: la pagina d'ingresso con preferenza predefinita mostra **27 universi · 300 personaggi · 138 titoli** (dati storici) e «300 schede, con le varianti», mentre il catalogo v2 mostra **2.171 / 79 / 6.801**. Entrambi sono veri per il proprio perimetro; la convivenza resta incoerente per l'utente. [M] (`cp0_conteggi_ui.py`, boot con preferenza di default; con `tva-atlante-ui=v2` la Home v2 mostra 2.171/79/6.801).
**b) 2.171 (UI) vs 1.976 identità (canon)**: 2.171 = identità + 171 varianti + 24 entità cosmiche (UI «Personaggi: identità, varianti, incarnazioni»). 1.976+171+22 = 2.169: **residuo Δ2** tra cosmiche canon (22) e runtime (24); causa puntuale NON tracciata voce per voce → da risolvere in CP4 (confronto per ID tra `canon/` e shard `db/n`). Non è perdita di dati: il runtime ne ha di più, non di meno.
**c) Universi 79 (UI) vs 77 (canon)**: Δ2 analogo (52 db + 27 storici = 79; canon 77 = 43+34). Possibile doppio conteggio/riclassificazione di 2 continuità storiche; da tracciare in CP4.
**d) Categorie UI vs canon** (catalogo): Organizzazioni 573 = 573 ✔; Opere 1.579 = 1.579 ✔; Creatori 458 = 458 ✔; Specie 29 = 29 ✔; Artefatti 396 vs canon 392 (+4, storici); Luoghi 388 + Pianeti 18 = 406 = canon luoghi 395 + pianeti 11 ✔ (7 luoghi mostrati come pianeti); Eventi 77 = 57 eventi + 20 battaglie ✔; Attori 1.028 vs canon 979 (+49 voci storiche di tipo `t` che il canon conta sotto «titolo»: ipotesi aritmetica coerente, da confermare nel codice).
**e) 6.706 (`db/meta.N`)** = 6.349 nuove + 357 arricchite (non è il totale voci).
**f) Osservatorio**: il testo mostra 43 etichette «Terra-N» distinte perché molti universi hanno nome proprio (es. «Marvel Zombies-verse»); il conteggio ufficiale è «79 universi in una mappa» [M].
**g) Audit 11/12 (2.171 / 79 / 6.801)**: riconfermato identico alla build F4 → nessuna regressione né crescita tra l'11 e il 14/12 sui dati Atlas.

## 4. Coerenza tra Atlas, Miss Minutes, Quiz, Osservatorio
| Coppia | Esito | Evidenza |
|---|---|---|
| Atlas catalogo ↔ Osservatorio | **Coerenti** (79 universi) | UI [M] |
| Atlas ↔ canon | **Coerenti con Δ2 su cosmiche/universi** | §3 |
| Atlas ↔ Miss Minutes | **Parzialmente coerenti**: MM contiene tutte le 6.349 voci nuove (= db) ma solo 62 `core` per le storiche; solo 53 delle 315 identità storiche compaiono per nome/alias in `core+atlas_db`. Possibili altre vie (TMDB/fatti/host Atlas) NON provate: **da verificare con domande reali** (CP3). Archivio MM non include le 357 arricchite come aggiornamenti [da verificare] | confronto per nome (script CP0, ipotesi) |
| Atlas ↔ Quiz | **Non verificata la coerenza referenziale**: il catalogo Q2 è congelato e usa nomi/profili propri (557 profili); non c'è un controllo ID→Atlas nel catalogo | da fare in CP7 (controllo `nome profilo` ↔ alias Atlas) |
| Quiz ↔ Miss Minutes | Nessun legame dati diretto | — |
| Aggiornamento | I dati MM (6.349) e Atlas (6.349 nuove) hanno **lo stesso numero**: allineati alla build; nessuna evidenza di dati obsoleti sul lato runtime | numero identico |

## 5. Limiti
Chromium emulato, profilo sintetico, nessuna rete (poster/Firebase assenti); `Livelli` non sommano a 6.801 (8 da riconciliare); righe di staging non deduplicate per entità; classificazione dimensioni/realtà alternative inesistente nei dati.
