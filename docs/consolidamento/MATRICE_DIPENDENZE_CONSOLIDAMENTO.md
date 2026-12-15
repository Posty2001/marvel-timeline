# MATRICE DIPENDENZE — CP0

| Fase | Dipende da | Sblocca | Raggruppabile con |
|---|---|---|---|
| CP1 Design System | CP0 | CP2–CP10 | — (prima) |
| CP2 Home/navigazione | CP1 | CP5, CP9 (ingressi) | CP9 |
| CP3 Miss Minutes | CP4 (dati coerenti), decisione utente su eccezione al congelamento | — | CP4 |
| CP4 Atlas/DB/Immagini | decisioni D12, D-IR-14…16 | CP3, CP7 | CP3 |
| CP5 Tessera/Atelier | CP1; indagine bug slot | CP10 (identità Friends) | — |
| CP6 Missioni | CP8 (Agente sul Campo), CP1 | — | CP8 |
| CP7 Quiz | CP1, CP4 (link Atlas) | — | — |
| CP8 Arcade | CP1, decisione soglie Agente sul Campo | CP6 | CP6 |
| CP9 Rankings | CP1, CP2 | CP10 | CP2 |
| CP10 Friends | collaudo F4, CP1, CP5, CP9, decisione F3-R3 | CP13 | — |
| CP11 Timeline | CP1, CP4 | — | CP7 |
| CP12 Ottimizzazione/sicurezza | CP2–CP11 (misure finali); SRI/CSP (parte essenziale anticipabile) | CP13 | — |
| CP13 Release consolidata | tutte, collaudo Apple reale, approvazione | produzione | — |

Vincoli d'ordine non negoziabili: 1) collaudo funzionale F4; 2) CP1 prima delle riprogettazioni grafiche; 3) CP5 e CP9 prima di CP10 (identità/affinità); 4) CP8 prima del congelamento di CP6; 5) nessuna pubblicazione senza approvazione; 6) le macro-fasi future (Comics Library, Timeline Immersive, TVA Live completo, Cloud&Data Security residuo, Final Release) restano dopo CP13.
