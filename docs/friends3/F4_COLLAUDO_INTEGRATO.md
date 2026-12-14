# F4 — Collaudo integrato: i 22 percorsi (esiti onesti)

Ambiente di tutte le prove automatiche: **Chromium emulato + SDK Firebase finto** (`tests/f2_fake_firebase.js`), dati sintetici, partenza dalla Home reale dove indicato; le regole Firebase non sono applicate dal finto (solo emulate in poche condizioni). **Nessun percorso è stato provato su Safari/iPad reali o su Firebase TEST reale da Claude.** «Coperto» = verificato dal test indicato in quell'ambiente.

| # | Percorso | Esito | Prova |
|---|---|---|---|
| 1 | Registrazione / accesso | coperto (SDK finto) | `f1_ui_test` 34 |
| 2 | Verifica e-mail | coperto (SDK finto) | `f1_ui_test` |
| 3 | Collegamento alla Tessera | coperto | `f11_ui_test`, `f4_sync_test` |
| 4 | Creazione Nexus | coperto | `f3_ui_test` (F2-01) |
| 5 | Annullamento senza partner | coperto (regole emulate) | `f3_ui_test` |
| 6 | Invito / ingresso | coperto | `f3_ui_test` |
| 7 | Ritiro / rifiuto richiesta | coperto | `f3_ui_test` |
| 8 | Doppia conferma | coperto | `f3_ui_test` |
| 9 | Condivisione reciproca della Tessera (+ stati, revoca) | coperto | `f4_sync_test` 11, `f11_ui_test` 57 |
| 10 | Chat completa | coperto | `f2_ui_test` 110 |
| 11 | Match Film | coperto | `f3_ui_test` |
| 12 | Serate | coperto | `f3_ui_test` |
| 13 | Duelli differiti | coperto | `f3_ui_test` |
| 14 | Duelli dal vivo | coperto | `f3_ui_test` (A03) |
| 15 | Rankings / affinità | coperto | `f3_ui_test` |
| 16 | Live Room | coperto | `f3_ui_test` |
| 17 | Raccolte / Archivio | coperto + nuovo «Storico classico» | `f3_ui_test`, `f4_ui_test` |
| 18 | Offline / riconnessione | coperto (rete simulata) | `f2_ui_test`, `f3_ui_test`, `f4_sync_test` |
| 19 | Uscita / blocco / riattivazione | coperto | `f3_ui_test` |
| 20 | Backup / ripristino | coperto | `f2_backup_ui_test` 13, `f2_backup_test` 44 |
| 21 | Persistenza dopo chiusura app | parziale (riapertura in sessione e nuovo contesto) | `f13_open_test` 98, `f2_open_test` 31 |
| 22 | Aggiornamento F3B→F4 senza perdita | **non eseguito su dati reali**; nessuna chiave di salvataggio rinominata, regole invariate | verifica da fare (checklist, passo 9) |

Test negativi/concorrenza: scrittura rifiutata (nessuna falsa conferma), ascoltatore negato e riagganciato, annullamento contro invito concorrente, `PERMISSION_DENIED` su Match, rete caduta durante duello, Nexus chiuso/bloccato (ascoltatori staccati). Regressioni: tutte le suite elencate in `F4_REPORT.md` §5 verdi al termine.
