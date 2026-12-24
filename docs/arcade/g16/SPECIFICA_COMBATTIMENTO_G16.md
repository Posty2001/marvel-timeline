# Secret Wars Draft G1.6 — Specifica del combattimento «Scontro tattico» (regole 4.0-tattico)

Stato: **proposta per approvazione, prototipo giocabile a 12 combattenti** (`docs/arcade/g16/combat/`). Nessuna integrazione nel gioco, nessun deploy. La modalità **Classica (regole 3, G1.5)** resta invariata e predefinita.

## 1. Principi
1. **Nessun calcolo nascosto o casuale.** La risoluzione è deterministica: stesso stato + stesse scelte = stesso esito. L'incertezza è solo la scelta simultanea e segreta dell'avversario.
2. **Ogni combattente cambia il modo di giocare**, non solo un moltiplicatore: ha una passiva, uno Speciale con costo e usi limitati, una contromossa, resistenze/vulnerabilità per tipo di danno.
3. **Le statistiche G1.5 non cambiano** (potenza, classe, valore). Dal profilo si *derivano* PV, danno, velocità, Guardia, cura; le differenze di potenza restano reali.
4. **Il bilanciamento è reclutamento + composizione + strategia**: costo per classe (con aggiustamenti di ruolo dichiarati), budget di squadra, sinergie, ordine di schieramento, gestione di risorse e PV tra i duelli. Nessuna statistica viene appiattita.
5. Non copia altri giochi di carte: niente mano/mazzo/mana, niente pesca; l'identità è la **scalinata di duelli con risorse persistenti** e la **lettura dell'avversario**.

## 2. Struttura di una partita
- **Squadra:** 3 combattenti, **budget 13**. Costo = classe (D1, C2, B3, A4, S6, S+8) + aggiustamento di ruolo (`COSTADJ`, oggi: Doctor Strange −1, Knull −1; motivato dalle simulazioni, modificabile).
- **Schieramento:** si sceglie l'ordine in segreto; i due ordini si rivelano insieme.
- **Scalinata:** i primi due combattenti si sfidano in un **duello**. Chi perde è eliminato; **chi vince resta** (con le risorse e i PV rimasti) e affronta il successivo avversario. Vince la squadra che elimina tutti gli avversari. Doppio KO = entrambi fuori.
- **Tra un duello e l'altro** il vincitore recupera il **20% dei PV mancanti**; Energia e usi dello Speciale **non** si ricaricano (restano per tutta la partita).
- **Round:** un duello dura al massimo **4 round**. Se nessuno va KO, perde chi ha **meno PV assoluti** (a pari PV, chi ha PV massimi inferiori).

## 3. Valori derivati (da statistiche G1.5, formule fisse)
| Valore | Formula |
|---|---|
| PV massimi | 60 + 0,5·Resistenza + 0,4·Potenza |
| Danno base (A) | 12 + 0,38·Potenza |
| Velocità di duello | Velocità + modificatore del kit (es. Galactus −26: mole) |
| Guardia (riduzione) | danno × clamp(0,52 − Resistenza/450; 0,25; 0,50) |
| Scudo di Guardia | 6 + 0,12·Resistenza (+ bonus del kit) |
| Cura (Recupero) | PV max × (0,09 + Versatilità/1500) |
| Energia iniziale | 1 (+1 se Intelletto ≥ 90); max 5; +1 a inizio di ogni round |

## 4. Le cinque azioni (scelte in segreto, risolte insieme)
| Azione | Effetto | Rischio |
|---|---|---|
| **Assalto** | danno A (con modificatori) | Guardia lo riduce; la Schivata riuscita lo annulla e contrattacca (30%); contro Recupero fa ×1,4 e annulla la cura |
| **Guardia** | danno in arrivo ridotto, ottiene Scudo (dura 1 round), +1 Energia | non infligge danno |
| **Schivata** | se *Velocità + 10* ≥ velocità dell'attaccante: annulla il colpo e contrattacca con il 30% del proprio danno; altrimenti subisce 80% | dipende dalla velocità; non evita gli Speciali non schivabili |
| **Recupero** | cura, +2 Energia | se colpito: danno ×1,4, nessuna cura |
| **Speciale** | effetto del kit; costa Energia e un uso | richiede Energia e usi; può essere Sigillato |

