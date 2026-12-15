# DESIGN SYSTEM SPEC — proposta CP1 (da approvare; NESSUNA modifica al codice in CP0)

Principio: **estendere, non reinventare**. Si parte dai token già approvati (`.claude/skills/tva-design-system/references/palette.json`, mondo scuro + M5.2). Direzione: identità cinematografica TVA — antracite caldo, oro, ambra, accento bordeaux; **scuro predefinito**, chiaro e automatico preservati («mondo carta» della Timeline resta come variante chiara approvata).

## 1. Token colore (valori esistenti; nessun colore nuovo senza approvazione)
| Ruolo | Token proposto | Valore (esistente) |
|---|---|---|
| Sfondo | `--tva-bg` | `#0f0d0a` |
| Pannello 1/2 | `--tva-pan`, `--tva-pan2` | `#17130e`, `#1e1912` |
| Testo | `--tva-fg`, `--tva-dim` | `#f1e8d8`, `#a8997f` |
| Oro (primario) | `--tva-gold` | `#E3C79B` (chiaro `#f0d9b0`; testo su oro `#1a1208`) |
| Ambra (azione/energia) | `--tva-amber` | `#F59A23` |
| Bordeaux (accento secondario) | `--tva-bordeaux` | `#2a1519` (default Tessera) — tonalità derivate solo da questo |
| Linea | `--tva-line` | `#4a3f2f` |
| Stati | `--tva-ok/--tva-warn/--tva-err` | verde `#3e6b4f`, `#F59A23`, `#ff5c5f` |
| Accenti tematici ammessi | ciano `#4fd0ff`, viola `#b48ae0` | **solo come accento informativo puntuale** (non come tema di un'intera sezione: elimina la discontinuità viola di Rankings) |
| Rarità | 5 colori esistenti | invariati |
Chiaro: variabili del «mondo carta» (`paper/ink/orange…`) mappate agli stessi nomi semantici; auto = `prefers-color-scheme`. Preferenze locali esistenti (`tva-quiz-theme` ecc.) preservate.

## 2. Tipografia
Titoli/editoriale: **Spectral** (già in shell, Tessera, Atlas); UI: sistema (`-apple-system`) con Inter solo dove già usata; dati/etichette: **IBM Plex Mono**. Quiz/Arcade/Friends convergono su questa terna (oggi: Georgia/system-ui/Arial/Iowan, misurato). Scala: 12·14·16·18·22·28·36; corpo ≥14 px, micro-etichette ≥11 px; interlinea 1,5 corpo / 1,2 titoli; lunghezza riga <75 caratteri.

## 3. Spaziatura, raggi, ombre, livelli
Spaziatura 4·8·12·16·24·32; raggi 8/12/16/pill; ombre in 3 livelli a bassa opacità (niente bagliori su aree grandi); z-index per strati (contenuto <barre<linguetta MM<overlay<modale<toast) — documentati per evitare i conflitti già visti (cancelli CSS del guscio, F1.3).

## 4. Componenti condivisi (stati: default, hover, pressed, focus-visibile, disabilitato, caricamento, errore, vuoto, bloccato)
Bottone (primario oro/ambra, secondario outline, ghost, icon-only con etichetta accessibile) · icone (set SVG unico, 24 px, tratto uniforme, niente emoji) · card (superficie, bordo linea, raggio 12; variante «ricompensa») · menu/tab/segmented · modale e bottom sheet (focus trap, ESC, safe-area) · badge/pill · tabelle compatte · filtri (chip richiudibili) · ricerca · navigazione (barra inferiore ≤5 voci su iPhone; rail laterale iPad/desktop) · animazioni (§6) · stati vuoti (invito all'azione) · loader (skeleton, mai spinner infinito) · errori (cosa è andato storto + come rimediare) · notifiche/toast · safe-area `env(safe-area-inset-*)`.

## 5. Layout e responsive
iPhone (≤430): colonna singola, barra inferiore; iPad verticale (≥768): due colonne/rail; iPad orizzontale e desktop (≥1024): layout dedicati con menu laterale e pannelli, **non iPhone ingrandito**; contenuto massimo ~1280; nessun overflow orizzontale (oggi 0 misurato); bersagli ≥44×44 (≥36 minimo: Timeline oggi 9–18 sotto soglia).

## 6. Movimento
Solo `transform/opacity`; durate 120/200/320 ms; una sola animazione orchestrata per schermata; pausa fuori schermo, variante statica, `prefers-reduced-motion` (come in Tessera/Atlas).

## 7. Accessibilità
Contrasto AA (4,5:1; 3:1 grandi) misurato per sezione (estendere `tessera_contrasto_t91.py`); focus sempre visibile (vietato `outline:none` senza sostituto: oggi 8+3+1 occorrenze); etichette ARIA per icone; ordine di tabulazione; target touch; testo non solo colore.

## 8. Adozione (CP1)
File additivo `assets/tva-tokens.css` con variabili `--tva-*`; nessun modulo approvato cambia aspetto: gli alias mappano i token locali esistenti ai `--tva-*`. Rankings, Arcade, Friends e hub Quiz migrano per primi (CP8–CP10); aree congelate (Tessera/Missioni/Atlas) solo alias, con confronto prima/dopo e guardie. Verifica con `tokens_audit.py`, `visual_check.py`, `compare_shots.py`; rubrica a 10 criteri; giudizio finale dell'utente.
