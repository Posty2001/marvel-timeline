# Coerenza cromatica — riferimento UFFICIALE (M5.2, direzione approvata 03/12/2026, 9,5/10)
Per tutte le macro-fase successive i moduli nuovi (Quiz, Arcade, Friends, Rankings, ecc.) adottano questa impostazione. Implementazione di riferimento: `tools/m52_gen_coerenza.py` → `missioni2/coerenza.css`; test `tests/m52_contrasto.py`, `tests/m52_chip_test.py`; confronti in `docs/missioni2/m52/confronto/`.

## Principio
Base **neutra antracite** coerente con l'app (token generali `--rs-*`); **bronzo/oro/ambra = accenti** (bordi attivi, XP, tab attiva, pulsanti primari, stati), mai fondo dominante di ogni componente. Niente marroni propri dei moduli (`#17120b`, `#1d1810`, `#3a3022`…) per pannelli ordinari.

## Token `--c5-*` (per tema)
| Token | Scuro | Chiaro |
|---|---|---|
| bg | `#101014` | `#efe4c9` (carta) |
| s1 / s2 | `#16161c` / `#1d1d25` | `rgba(36,29,20,.035)` / più denso |
| line / line2 | ivory 10 % / 18 % | `#c3ad82` |
| ink | `#F2E8D8` | `#241d14` |
| mute | ivory 62 % | `#5b4e3a` |
| gold | `#E3C79B` | `#6b4226` |
| amb | `#F59A23` | `#923f08` (scurito per AA) |
| danger | `#ffb4a6` | `#9c3b2e` |
Bordi, ombre, separatori (`--c5-dash`), tracce e pulsanti uniformi; tab attiva e primari = oro piatto `#D2B184` con testo `#1a120c`.

## Regole di applicazione
1. Stylesheet additivo caricato per ultimo, selettori `:where(#radice)` (specificità 0: gli stati originali restano più forti). **Attenzione**: `:is(…)` eredita la specificità del suo argomento più forte; per i «pin» usare `:where(…)` in tutto (errore reale: pin con `:is` ha reso illeggibile l'etichetta «Conclusa»).
2. **Contenitori tematici** (copertine, medaglioni, sigilli, anelli, celebrazioni, chip su copertina, cornici leggendarie) mantengono palette e superfici proprie e **ridefiniscono i token scuri** (`color` + `--c5-*`) così il testo interno resta leggibile anche in modalità chiara.
3. Modalità chiara obbligatoria in ogni verifica (`marvel-skin-v2-dark=0`): niente testo chiaro su superficie chiara né scuro su scuro.
4. Contrasto WCAG AA misurato (`m52_contrasto`: 0 sotto soglia su 940 misure) + controllo dedicato delle etichette su copertina (`m52_chip_test`). Elementi su gradienti/immagini = controllo visivo.
5. Scorrimento programmatico: `scroll-padding-top`/`scroll-margin-top` ≥ `calc(var(--sat,0px) + 4.4rem)` perché i titoli non finiscano sotto il pulsante ☰ (fisso, 41,6 px a 16/16).
6. Nessuna nuova direzione artistica: la coerenza si ottiene dai token, non da nuovi colori.
