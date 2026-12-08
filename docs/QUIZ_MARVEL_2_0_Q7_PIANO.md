# Quiz Marvel 2.0 — Q7 «Design, Hub e iPad» · PIANO UNICO (08/12/2026)

**Stato: SOLO PROGETTAZIONE. Nessun codice dell'app è stato modificato.** Checkpoint `e0c5692` (build `20261208-1430-q6f`), branch `test/tva-archives`, solo TEST, produzione congelata, 0 €/mese. Q6 chiusa operativamente dall'utente (audit tecnico favorevole). Prima dell'implementazione l'utente approva **la direzione artistica e le anteprime delle schermate principali** (preparate da ChatGPT sulle schermate reali in `docs/quiz2/q7/attuale/`; brief in Appendice A). Q7 si concluderà con un unico macro-intervento, un audit indipendente e il collaudo finale dell'intero Quiz Marvel 2.0. Non dichiarare «completata».

---

## 1. Requisiti originali recuperati

Fonti: `QUIZ_MARVEL_2_0_Q0_PROGETTO.md` (D10, D11–D12, R05, R21, R23, §6, §7, §12), `MASTER_ROADMAP.md`, `CLAUDE.md`, richiesta Q7 dell'utente (08/12) e decisioni Q1–Q6.

| ID | Requisito | Origine | Esito atteso in Q7 |
|---|---|---|---|
| Q7-R1 | Hub a **4 sezioni: Gioca, Campagna, Collezione, Statistiche**; **Regole accessibili da Impostazioni e dalle singole modalità**, non come sezione/scheda nascosta | D10, R21 | oggi 5 tab (c'è «Regole»): ristrutturare |
| Q7-R2 | iPad a **due pannelli** (elenco a sinistra, dettaglio a destra) ≥768×600, come Missioni M2 | R21, Q0 §6 | oggi colonna unica centrata |
| Q7-R3 | **Tema chiaro e scuro** (token a due set, `prefers-color-scheme` + preferenza app `marvel-skin-v2-dark`) | R23, Q0 §6 | oggi solo scuro marrone |
| Q7-R4 | **Coerenza cromatica M5.2** (base antracite `--c5-*`, bronzo/oro/ambra solo come accenti; niente marroni propri dei moduli) | D11–D12, DS M5.2 | oggi `#100e0b/#221d17` + arancio `#e8742c` |
| Q7-R5 | **Ruota del Multiverso: riferimento estetico DEFINITIVO** (grafica, colori, simboli, animazioni, effetti sonori, meccaniche); solo ritocchi marginali preventivamente approvati | D11 modificata 04/12, R05, R20 | invariata; nessun rivestimento nuovo |
| Q7-R6 | Ambientazioni dei **9 mondi** originali (gradienti + emblemi vettoriali), nessuna locandina/immagine protetta | Q0 §6 | identità distinguibili |
| Q7-R7 | Celebrazioni (livello, prova, grado) brevi, `transform/opacity`, pausa fuori schermo, statiche con reduced-motion | Q0 §6, DS motion | |
| Q7-R8 | Qualità ≥ 9/10 sulla **rubrica a 10 criteri** (giudizio finale dell'utente), contrasto AA, offline a freddo | R23, Q0 §12 | |
| Q7-R9 | Titoli di prestigio coordinati con i ranghi Tessera, nessuna collisione di nome | R25, D6 | già verificato in Q6; da non rompere |
| Q7-R10 | Presentare 8 gradi, 60 trofei, Maestria, registro errori, ricompense ricostruite senza cambiare l'economia Q6 | richiesta Q7 §5 | solo presentazione |
| Q7-R11 | Nessuna perdita di funzionalità/informazioni; nessuna regola, PC, XP, catalogo Q2, nucleo protetto modificato | richiesta Q7 §1, §9 | guardie |
| Q7-R12 | Offline, nessuna dipendenza esterna obbligatoria, nessun costo; CSS/SVG/risorse locali | richiesta Q7 §7 | |
| Q7-R13 | Arena 2.0 e Squadre Marvel **escluse** | CLAUDE.md | |
| Q7-R14 | Riga additiva di bootstrap lazy in `quiz/index.html`; modulo nuovo lazy (`quiz2/ui*.js/.css`) | Q0 §4 | strangler: la UI attuale resta fallback |

Vincoli ereditati (non modificabili in Q7): economia PC e soglie 0/150/375/750/1.275/2.250/3.750/6.000; B04 «Serie Inarrestabile»; D4 (idoneità Missione Quiz); D8 (spoiler a tre livelli); Campagna 90 (53 legacy + 37 nuovi, regole stelle); Prove Supreme (soglia 70, medaglie 70/85/95, Leggenda); catalogo Q2 congelato (4.791 domande); `quiz2/core.js` e `missioni2/core.js`.

---

## 2. Censimento delle schermate attuali

Router reale (`render()` in `quiz/index.html`): `home, cats, setup, play, result, stats, coll, rules, duel, camp, carriera, world, bossintro, finale` + overlay (pausa, conferme, scheda livello/prova) + Ruota dentro `play`. Tab inferiori: **Gioca · Campagna · Collezione · Statistiche · Regole** (5). Screenshot in `docs/quiz2/q7/attuale/<viewport>__<NN_schermata>.jpg` (Chromium **emulato**, dati sintetici; `tools/q7_capture.py` li rigenera).

| # | Schermata attuale (id router) | Contenuto reale | Schermata Q7 corrispondente | Screenshot |
|---|---|---|---|---|
| 01 | Hub (`home`) | barra titolo/serie/sigilli/audio; titolo «Varco del Multiverso»; orbita animata; CTA Ruota; riprendi partita; 4 tessere (Campagna, Giornaliera, Duello CPU, Missione Quiz); 5 modalità (Sfida, Misto, Categoria, Allenamento, Codice) + 3 Q3 (Rapida, Ascesa, Sopravvivenza) | Hub Quiz Marvel | `01_hub` |
| 02 | Categorie (`cats`) | griglia 8 categorie con % e icone SVG | Partita per categoria | `02_categorie` |
| 03–09 | Impostazione (`setup`) per Sfida, Ruota, Allenamento, Rapida, Ascesa, Sopravvivenza, Duello CPU | lunghezza, difficoltà, categorie, formato/tipo (Q3), capienza dichiarata, «Inizia» | Partita rapida · Allenamento 2.0 · Ascesa · Ruota · Sopravvivenza · Duelli CPU | `03`…`09` |
| 10 | Campagna (`camp`) | 9 mondi, stelle totali, sblocchi | Campagna 90 | `10_campagna` |
| 11–12 | Mondo (`world`) | mappa a nodi: principali, facoltativi (+), segreti (S), boss; scheda livello/prova; stelle | Mondo | `11`, `12` |
| 13 | Introduzione Prova (`bossintro`) | tipo, tre atti, record, tentativi | Prove Supreme | `13_prova_suprema_intro` |
| — | Prova in corso (`play` mode boss) / `finale` | atti, cronometro, medaglie | Prove Supreme (atti/risultati) | (stato dinamico, v. Appendice A) |
| 18 | Domanda (`play`) | pausa, progressi, categoria·difficoltà, combo, vite/cronometro (per modalità), quesito, opzioni, aiuti (50/50, cambia) | Schermata domanda (12 formati Q3) | `18_domanda` |
| 19 | Risultati (`result`) | titolo esito, punti, stelle/medaglie, errori da rivedere, ricompense | Schermata risultati | `19_risultati` |
| 20 | Ruota (in `play`) | SVG 24 lampadine, puntatore, eventi ×2/50-50 | **invariata** (D11) | `20_ruota` |
| 14 | Statistiche (`stats`) | ingresso Carriera, numeri, per categoria/difficoltà/formato/modalità, **audio, movimento ridotto, filtro spoiler (Q3), segnalazioni, reset** | Statistiche + Preferenze | `14_statistiche` |
| 15 | La mia Carriera (`carriera`, lazy) | grado/PC, requisiti Onnisciente (11), origine PC, Maestria 8 categorie, 60 trofei, registro errori, statistiche personali | Carriera · Maestria · Registro errori · Sala dei 60 trofei · 8 gradi | `15_carriera` |
| 16 | Collezione (`coll`) | 17 achievement + titoli equipaggiabili, sigilli | Collezione | `16_collezione` |
| 17 | Regole (`rules`) | 5 schede (punti/combo, Missione, Campagna e Prove, categorie/canone, offline e dati) | Regole (da Impostazioni e dalle modalità) | `17_regole` |
| — | Duello (`duel`) | codice Friends, `legacyDuel` | Duelli (preservati) | — |
| — | Sfida giornaliera | tessera hub → `startDaily` (5 domande, sigillo) | Sfida giornaliera | `01_hub` |

Non esiste oggi: presentazione degli 8 gradi (solo grado corrente + prossimo), vista dedicata ai trofei per categoria, schermata Preferenze separata.

---

## 3. Criticità dell'interfaccia (osservate su screenshot e codice)

| # | Criticità | Evidenza | Priorità |
|---|---|---|---|
| C1 | **Emoji come icone** (⚔ 🎲 🗂 🧪 ⚑ ⚡ 🧗 ♥ 🔊/🔇 🏅 🔒) in hub, titolo, collezione, audio | `modeBtn()`, `home()`, `coll()` | alta |
| C2 | Palette **marrone/arancio** (`#100e0b`, `#221d17`, `#e8742c`) ≠ riferimento M5.2 antracite; CTA arancio a gradiente molto dominante | `:root` di `quiz/index.html`, `01_hub` | alta |
| C3 | **Nessun tema chiaro**, nessuna `prefers-color-scheme` | Q0 C11 | alta |
| C4 | **iPad = colonna unica** centrata (~740 px) con nav in basso: grandi vuoti laterali, nessuna vista elenco+dettaglio | `ipad_orizz__15_carriera` | alta |
| C5 | Hub: dieci modalità distribuite in tre righe di chip senza gerarchia (Sfida/Misto/Categoria/Allenamento/Codice + Rapida/Ascesa/Sopravvivenza) e 4 tessere con pari peso; la Ruota usa un solo CTA gigante | `01_hub` | alta |
| C6 | **5 tab con «Regole»** (D10: 4 sezioni, regole da Impostazioni/modalità); Preferenze, audio, movimento e **filtro spoiler sepolti in Statistiche** | `TAB`, `stats()` | alta |
| C7 | Carriera = **una pagina lunghissima** (grado, 11 requisiti, origine PC, Maestria, 60 trofei, errori): i 60 trofei sono un elenco, nessun sistema iconografico, nessuna presentazione degli 8 gradi | `15_carriera` | alta |
| C8 | Mondi della Campagna distinti quasi solo dal colore di accento; mappa con etichette troncate («Colpo di …») e scheda fissa sovrapposta ai nodi | `11_mondo_mcu` | media |
| C9 | Schermata domanda: gerarchia piatta (chip categoria, contatore, combo, vite su righe diverse), aiuti poco evidenti, nessuna distinzione visiva per i 12 formati | `18_domanda` | media |
| C10 | Componenti ripetuti senza identità (stessa card per statistiche, regole, impostazioni) | `14`, `17` | media |
| C11 | Titoli «Georgia/Spectral» + kicker monospaziato coerenti con TVA, ma corpo `system-ui` e scale tipografiche non definite | CSS | bassa |
| C12 | Tap target e overflow: da misurare con `visual_check.py` (320 px) prima di implementare | — | da misurare |
| C13 | Accessibilità: opzioni A–D già con ruolo/etichette; da verificare contrasto AA su accenti arancio e tema chiaro nuovo | — | da misurare |

Punti di forza **da conservare**: Ruota (D11), serif per i titoli, kicker monospaziato, sistema A–D delle opzioni, orbita dell'hub come firma, mappa a nodi della Campagna, regole trasparenti, `data-rm` per movimento ridotto, spoiler a tre livelli.

---

## 4. Design system proposto («Varco TVA»)

**Principio:** non una nuova direzione artistica, ma l'applicazione al Quiz del **TVA Design System** e della **coerenza M5.2**, con un'identità propria: *«terminale d'archivio retrofuturista»* (kicker monospaziati, filetti e tacche da strumentazione TVA, numerazione da schedario) + *«locandina cinematografica»* (titoli serif a tutta larghezza, vignettature, un colore d'ambientazione per mondo) + *«interfaccia di gioco moderna»* (feedback immediato, stati chiari, tasti grandi, progressione leggibile).

### 4.1 Token (additivi, prefisso `--qv-*`, mappati su `--c5-*`)
| Token | Scuro | Chiaro |
|---|---|---|
| `--qv-bg` / `-s1` / `-s2` | `#101014` / `#16161c` / `#1d1d25` | `#efe4c9` / carta tenue / carta densa |
| `--qv-ink` / `-mute` | `#F2E8D8` / avorio 62 % | `#241d14` / `#5b4e3a` |
| `--qv-gold` | `#E3C79B` | `#6b4226` |
| `--qv-amb` (azione primaria) | `#F59A23` ma **solo** su CTA/stati; primari = oro piatto `#D2B184` con testo `#1a120c` come M5.2 | `#923f08` |
| `--qv-ok` / `-bad` | `#59c98b` / `#ffb4a6` (testo) | `#2e7a52` / `#9c3b2e` |
| Colori categoria (8) | quelli esistenti della Ruota **invariati** (usati per chip, bordi, mondi) | scuriti per AA |
Nessun colore fuori da `palette.json`; ogni coppia testo/sfondo misurata (script contrasto stile `m52_contrasto.py`) — soglia AA 4,5:1.

### 4.2 Tipografia
Stack **invariato e locale** (nessun nuovo font esterno): titoli `Georgia,'Spectral',serif`; corpo `system-ui`; kicker/dati `ui-monospace`. Scala fissata: 11 (kicker) · 13 · 15 (corpo) · 17 · 22 · 28 · 36 (titoli d'ambientazione). Cifre tabulari per PC, punteggi, timer. Interlinea 1,45; righe < 65 caratteri; `text-wrap: balance` sui titoli.

### 4.3 Spazio, raggi, ombre, profondità
Griglia 4 px; spaziature 4/8/12/16/24/32/48; raggi 10 (chip) · 14 (card, come oggi) · 20 (sheet) · pieno (puntatori); ombre solo a 2 livelli, niente aloni luminosi invasivi; il bagliore (`.glow`) resta come unico effetto ambientale, attenuato.

### 4.4 Componenti nuovi o rifatti (tutti SVG/CSS)
`QvBar` (barra titolo + stato), `QvNav` (bottom nav a 4 voci su iPhone; **rail laterale** su iPad orizz./desktop), `QvModeCard` (modalità con glifo, durata, premio, stato), `QvStat`, `QvGradeEmblem`, `QvTrophy`, `QvWorldCover`, `QvLevelNode`, `QvQuestion` (per formato), `QvResult`, `QvSheet` (scheda inferiore su iPhone, pannello su iPad), `QvToggle`, `QvEmpty/QvLocked/QvError` (stati vuoto/bloccato/errore con motivo e azione). Nessun componente senza stati definiti (default, focus, premuto, disabilitato, caricamento, errore).

---

## 5. Struttura delle schermate

**Navigazione (D10/R21):** Gioca · Campagna · Collezione · Statistiche. **Regole** e **Preferenze** si aprono da un'icona «Impostazioni» nella barra titolo (e da «Come funziona» dentro ogni modalità), mantenendo gli stessi contenuti di oggi. La rotta `rules` esistente resta valida (fallback, link profondi, test).

| Schermata | Struttura Q7 (nulla di oggi viene rimosso) |
|---|---|
| **Hub / Gioca** | 1) barra: titolo equipaggiato, serie, sigilli, Impostazioni; 2) **blocco «Continua»** (partita da riprendere o prossimo livello); 3) **Ruota del Multiverso** come tessera-firma (orbita attuale, CTA dorato, non più arancio a tutta larghezza); 4) **«Oggi»**: Sfida giornaliera + Missione Quiz (barra vittorie); 5) **Modalità** in 3 gruppi con glifo e una riga di descrizione: *Veloci* (Rapida, Sfida), *Allenamento* (Allenamento 2.0, Categoria, Misto), *Prove* (Ascesa, Sopravvivenza, Duelli CPU, Codice Friends). Griglia 2 colonne su iPhone, 3 su iPad. |
| **Partita rapida** | scelta lunghezza (5/10/20/30), difficoltà, categorie, formato/tipo, capienza dichiarata (come oggi), riepilogo «cosa conta» (idoneità Missione D4), Inizia. |
| **Allenamento 2.0** | stessa impostazione + filtro difficoltà incl. Leggenda (P08), maestria per categoria visibile, ripasso errori (registro). Etichetta chiara «non conta per la Missione se ripasso mirato» (D4). |
| **Ascesa / Sopravvivenza** | cartoncino-regola in cima (cosa succede, quando finisce), indicatore dedicato (livello 1→4 / vite), stesse regole. |
| **Ruota** | **invariata** (D11): stessa grafica, suoni, durate, eventi; Q7 non tocca `wheelScreen`. Solo contorno (barra, tema chiaro per il contenitore) previa approvazione. |
| **Duelli CPU** | 4 livelli con ritratto-emblema astratto (non immagini), esito vittoria/sconfitta, codice Friends invariato. |
| **Sfida giornaliera** | stato (da giocare / completata / obiettivo raggiunto), serie, sigillo, prossima disponibilità. |
| **Campagna 90** | elenco dei 9 mondi (copertina per mondo: emblema + gradiente + progresso ★ x/y + prova); iPad: elenco a sinistra, mappa a destra. |
| **Mondo (mappa)** | nodi con stato (bloccato / disponibile / 1-2-3★ / segreto / facoltativo / boss) **distinti per forma e glifo, non solo per colore**; etichette complete nella scheda (non troncate); scheda livello come `QvSheet` che non copre i nodi; condizioni di sblocco in chiaro. |
| **Prove Supreme** | introduzione (tipo, regola, tre atti), atti con progresso, soglie 70/85/95 come tacche su barra, medaglie, record (cronometrato/libero/Leggenda), tentativi. Regole invariate. |
| **Domanda / Risultati** | v. §6; risultati: esito, punti, medaglia/stelle, ricompense ottenute, errori da rivedere (collegati al registro), azioni *Rigioca / Rivedi errori / Hub*. |
| **Statistiche** | cruscotto in 3 blocchi (Panoramica, Per categoria/difficoltà/formato, Record per modalità); ingresso Carriera in evidenza. |
| **La mia Carriera** | **sotto-navigazione a segmenti** (iPhone) / pannelli (iPad): *Grado* · *Onnisciente* · *Maestria* · *Trofei* · *Errori*. Nessuna informazione eliminata: stesse 11 voci, stesse origini PC, stesso registro. |
| **Presentazione degli 8 gradi** | scala verticale degli otto gradi con emblema, soglia PC, stato (ottenuto / corrente / prossimo / bloccato), Onnisciente con i 3+8 requisiti qualitativi; nota «grado già ottenuto resta registrato». |
| **Maestria** | 8 anelli/card per categoria: concetti padroneggiati x/25, precisione, risposte, base «dal rilascio Q6». |
| **Registro errori** | elenco con categoria, ultimo errore, stato «consolidato/aperto», azione «Ripassa». |
| **Sala dei 60 trofei** | vetrina per gruppo (8), filtri Ottenuti/Mancanti/Ricostruiti, progresso verso ognuno, badge «Ricostruito» senza data. |
| **Collezione** | titoli e riconoscimenti, sigilli; i 60 trofei vivono nella Sala (link incrociato). |
| **Preferenze e protezione spoiler** | pannello unico: audio, movimento ridotto, tema (sistema/chiaro/scuro), **filtro spoiler a tre livelli** con spiegazione (D8), controllo fumetti, segnalazioni, reset a due tocchi (come oggi). |
| **Regole** | stessi 5 gruppi, accessibili da Impostazioni e dalle modalità. |

