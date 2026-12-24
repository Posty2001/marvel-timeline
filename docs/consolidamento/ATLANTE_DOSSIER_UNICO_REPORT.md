# Atlante — dossier unico per tutte le voci (build `20261225-0200-at1`)

**Stato: IN TEST, in attesa di collaudo Apple reale e approvazione; NON completata; nessun deploy; R-001 APERTA.**

## Causa radice
Due percorsi di rendering: le ~450 schede curate (`dos` → `renderDossier`: header tematico, emblema/ritratto, Nexus, preferiti/raccolte/Miss Minutes, navigazione a sezioni) e le 6349 voci dell'archivio esteso (`dbx` → `renderDbx`: «Voce essenziale», senza ritratto, azioni né sfondo). La scelta del percorso dipendeva dalla completezza/origine dei dati (`openId`: `v.db`).

## Intervento (additivo, ID/chiavi/XP invariati)
- `atlante2/a3.js`: ogni voce apre `dos`. Per le voci db, `dossier()` costruisce lo STESSO oggetto `d` delle schede curate (`dbDossier`) **solo dai campi presenti** (alias, interpreti, campi strutturati con conteggio fonti, continuità come link, categorie, «Variante di», sintesi `dz`, apparizioni testuali, poteri/abilità/debolezze/trasformazioni/equipaggiamento). Sezioni vuote non create; nessun testo inventato. Nota di stato (livello, «fonte singola non verificata → nessun XP») e fonti con licenza (Wikidata CC0, Comic Vine/Wikipedia solo riferimento, MCU Wiki/Marvel Database CC BY-SA) in «Fonti». Stato storico `dbx` reindirizzato a `dos` (compatibilità history).
- Nuovo blocco «Omonimi nella stessa continuità»: segnala voci DISTINTE con lo stesso nome (es. 20 coppie in Terra-616); mai unificate.
- Ereditati senza modifiche a d.js: sfondo tematico (`t-<tipo>`), emblema, pulsante ritratto privato (`tvaRit`, chiave = id), Nexus, Percorso da qui, preferiti, raccolte, Miss Minutes, schede a tab, colonne tablet (`split2`), costellazione/relazioni D.
- Progressione: `eligible()` invariata (voci `sv`/`da-verificare` mai XP).
- Draft tattico: `portrait_map.json` e ponte `TvaPortraits` (sola lettura) invariati; id Atlante immutati.

## Audit identità/varianti (`tools/a3_audit_identita.py --scrivi` → `a3_audit_identita.json`, sola lettura)
- Voci db: 6349; senza campi oltre al nome: 1440; con ≤2 campi: 2672 → mostrano solo ciò che esiste (nessun riempimento).
- Identità/varianti db senza continuità collegata: 53 (la riga «Continuità» è omessa, nessuna assegnazione inventata).
- «Variante di» orfane: 0. Curate senza universo: 0.
- Stesso QID Wikidata su più id: 4 (artefatti/universi/cosmici) → restano voci separate.
- Stessi nome+continuità: 20 gruppi di omonimi (QID diversi) → segnalati nel dossier, non fusi. **Decisione dell'utente richiesta** solo se vuole disambiguare i titoli (es. «Black Knight (Dane Whitman)»): servirebbero dati non presenti, non inventati.

## Verifiche eseguite (Chromium emulato, dati reali)
`tests/a3_unif_test.py` 61/61 (iPhone 390×844, iPad 820×1180 e 1180×820, desktop 1440×900; 13 voci per formato: Quicksilver, personaggi a campione, artefatti, luoghi, livello A; editor ritratto per voce db; fonti sicure; redirect `dbx`; nessun overflow; stesso tema di Mystica). `db_ui_test` verde (adattato al dossier unico), `d_test` 70, `d3_test` 114, `d4_test` 110, `a7_test` 110, T0 78/0, `f13_open_test` 98/0, `g110_map` 14, `q2_freeze`, `e3_palette`, `f_arcade_csp` 0 violazioni, packaging 21. `a3_test` (Home) e 3–4 controlli di `a5_ui_test` falliscono IDENTICI su HEAD (preesistenti, layer D). **Non eseguiti:** Safari/iPad/iPhone reali, tema chiaro/automatico, 2560×1440.
Catture prima/dopo: `docs/consolidamento/atlante-unif/`.
