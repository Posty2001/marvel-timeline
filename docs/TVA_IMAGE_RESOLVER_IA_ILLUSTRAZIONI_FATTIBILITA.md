# TVA Image Resolver — Illustrazioni generate con AI: analisi di fattibilità (09/12/2026)

Solo analisi. Nessuna generazione eseguita, nessun modello scaricato, nessuna immagine prodotta. Solo TEST, 0 €, nessun deploy. Complementare e indipendente da Friends 3.0 (che resta la priorità).

## 1. Cosa si valuta
Generare in automatico, per ciascuna delle 2.147 voci, un **ritratto illustrativo** con un modello gratuito o locale, mostrato sempre con la dicitura **«illustrazione non ufficiale»** e in uno stato visivo distinto da ritratti approvati/reali. Obiettivo: copertura massima con lavoro manuale minimo, senza rete a pagamento.

## 2. Modelli (licenze verificate da ricerche web del 09/12; i testi integrali delle licenze vanno riletti prima di qualunque uso)
| Modello | Licenza | Note |
|---|---|---|
| FLUX.1 [schnell] (12 mld parametri) | Apache-2.0, uso personale/commerciale ammesso | 1–4 passi; pratico solo con GPU da ~12–24 GB |
| FLUX.1 [dev] | Non-Commercial License | uso non commerciale; responsabilità dell'utente sulle immagini prodotte |
| Stable Diffusion 3.5 / SDXL Turbo | Stability Community License | gratuita sotto 1 M$ di ricavi, revocabile |
| SDXL base | OpenRAIL++ | restrizioni d'uso; ammesso uso non commerciale |
| Qwen-Image / Z-Image-Turbo | Apache-2.0 | più recenti, requisiti simili a FLUX |

Le licenze coprono il **modello**, non risolvono il diritto sul **soggetto**: i personaggi Marvel sono marchi/opere protette. L'illustrazione di un personaggio protetto è un'opera derivata: uso **solo privato**, mai distribuita, mai nel repository/ZIP/deploy; la dicitura «non ufficiale» è necessaria ma non sanante. Nessuna fonte consultata autorizza esplicitamente questo uso: da trattare come zona grigia, non come via libera.

## 3. Costi e hardware
- **0 € a pagamento**: tutti i modelli sopra sono scaricabili gratis (peso: da ~2 GB a oltre 20 GB).
- **GitHub Actions gratuito: NO** — i runner gratuiti non hanno GPU; solo CPU, da 10 a 50 volte più lenta di una GPU media (stima da benchmark pubblici: FLUX schnell quantizzato 512×512 ≈ 3–4,5 min a immagine su un i7 recente; SDXL Turbo a 1–2 passi fattibile su CPU ma lento). 2.147 immagini = ore o giorni di runner, oltre i limiti d'uso ragionevoli → **sconsigliato**.
- **PC dell'utente (Windows)**: serve una GPU Nvidia con ≥8 GB per SDXL Turbo (~1–2 s/immagine) o ≥12–24 GB per FLUX schnell (~4–5 s su RTX 4090). Senza GPU: CPU, ~3–5 min per immagine con FLUX quantizzato → 2.147 immagini ≈ 4–7 giorni continui. **Hardware dell'utente non noto: da chiedere.**
- iPhone/iPad: app locali di diffusione esistono ma con modelli piccoli e qualità inferiore; non adatte a un lotto.

## 4. Fedeltà al personaggio e distinzione delle varianti (valutazione qualitativa, NON misurata)
- Personaggi molto noti (Iron Man, Spider-Man, Thor): riconoscibili ma spesso con errori di costume/dettagli e senza garanzia di coerenza.
- Personaggi minori, ~1.500 voci di livello C: i modelli non li conoscono; senza immagini di riferimento il risultato è un'invenzione plausibile, quindi **fuorviante**.
- **Varianti e universi** (171 varianti, più identità omonime): senza riferimento visivo il modello non può distinguerle in modo affidabile; due varianti potrebbero ottenere lo stesso volto, o una variante la faccia sbagliata. Un prompt testuale con il solo nome non basta; servirebbero LoRA o immagini di riferimento, ossia di nuovo la fonte che manca.
- Precisione non misurabile oggi: serve un pilota con valutazione dell'utente.

## 5. Rischio principale
Un'illustrazione plausibile ma sbagliata è peggio di un segnaposto: viola la regola «mai assegnare immagini di altre varianti/universi» e «nessun dato inventato» del progetto. Mitigazioni obbligatorie se mai si procedesse:
1. Stato dedicato «illustrazione non ufficiale», etichetta sempre visibile, mai conteggiata come ritratto approvato né come «con ritratto» nei contatori.
2. Mai sovrascrivere ritratti salvati/approvati; salvataggio solo privato (IndexedDB), mai nel repository/ZIP/deploy/backup pubblico.
3. Generazione solo per voci senza ritratto, **solo su richiesta e una per volta**, mai in lotto automatico non sorvegliato; per varianti, solo con riferimento esplicito scelto dall'utente.
4. Seme e prompt registrati nei metadati; scelta finale sempre dell'utente; nessun riconoscimento facciale.
5. Prompt basati solo su descrizioni già nei dati (nome, universo, alias), nessun testo copiato da fonti protette.

## 6. Conclusione e opzioni
Fattibile tecnicamente, **non adeguata come soluzione di copertura totale** (fedeltà non garantibile per le minori e le varianti, zona grigia di diritto, hardware da chiarire). Può servire al massimo come **ripiego esplicito e dichiarato** per voci senza altro ritratto.
Decisioni richieste (nessuna eseguita): **D-IR-14** si vuole un pilota? (proposta: 10 voci note, 0 varianti, in locale sul PC dell'utente, risultati mostrati solo nel Centro di revisione dell'utente); **D-IR-15** hardware disponibile (GPU?); **D-IR-16** dicitura/stato visivo definitivi. Senza risposta: nessuna azione. Non avviare generazioni massive.