## 5. Stati temporanei (durata in round, mostrata sul combattente)
Stordito (Assalto −30%, Schivata fallita) · Esposto (danni subiti +25%) · Rallentato (velocità −25) · Sigillato (niente Speciale) · Furia (danni +25%) · Scudo (valore assorbito, dura 1–2 round). Gli stati applicati in un round decorrono dal successivo.

## 6. Resistenze e vulnerabilità
Ogni attacco ha un **tipo** (fisico, tuono, magia, tecnologia, magnetismo, cosmico, abisso). Ogni combattente ha moltiplicatori coerenti con il personaggio: Hulk resiste al fisico e teme la magia; Magneto resiste a tecnologia e magnetismo; Strange resiste alla magia ma è fragile al fisico; Knull teme il tuono; Galactus resiste a fisico e cosmico ma soffre la tecnologia.

## 7. Scenari con conseguenze strategiche
- **Forgia di Asgard:** fisico +10%, magia +10%, tuono +20%; il Recupero cura il 30% in meno.
- **Wakanda:** tecnologia e magnetismo +15%, cosmico e abisso −15%; gli Scudi valgono +30%.
- **Regno Quantico:** +1 Energia a round a tutti, Recupero dimezzato, Schivata +10.
- **Battleworld:** dal round 2 i frammenti tolgono il 4% dei PV massimi a entrambi (ignorano gli Scudi): premia PV e rigenerazione, accorcia i duelli.

## 8. Sinergie
- **Narrative** (coppie): Ragnarok (Thor+Hulk, +1 Energia), Mentore e allievo (Iron Man+Spider-Man, Scudo 12), Avengers uniti (Cap+Iron Man, +5% danni), Mistica e tuono (Strange+Thor, −10% magia), Sovrani del metallo (Doom+Magneto), Appetito cosmico (Thanos+Galactus, +1 Energia), Chiacchiere in squadra (Deadpool+Spider-Man, +5 velocità).
- **Tattica:** *Squadra completa* — tre ruoli ideali diversi (Avanguardia/Stratega/Ricognitore/Difensore/Specialista) → +1 Energia iniziale a tutti.
Le sinergie sono **visibili in fase di reclutamento** e non dipendono dalla fortuna.

## 9. Kit dei 12 combattenti rappresentativi
(P = passiva, S = Speciale [costo/usi per partita], C = contromossa)
| Combattente (classe, valore) | P | S | C |
|---|---|---|---|
| Spider-Man (B 48) | Senso di ragno: evita il primo Assalto del duello | Ragnatela d'intralcio [1/2]: danno ridotto, Rallenta | Acrobata: dopo una Schivata il contrattacco ignora lo Scudo |
| Hulk (A 75) | Furia crescente: fino a +40% danni con i PV persi | Sfondamento [2/1]: non schivabile, ignora 60% Guardia, Stordisce | Muro di rabbia: Furia alla prima volta che subisce uno Speciale |
| Iron Man (A 60) | Armatura adattiva: −20% sul tipo già subìto | Raggio repulsore [2/2]: non schivabile, Espone | Scansione: Scudo al primo Speciale nemico |
| Thor (S 83) | Tuono di Asgard: 2° Assalto consecutivo +20% | Mjolnir scatenato [3/1]: ×1,6, Stordisce | Martello di ritorno: colpisce al 40% anche se schivato |
| Captain America (C 36) | Comando sul campo: Guardia migliore, +1 Energia | Scudo lanciato [2/2]: spezza lo Scudo nemico, ne crea uno | Parata di scudo: restituisce 30% parando |
| Doctor Doom (A 74) | Piano di riserva: <40% PV → Scudo 25 + pulizia stati | Latveria scatenata [3/1]: Sigilla + Espone | Contromisura: Sigilla il primo Speciale nemico |
| Magneto (A 72) | Campo magnetico: resiste a tecnologia/magnetismo, Guardia+ | Tempesta magnetica [2/2]: ignora 30% Guardia, Rallenta | Piega il metallo: ignora 40% della Guardia |
| Doctor Strange (S 82) | Manipolazione temporale: dimezza un colpo >20% PV max (1×) | Occhio di Agamotto [2/1]: Sigilla + Espone, +1 Energia | Scudo mistico: dimezza il primo Speciale nemico |
| Thanos (S 88) | Volontà del Titano: +15% contro <50% PV | Lo Schiocco [3/1]: esecuzione sotto il 35% PV | Il fato è inevitabile: sopravvive a un colpo letale (1×/partita) |
| Knull (S+ 96) | Dominio dei simbionti: recupera 25% del danno | Abisso [3/1]: Sigilla, Rallenta, −2 Energia | Oscurità: la prima Schivata contro di lui fallisce |
| Galactus (S+ 99) | Fame cosmica: lento, +1 Energia nei round pari | Banchetto [2/1]: non schivabile, cura 100% del danno | Divoratore: +1 Energia e cura sul primo Speciale nemico |
| Deadpool (B 46) | Rigenerazione: +4% PV a inizio round | Colpo di scena [1/3]: ruba 1 Energia, pulisce stati | Quarta parete: il primo Speciale nemico non applica stati |

