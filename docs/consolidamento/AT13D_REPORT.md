# AT1.3d — ultima fase di consolidamento dell'Atlante (build `20261225-1202-at13d`)

**Stato:** CANDIDATA AL CONGELAMENTO, in TEST, in attesa di collaudo reale e approvazione dell'utente. NON dichiarata «completata». R-001 APERTA. Nessun deploy, nessun costo, nessuna regola Firebase toccata, nessuna espansione generalizzata.

## Cosa è stato fatto
| Richiesta | Esito |
|---|---|
| Peter Parker Terra-616 / Ultimate Terra-1610 / Insomniac Terra-1048 | Tre identità create da fonti documentate (`data/atlante/espansione/canon/w10_at13d_identita.jsonl`, ID append-only). 616 e 1610: **verificate** (Wikidata + Wikipedia + Marvel Database). 1048: **documentata da fonti secondarie** (Wikipedia + Marvel Database, nessun QID Wikidata confermato; mai XP). Creato anche `uni-earth-1048` (stessa regola). Nessuna apparizione inventata (0 collegate), nessun interprete inventato. Il segnaposto `seg-peter-parker-616` resta (ID non perso); l'hub «Peter Parker / Spider-Man» ora elenca le 8 versioni. |
| Kaine e Ben Reilly | Hub «Scarlet Spider (mantello)» (Ben Reilly 616 + Kaine, persone distinte; la scheda del solo alias `id-scarlet-spider` e il Ben Reilly Noir esclusi con motivo) e hub «Ben Reilly» (616 + Spider-Noir-verse, omonimi non fusi). Ogni dossier porta ora «Apri l'hub». |
| 12 contaminazioni | **7 errori veri → scissioni** (stesso schema Wolverine/Harry/Eddie: ID storico e ritratti restano, `apparizioni_spostate` traccia lo spostamento, nessuna fusione): Hulk 2003 (N°040), Betty Ross MCU (N°049), Bullseye MCU (N°082), Elektra MCU (N°065), Ciclope/Gambit/Magneto/Rogue X-Men '97 (N°131). **5 presenze ospite legittime** NON spostate e dichiarate nel dossier («Presenza ospite»): Professor X e Reed Richards Terra-838 in N°102, Blade/Elektra/Johnny Storm in N°117 (cameo in *Deadpool & Wolverine*). 8 hub di famiglia per navigare tra le versioni. |
| Guardiani | Le 9 apparizioni della squadra vengono ora dall'elenco diretto della voce MCU Wiki della squadra già presente nel database (CC BY-SA 3.0): 058, 059, 084, 089, 104, 105 (dichiarata «in fotografia»), 107, 110, 115 («I Am Groot» abbinato per inizio titolo, dichiarato). Nessuna riga più «dedotta dai membri» (la deduzione resta solo come ripiego nel generatore). |
| Navigazione | Nuovo collegamento dal dossier di ogni membro al proprio hub di famiglia (`a3.js`, additivo); testato hub → identità → hub → varianti → opere. |
| Preservazione | ID storici, ritratti, preferiti, raccolte, XP e salvataggi invariati (test H1/H2); redirect delle pagine storiche identico a HEAD (0 differenze su 304). |

## Limiti dichiarati (non inventati)
- Peter Parker 616/1610/1048 hanno **0 apparizioni collegate**: il database non le documenta come numeri del Nastro; non sono state dedotte.
- Terra-1048 e il suo Peter Parker non hanno un secondo riscontro indipendente: restano «documentata da fonti secondarie».
- Nessun interprete/voce attribuito alle nuove identità scisse (non documentato nelle schede).
- Peter Insomniac/Ultimate: nessun ritratto (resta importazione privata dell'utente).
- Restano non risolti: Ben Reilly/Kaine Terra-1610 (solo in staging), hub Kaine, scissione Wolverine hub (preesistente).

## Verifiche
Vedi la tabella nel messaggio finale e `/tmp` log delle guardie. Test nuovo: `python3 tests/at13d_test.py` (Chromium emulato, dati reali; NON Safari/iPad reali, NON due account, NON locandine TMDB reali). `tests/at13c_test.py` A6 riallineato (le sole violazioni residue sono le 5 ospiti dichiarate).

## File modificati
`tools/atlante_identita.py`, `tools/atlante_a3.py` (AT13C_PREF), `tools/at13_applica.py` (`dirette`, `ospite`), `data/atlante/at13/overlay.json`, `atlante2/a3.js` (riga «Presenza ospite», link identità→hub), dati generati (`identita.json`, `relazioni.json`, `atlante2/data/**`, `at13.json`, registro ID +12, archivio Miss Minutes), `tests/at13d_test.py`, `tests/at13c_test.py`, tag build (3 luoghi).

## Esiti dei test (eseguiti, Chromium emulato / simulatore)
- T0 79/0 + censimento OK · f13 98/0 · d 70/70 · d3 114/114 · d4 110/110 · a3_unif 61/61 · at11 27/27 · at12 31/31 · at13 68/68 · at13b 24/24 · at13c 39/39 · **at13d 47/47** · g110_map 14/0 · db_ui · q2_freeze · a5 46/46 · e3_palette · f_arcade_csp (0 violazioni) · release_packaging 21/21 · `db_ricostruisci`, `atlante_a3`, `atlante_identita`, `at13_applica` `--verifica` OK.
- **a7 109/110**: l'unico FAIL è «nessun long task > 700 ms» (764 e 1075 ms nelle due esecuzioni). Riprodotto IDENTICO (109/110) sul commit precedente (AT1.3c) nella stessa sandbox: sensibile al carico, NON causato da AT1.3d; non dichiarato risolto.
- Aspettative dei test aggiornate per cambiamenti legittimi e dichiarati: Osservatorio 79→80 nodi (nuovo universo documentato Terra-1048; d, d3), identità canoniche 1981→1983 (at11), Guardiani «fonte diretta» oltre a «dedotta» (at13c), at13c A6 = le sole 5 ospiti.

## Note di integrità
- `id-peter-parker-earth-616` e il preesistente `id-spider-man-earth-616` condividono il QID Wikidata Q79037 (stesso personaggio / mantello): NON fusi (regola «nessuna fusione solo per QID»), entrambi mantenuti; nessun ID del runtime perso (confronto HEAD vs ora: 0 ID persi, +4 nuovi).
- Verifiche NON eseguite: Safari/iPad reali, due account, locandine TMDB reali (403 in sandbox).
