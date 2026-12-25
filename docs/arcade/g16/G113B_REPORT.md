# Secret Wars Draft — G1.13b «Completamento dell'integrazione + Cinematic» (build `20261226-1200-g113b`)

**Stato: IN TEST, in attesa di collaudo umano (iPhone/iPad reali) e approvazione. NON approvata, NON completata. Nessun deploy, nessun costo. R-001 APERTA.**
Motore 4.1.0 (`combat.js`), statistiche e ritratti dei 120, salvataggi esistenti (`tva-draft-tattico-v4*`, `tva-draft-save-*`, carriera, G1.2) NON toccati. Nessun XP/PC. Pagina pilota `g112.html` invariata.

## 1. Correzioni dell'audit (motore 4.2 / finale)
- **CPU 3v3 su tutti i 120** (`recruit12.js cpuTeam`): campiona l'intero roster, budget ≤ 13, nessuna incompatibilità (trasformazioni/stesso personaggio, anche rispetto alla squadra del giocatore), livello Recluta/Agente/Stratega.
- **Suprema simultanea** (`finale.js`): il danno è attribuito per `x.fx==='ult' && x.by===e.s`; se non va a segno è dichiarato.
- **Cronologia**: ogni momento porta il numero del duello (`dn`) distinto dal round; ordinamento `(dn, rn)`.
- **Sinergie d'ingresso** (`combat12.js`): si applicano solo a chi *entra* con un compagno uscito (`entering`/`partnerOut`); non si riattivano per chi resta in campo.
- **Varietà**: Cariche distinte 12→22, mosse quasi mai scelte 48→36 (`tools/g113/usage.js`). Controllo/Difesa restano poco usati dalla CPU (valutazione CPU): dichiarato, non nascosto.

## 2. Integrazione nelle quattro modalità (arena 4.2, 120 combattenti)
Scontro libero · Draft tattico (reclutamento alternato serpentino, mercato 8) · Coppa Battleworld (3 incontri, scenari a rotazione) · Simulatore (CPU vs CPU, lotti non bloccanti). Ingresso dal Draft: «Scontro tattico 4.2 · 120 combattenti» (`#tg-42-link`) e card nell'hub tattico. Le modalità storiche restano raggiungibili.
- Archivio versionato `tva-draft-tattico-v42` (`g112/store42.js`): statistiche, storico, coppa; **registrazione univoca** degli esiti (registro rid, ultimi 40); archivio corrotto → copia `-corrupt` e nuovo archivio; **versione futura** → sola lettura mai sovrascritta.
- **Ripresa** a metà partita (`-mp`, fasi reclutamento/ordine/duello, round salvato prima delle animazioni, checksum e validazione anti-manomissione, RNG riavvolto dal contatore); errori di salvataggio segnalati.
- Backup Arcade: chiave v42 aggiunta in modo additivo (la ripresa `-mp` resta fuori dal backup).

## 3. Cinematic Evolution (solo presentazione — `g112/cine.js`, `cine.css`)
Sfondi di scenario animati sopra quelli statici (Asgard: Bifröst/parallasse/braci · Wakanda: rete di vibranio/anelli · Regno Quantico: anelli temporali/nastri · Battleworld: frammenti/crepe/braci); sequenze **VS** (barre cinematografiche, ritratti per classe, sinergie), **Suprema** (strisce colorate per tipo di danno) e **K.O.**; **cornici di classe** D/C/B/A/S/S+ sulla carta di battaglia con distintivo; scia dei PV e impulso dell'Energia; **suoni sintetici originali** (WebAudio, spenti di default, attivabili col pulsante nell'intestazione, solo dopo un gesto); modalità veloce esistente rispettata; `prefers-reduced-motion` = sequenze statiche brevi, niente sfondi animati. Solo transform/opacity; nessuna immagine o audio esterno; nessun `innerHTML`. Ritratti: restano quelli autorizzati/privati dell'utente (altrimenti manichino) — nessuna immagine non autorizzata.
- Difetto trovato e corretto nel controllo visivo: collisione di classi CSS (`.cp`, `.cc`, `.clsb`) con il dock e `tva-card.css` → rinominate (`cpt`, `cclass`, `cbadge`).

## 4. Verifiche (Chromium emulato, NON Safari/iPad reali)
`tests/g113b_test.js` **421/0** (CPU 3v3 su 120, budget/incompatibilità, Suprema simultanea, cronologia, sinergie d'ingresso, registrazione univoca, ripresa, archivi corrotti/futuri; verificata la capacità di discriminare: ripristinando i difetti i controlli falliscono — 145 e 1 FAIL) · `g113b_ui_test.py` **48/0** · `g113_ui_test.py` 38/38 · `g113_engine` 1129/0 · `g113_finale` 577/0 · `g112_engine` 174/174 (pilota) · `g1121_recruit` 26/26 · `g1121_ui` 166/166 · `g112_ui` 73/73 · `g19_ui` 51/51 · `g111_ui` 47/47 (test aggiornato: hub a 6 voci dopo la G1.13) · arcade hub 13/13, ux 20/20, offline 20/20 · T0 79/0 + censimento · `f_arcade_csp` 0 · `e3_palette` · packaging 21/21.

## 5. NON fatto / limiti dichiarati
- Collaudo su iPhone/iPad/Safari reali; taratura su partite umane; suoni non ascoltati in un browser reale (solo verificata l'assenza di errori).
- Ritratti autorizzati dei 120: la maggior parte resta manichino (nessun'immagine inclusa).
- Squilibri noti dalle simulazioni: Hulk, Galactus, Strange, Thanos, Capitan America forti in 1c1 (nessuna statistica modificata); Controllo/Difesa poco usati dalla CPU.
- `arcade/draft/index.html`: aggiunto il solo collegamento all'Arena 4.2.
- Sequenze Suprema/K.O. verificate nei test solo come assenza di errori e presenza in DOM; la resa visiva è controllata solo con le catture in `docs/arcade/g16/g113b/` (VS e battaglia; Suprema/K.O. non catturate).
Non dichiarare «completata».
