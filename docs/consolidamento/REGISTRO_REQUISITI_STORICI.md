# REGISTRO REQUISITI STORICI — CP0 (15/12/2026)

Fonte: MASTER_ROADMAP (13 macro-fasi), CLAUDE.md, registri di fase, decisioni approvate. Stati: **PRO** Progettato · **IMP** Implementato · **COL** Collaudato · **APP** Approvato · **PUB** Pubblicato · **PAR** Parzialmente implementato · **MAN** Mancante · **REV** Da revisionare · **SOS** Sospeso per decisione esplicita. Regola: «funziona» ≠ «completato». **Nessun requisito è stato cancellato o ridotto.** Pubblicato = in produzione: la produzione è congelata, quindi nessuna voce nuova è PUB (le voci storiche di main restano tali). «COL» indica collaudo reale dell'utente solo dove la fonte lo riporta; i test emulati NON valgono COL.

## Macro-fase 01 Miss Minutes
| Requisito | Stato | Note/fonte |
|---|---|---|
| 1.0 (mm6) | APP, congelata | commit 8330576 |
| 2.0 fasi a–C.1, mm2e.2 quote | IMP; sviluppo chiuso 27/11 | verifiche in sospeso |
| Valutazione ≥50/81 domande reali | PAR | strumenti pronti, risposte reali non raccolte |
| Archivio TMDB v2 | PAR | 136/138 (077, 125 mancanti) |
| Streaming/pacer, quote 429 | IMP/COL parziale | gateway da ridistribuire dall'utente |
| Grounding Gemini | SOS | solo con conferma fatturazione disattivata |
| Collegamento a scheda Atlas (`atl:`) | IMP minima | A6 |

## 02 Atlante 2.0 / TVA Atlas
| A0–A7 | APP, congelato a70 | verifiche Apple reali non bloccanti in sospeso |
| Nexus/Percorsi/Confronti | APP | |
| Ritratti pilota/engine | PAR | compilazione ritratti aperta; 120 bozze 0/120 diritti verificati |
| XP A5 | APP | regole invariate |
| Obiettivo storico 500 relazioni | REV | sostituito da obiettivo 10.000+ (correzione 28/11) |

## 03 Database Expansion
| W0–W9, canon 6.599 | APP, congelata db9 | |
| Personaggi 1.000+ | IMP (1.958) | obiettivo raggiunto |
| Artefatti/armi 200+ | IMP (392) | |
| Varianti 300+ | PAR | 0 verificate, 171 doc. fonte singola, 2.691 in staging (D12) |
| Universi 100+ | PAR | 43 |
| Relazioni narrative 10.000+ | PAR | 8.372 documentate, 993 verificate |
| Comic Vine/Marvel API | SOS | termini/autorizzazioni da ottenere |
| Livello A completo, Comics Library | MAN | macro-fase 08 |

## 04 Tessera TVA 3.0
| T0–T9.1, 5 sezioni, 12 sfondi | APP, congelata t91img | |
| Livelli indipendenti compatibili (CP0) | MAN/REV | requisito nuovo CP5 |
| Bug sovrapposizione slot Tessera/Stile | REV priorità | causa non accertata (09/12) |
| Condizioni sblocco 8 sfondi | APP | retroattivi, nessun XP |

## 05 Missioni/Evolution 2.0
| M0–M5.2b | APP, congelata m52b | M0/M1/M2: integrità dati reali non confermata |
| Obiettivi personali | MAN | serve specifica, non inventare |
| Soglie «Agente sul Campo» | REV | dipendono da Arcade (D-ARC-1) |
| Contatore Stagioni | APP (fonte v2) | |
| Mission integrata in Centrale | APP | |

## 06 Quiz Marvel
| Q0–Q7, Ruota (D11 definitiva) | APP con riserve, congelato q7dp | collaudo Apple reale non eseguito |
| Obiettivo storico 5.000+ domande | REV | superato da D1: 3.100+ domande editoriali (4.791 IMP), 5.000+ concetti (5.031 IMP), 500+ profili (557 IMP), 10.000+ fatti verificati (0 — obiettivo PERMANENTE) |
| Fatti verificati 10.000+ | PAR (0) | crescita incrementale (`quiz_q2_cert_incrementale.py`) |
| Manutenzione Q2/Q3 A1–A5, M1–M5 | MAN (registrate) | |
| Spoiler profili Q2, collegamento domanda→episodio | MAN | |
| Chiavi `qp:` crescita, `er:/qa:` non monotoni | REV | limiti dichiarati |

