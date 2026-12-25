# Secret Wars Draft — G1.12.1 «Reclutamento intuitivo e consolidamento 4.2»

Build `20261225-2359-g1121` · **IN TEST, in attesa di collaudo su iPhone/iPad reali e di approvazione · NON approvata, NON completata** · nessun deploy, nessun costo, produzione intatta · R-001 APERTA.

Ambito: solo il prototipo G1.12 (`arcade/draft/tattico/g112.html`, regole `4.2-proto`) sui **12 combattenti pilota**. I 108 restanti NON sono stati estesi (attendono la tua approvazione). Motore stabile 4.1 (`combat.js`), salvataggi, backup, ritratti privati, XP/PC e le altre sezioni TVA non sono toccati.

## 1. Correzioni obbligatorie del motore 4.2 (audit indipendente)
| # | Difetto (causa radice) | Correzione | Prova |
|---|---|---|---|
| a | `startDuel()` inizializzava e applicava le sinergie in un unico ciclo: il reset del secondo combattente cancellava lo Stordimento che la sinergia «Chiacchiere in squadra» (Spider-Man + Deadpool) del primo lato aveva applicato al nemico | due fasi: (1) reset di **entrambi** i combattenti, (2) applicazione delle sinergie | `tests/g112_engine_test.js`: stesso risultato con squadre invertite, per **tutte e 7** le sinergie; Stordimento presente su entrambi i lati. Verificato rosso→verde (4 FAIL sul codice precedente, 0 dopo) |
| b | `preview()` ricavava il danno dalla differenza dei PV prima/dopo: mescolava danno effettivo, cure, scudi, **eliminazione ai punti** (PV forzati a 0) e il recupero del 20 % del vincitore | l'anteprima somma gli **eventi** del round (`dmg`, `heal`, `shield`, DoT a parte) e riporta separatamente l'eventuale eliminazione (KO / ai punti, vittoria / sconfitta / pari) | test: gli intervalli contengono ogni esito reale per ogni coppia/mossa; stato non modificato; scudi ed eliminazione esposti a parte; un'eliminazione ai punti non genera danno né cura fittizi |

Campi dell'anteprima invariati per l'interfaccia (`dealt`, `taken`, `en`, `heal`); nuovi: `shield`, `dot`, `elim`, `rows`.

## 2. Reclutamento ripensato (mobile-first)
- **Squadra sempre in vista** (pannello fisso in alto): tre slot numerati con ritratto, nome e costo; budget (barra + «Budget 5/13 · restano 8 · 2 posti liberi»); sinergie attive. Tocco sullo slot = toglie il combattente.
- **Fino a 3 consigli**, ricalcolati dopo ogni scelta, ciascuno con un **motivo concreto** ricavato dai kit: sinergia con un compagno già scelto («Sinergia «Mistica e tuono» con Doctor Strange»), copertura di un punto debole («Resiste a Fisico, il punto debole di Doctor Strange»), ruolo che manca, oppure valore (% di vittorie 1c1 a quel costo). Schede grandi, un tocco per scegliere, ⓘ per i dettagli.
- **Composizione automatica** — *Potenza* (massimizza la forza 1c1 complessiva), *Equilibrio* (ruoli coperti, punti deboli coperti, forza), *Sinergie* (massimizza le intese). Rispettano sempre il budget 13, **conservano chi hai già scelto**, restano modificabili; se nessuna sinergia è possibile lo dichiarano.
- **«Tutti i combattenti»** (chiuso su smartphone, aperto su desktop/iPad orizzontale): griglia completa; **filtri e dati avanzati richiudibili** (ruolo, ordina per costo/forza/nome, «solo acquistabili», forza e ruolo sotto le schede).
- **Motivo del blocco**: fascia breve sulla scheda («Troppo caro», «Squadra piena», «Non completabile») e spiegazione completa al tocco/lettore di schermo («Costa 7 ma restano solo 1 di budget», «non riusciresti a completare la squadra: per l’altro posto servono almeno 2 e ne resterebbero 0»).
- **Scheda dettagli**: tutte le mosse, passiva, punto debole, sinergie, sezione **«Con la tua squadra»** (intese e coperture con chi hai scelto) e azione «Aggiungi/Togli».
- Ruoli (Attacco, Difesa, Controllo, Supporto, Versatile) **derivati dai kit** (z-score sul roster), non inventati; forza = vittorie 1c1 simulate (`tools/g112/gen_strength.js` → `strength12.js`; con `--check` il test rileva se i kit cambiano e la tabella è da rigenerare).