---

## 6. Layout iPhone e iPad (adattivi, non scalati)

| Viewport | Layout |
|---|---|
| **iPhone 320** (SE/mini) | 1 colonna; modalità in lista compatta (glifo + titolo + 1 riga); nav 4 voci con sola icona + etichetta ≤ 8 car.; scheda sheet a tutta larghezza; testo corpo 15 px; **nessun** scorrimento orizzontale; tap ≥ 44 px (≥ 40 minimo dove obbligato). |
| **iPhone 375/390** | 1 colonna; hub: «Continua» + Ruota (firma) + Oggi in 2 colonne + modalità in griglia 2×N; Carriera con segmenti scorrevoli. |
| **iPhone 430** | come 390 con 2 colonne anche per le statistiche; mappa più ampia; stesse proporzioni di spazio. |
| **iPad verticale** (768–1024) | nav a **rail** ridotta a sinistra; due pannelli: elenco (≈ 36 %) + dettaglio (≈ 64 %) per Campagna, Statistiche/Carriera, Collezione, Regole; la partita (domanda) resta a **colonna centrale 640 px** con aiuti laterali. |
| **iPad orizzontale** (≥1024) | rail + elenco + dettaglio; **Prove Supreme**: atti a sinistra, quesito al centro; **Mondo**: mappa a tutta altezza + scheda a destra. |
| **Desktop** | stesso schema iPad orizzontale con larghezza massima 1280; tastiera completa (frecce sulle opzioni, 1–4/A–D, Invio, Esc). |