## 07 Friends 3.0
| F0 regole 49/49 | COL ufficiale (riferito dall'utente) | |
| F1–F3B | IMP; F3B 88/88 ufficiale | collaudo reale due account non eseguito |
| F4 Final Polish | IMP in TEST | in attesa di collaudo e approvazione |
| Identità digitale unica | IMP (sola lettura Tessera) | vincolante |
| Privacy ascoltatori dopo blocco/revoca | REV P0 | requisito obbligatorio di sicurezza |
| F3-R3 pulizia `rt` | PRO | richiede modifica regole + collaudo |
| Revisione grafica per schermata (Chat/Attività/Rankings/Archivio) | MAN | CP10 |
| Squadre Marvel, Arena 2.0 | cancellate | non reinserire |

## 08 TVA Comics Library — MAN (non avviata, Comic Vine solo piano gratuito) 
## 09 Timeline Immersive — MAN (+ Road to Doomsday tre livelli: PRO/MAN)
## 10 TVA Live Completamento — PAR (feed esistente; completamento MAN)
## 11 Rifinitura globale e pubblicazione
| Lista di rifinitura globale | PRO (questo CP0) | |
| Firebase SRI/F-A2, CSP | MAN | essenziale per release consolidata |
| Test iPhone/iPad reali | MAN | a cura dell'utente |
| Pubblicazione produzione | SOS | solo con approvazione esplicita |
| Cloud & Data Security residuali | PAR | |

## 12 TVA Arcade e Rankings
| D-ARC-1 (3 giochi) | PRO (decisa) / MAN (implementazione) | UI/SW/allowlist non allineati |
| Redesign Arcade | MAN | |
| Redesign Rankings | MAN | motore non riscritto |
| Image Resolver / Portrait Bulk Import | PRO/SOS | D-IR-14…16 aperte |
| Tessera/Stile priorità | REV | vedi 04 |

## 13 Final Release — MAN (dopo consolidamento e approvazione).

## Requisiti trasversali storici (sempre validi)
Branch solo `test/tva-archives`; `main` congelato; costo ≤ 1 €/mese; nessuna perdita dati personali; niente dati personali all'AI online; ID/chiavi immutabili; «Funzionalità cancellate» non reinserite; documentata ≠ verificata; nessun «completata» senza approvazione.


## ERRATA CP0.1 — conteggi effettivi (build `20261214-2230-f4`; fonte `CENSIMENTO_DATABASE_F4.md`; metodo: lettura dei file distribuiti + `tools/db_conteggi.py`)
| Obiettivo storico | Consultabile oggi (UI) | Canon | Verificato | Stato |
|---|---|---|---|---|
| Personaggi 1.000+ | **2.171** (identità+varianti+cosmiche) | 1.976 identità (2.147 con varianti) | 6.588 voci canon verificate (non per sola categoria) | IMP (raggiunto, soglia superata) |
| Varianti 300+ | 171 (+3 storiche) | 171 | **0** (tutte «fonte singola»); 2.520 in staging | PAR |
| Artefatti/armi 200+ | 396 | 392 | verificati (livello B/C) | IMP |
| Universi/dimensioni 100+ | **79** (27 storici + 52 db) | 77 (43 verif. + 34 fonte singola) | 43 | PAR (79/100+; dimensioni/realtà alternative non contate a parte); 4.088 universi in staging |
| Relazioni narrative 10.000+ | — | **8.372 documentate** | **993** | PAR |
La riga «Universi 100+ → 43» del registro CP0 è sostituita dai valori sopra (non cancellata: vedi errata).

## Mappa numerazione (vedi `MATRICE_CORRISPONDENZA_MACROFASI.md`)
Le sezioni «Macro-fase NN» di questo registro seguono la **tabella storica 01–12**; la corrispondenza con le 13 macro-fasi ufficiali è nella matrice. Nessun requisito è stato rinumerato o perso.
