# Secret Wars Draft G1.6 — Fase 1: Card System + sistema di combattimento tattico (prototipo)

Build TEST `20261224-0300-g16p`. **Fase 1 di 2: NON approvata, NON conclusa.** Nessun deploy, nessun costo, nessun credito Canva consumato (la prima generazione fu bloccata dal filtro `CLIENT_UNSAFE_INPUT`; non riprovata né riformulata). Produzione, XP/PC, Tessera, Missioni, salvataggi e modalità Classica (regole 3) **invariati**.

## Consegnato
- **Card System** (`docs/arcade/g16/cards/`): componente HTML/CSS/JS non generativo, carta 5:7, sei classi con nomi G1.5 (D, C, B, A, S, S+) differenziate per cornice, sfondo, velatura del ritratto, nastro di classe, moneta e pillola; modalità mini e Dossier. Ritratti attuali = segnaposto temporanei.
- **Specifica del combattimento** (`SPECIFICA_COMBATTIMENTO_G16.md`): regole `4.0-tattico`, scalinata di duelli (max 4 round, squadra da 3, budget 13), cinque azioni nascoste simultanee, PV/Scudo/Energia, stati, resistenze/vulnerabilità per tipo di danno, scenari, sinergie, contromosse individuali, CPU.
- **Motore** (`combat/combat.js`): puro e deterministico (nessun RNG nella risoluzione). **Prototipo giocabile**: `/arcade/draft/tattico/` (raggiungibile solo da URL diretto, non collegato a hub/Draft) con 12 combattenti: Spider-Man (Peter Parker), Hulk, Iron Man, Thor, Captain America, Doctor Doom, Magneto, Doctor Strange, Thanos, Knull, Galactus, Deadpool.
- Battaglia animata: scatti, urti, proiettili, numeri di danno, effetti di stato, indicazione dell'azione scelta, motivo per cui un'azione è disabilitata; `prefers-reduced-motion` rispettato.

## Verifiche eseguite (Chromium emulato, non Safari/iPad reali)
- `node tests/g16_combat_test.js`: 56/56 (integrità dati/statistiche G1.5, determinismo, costi/usi, scenari, schivata, durata stati, CPU < 400 ms per livello, bilanciamento su 400 partite).
- `python3 tests/g16_proto_test.py`: 28/28 a 390×844, 820×1180, 1440×900 con CSP reale, partita completa fino all'esito, nessun errore JS/CSP, nessun overflow orizzontale.
- Regressioni G1.5: `draft3.py` 97/97, `offline.py` 10/10, `ux.py` 20/20, `f_arcade_csp_test.py` verde.
- Regressione documentata: i 3 FAIL «M1» di draft3 derivavano da un'euristica di test obsoleta (regex sulla parola «scenario» nel nuovo testo esplicativo G1.5); nessuna duplicazione reale; test corretto.

## Bilanciamento (simulazione stratega vs stratega, ~1.580 partite, squadre legali)
Vittorie per combattente 39–59 %: Hulk 59, Thor 56, Knull 55, Magneto 54, Doom 53, Thanos 51, Galactus 49, Iron Man 48, Cap 45, Spider-Man 44, Deadpool 40, Strange 39. Durata media ~3,85 round, ~20 % KO. Le squadre a basso costo (8–9) vincono 20–34 %: il bilanciamento passa da costo/reclutamento, senza toccare le statistiche. **Strange e Deadpool restano sotto il 50 %**: da rivedere dopo il collaudo.

## Limiti dichiarati
- **Solo 12/120 combattenti sono caratterizzati a mano**; gli altri 108 NON lo sono. Il piano di estensione (13 archetipi per tipo di abilità) è nella specifica, non implementato.
- Non fatto in Fase 1: integrazione nel Draft, versionamento `rules 4` nei salvataggi/carriera/tornei (solo specifica), layout definitivo mobile con le 5 offerte nel Draft classico, Dossier impilato su iPhone, desktop a due colonne nel Draft classico. L'anteprima delle carte (`docs/arcade/g16/view.html`) mostra la direzione; l'integrazione vera attende l'approvazione.
- Collaudo Apple reale, iPad reale e CPU su dispositivo lento: non eseguiti.

## Fase 2 (solo dopo l'approvazione)
Estensione ai 120, integrazione nel Draft con modalità Classica alternativa, versionamento regole nei salvataggi, layout finali, test completi, ZIP finale.