Comune: `env(safe-area-inset-*)` su barre fisse e sheet; orientamento gestito senza perdita di stato partita; `visualViewport` per tastiera; nessun elemento fisso copre la linguetta Miss Minutes (limite già gestito in Tessera t9.1); rispetto `data-rm`/`prefers-reduced-motion`; breakpoint come `tablet.css` (≥768×600).

---

## 7. Strategia iconografica

- **Sistema unico di icone SVG** (sprite inline, griglia 24 px, tratto 1,75 px, estremità arrotondate), nessuna emoji decorativa. Si riusa `icon(cat,…)` esistente per le 8 categorie e si estende con: modalità (Sfida, Misto, Categoria, Allenamento, Codice, Rapida, Ascesa, Sopravvivenza, Duello, Giornaliera, Ruota), UI (audio on/off, movimento, spoiler, impostazioni, rivedi errori, blocco, stella, sigillo, serie).
- **8 emblemi dei gradi** (originali, vettoriali): forma-base comune «sigillo TVA» (anello con tacche) + **un simbolo crescente per grado**: Iniziato (varco aperto), Apprendista (chiave d'archivio), Custode (scrigno), Ricercatore (lente), Maestro (bussola multiversale), Erudito (volume), Enciclopedia Vivente (volumi a raggiera), Onnisciente (occhio-orbita completo). Finitura per fascia: bronzo (1–2), argento (3–5), oro (6–7), oro+alone statico (8). Nessun nome o simbolo Marvel/Tessera: verifica collisioni come in Q6.
- **Grammatica dei 60 trofei**: *telaio* = gruppo (8 forme: conoscenza esagono, precisione cerchio con mirino, campagna scudo, specializzazioni rombo, combo fulmine/catena, prove corona di nodi, duelli spade incrociate stilizzate, esplorazione bussola); *glifo* = traguardo (numero, stella, serie, categoria); *finitura* = rarità/difficoltà (bronzo/argento/oro) calcolata dalla soglia del trofeo; *stato* = ottenuto (pieno), mancante (contorno con progresso ad anello), **ricostruito** (pieno con tacca «R» e senza data). Il significato non dipende dal solo colore (forma + glifo + etichetta).
- **9 mondi**: emblema vettoriale originale + gradiente a una tinta (tinte da `palette.json`/colore categoria), nessuna locandina; testo mondo in serif 28–36. Coerenza con le ambientazioni di Atlas (nessuna copia).
- **Immagini già presenti**: l'app possiede `assets/images/{catalog,intro,tva}`, avatar e locandine via TMDB (già usate in alcune schede del Quiz tramite `poster()` con ripiego originale). Q7 **non le impiega come soluzione grafica principale** (Q0 §6: nessuna locandina); restano nelle domande/schede dove già presenti. **Asset mancanti da creare** (vettoriali, locali, 0 €): 8 emblemi gradi, 60 trofei (generati da grammatica, non 60 disegni), 9 copertine mondo, ~30 glifi UI. Nessun segnaposto come soluzione definitiva.

---

## 8. Animazioni e microinterazioni

Durate: 120 ms (feedback tocco) · 200 ms (stati) · 320 ms (ingressi) · 600–900 ms (celebrazioni); solo `transform/opacity`; easing standard `cubic-bezier(.2,.7,.2,1)`.
- Opzione scelta: bordo + glifo (✓/✗) + 120 ms; **risposta corretta/errata** senza scosse intense.
- Combo: contatore con pulsazione breve; **serie** (fiamma) senza loop.
- Avanzamento: barra a tacche; completamento livello: stelle una alla volta (≤ 900 ms).
- **Grado raggiunto / trofeo ottenuto**: celebrazione una tantum (sigillo che si «chiude», 800 ms), saltabile, non ripetuta ai ricaricamenti; con reduced-motion = stato finale istantaneo.
- Orbita dell'hub: pausa fuori schermo (`IntersectionObserver`), statica con reduced-motion. **Ruota: nessuna modifica** (rAF, 5,2 s, eventi, SFX).
- Cambio schermata: dissolvenza 160 ms; iPad: pannello dettaglio con scorrimento ≤ 200 ms.
- Suoni: solo quelli esistenti (SFX), attivabili dalle Preferenze.

---

## 9. Prestazioni e accessibilità

- **Peso**: nessun framework, nessun font nuovo; icone/emblemi come sprite SVG inline (stima ≤ 60 KB totali); modulo UI **lazy** (`quiz2/ui*.js/.css`, ≤ 120 KB) con precache nello Service Worker (nuova voce additiva + `cold_offline_check`); `quiz/index.html` cambia solo per riga di bootstrap/montaggio. Budget: avvio hub invariato (misurato prima/dopo con `performance.now()` su 3 run, mediana); nessuna animazione infinita fuori schermo; nessuna `backdrop-filter` ampia.
- **Registro permanente**: la crescita delle chiavi `qp:` (una per partita idonea e per tipo, ≈ 8.000 chiavi = 1,41 MB nella misura Q6 contro soglia di avviso 1,5 MiB e massimo 3 MiB) è un **rischio registrato**: Q7 **non** compatta né cambia la deduplicazione; serve una strategia sostenibile (es. finestre/aggregazione con prova di equivalenza, in macro-fase 12 o in manutenzione dedicata) approvata a parte. La UI deve solo mostrare lo stato esistente (`tvaQuiz2.status()`).
- **Accessibilità**: contrasto AA su entrambi i temi (misura automatica su tutte le coppie); focus visibile su ogni controllo; ordine di tabulazione = ordine visivo; ruoli (`tablist` per segmenti, `progressbar` con valori, `status` per esiti); tap ≥ 44 px; testi alternativi per emblemi e trofei (nome + stato + progresso); nessuna informazione solo a colore; `prefers-reduced-motion` e `data-rm`; scalatura testo fino al 200 % senza perdita; lettori di schermo: annunci `aria-live` già presenti conservati.
- **Sicurezza/dati**: solo `textContent`/nodi creati; nessuna nuova chiave di salvataggio (preferenza tema: `marvel-skin-v2-dark` già prevista, locale; da dichiarare in profilo/locale nel report); nessuna scrittura da sola visualizzazione.
- **Limite dichiarato**: Chromium emulato ≠ Safari/iPad reali; verifiche Apple restano nell'elenco in sospeso.

---

## 10. Piano unico di implementazione (un solo macro-intervento, dopo l'approvazione)

Ordine interno (nessuna consegna intermedia):
1. **Baseline**: `visual_check.py` + `tools/q7_capture.py` sullo stato attuale; guardie (`q2_freeze`, `tessera_t0`, censimento, `q3/q4/q5/q6` core e UI, `sw_cold_offline`).
2. **Token e temi** (`--qv-*` su `--c5-*`, chiaro/scuro, preferenza `marvel-skin-v2-dark`), misura contrasto.
3. **Sprite SVG e generatori** (icone, 8 emblemi, grammatica trofei, 9 copertine) con test di unicità/collisione e peso.
4. **Navigazione e shell** (4 voci, Impostazioni, rail iPad, due pannelli) con rotta `rules` e fallback UI attuale.
5. **Hub, impostazioni partita, Allenamento 2.0, Giornaliera, Duelli**.
6. **Domanda e Risultati** per i formati attivi (Q3), senza toccare motore/punteggi.
7. **Campagna e Mondi**, **Prove Supreme** (stessa logica Q4/Q5).
8. **Statistiche, Carriera (5 sezioni), Maestria, Errori, Sala trofei, presentazione gradi, Collezione, Preferenze/spoiler, Regole**.
9. **Ruota**: verifica di non regressione (diff grafico = 0 pixel significativi nel nucleo della ruota; esito = settore; reduced-motion).
10. **Rifinitura**: animazioni, reduced-motion, safe area, tastiera, offline a freddo, peso.
11. **Verifiche** (sezione 11) → **audit indipendente** → **collaudo finale dell'intero Quiz Marvel 2.0** (Q1–Q7) dell'utente su dispositivi Apple reali → eventuale Final Fix → chiusura/aggiornamento skill TVA e Design System.

Moduli: `quiz2/ui.js`, `ui-icons.js`, `ui-screens-*.js`, `ui.css` (lazy); `quiz/index.html` solo bootstrap additivo. Il rendering attuale resta come **fallback** (strangler) finché l'utente non approva la rimozione. Skill da usare: `tva-design-system` → `frontend-design`/`ui-ux-pro-max`/`web-design-guidelines` (subordinate), `webapp-testing`, `tva-performance`, `accessibility-wcag`, `tva-gamification` (sola lettura), `tva-data-guardian`, `tva-release-engineering`, `verification-before-completion`.

**Decisioni da prendere prima dell'implementazione** (raccomandazione in corsivo): (a) *tre* o quattro voci di nav su iPhone oltre a Impostazioni? *4 voci come D10*; (b) tema predefinito: *segue il sistema* (prima volta), poi scelta salvata; (c) accento primario: *oro piatto M5.2*, arancio solo per la Ruota/stati; (d) nome visibile dell'hub: *«Varco del Multiverso» (invariato)*; (e) Sala dei 60 trofei: *schermata dentro Carriera con link da Collezione*; (f) Ruota: *nessun cambiamento grafico* (D11), solo contorno.

---

## 11. Criteri di accettazione

1. **Nessuna regressione funzionale**: tutte le schermate/funzioni del censimento (§2) presenti; guardie e suite Q1–Q6 invariate (stesso numero di PASS o spiegazione); `q2_freeze`, T0 Tessera (62/0), censimento, packaging, `sw_cold_offline` verdi.
2. **Invarianza di economia e dati**: nessun XP/PC/soglia/regola/catalogo/nucleo protetto modificato (diff vuoto su `quiz2/core.js`, `missioni2/core.js`, catalogo Q2, motore); nessuna chiave di salvataggio rinominata; prima/dopo dello stato su profili sintetici = identico; nessuna scrittura da sola visualizzazione.
3. **Ruota**: grafica, animazioni, suoni, meccaniche identiche (test dell'esito = settore, reduced-motion, durata, eventi 18 %/10 %).
4. **Layout**: nessun overflow orizzontale e nessun elemento fuori schermo a 320/375/390/430, iPad verticale/orizzontale, desktop; safe area rispettata; orientamento senza perdita di stato; due pannelli ≥768×600.
5. **Accessibilità**: contrasto AA su tutte le coppie dei due temi (0 sotto 4,5:1), focus visibile, tap ≥ 44 px, ruoli/etichette, reduced-motion e scalatura testo.
6. **Iconografia**: 0 emoji decorative; 8 emblemi + 60 trofei distinguibili senza solo colore; 9 mondi riconoscibili; nessuna immagine protetta o segnaposto definitivo.
7. **Prestazioni/offline**: avvio hub non più lento (mediana su 3 run, tolleranza concordata); modulo UI lazy; offline a freddo completo; peso ZIP documentato (storico `release_history.json`).
8. **Rubrica a 10 criteri ≥ 9/10** nel report (identità visiva, composizione, tipografia, coerenza cromatica, gerarchia, usabilità, responsive, animazioni, cura dei dettagli, accessibilità); il giudizio estetico finale resta **dell'utente**.
9. **Documentazione**: report Q7, matrice requisiti, confronto prima/dopo (`compare_shots.py`), aggiornamento roadmap/CLAUDE.md; **criticità ereditate registrate e NON dichiarate risolte** senza verifica.
10. **Chiusura**: audit indipendente favorevole + collaudo Apple reale dell'utente + approvazione esplicita; solo allora aggiornare TVA Design System e skill TVA e congelare Quiz Marvel 2.0.

---

## Criticità ereditate (conservate, nessuna dichiarata risolta)
Verifiche Apple reali Q3/Q4/Q5/Q6 non eseguite; **crescita delle chiavi `qp:`** e futura strategia sostenibile del registro permanente (senza compromettere la deduplicazione); `er:`/`qa:` non monotoni tra dispositivi; **sette avvisi crawl** (5 preesistenti + `carriera.js`/`carriera-host.js`, stessa classe); manutenzione incrementale Q2/Q3 (A1–A5, R1–R4, M1–M5); guardia `q2_test` obsoleta; `m2_ui_test` #13/#15; Veterani #9 intermittente; spoiler dei profili Q2; collegamento domanda→episodio; compattazione dello storico tra dispositivi (macro-fase 12); quota/capacità fisica Safari iOS non misurata; «Agente sul Campo» da rivedere nella macro-fase Arcade; 10.000+ fatti verificati = obiettivo permanente.

---

## Appendice A — Brief per le anteprime (ChatGPT)

Schermate da preparare (scuro **e** chiaro), con dati realistici e **senza emoji**: **iPhone 390×844**: Hub, Impostazione partita (Rapida), Domanda (scelta multipla + un formato a indizi), Risultati, Mondo (mappa), Prova Suprema (atto in corso), Statistiche, Carriera (Grado + Sala trofei + presentazione 8 gradi + Maestria + Registro errori), Preferenze/spoiler. **iPhone 320×568**: Hub e Carriera. **iPad 820×1180**: Campagna a due pannelli, Carriera. **iPad 1180×820** e **desktop**: Hub con rail, Mondo con scheda laterale. Ruota: riprodurre l'attuale (`20_ruota`) senza modifiche. Vincoli: palette e token del §4; nessuna locandina/immagine Marvel; emblemi originali; mostrare gli stati (bloccato, disponibile, ottenuto, ricostruito, errore, vuoto).
Riferimenti reali: `docs/quiz2/q7/attuale/` (60 immagini: `iphone390` complete a pagina intera, altre viewport per le schermate principali; la scheda fissa sulla mappa appare sovrapposta per l'effetto della cattura a pagina intera). Indice nel `README.md` della cartella.

## Appendice B — Misure di partenza da ripetere a fine lavoro
`python3 .claude/skills/tva-design-system/scripts/visual_check.py` (overflow, tap < 36 px, elementi fuori schermo, contrasto stimato) sul Quiz a 3 viewport; tempo di avvio hub; peso `quiz/index.html` (≈ 1,04 MB oggi) e moduli lazy; capienza registro (Q6: 1,41 MB con 8.000 partite uniche).