## 3. Ordine di schieramento
Nuova schermata prima del combattimento: tre carte con frecce ▲▼ (44 px), spiegazione aggiornata in tempo reale e pulsante «Ordine consigliato». Il testo dichiara solo ciò che il motore fa (verificato): apre il primo; quando uno cade entra il primo ancora in piedi della lista; chi vince resta e recupera il 20 % dei PV mancanti; le sinergie «a ingresso» valgono solo per chi entra dopo la caduta di un compagno (avviso se si apre con un membro); le sinergie «sempre attive» valgono in ogni posizione. L’ordine scelto è quello realmente usato in battaglia (verificato).

## 4. Verifiche (Chromium emulato — NON Safari/iPad reali)
| Test | Esito |
|---|---|
| `node tests/g112_engine_test.js` | 174/174 (161 + regressioni sinergie/anteprima) |
| `node tests/g1121_recruit_test.js` (logica pura + coerenza forza/kit) | 26/26 |
| `python3 tests/g1121_ui_test.py` (CSP reale; 320, 390, 430, iPad V/O, desktop 1440, wide 2560) | 166/166 |
| `python3 tests/g112_ui_test.py` (flusso aggiornato) | 73/73 |
Controlli UI: nessun overflow, slot/budget/«Ordina e combatti» in vista a ogni viewport, nessuna sovrapposizione (slot, consigli, schede, carte d’ordine), bersagli ≥ 44 px, testi non tagliati, squadra visibile scorrendo, filtri, scheda dettagli, tutte e tre le strategie (budget, conservazione dei già scelti), ordine → battaglia, duello 1c1, nessun errore JS/CSP. Anche `f_arcade_csp`, `e3_palette`, suite Arcade, guardia T0 e censimento (vedi sotto).

## 5. Bilanciamento (nessuna modifica)
Dopo la correzione (a) la simulazione è stata rieseguita senza ritoccare costi o statistiche (`G1121_SIM_RESULTS.json`; i livelli CPU non cambiano). Variazioni delle vittorie per combattente nelle squadre: Galactus 0,508→0,587, Thor 0,474→0,526, Knull 0,461→0,502, Iron Man 0,435→0,401; la squadra migliore del campione (≥ 8 partite, campione piccolo e rumoroso) passa da 0,889 a 0,941. **Segnalo senza intervenire**: Galactus nelle squadre e il picco di singole squadre vanno guardati con le partite umane del collaudo.

## 6. Limiti dichiarati
- Collaudo su iPhone/iPad reali, tocco e velocità percepita: **da fare**. Solo emulazione Chromium.
- Forza e consigli sono euristiche calcolate su duelli 1c1 della CPU «Agente»: non sono una garanzia di vittoria.
- Nessun trascinamento per l’ordine (solo frecce); nessun salvataggio della bozza di squadra.
- Estensione ai 108 combattenti: NON avviata, in attesa di approvazione.

File: `g112/recruit12.js`, `g112/strength12.js` (generato), `g112/arena.js`/`arena.css`, `g112/combat12.js` (due correzioni), `g112.html`, `sw.js` (precache), `tools/g112/gen_strength.js`, test sopra. Anteprime: `docs/arcade/g16/g1121/`.
