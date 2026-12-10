# Friends 3.0 — Proposta: esposizione in sola lettura di XP, sigilli, vetrina, badge ed estetica della Tessera (10/12/2026)
**Solo proposta. Nessun codice scritto, Tessera 3.0 (congelata) non modificata, F2 non avviata.** Voce di debito **F1-LS** registrata in roadmap e CLAUDE.md: **non è una limitazione permanente**; fino all'approvazione l'app dichiara «non ancora disponibile» (mai valori simulati).

## Requisiti da rispettare
Identità digitale UNICA (nessun secondo profilo, nessuna doppia personalizzazione, nessun sync artificiale); visibilità per campo con consenso esplicito (DT6, 12 campi); privacy della Tessera sempre prevalente; Tessera congelata → solo righe additive minime e dichiarate (precedenti approvati: `leggiXpAtlante()`, `tvaRankInfo`, linguetta); nessun nuovo XP/ricompensa; nessuna scrittura sui dati Tessera; nessuna chiave rinominata; guardie T0 (56) e censimento invariate.

## Stato attuale (verificato nel codice)
| Campo F1 | Dove vive oggi | Accessor in sola lettura esistente |
|---|---|---|
| XP | totale calcolato in `index.html` e mostrato in `#tesseraXpTotale` (somma classico + Atlas `leggiXpAtlante()` + Missioni v2 `leggiXpMissioni2()`) | nessuno (solo testo DOM) |
| Sigilli | Stagioni v2 nel registro `…-missioni-v2` (`tvaStag.vista()`) | parziale, interno a Missioni |
| Vetrina | `S2.vetrina` in `tessera-v2` (6 slot; privacy categoria `vetrina`) | solo `tvaT2.state()` (copia completa, include dati non pubblici) |
| Badge | chiave `badges-earned` + `tvaRewards` + `tvaTrophies` | nessuno pubblico |
| Estetica | `tessera-style-v1` + `S2.sfondoAnim` | nessuno pubblico |
Già disponibili e usati: nome, VAR-ID, motto, emblema, origine, preferenze, rango, livello, titolo (`tvaT2.publicIdentity()` filtrata dalla privacy).

## Opzioni
- **A (consigliata) — contratto additivo `window.tvaTesseraPublic` v1.** Una sola riga additiva in `tessera2/tessera2.js` accanto a `publicIdentity` (stesso schema di `leggiXpMissioni2()`), che richiama un nuovo file `tessera2/pubread.js` (puro, in sola lettura, congelato dopo approvazione). Restituisce solo oggetti già **sanificati e già filtrati dalla privacy della Tessera**: `xp:{totale}`, `sigilli:{stagioni,sigilliCorrenti}`, `vetrina:[{t,id,nome}]` (max 6), `badge:{n,top[]}`, `estetica:{tema,cornice,sfondo}` (solo ID/nomi del catalogo, mai immagini né foto locale). Una sola fonte di verità; nessuna duplicazione di calcolo.
- **B — adattatore in `friends3/` che legge le chiavi di salvataggio direttamente.** Nessuna modifica ai moduli congelati, ma duplica il calcolo dell'XP (rischio di divergenza dal totale mostrato) e legge dati senza il filtro privacy: **sconsigliata**.
- **C — non esporre** (stato attuale): viola il requisito di identità unica completa; solo come ripiego temporaneo.

## Mappatura privacy (da approvare)
XP → categoria `statistiche`; sigilli → `statistiche`; vetrina → `vetrina`; badge → `emblemi`; estetica → `carta`. Un campo è condivisibile in Friends solo se (a) la categoria Tessera è «visibile» **e** (b) l'utente attiva l'interruttore in Friends per quel Nexus. Se la Tessera lo rende privato: «Privato nella tua Tessera», mai bypass.

## Limiti di forma (già coerenti con le regole F1)
xp 0–1e9; se ≤160, ve ≤300, bd ≤300, pe ≤200 caratteri; testo via `textContent`; solo ID del catalogo + nome. Le regole F1 non cambiano (nessun nuovo collaudo dell'emulatore).

## Piano di implementazione (dopo approvazione, un solo intervento «F1.1»)
1. `tessera2/pubread.js` + riga additiva; 2. adattatore in `friends3/ui.js` (`readSource()` usa `tvaTesseraPublic` se presente, altrimenti «non ancora disponibile»); 3. guardia T0 E1 che ignora solo quella riga (precedente `leggiXpMissioni2()`); 4. test Node del contratto su profili sintetici (vuoto/medio/pieno/privato), confronto prima/dopo dell'XP totale (nessuna differenza), test UI; 5. verifica prima/dopo con `visual_check.py`; 6. report. Nessuna modifica a XP, ranghi, titoli, ricompense, chiavi, ZIP/produzione.

## Rischi
Tessera congelata: richiede la tua autorizzazione esplicita per la riga additiva. XP derivato da tre registri: il contratto legge il totale già calcolato, non lo ricalcola.

## Decisioni richieste
D-LS-1 opzione A; D-LS-2 mappatura privacy; D-LS-3 autorizzazione della riga additiva su Tessera congelata (da eseguire in F1.1, prima di F2 o insieme a essa, a tua scelta).
