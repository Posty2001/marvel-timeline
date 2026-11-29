# Tessera TVA 3.0 — build t9.1 (29/11/2026, `20261129-1230-t91`)

Ultima rifinitura **tecnica** prima del collaudo conclusivo. Direzione grafica t9 approvata dall'utente: nessun redesign, nessuna funzionalità nuova, produzione non toccata, 0 €. Tessera **non** dichiarata conclusa (serve l'approvazione dell'utente).

## 1. Linguetta Miss Minutes (salvataggio/ripristino)
- Causa: al rilascio si salvava la posizione del **centro** della linguetta (`top+30`) e al ripristino la si usava come **bordo superiore** → +30 px a ogni riapertura.
- Correzione minima (solo posizione): nuova chiave additiva `tva-mm-fab-t` = frazione del bordo superiore, ripristinata esattamente. La chiave storica `tva-mm-fab-y` non viene né cancellata né riscritta: se è l'unica presente, la linguetta compare **dove la vedeva l'utente fino ad ora** (posizioni esistenti preservate). Limite sopra la barra inferiore invariato.
- Test `tests/fab_t91_test.py` (11 controlli): legacy preservato, 3 trascinamenti + riapertura (scarto ≤ 1 px), 4 riaperture consecutive stabili, limite sopra la barra stabile, chiave legacy intatta.

## 2. Personaggio preferito: nessuna variante scelta per il solo ritratto
- Rimossa `firstPortrait` (sceglieva il primo candidato con ritratto). Ora `uniqueId` risolve solo per identità: ID canonico → redirect → nome esatto/base; con più candidati vale la **continuità** dell'utente (universo preferito, poi universo d'origine) solo se coincide con **una sola** identità; altrimenti resta il monogramma (fallback) e il selettore esplicito. Ritratto e link all'Atlante si usano solo per l'identità risolta. Nessun dato salvato viene modificato.
- Test in `tests/tessera_t9_test.py` (40 controlli, +6): omonimo «Peter Parker» con ritratto su un'altra variante → non usato; continuità Raimi → variante corretta; senza continuità corrispondente → fallback senza link; ID canonico salvato → variante esatta; dati salvati invariati.

## 3. Contrasto WCAG AA dei testi della carta sui 12 sfondi
Misura (`tests/tessera_contrasto_t91.py`): 12 sfondi × fronte/retro × 10 istanti di animazione (CSS e SMIL messi in pausa, incluse le fasi più luminose), testo nascosto, sfondo locale = 85° percentile di luminanza sotto ogni testo, opacità del testo considerata, alone del testo **non** conteggiato (misura prudente), soglia 4,5 (3,0 per testo grande).
| | prima (t9) | dopo (t9.1) |
|---|---|---|
| Fronte, caso peggiore | 1,67 | 4,52 |
| Retro, caso peggiore | 4,32 | 4,72 |
| Misure sotto 4,5 | 359 / 2.280 | 0 / 2.280 |
Interventi (sfondi non ridisegnati): pannelli informativi sopra lo sfondo un poco più densi (`panK` .88 → 1,7, solo La mia Tessera), velo morbido locale dietro ai testi (solo sopra sfondo animato; disattivo altrove), «NESSUN DISTINTIVO» più leggibile sopra lo sfondo, etichetta del retro con riferimento di contrasto più prudente. Il margine sul peggior caso frontale è sottile (4,52): da verificare a occhio sul dispositivo. Confronto grafico prima/dopo: la scena resta ben visibile fuori dai pannelli; il giudizio estetico finale è dell'utente.

## 4. `CancelledError` nei test di Miss Minutes
Diagnosi: rumore di chiusura di Playwright (un handler di rete `route` ancora in volo alla chiusura del browser), emesso **dopo** «35 ok, 0 falliti», exit 0, nessun errore JS. **Non è un difetto dell'app.** Tentativi di chiusura più «pulita» non l'hanno eliminato; il test è stato lasciato invariato (nessuna modifica a Miss Minutes).

## Verifiche
Guardie: T0 (56), censimento, core, UI Tessera, `tessera_t9_test`, `fab_t91_test`, contrasto, viewport Miss Minutes, a7 (tablet) — esiti nel registro. Verifiche Apple reali (Safari iPhone/iPad) **non** eseguite: da fare nel collaudo.