## 10. CPU (tre livelli, nessun vantaggio nascosto)
- **Recluta:** euristica semplice (PV bassi → Recupero, Speciale a caso).
- **Stratega:** matrice dei risultati (le 5 azioni proprie × le azioni legali dell'avversario) valutata sulla risoluzione reale del motore; modello dell'avversario dalle sue scelte nel duello; considera Energia, usi, stati e Scudi.
- **Maestro:** come Stratega a due round di profondità, con strategia mista di equilibrio (gioco fittizio) per non essere prevedibile; **ordina lo schieramento** simulando i 36 incroci di ordini e scegliendo il migliore nel caso peggiore; seleziona la squadra entro il budget valutando sinergie e composizione.
La CPU vede solo ciò che vede il giocatore (stato pubblico + storia delle scelte).

## 11. Compatibilità, salvataggi, versioni
- `rules` = **4** identifica lo Scontro tattico; **3** (Power System G1.5) e 1–2 restano giocabili e invariate. Il motore tattico è un modulo separato: non tocca il motore classico.
- Carriera G1.4 (`tva-draft-career-v1`), tornei, classifiche e salvataggi: **solo lettura/accodamento** con campo `rules` (le partite classiche e tattiche non si mescolano nelle statistiche; i risultati tattici hanno un registro separato). Nessuna chiave rinominata, nessun dato riscritto.
- Nessuna variazione di XP, PC, Tessera, Missioni ed Evolution.

## 12. Estensione ai 120 (fase 2, solo dopo approvazione)
I 13 tipi di abilità G1.5 (counter, pressure, disrupt, rally, feint, finisher, shield, adapt, opener, evade, guard, recharge, maneuver) diventano **13 archetipi di kit** (passiva + Speciale + contromossa-tipo). Ogni combattente riceve l'archetipo del proprio tipo, i tag e le resistenze da **fonte dichiarata** (potere/universo/ruolo dal registro roster) e un **override manuale** per i personaggi iconici. **Oggi solo i 12 pilota hanno un kit scritto a mano; gli altri 108 NON sono ancora caratterizzati** (resta il lavoro della fase 2).

## 13. Limiti noti del prototipo
- Bilanciamento misurato con la CPU Stratega su 84–97 squadre legali; win-rate per combattente 39–59%; Strange e Deadpool restano sotto il 50% (ruoli di controllo: la CPU li usa meno bene di un umano). Da ritarare con dati di gioco reali.
- Le animazioni/effetti sono grafici di presentazione; il motore non dipende da essi.
- Nessun test su Safari/iPad reale (solo Chromium emulato).

---
## Revisione 4.0 → G1.6.1 (24/12/2026)
Regole `4.0-tattico` invariate nei principi; correzioni: (1) spareggio a fine duello = PV% → PV assoluti → **pareggio** (nessun vantaggio di lato); (2) bonus di sinergia ricalcolati ad ogni duello (velocità) e dati una sola volta (Energia iniziale); (3) `resolve` rifiuta le azioni illegali senza modificare lo stato; (4) Armatura adattiva: −20% una sola volta come resistenza di tipo; (5) opzioni di partita `en: persist|reset`, `free` (sostituzione libera del perdente); (6) API: `forecast`, `summary`, `needsPick`, `cpuReplace`; (7) CPU: Recluta, Agente (1 round), Stratega (2 round + miscela). Dettagli e simulazioni: `G161_REPORT.md`.

---
## Revisione 4.0.2 → G1.6.2 (24/12/2026)
Regole `4.0-tattico` (revisione 4.0.2). **Risoluzione a fasi** dopo il danno simultaneo: F1 danni · F2 stati/risorse delle speciali (delta di Energia, cure, flag di purga raccolti) · F3 reazioni · F4 risorse (cure per combattente in ordine fisso; Energia = somma dei delta, limitata una sola volta a 0…5) · F5 purghe e trigger (Armatura adattiva, Piano di riserva, purga applicata DOPO tutti gli stati del round). Conseguenza dichiarata: la purga di Deadpool e il Piano di riserva di Doom ripuliscono anche gli stati applicati nello stesso round. Nessun effetto dipende dal lato elaborato per primo (0/14.400 combinazioni e 0/6.000 sequenze asimmetriche).
**Durata**: 6 round predefiniti, 4 selezionabili (`rounds`); l'esito distingue KO da eliminazione ai punti (`byPoints`). **Galactus**: passiva «Fame di mondi» (−26 Velocità; +1 Energia nei round pari; danno +8% per round del duello fino a +32%; gli stati su di lui durano 1 round in meno) e speciale «Banchetto di mondi» (costo 3, 1 uso, danno cosmico 1,1 con penetrazione 0,5, drena 0,5 e −1 Energia al bersaglio, non schivabile). **Squadra completa**: +1 Energia una volta e Scudo 8 a inizio di ogni duello. **Anteprima**: `forecast` ricava danni effettivi, cure, assorbito, stati ed esito (KO / ai punti / parità) dagli eventi; `advise` offre una valutazione indicativa (0–100) per la modalità Assistita. **CPU**: Recluta euristica leggendo solo lo stato e le azioni passate; `cpuPickTeam` con costo limitato (rosa ristretta, riferimenti che si riducono con n).

---
## Revisione 4.0.2 → G1.7 (24/12/2026) — motore 4.1.0, roster completo
**Roster**: tutti i 120 combattenti hanno kit completo (passiva, Speciale, contromossa, tipo di danno, resistenze/vulnerabilità motivate, ruolo tattico, strategia consigliata, sinergie narrative). I 12 kit pilota sono invariati; i 108 nuovi sono dati (`tools/g17/kits_*.py` → `docs/arcade/g16/data/kits120.json`) e il testo delle regole è GENERATO dai parametri (`tools/g17/dsl.py`), così descrizione e meccanica non possono divergere. Gli archetipi (passive generiche parametriche `g_regen, g_rage, g_chain, g_hunter, g_opener, g_leech, g_charge, g_armor, g_fortify, g_stand, g_immune, g_guard, g_pierce, g_dodge, g_battery, g_hit, g_ender`; contromosse `g_riposte, g_parry, g_ward, g_punish, g_aegis, g_enrage, g_siphon, g_retaliate, g_brace, g_survive`) sono una struttura tecnica riusabile: ogni combattente ha parametri, Speciale, tipo di danno e profilo propri, non un nome diverso su una regola uguale.
**Nuovi elementi del motore**: stati `ardente` (5% PV massimi a inizio round, ignora lo scudo) e `indebolito` (−20% danno inflitto); tipi di danno energia/fuoco/gelo/psichico/elettrico/veleno/sonico (nessun modificatore di scenario nuovo); operazione di Speciale `heal`; `teamInfo` limita le sinergie a 2 per squadra e segnala i duplicati (personaggio + sua trasformazione o stessa base): vietati in `legalTeams`, `randomTeam`, `cpuPickTeam`; `loadKits` carica kit/dossier/sinergie/aggiustamenti di costo in modo idempotente.
**Costi**: classe G1.5 (D1·C2·B3·A4·S6·S+8) con aggiustamenti dichiarati in `tools/g17/costadj.json` (33 su 120; SOLO costi, mai statistiche), calibrati sulle simulazioni (`tools/g17_sim.js`): esempi Annihilus +2, Captain Marvel +1, Legion −2, Domino −1. Le trasformazioni (Rune King Thor, Phoenix, Zarathos) costano 8 e non stanno nella squadra del personaggio base.
**Archivio**: `tva-draft-tattico-v4` (`rules 4`, versione 1): ultima squadra/impostazioni, statistiche (partite, esiti, duelli, KO, per combattente e per scenario), storico (50), Coppa tattica (3 incontri consecutivi, riprendibile). Non legge né scrive `tva-draft-save-v1/v2`, `tva-draft-tactical-v1`, `tva-draft-career-v1`. Archivio corrotto → copia dell'originale in `…-corrupt` e partenza pulita; versione futura → sola lettura. Incluso nel backup Arcade (forma validata). Nessun XP, PC o ricompensa.
