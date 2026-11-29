# Tessera TVA 3.0 — t9 (`20261129-1030-t9`)
Stato: **TEST, in attesa di approvazione. Macro-fase NON conclusa.** Base: t8rc (collaudo iPhone reale dell'utente, 29/11). Nessun redesign: interventi solo sui difetti indicati. Nota metodologica: **nel messaggio non erano allegati screenshot**; i difetti sono stati riprodotti in emulazione Chromium (iPhone 390/320, iPad 768) con dati sintetici e misurati. Non è una verifica su Safari/iPhone reali.

## Difetti, cause e correzioni
| Area | Causa accertata | Correzione (minima) | File |
|---|---|---|---|
| Passaporto — righe | due pulsanti laterali affiancati (≈96 px) lasciavano ≈98 px al testo → «Earth-96283 — Raimi-Verse» su 4 righe, righe alte 158/79 px | griglia a 2 colonne: pulsanti piccoli (38 px) impilati a destra; altezza uniforme 80 px; icona 40 px; valore max 2 righe; a-capo dopo il trattino; chevron non occupa più larghezza | `tessera2.css`, `tessera2.js` |
| Passaporto — Charles Xavier «CX» | il personaggio preferito era salvato solo per nome (o con id storico `char-…`): il ritratto veniva cercato con l'id grezzo | risoluzione **solo in lettura**: id → redirect Atlante → nome esatto (anche senza «(continuità)»); più candidati = si usa il primo con ritratto salvato; nessun candidato = fallback CX invariato; i dati salvati non vengono riscritti | `tessera2.js` |
| Passaporto — universo/luogo | nessun controllo di coerenza | nota informativa (Asgard → Earth-616 vs Raimi-Verse) senza modificare né cancellare nulla; assente se coerenti | `tessera2.js`, `tessera2.css` |
| Tessera — sfondo oltre la cornice | `.t2-scene{position:relative}` (riga 363) annullava `absolute`: con `inset:-10px` la scena risultava spostata di −10/−10 px e alta 214 px su 244 (misurato) | scena = esattamente il rettangolo della carta (angoli 22 px, clip) | `tessera2.css` |
| Tessera — contrasto | con sfondo attivo i pannelli informativi erano all'52% di opacità (`panK .52`) | `panK .88`, alone scuro sui testi (`paint-order`, nessun filtro), «NESSUN DISTINTIVO» op .5→.72 | `tessera2.js`, `tessera2.css`, `index.html` |
| Navigazione — linguetta Miss Minutes | **confermata**: la posizione salvata (fino al 92%) poteva portare il pulsante sulla barra (32–48 px a 390×844; fuori schermo a 320×568) | limite inferiore = bordo superiore della barra − altezza pulsante (anche in trascinamento e al ridimensionamento); posizioni sopra il limite invariate; Miss Minutes non modificata nel resto | `index.html` (host) |

Nota non corretta (fuori perimetro): il salvataggio della linguetta memorizza il centro (`top+30`) e il ripristino lo usa come `top`: a ogni trascinamento la posizione scende di 30 px. Resta da decisione dell'utente.

## Misure (emulazione, dati sintetici)
- Righe Passaporto: 4/4 da 80 px a 390, 320 e 768 px (prima 158/79/158/79); valori ≤ 2 righe; pulsanti ≥ 38 px.
- Contrasto peggiore dei testi della carta (80° percentile dello sfondo, 5 istanti, 12 sfondi): **2,06 → 2,60**; tutti gli altri testi ≥ 2,84 (la maggior parte > 3,2). Il minimo residuo è l'etichetta decorativa «NESSUN DISTINTIVO» su linee luminose dell'Arcobaleno. Non si dichiara conformità AA per elementi decorativi.
- Scena/carta: scarto ≤ 0,6 px in 12 combinazioni (3 sfondi × 390/320/768/1024).
- `visual_check` 3 viewport: 0 overflow, 0 tap<36, 0 contrasto<4,5; `compare_shots` vs t8rc: variazioni solo in Identità (7,0% iPhone, 4,1% iPad verticale), 0,0% altrove.

## Verifiche
T0 56/56 · censimento OK · core 12 · `tessera2_ui_test` (v. registro) · `tessera_t9_test` 34/34 · a5 46 + a5_ui 17 · Miss Minutes ui_mm6 35, viewport 18 · packaging test 10. Esiti finali nel messaggio di consegna.

## Rubrica a 10 criteri (evidenze)
Identità visiva: palette/font invariati, 13 colori fuori palette invariati · Composizione: righe uniformi, scena = carta · Tipografia: invariata (Spectral/Inter), valori ≤ 2 righe · Coerenza cromatica: nessun colore nuovo · Gerarchia: label/valore/azioni chiari · Usabilità: pulsanti ≥ 38 px, linguetta sopra la barra · Responsive: 320/390/768/1024 · Animazioni: invariate, nessun nuovo filtro · Cura dei dettagli: a-capo dopo il trattino, alone sui testi · Accessibilità: contrasto peggiore 2,06 → 2,60 (non AA per l'etichetta decorativa). **Giudizio estetico finale: dell'utente.**

## Da verificare su dispositivi reali (collaudo unico)
1. iPhone: Passaporto (righe, Xavier con il tuo ritratto reale, nota di coerenza) e confronto con il tuo screenshot.
2. iPhone: carta con gli sfondi animati dentro la cornice e leggibilità del testo.
3. iPhone: linguetta Miss Minutes con Friends aperto e posizione trascinata in basso.
4. iPad: Passaporto e Tessera.
