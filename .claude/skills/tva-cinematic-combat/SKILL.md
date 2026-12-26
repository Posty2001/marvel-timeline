---
name: tva-cinematic-combat
description: Progetta regia, feedback e animazioni del combattimento, esclusivamente come livello di presentazione.
---

# Regia combattimento
Leggere contratto eventi del motore 4.2 e implementare una presentazione puramente derivata dagli eventi. Non scrivere in stato di combattimento, RNG, PV, turni o archivio; non sostituire combat12.js, recruit12.js o store42.js.
## Grammatica visiva
- VS: breve passaggio di presentazione, nomi/ruoli leggibili, pulsante salta. Il primo input è disponibile al termine o subito se saltata.
- Attacco: impulso direzionale e numero del danno effettivo; scudo/assorbimento mostrati separatamente. Difesa: anello o lastra luminosa. Controllo: motivo grafico e stato applicato solo se registrato. Carica: risalto energia realmente guadagnata.
- Suprema: breve sequenza determinata dal tipo di danno e dal kit esistente; nessun nuovo potere o valore. Per eventi simultanei, mantenere attribuzione individuale corretta.
- K.O.: transizione al nuovo combattente solo dopo evento effettivo; nessun K.O. inventato da un semplice calo PV.
- Fondali: quattro scenari esistenti, con luce/profondità procedurale originale; no copie riconoscibili di ambientazioni o asset di videogiochi proprietari.
- Finale: risalto del verdetto, MVP con formula già implementata e momenti decisivi dal log. Non duplicare premi.
## Budget proposto
Entrata/VS massimo ~1 s, effetti ordinari ~250–500 ms, Suprema ~1,2 s e K.O. ~600 ms; tutti saltabilI. Usare transform/opacity, evitare filtri pesanti a tutto schermo e continui layout. Sospendere animazioni quando tab nascosto. Nessun lampeggio rapido, né shake obbligatorio. prefers-reduced-motion e controlli esistenti rispettati; nessuna animazione impedisce ripresa o doppio clic.
## Test
Visualizzare almeno VS, danno, scudo, Controllo, Carica, Suprema, KO, finale; acquisire foto di ogni stato non solo schermate fortunate. Verificare scena simultanea e modalità ridotta. Confermare equivalenza degli esiti con presentazione attiva e disattivata.
