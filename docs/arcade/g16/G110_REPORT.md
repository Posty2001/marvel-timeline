# G1.10 — Portrait System (24/12/2026) — IN TEST, NON completata

G2.0 sospesa. Motore 4.1.0, statistiche, costi, kit, salvataggi, Classica, XP/PC, Tessera: **invariati** (guardia `tests/g110_map_test.py` M13). Nessun deploy, nessun credito Canva, nessun filtro aggirato.

## Esito del censimento (punti 1–3)
- Immagini autorizzate nel repository, nell'Atlante e negli archivi locali visibili a Claude: **0**. Gli attuali 120 «ritratti» (`arcade/assets/draft_portraits`) sono manichini procedurali (`test_stylized`, diritti non confermati).
- Ritratti privati dell'Atlante: vivono solo nell'IndexedDB del tuo browser (`tva-atlante-ritratti`): non visibili da qui. Il ponte li legge **solo in lettura** e senza duplicarli.
- Abbinamento combattente→identità (`tools/g110_censimento.py`, `data/draft/portrait_map.json`): accettate solo identità con **una sola continuità, Terra-616**. Classi: esatta-616 101 · ambigua 2 (Vision, Phoenix) · continuità in conflitto 9 (es. Juggernaut, Enchantress, Mephisto, Quicksilver…) · solo altra continuità 6 (Thor, Doctor Doom, Knull…) · nessuna identità 2. Ponte: automatico 86 · con conferma 8 · nessuno 26 (9 varianti con ritratto proprio obbligatorio). Mai assegnate varianti o altre continuità (Miles ≠ Peter verificato).
- I 522 candidati TMDB dell'Atlante sono scene/foto di interpreti di altre continuità e con termini d'archiviazione non confermati: non utilizzabili.

## Cosa è stato costruito (punti 4–7)
- `ritratti.js`/`ritratti-ui.js`/`ritratti.css`: archivio privato proprio (`tva-draft-portraits`, mai in repo/ZIP/backup/sync), ponte Atlante in sola lettura, precedenza proprio > Atlante > manifest G1.9 > manichino.
- Normalizzatore uniforme: ritaglio 3:4 regolabile, 480×640, livelli automatici, luminosità media uniforme, saturazione, luce/vignetta morbide, WebP q0,82 (≤ 400 KB; su Safari, se non codifica WebP, ripiego JPEG).
- Importazione multipla: più file, abbinamento per nome file, CSV/JSON opzionale, coda di revisione, dichiarazione di autorizzazione obbligatoria, mai sovrascrittura senza «Sostituisci». Strumento offline equivalente `tools/g110_portrait_prepare.py` (WebP reale) con rapporto delle mancanti.
- Integrazione: catalogo, offerte del reclutamento, ordine, battaglia (barra squadre, cambio, carta in campo), Dossier, risultati. Dove il ritratto manca la carta mostra il nastro «Ritratto mancante»: nessun manichino passa per ritratto.
- Canva: **non usato**. Non esistono immagini autorizzate da uniformare; le immagini private non vanno su hosting pubblico; nessun credito; il filtro già incontrato non è stato riprovato né aggirato. L'uniformazione è eseguita localmente. Limite dichiarato: la sostituzione dello sfondo richiede segmentazione e non è fattibile in locale; resta un passaggio manuale facoltativo (es. rimozione sfondo su Canva con immagini tue).

## Carte pilota (12) — stato reale
Vedi `G110_PILOTA.md`: **nessuna delle 12 ha ancora un ritratto reale**; per ciascuna è indicato cosa manca. Catture in `g110/` (le immagini «DEMO TEST» sono sintetiche e mostrano solo la pipeline).

## Immagini mancanti
Elenco esatto delle 120 in `G110_MANCANTI.md` e modello compilabile `data/draft/ritratti_modello.csv`.

## Verifiche
`g110_map_test` 14/14 · `g110_ui_test` (CSP reale, Chromium emulato) vedi esito finale nella consegna · regressioni G1.7–G1.9, Arcade, T0, packaging: esiti in coda al messaggio di consegna. **Safari/iPad reali NON eseguiti.** Non fatti: integrazione nel Draft Classico (ha un proprio caricatore), collaudo con immagini vere.
