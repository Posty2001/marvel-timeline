/* TVA Secret Wars Draft — G1.12 «Gameplay Evolution» — motore PROTOTIPO (regole 4.2-proto), SEPARATO dal motore 4.1 (combat.js, che non viene letto né modificato).
 * Solo i 12 combattenti pilota. Puro: nessun DOM, nessuna casualità nella risoluzione (stesso stato + stesse scelte = stesso esito). Node + browser (window.TvaCombat12).
 *
 * Modello: ogni turno si sceglie UNA mossa tra 4 mosse caratteristiche + la Suprema. Ogni mossa ha uno STILE:
 *   Attacco (A) · Difesa (D) · Controllo (C) · Carica (S).
 * Chi batte chi:  Attacco interrompe il Controllo · il Controllo aggira la Difesa · la Difesa para l'Attacco · Attacco e Controllo sorprendono la Carica.
 * L'Energia (0–6) paga le mosse; la Suprema costa 4–5 ed è una sola per duello. I kit (passiva, contromosse, punti deboli) sono individuali. */
(function (root) {
'use strict';
const RULES = '4.2-proto', REV = '4.2.0-g112', ROUNDS = 6, ENMAX = 6, EN0 = 2, BUDGET = 13;
const DMGK = 0.62;               /* scala globale dei danni: unica leva di durata dei duelli */
const REP = 0.8, REACTK = 0.85, SURPRISE = 1.0, AROUND = 1.4;                 /* ripetere la stessa mossa di fila: −20% a danni e parata */
const STY = { A: 'Attacco', D: 'Difesa', C: 'Controllo', S: 'Carica' };
const BEATS = { A: 'CS', C: 'DS', D: 'A', S: '' };   /* stile → stili che batte (di base) */
const ST = {
  stordito:   { n: 'Stordito',   d: 'danni inflitti −25% e le schivate falliscono' },
  esposto:    { n: 'Esposto',    d: 'danni subiti +25%' },
  rallentato: { n: 'Rallentato', d: 'velocità −25: le schivate falliscono più spesso' },
  sigillato:  { n: 'Sigillato',  d: 'non può usare la Suprema né mosse arcane' },
  furia:      { n: 'Furia',      d: 'danni inflitti +25%' },
  ardente:    { n: 'Ardente',    d: 'subisce il 5% dei PV massimi a inizio round' },
  indebolito: { n: 'Indebolito', d: 'danni inflitti −20%' }
};
const BAD = ['stordito', 'esposto', 'rallentato', 'sigillato', 'ardente', 'indebolito'];
const COST = { D: 1, C: 2, B: 3, A: 4, S: 6, 'S+': 8 };
const COSTADJ = { 'doctor-strange': -1, 'knull': -1, 'galactus': -1, 'deadpool': -1, 'thanos': -1, 'hulk': 1 };
const SCN = {
  asgard:      { n: 'Forgia di Asgard', d: 'Fisico, Magia +10%, Tuono +20%. Le cure valgono −30%.', tag: { fisico: 1.1, magia: 1.1, tuono: 1.2 }, rec: 0.7 },
  wakanda:     { n: 'Wakanda', d: 'Tecnologia e Magnetismo +15%, Cosmico e Abisso −15%. Gli Scudi valgono +30%.', tag: { tecnologia: 1.15, magnetismo: 1.15, cosmico: 0.85, abisso: 0.85 }, sh: 1.3 },
  quantum:     { n: 'Regno Quantico', d: '+1 Energia a round per tutti, cure dimezzate, schivate più facili.', en: 1, rec: 0.5, dodge: 15 },
  battleworld: { n: 'Battleworld', d: 'Dal round 2 i frammenti infliggono il 4% dei PV massimi a ognuno.', haz: 0.04 }
};

/* ============================ KIT ============================
 * Mossa: {id,n,sty,cost,dmg,tag,f(sapore)} + opzioni: pierce, unint (non interrompibile), unavoid (non schivabile), uses, foe[], self[], red, evade, react, beats, en, heal, sh, cond, drain.
 * foe/self: ['st',stato,durata] · ['en',±n] · ['sh',n] · ['heal',frazione] · ['cleanse'] · ['sh0'] (spezza lo scudo). */
const KIT = {
  'spider-man-peter-parker': { pw: 0.693, atk: 'fisico', res: {}, vul: { fisico: 1.12 }, spd: 0, w: 'Attacchi non schivabili e di tipo cosmico; il Fisico lo ferisce di più.',
    p: { id: 'senso', n: 'Senso di ragno', d: 'Evita del tutto il primo Attacco subìto in ogni duello.' },
    m: [
      { id: 'pugno', n: 'Pugno acrobatico', sty: 'A', cost: 0, dmg: 0.9, tag: 'fisico', f: 'Rapido e preciso.' },
      { id: 'rete', n: 'Ragnatela', sty: 'C', cost: 1, dmg: 0.45, tag: 'fisico', unint: true, foe: [['st', 'rallentato', 2]], f: 'Non può essere interrotta: è istantanea.' },
      { id: 'salto', n: 'Salto acrobatico', sty: 'D', cost: 0, evade: true, red: 0.35, react: { on: 'A', dmg: 0.7, pierce: 1, tag: 'fisico', n: 'Contrattacco acrobatico' }, f: 'Se schiva un Attacco, colpisce ignorando ogni difesa.' },
      { id: 'appost', n: 'Appostamento', sty: 'S', cost: 1, en: 2, sh: 14, f: 'Si nasconde e prepara la mossa dopo.' }
    ],
    u: { id: 'verse', n: 'Furia dello Spider-Verse', sty: 'A', cost: 4, dmg: 2.1, tag: 'fisico', pierce: 0.5, foe: [['st', 'rallentato', 2], ['st', 'esposto', 1]], f: 'Una raffica di colpi da ogni universo.' } },
  'hulk': { pw: 0.733, atk: 'fisico', res: { fisico: 0.8 }, vul: { magia: 1.25 }, spd: 0, w: 'Magia e Controllo: non ha mosse per liberarsi dagli stati.',
    p: { id: 'rabbia', n: 'Furia crescente', d: 'Più PV perde, più colpisce forte (fino a +45%). Quando incassa un colpo pesante guadagna 1 Energia.' },
    m: [
      { id: 'pugno', n: 'Pugno gamma', sty: 'A', cost: 0, dmg: 1.05, tag: 'fisico', f: 'Semplice, brutale.' },
      { id: 'schianto', n: 'Schianto sismico', sty: 'C', cost: 2, dmg: 0.9, tag: 'fisico', unint: true, unavoid: true, foe: [['st', 'stordito', 2]], f: 'Il terreno trema: non si interrompe.' },
      { id: 'incassa', n: 'Incassa', sty: 'D', cost: 0, red: 0.7, react: { on: 'A', dmg: 0.5, tag: 'fisico', n: 'Pugno di rimbalzo' }, f: 'Poche mosse sono più dure della sua pelle.' },
      { id: 'ruggito', n: 'Ruggito', sty: 'S', cost: 1, en: 2, sh: 12, self: [['st', 'furia', 3]], f: 'Si infuria e stringe i denti.' }
    ],
    u: { id: 'smash', n: 'HULK SMASH!', sty: 'A', cost: 5, dmg: 2.6, tag: 'fisico', unavoid: true, pierce: 0.5, foe: [['st', 'stordito', 2]], f: 'Non si schiva, non si ferma.' } },
  'iron-man': { pw: 1.03, atk: 'tecnologia', res: {}, vul: { magia: 1.1 }, spd: 0, w: 'La Magia: la sua armatura non la conosce. Senza Energia perde il ritmo.',
    p: { id: 'adatta', n: 'Armatura adattiva', d: 'Dopo il primo colpo di un tipo in un duello, ne subisce il 25% in meno.' },
    m: [
      { id: 'repulsore', n: 'Repulsore', sty: 'A', cost: 0, dmg: 1.0, tag: 'tecnologia', f: 'Il classico, sempre pronto.' },
      { id: 'scan', n: 'Scansione e hackeraggio', sty: 'C', cost: 1, dmg: 0.52, tag: 'tecnologia', foe: [['st', 'esposto', 2], ['st', 'sigillato', 1]], f: 'Trova il punto debole e disattiva le sue difese.' },
      { id: 'scudo', n: 'Scudo repulsore', sty: 'D', cost: 0, red: 0.6, sh: 12, react: { on: 'A', dmg: 0.4, tag: 'tecnologia', n: 'Contro-raggio' }, f: 'Devia il colpo e carica l’armatura.' },
      { id: 'reattore', n: 'Sovraccarico del reattore', sty: 'S', cost: 0, en: 3, sh: 8, f: 'Più Energia: la moneta del suo stile.' }
    ],
    u: { id: 'unibeam', n: 'Unibeam', sty: 'A', cost: 5, dmg: 2.4, tag: 'tecnologia', unavoid: true, pierce: 0.4, foe: [['st', 'esposto', 2]], f: 'Tutta l’energia dell’armatura in un solo raggio.' } },
  'thor': { pw: 0.96, atk: 'tuono', res: { fisico: 0.85 }, vul: { magia: 1.1 }, spd: 0, w: 'La Magia lo ferisce; senza Energia non può scatenare la tempesta.',
    p: { id: 'tuono', n: 'Tuono di Asgard', d: 'Due Attacchi di fila: il secondo infligge +25%.' },
    m: [
      { id: 'mjolnir', n: 'Mjolnir', sty: 'A', cost: 0, dmg: 1.05, tag: 'tuono', f: 'Il martello, sempre di ritorno.' },
      { id: 'tempesta', n: 'Chiama la tempesta', sty: 'C', cost: 2, dmg: 0.9, tag: 'tuono', unavoid: true, foe: [['st', 'stordito', 1], ['st', 'rallentato', 2]], f: 'Il cielo risponde al suo comando.' },
      { id: 'parata', n: 'Parata di Mjolnir', sty: 'D', cost: 0, red: 0.6, react: { on: 'A', dmg: 0.8, tag: 'tuono', n: 'Martello di ritorno' }, f: 'Il martello torna e colpisce.' },
      { id: 'asgard', n: 'Benedizione di Asgard', sty: 'S', cost: 1, en: 1, heal: 0.12, f: 'Si cura e si carica.' }
    ],
    u: { id: 'fulmine', n: 'Fulmine del dio del tuono', sty: 'A', cost: 5, dmg: 2.6, tag: 'tuono', unavoid: true, foe: [['st', 'stordito', 1]], f: 'Il colpo più potente di Asgard.' } },
  'captain-america': { pw: 1.394, atk: 'fisico', res: { fisico: 0.9 }, vul: { cosmico: 1.2 }, spd: 0, w: 'Entità cosmiche e colpi non schivabili: ha poca potenza grezza.',
    p: { id: 'comando', n: 'Comando sul campo', d: 'Dopo una Difesa riuscita il suo prossimo Attacco è +25% e guadagna 1 Energia.' },
    m: [
      { id: 'scudo', n: 'Colpo di scudo', sty: 'A', cost: 0, dmg: 0.9, tag: 'fisico', f: 'Preciso e disciplinato.' },
      { id: 'lancio', n: 'Scudo lanciato', sty: 'C', cost: 1, dmg: 0.83, tag: 'fisico', unint: true, foe: [['sh0']], self: [['sh', 12]], f: 'Spezza lo Scudo nemico e ne crea uno suo.' },
      { id: 'parata', n: 'Parata perfetta', sty: 'D', cost: 0, red: 0.7, react: { on: 'A', dmg: 0.9, tag: 'fisico', n: 'Parata e risposta' }, f: 'La miglior difesa del gioco.' },
      { id: 'ispira', n: 'Ispirazione', sty: 'S', cost: 1, en: 2, sh: 10, f: 'Rincuora la squadra e si prepara.' }
    ],
    u: { id: 'assemble', n: 'Avengers Assemble!', sty: 'A', cost: 4, dmg: 1.9, tag: 'fisico', pierce: 0.3, self: [['st', 'furia', 2], ['sh', 14]], f: 'Il richiamo che cambia le battaglie.' } },
  'doctor-doom': { pw: 1.024, atk: 'tecnologia', res: { tecnologia: 0.85, magia: 0.9 }, vul: {}, spd: 0, w: 'Nessuna vulnerabilità di tipo, ma poca velocità: soffre chi lo anticipa.',
    p: { id: 'piano', n: 'Piano di riserva', d: 'Scendendo sotto il 40% dei PV, una volta per duello, ottiene Scudo 25 e si libera dagli stati.' },
    m: [
      { id: 'raggio', n: 'Raggio di Latveria', sty: 'A', cost: 0, dmg: 1.0, tag: 'tecnologia', f: 'Calcolato al millimetro.' },
      { id: 'sigillo', n: 'Sigillo di Doom', sty: 'C', cost: 1, dmg: 0.6, tag: 'magia', foe: [['st', 'sigillato', 2], ['st', 'esposto', 1]], f: 'Impedisce la Suprema e lo scopre.' },
      { id: 'corazza', n: 'Armatura di Latveria', sty: 'D', cost: 0, red: 0.6, self: [['cleanse']], react: { on: 'A', dmg: 0.5, tag: 'tecnologia', n: 'Contromisura' }, f: 'Para e rimuove gli stati.' },
      { id: 'piano', n: 'Piano all’ultimo', sty: 'S', cost: 1, en: 2, sh: 12, f: 'Aveva già previsto tutto.' }
    ],
    u: { id: 'latveria', n: 'Latveria scatenata', sty: 'A', cost: 5, dmg: 2.2, tag: 'magia', pierce: 1, foe: [['st', 'sigillato', 2], ['en', -2]], f: 'Magia e tecnologia insieme: ignora ogni difesa.' } },
  'magneto': { pw: 1.191, atk: 'magnetismo', res: { tecnologia: 0.75, magnetismo: 0.75 }, vul: {}, spd: 0, w: 'Senza metallo intorno è meno forte; teme chi lo interrompe.',
    p: { id: 'campo', n: 'Campo magnetico', d: 'Resiste a Tecnologia e Magnetismo; ogni Difesa riuscita aggiunge Scudo 10.' },
    m: [
      { id: 'impulso', n: 'Impulso magnetico', sty: 'A', cost: 0, dmg: 1.0, tag: 'magnetismo', f: 'Piega il ferro e chi lo porta.' },
      { id: 'attrae', n: 'Attrazione metallica', sty: 'C', cost: 1, dmg: 0.45, tag: 'magnetismo', foe: [['en', -1], ['st', 'rallentato', 2]], f: 'Disarma e prosciuga l’Energia.' },
      { id: 'barriera', n: 'Barriera magnetica', sty: 'D', cost: 0, red: 0.6, react: { on: 'A', dmg: 0.6, tag: 'magnetismo', n: 'Riflesso magnetico' }, f: 'Rimanda il colpo contro chi lo ha lanciato.' },
      { id: 'polarita', n: 'Inversione di polarità', sty: 'S', cost: 1, en: 2, sh: 12, self: [['cleanse']], foe: [['sh0']], f: 'Spezza lo Scudo nemico, si protegge e si ripulisce.' }
    ],
    u: { id: 'tempesta', n: 'Tempesta di metallo', sty: 'A', cost: 5, dmg: 2.3, tag: 'magnetismo', pierce: 0.3, foe: [['st', 'rallentato', 2]], f: 'Ogni lamiera del campo diventa un proiettile.' } },
  'doctor-strange': { pw: 1.415, atk: 'magia', res: { magia: 0.7 }, vul: { fisico: 1.2 }, spd: 0, w: 'Il Fisico: una bella spallata vale più di mille incantesimi. Fragile se sigillato.',
    p: { id: 'tempo', n: 'Manipolazione temporale', d: 'Una volta per duello, un colpo oltre il 20% dei PV massimi viene dimezzato.' },
    m: [
      { id: 'dardo', n: 'Dardo mistico', sty: 'A', cost: 0, dmg: 0.9, tag: 'magia', f: 'Una scintilla che brucia.' },
      { id: 'vincoli', n: 'Bande cremisi', sty: 'C', cost: 1, dmg: 0.45, tag: 'magia', foe: [['st', 'sigillato', 2], ['st', 'rallentato', 2]], arc: true, f: 'Lega e sigilla.' },
      { id: 'vishanti', n: 'Scudo dei Vishanti', sty: 'D', cost: 1, red: 0.65, beats: 'AC', react: { on: 'AC', dmg: 0.5, tag: 'magia', cleanse: true, n: 'Incantesimo riflesso' }, arc: true, f: 'Para l’Attacco E annulla il Controllo.' },
      { id: 'specchio', n: 'Specchio dimensionale', sty: 'S', cost: 1, en: 2, sh: 10, self: [['cleanse']], arc: true, f: 'Si ricarica, si protegge e si libera dagli stati.' }
    ],
    u: { id: 'agamotto', n: 'Occhio di Agamotto', sty: 'C', cost: 5, dmg: 1.7, tag: 'magia', unavoid: true, unint: true, arc: true, foe: [['st', 'sigillato', 2], ['st', 'esposto', 2], ['en', -1]], self: [['heal', 0.1]], f: 'Il tempo si piega: nessuno lo ferma.' } },
  'thanos': { pw: 1.193, atk: 'cosmico', res: { fisico: 0.85, magia: 0.9 }, vul: {}, spd: 0, w: 'Lento a ingranare: senza le Gemme la Suprema perde forza. Sensibile al Controllo.',
    p: { id: 'titano', n: 'Volontà del Titano', d: '+15% di danni contro chi ha meno del 50% dei PV. Ogni Carica aggiunge una Gemma (max 3): la Suprema guadagna +15% per Gemma.' },
    m: [
      { id: 'pugno', n: 'Pugno del Titano', sty: 'A', cost: 0, dmg: 1.1, tag: 'fisico', f: 'Pesante e inesorabile.' },
      { id: 'realta', n: 'Gemma della Realtà', sty: 'C', cost: 1, dmg: 0.75, tag: 'cosmico', foe: [['st', 'esposto', 2]], f: 'Riscrive il punto debole del nemico.' },
      { id: 'guanto', n: 'Guanto dell’Infinito', sty: 'D', cost: 0, red: 0.6, react: { on: 'A', dmg: 0.7, tag: 'cosmico', n: 'Risposta del Titano' }, f: 'Un muro che colpisce.' },
      { id: 'gemma', n: 'Raccoglie una Gemma', sty: 'S', cost: 1, en: 2, gem: 1, sh: 12, f: 'Ogni Gemma rende lo Schiocco più forte.' }
    ],
    u: { id: 'schiocco', n: 'Lo Schiocco', sty: 'A', cost: 5, dmg: 1.8, tag: 'cosmico', unavoid: true, exec: 0.35, f: 'Se il nemico è sotto il 35% dei PV è esecuzione.' } },
  'knull': { pw: 0.843, atk: 'abisso', res: { fisico: 0.85, magia: 0.9 }, vul: { tuono: 1.3 }, spd: 0, w: 'Il Tuono: la luce di Asgard lo brucia. Dipende dalle cure del simbionte.',
    p: { id: 'simbionte', n: 'Dominio dei simbionti', d: 'Recupera il 25% del danno inflitto come PV.' },
    m: [
      { id: 'artiglio', n: 'Artiglio simbionte', sty: 'A', cost: 0, dmg: 1.0, tag: 'abisso', f: 'Si nutre del colpo.' },
      { id: 'nube', n: 'Nube di simbionti', sty: 'C', cost: 1, dmg: 0.52, tag: 'abisso', foe: [['st', 'sigillato', 2], ['en', -1]], f: 'Soffoca la Suprema e prosciuga l’Energia.' },
      { id: 'armatura', n: 'Armatura simbiotica', sty: 'D', cost: 0, red: 0.55, heal: 0.07, react: { on: 'A', dmg: 0.5, tag: 'abisso', n: 'Tentacoli di ritorno' }, f: 'Assorbe il colpo e si rigenera.' },
      { id: 'corrompe', n: 'Corruzione', sty: 'S', cost: 1, en: 2, sh: 10, foe: [['st', 'indebolito', 2]], f: 'Cortina di simbionti: indebolisce il nemico mentre si ricarica.' }
    ],
    u: { id: 'dio', n: 'Re dei simbionti', sty: 'A', cost: 5, dmg: 2.3, tag: 'abisso', drain: 0.5, foe: [['st', 'rallentato', 2]], f: 'La notte che divora.' } },
  'galactus': { pw: 0.792, atk: 'cosmico', res: { fisico: 0.8, cosmico: 0.8 }, vul: { tecnologia: 1.1 }, spd: -26, w: 'È lento: non può schivare e il Controllo lo punisce.',
    p: { id: 'fame', n: 'Fame di mondi', d: 'Lento (−26 velocità): non schiva mai. I danni crescono dell’8% a ogni round (max +32%); gli stati su di lui durano 1 round in meno; +1 Energia nei round pari.' },
    m: [
      { id: 'raggio', n: 'Raggio cosmico', sty: 'A', cost: 0, dmg: 1.0, tag: 'cosmico', unavoid: true, f: 'Non si schiva.' },
      { id: 'divora', n: 'Divora energia', sty: 'C', cost: 1, dmg: 0.52, tag: 'cosmico', foe: [['en', -1]], heal: 0.05, f: 'Ruba un’Energia e si nutre.' },
      { id: 'barriera', n: 'Barriera cosmica', sty: 'D', cost: 0, red: 0.65, react: { on: 'A', dmg: 0.45, tag: 'cosmico', n: 'Onda di fame' }, f: 'Un muro di stelle.' },
      { id: 'banchetto', n: 'Banchetto', sty: 'S', cost: 1, en: 1, heal: 0.14, f: 'Si nutre del pianeta sotto di sé.' }
    ],
    u: { id: 'pianeta', n: 'Divora il pianeta', sty: 'A', cost: 5, dmg: 2.6, tag: 'cosmico', unavoid: true, pierce: 0.5, drain: 0.4, f: 'Un mondo intero in un boccone.' } },
  'deadpool': { pw: 1.038, atk: 'fisico', res: { fisico: 0.9 }, vul: { cosmico: 1.15 }, spd: 0, w: 'Poca potenza: se non è rigenerato, perde. Il Cosmico lo ferisce.',
    p: { id: 'rigen', n: 'Rigenerazione', d: 'Recupera il 4% dei PV a inizio round (non se Esposto). La prima volta in un duello che subisce un effetto di Controllo, lo ignora (quarta parete).' },
    m: [
      { id: 'katana', n: 'Katana e pistole', sty: 'A', cost: 0, dmg: 0.95, tag: 'fisico', f: 'Un po’ di tutto, tutto insieme.' },
      { id: 'battuta', n: 'Battuta fuori contesto', sty: 'C', cost: 1, dmg: 0.6, tag: 'fisico', foe: [['st', 'stordito', 1], ['en', -1]], f: 'Il nemico non sa più cosa sta succedendo.' },
      { id: 'teletrasporto', n: 'Teletrasporto', sty: 'D', cost: 0, evade: true, always: true, red: 0.4, react: { on: 'A', dmg: 0.6, tag: 'fisico', n: 'Colpo alle spalle' }, f: 'Schiva sempre (non i colpi che non si schivano).' },
      { id: 'rigen', n: 'Rigenerazione concentrata', sty: 'S', cost: 1, en: 1, heal: 0.14, self: [['cleanse']], f: 'Si cura e si libera dagli stati.' }
    ],
    u: { id: 'effort', n: 'Maximum Effort', sty: 'A', cost: 4, dmg: 2.2, tag: 'fisico', self: [['st', 'furia', 2]], f: 'Tutto, subito, comunque.' } }
};
const ULT_COST = {}; for (const id in KIT) ULT_COST[id] = KIT[id].u.cost;

/* Sinergie: relazioni narrative DOCUMENTATE (stesse del motore 4.1) con effetto TATTICO all'ingresso del compagno in campo (dopo che l'altro è caduto). */
const SYN = [
  { ids: ['thor', 'hulk'], n: 'Ragnarok', d: 'Quando il secondo dei due entra in campo (il compagno è caduto) è in Furia per 3 round e parte con 1 Energia in più.', on: 'enter', st: [['furia', 3]], en: 1 },
  { ids: ['iron-man', 'spider-man-peter-parker'], n: 'Mentore e allievo', d: 'Tuta Iron Spider: Spider-Man, la prima volta per duello che subisce un attacco non schivabile, ne dimezza il danno.', on: 'mod', who: 'spider-man-peter-parker', flag: 'ironspider' },
  { ids: ['captain-america', 'iron-man'], n: 'Avengers uniti', d: 'Il secondo a entrare parte con Scudo 12 e la sua prima Difesa riuscita dà +1 Energia.', on: 'enter', sh: 12, flag: 'united' },
  { ids: ['doctor-strange', 'thor'], n: 'Mistica e tuono', d: 'Protezione arcana: Thor non può essere Sigillato e subisce il 25% di danni in meno dalla Magia.', on: 'mod', who: 'thor', flag: 'arcane' },
  { ids: ['doctor-doom', 'magneto'], n: 'Sovrani del metallo', d: 'Il secondo a entrare parte con Scudo 15 e ignora lo stato Esposto nei primi 2 round.', on: 'enter', sh: 15, flag: 'metal' },
  { ids: ['thanos', 'galactus'], n: 'Appetito cosmico', d: 'Il secondo a entrare ha 2 Energia in più: il banchetto continua.', on: 'enter', en: 2 },
  { ids: ['deadpool', 'spider-man-peter-parker'], n: 'Chiacchiere in squadra', d: 'Il secondo a entrare confonde il nemico: parte con il nemico Stordito per 1 round.', on: 'enter', foeSt: [['stordito', 1]] }
];

const clone = (o) => JSON.parse(JSON.stringify(o));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const r1 = Math.round;
const costOf = (r) => COST[r.cls] + (COSTADJ[r.id] || 0);
const allMoves = (f) => KIT[f.id].m.concat([Object.assign({ ult: true }, KIT[f.id].u)]);
const moveOf = (f, id) => allMoves(f).find((m) => m.id === id) || null;

/* ---------- Costruzione ---------- */
function makeFighter(rec) {
  const k = KIT[rec.id]; if (!k) throw new Error('kit mancante: ' + rec.id);
  const s = rec.stats, pvMax = r1(60 + 0.5 * s.durability + 0.4 * s.power);
  return { id: rec.id, name: rec.name, cls: rec.cls, power: rec.power, ideal: rec.ideal, st0: s, pvMax, pv: pvMax,
    A: (12 + 0.38 * s.power) * DMGK * (k.pw || 1), spd0: s.speed + (k.spd || 0), spd: s.speed + (k.spd || 0), en: EN0, shield: 0, shLife: 0, st: {}, fl: {}, mfl: {},
    g: k.p.g || null, m: Object.assign({}, k.res), vul: Object.assign({}, k.vul), used: {}, last: null, lastSty: null, gem: 0,
    stat: { dealt: 0, taken: 0, heal: 0, ult: 0, counters: 0, passives: 0, duels: 0, kos: 0, rounds: 0 } };
}
function teamInfo(ids) { const syn = SYN.filter((s) => s.ids.every((i) => ids.indexOf(i) >= 0)); return { syn: syn.slice(0, 2), cost: 0 }; }
const tcost = (ids, recs) => ids.reduce((a, i) => a + costOf(recs[i]), 0);

function newMatch(idsA, idsB, recs, scn, opt) {
  const mk = (ids) => ({ ids: ids.slice(), info: teamInfo(ids), fs: ids.map((i) => makeFighter(recs[i])), cur: 0 });
  return { rules: RULES, opt: Object.assign({ rounds: ROUNDS }, opt || {}), scn: scn || 'asgard', teams: [mk(idsA), mk(idsB)], duel: null, over: false, winner: -1, n: 0, last: [null, null] };
}
const alive = (T) => T.fs.map((f, i) => (f.pv > 0 && !f.out ? i : -1)).filter((i) => i >= 0);
const cur = (M, s) => M.teams[s].fs[M.teams[s].cur];
function startDuel(M, ia, ib) {
  const T = M.teams; if (ia != null) T[0].cur = ia; if (ib != null) T[1].cur = ib;
  const F = [cur(M, 0), cur(M, 1)];
  /* Fase 1: inizializzazione di ENTRAMBI i combattenti. Fase 2: sinergie (possono toccare anche il nemico, quindi mai prima del reset di entrambi). */
  F.forEach((f) => {
    f.st = {}; f.fl = {}; f.shield = 0; f.shLife = 0; f.m = Object.assign({}, KIT[f.id].res); f.spd = f.spd0; f.en = EN0; f.used = {}; f.last = null; f.lastSty = null; f.gem = 0; f.stat.duels++;
    if (f.g) { if (f.g.corazza) { f.shield = f.g.corazza; f.shLife = 2; } if (f.g.batteria) f.en = Math.min(ENMAX, f.en + f.g.batteria); }
  });
  /* G1.13b: una sinergia «a ingresso» vale SOLO per chi ENTRA in campo in questo duello (non per chi vi è rimasto dopo aver vinto) e solo se il COMPAGNO della sinergia è caduto. */
  const prev = M.last || [null, null]; M.last = [T[0].cur, T[1].cur];
  F.forEach((f, i) => {
    const entering = !(M.n > 0 && prev[i] === T[i].cur), foe = F[1 - i];
    for (const sy of T[i].info.syn) {
      if (sy.ids.indexOf(f.id) < 0) continue;
      const partnerOut = sy.ids.some((pid) => pid !== f.id && T[i].fs.some((x) => x.id === pid && x.out));
      if (sy.on === 'mod' && sy.who === f.id) f.fl[sy.flag] = 1;
      if (sy.m) for (const t in sy.m) f.m[t] = (f.m[t] || 1) * sy.m[t];
      if (sy.on === 'enter' && entering && partnerOut) {
        if (sy.st) for (const e of sy.st) f.st[e[0]] = e[1];
        if (sy.en) f.en = Math.min(ENMAX, f.en + sy.en);
        if (sy.sh) { f.shield += sy.sh; f.shLife = 2; }
        if (sy.spd) { f.spd += sy.spd; }
        if (sy.flag) f.fl[sy.flag] = 1;
        if (sy.foeSt) for (const e of sy.foeSt) foe.st[e[0]] = Math.max(foe.st[e[0]] || 0, e[1]);
        f.fl.synEnter = sy.n; f.fl.synEnterD = sy.d;
      }
    }
  });
  M.n++; M.duel = { round: 1, done: false, res: null, hist: [[], []], syn: [F[0].fl.synEnter || null, F[1].fl.synEnter || null] };
  return M.duel;
}

/* ---------- Legalità ---------- */
function why(M, s, m) {
  const f = cur(M, s), D = M.duel;
  if (!m) return 'mossa sconosciuta';
  if (m.ult) { if (f.used.ult) return 'Suprema già usata'; if (f.st.sigillato > 0) return 'Sigillato'; }
  if (m.arc && f.st.sigillato > 0) return 'Sigillato';
  if (f.en < m.cost) return 'Energia insufficiente';
  if (m.uses && (f.used[m.id] || 0) >= m.uses) return 'usi esauriti';
  return null;
}
function legal(M, s) { const f = cur(M, s); return allMoves(f).filter((m) => !why(M, s, m)).map((m) => m.id); }
const effSpd = (f) => f.spd + (f.st.rallentato > 0 ? -25 : 0);

/* ---------- Danno in uscita (lato attaccante) ---------- */
function outDmg(M, f, foe, m, ctx) {
  const k = KIT[f.id], D = M.duel; let a = f.A * m.dmg;
  const note = ctx.note;
  if (f.st.furia > 0) a *= 1.25; if (f.st.indebolito > 0) a *= 0.8; if (f.st.stordito > 0) a *= 0.75;
  if (k.p.id === 'rabbia') a *= 1 + Math.min(0.45, 0.65 * (1 - f.pv / f.pvMax));
  if (k.p.id === 'tuono' && f.lastSty === 'A' && m.sty === 'A') { a *= 1.25; note.push({ p: 'tuono' }); }
  if (k.p.id === 'titano' && foe.pv / foe.pvMax < 0.5) { a *= 1.15; note.push({ p: 'titano' }); }
  if (k.p.id === 'fame') a *= 1 + Math.min(0.32, 0.08 * (D.round - 1));
  if (k.p.id === 'comando' && f.fl.cmd && m.sty === 'A') { a *= 1.25; note.push({ p: 'comando' }); }
  const g = f.g;
  if (g) {
    if (g.furia) a *= 1 + Math.min(g.furia.max, g.furia.k * (1 - f.pv / f.pvMax));
    if (g.apertura && f.last == null) { a *= 1 + g.apertura; note.push({ p: 'apertura' }); }
    if (g.caccia && foe.pv / foe.pvMax < g.caccia.thr) { a *= 1 + g.caccia.x; note.push({ p: 'caccia' }); }
    if (g.catena && f.lastSty === 'A' && m.sty === 'A') { a *= 1 + g.catena; note.push({ p: 'catena' }); }
    if (g.finale && BAD.some((b) => foe.st[b] > 0)) { a *= 1 + g.finale; note.push({ p: 'finale' }); }
  }
  if (m.ult && f.gem) a *= 1 + 0.15 * f.gem;
  if (m.exec && foe.pv / foe.pvMax < m.exec) { a *= 1.9; ctx.exec = true; }
  if (f.fl.prepActive && (m.sty === 'A' || m.sty === 'C')) { a *= 1.3; ctx.prep = true; }
  if (m.id === f.last) { a *= REP; ctx.rep = true; }
  return a;
}

/* ---------- Risoluzione di un round ---------- */
function resolve(M, idA, idB) {
  const D = M.duel;
  if (!D || D.done || M.over) return { rejected: true, error: 'nessun duello in corso', events: [], done: !!(D && D.done), res: null };
  const F = [cur(M, 0), cur(M, 1)], ids = [idA, idB], mv = [moveOf(F[0], idA), moveOf(F[1], idB)];
  for (let i = 0; i < 2; i++) { const w = why(M, i, mv[i]); if (w) return { rejected: true, error: 'mossa non legale: ' + ids[i] + ' (' + w + ')', side: i, events: [], done: false, res: null }; }
  const sc = SCN[M.scn] || {}, ev = [];
  const say = (s, t, o) => ev.push(Object.assign({ s, t }, o || {}));
  const K = F.map((f) => KIT[f.id]);
  F.forEach((f, i) => { f.stat.rounds++; });
  /* ---- fase 0: inizio round ---- */
  F.forEach((f, i) => {
    f.en = Math.min(ENMAX, f.en + 1 + (sc.en || 0));
    if (K[i].p.id === 'fame' && D.round % 2 === 0) f.en = Math.min(ENMAX, f.en + 1);
    if (K[i].p.id === 'rigen' && !(f.st.esposto > 0)) { const h = Math.min(f.pvMax - f.pv, r1(f.pvMax * 0.04)); if (h > 0) { f.pv += h; f.stat.heal += h; say(i, 'heal', { v: h, src: 'passive', pid: 'rigen' }); say(i, 'passive', { id: 'rigen', n: K[i].p.n }); } }
    if (f.g && f.g.regen && !(f.st.esposto > 0)) { const h = Math.min(f.pvMax - f.pv, r1(f.pvMax * f.g.regen)); if (h > 0) { f.pv += h; f.stat.heal += h; say(i, 'heal', { v: h, src: 'passive', pid: 'regen' }); say(i, 'passive', { id: 'regen', n: K[i].p.n }); f.stat.passives++; } }
    if (f.g && f.g.ritmo && D.round % f.g.ritmo.every === 0) { f.en = Math.min(ENMAX, f.en + f.g.ritmo.n); say(i, 'passive', { id: 'ritmo', n: K[i].p.n }); f.stat.passives++; }
    if (sc.haz && D.round >= 2) { const d = r1(f.pvMax * sc.haz); f.pv -= d; say(i, 'dmg', { v: d, fx: 'haz' }); }
    if (f.st.ardente > 0) { const d = r1(f.pvMax * 0.05); f.pv -= d; say(i, 'dmg', { v: d, fx: 'burn' }); }
  });
  if (F[0].pv <= 0 || F[1].pv <= 0) return finish(M, ev, ids, mv);
  /* ---- fase 1: costi e annuncio ---- */
  F.forEach((f, i) => { f.en -= mv[i].cost; if (mv[i].ult) { f.used.ult = 1; f.stat.ult++; } if (mv[i].uses) f.used[mv[i].id] = (f.used[mv[i].id] || 0) + 1; say(i, 'move', { id: mv[i].id, n: mv[i].n, sty: mv[i].sty, ult: !!mv[i].ult, tag: mv[i].tag || null, cost: mv[i].cost, rep: mv[i].id === f.last }); });
  const sty = mv.map((m) => m.sty);
  /* relazioni tra stili (chi batte chi), con eccezioni dei kit */
  const beats = (i) => (mv[i].beats || BEATS[sty[i]]);
  const wins = [beats(0).indexOf(sty[1]) >= 0, beats(1).indexOf(sty[0]) >= 0];
  if (wins[0] && wins[1]) { wins[0] = wins[1] = false; }
  const rel = [null, null];
  for (let i = 0; i < 2; i++) { const o = 1 - i; if (wins[i]) rel[i] = 'win'; else if (wins[o]) rel[i] = 'lose'; else rel[i] = 'even'; }
  /* ---- fase 2: dichiarazioni di interruzione ---- */
  const cut = [false, false];   /* mossa Controllo interrotta da un Attacco avversario */
  for (let i = 0; i < 2; i++) if (sty[i] === 'C' && sty[1 - i] === 'A' && !mv[i].unint && wins[1 - i]) cut[i] = true;
  const warded = [false, false]; /* Controllo annullato da una Difesa che batte il Controllo */
  for (let i = 0; i < 2; i++) if (sty[i] === 'C' && sty[1 - i] === 'D' && (wins[1 - i] || mv[1 - i].wardC)) warded[i] = true;
  const surp = [false, false];  /* Carica sorpresa da un Attacco o un Controllo */
  for (let i = 0; i < 2; i++) if (sty[i] === 'S' && (sty[1 - i] === 'A' || sty[1 - i] === 'C') && (mv[1 - i].dmg > 0)) surp[i] = true;
  /* le Cariche con Scudo si proteggono PRIMA di ricevere il colpo (sono mosse «in guardia») */
  F.forEach((f, i) => { if (mv[i].sty === 'S' && mv[i].sh) { const v = r1(mv[i].sh * (sc.sh || 1) * (mv[i].id === f.last ? 0.5 : 1)); f.shield += v; f.shLife = 2; say(i, 'shield', { v }); } });
  /* ---- fase 3: danni simultanei ---- */
  const taken = [0, 0], counter = [0, 0], landed = [false, false], dodged = [false, false], guarded = [false, false], notes = [[], []], pierced = [false, false], wasCut = [false, false];
  const cxs = [{ note: notes[0] }, { note: notes[1] }];
  const relMult = (i) => 1 + clamp((effSpd(F[i]) - effSpd(F[1 - i])) / 500, -0.06, 0.06);
  for (let j = 0; j < 2; j++) {
    const i = 1 - j, a = F[i], d = F[j], m = mv[i], dm = mv[j];
    if (!(m.dmg > 0)) continue;
    let dmg = outDmg(M, a, d, m, cxs[i]);
    const W = { by: a.name, src: m.n, tag: m.tag, steps: [], base: r1(dmg) };
    const mul = (lab, x, kind) => { dmg *= x; W.steps.push({ k: kind || 'mod', lab, x }); };
    if (cxs[i].rep) W.steps.push({ k: 'rep', lab: 'Mossa ripetuta', x: REP });
    if (cxs[i].prep) W.steps.push({ k: 'prep', lab: 'Preparazione (Carica riuscita)', x: 1.3 });
    if (cxs[i].exec) W.steps.push({ k: 'exec', lab: 'Esecuzione', x: 1.9 });
    /* tipo di danno: resistenze, vulnerabilità, scenario */
    let tm = (d.m[m.tag] || 1) * (d.vul[m.tag] || 1); if (d.fl.arcane && m.tag === 'magia') tm *= 0.75;
    const sm = (sc.tag && sc.tag[m.tag]) || 1;
    if (tm < 0.995) W.steps.push({ k: 'res', lab: d.name + ' resiste al tipo ' + m.tag, x: tm }); else if (tm > 1.005) W.steps.push({ k: 'vul', lab: d.name + ' è vulnerabile al tipo ' + m.tag, x: tm });
    if (sm !== 1) W.steps.push({ k: 'scn', lab: sc.n + ': ' + m.tag, x: sm });
    dmg *= tm * sm;
    if (d.st.esposto > 0 && !(d.fl.metal && D.round <= 2)) mul('Esposto', 1.25, 'st');
    /* interruzioni e annullamenti subiti dalla mossa in uscita */
    if (cut[i]) { mul('Interrotta dall’Attacco avversario', 0.5, 'cut'); }
    if (warded[i]) { mul('Annullata dalla Difesa avversaria', 0.4, 'cut'); }
    if (m.sty === 'A' && dm.sty === 'C' && wins[i]) { mul('L’Attacco interrompe il Controllo', 1.25 * relMult(i), 'rel'); }
    if ((m.sty === 'A' || m.sty === 'C') && dm.sty === 'S') { mul('Colpisce chi sta caricando', SURPRISE, 'rel'); }
    if (m.sty === 'C' && dm.sty === 'D' && wins[i]) { mul('Il Controllo aggira la Difesa', AROUND * relMult(i), 'rel'); pierced[j] = true; }
    /* passiva Senso di ragno / tuta Iron Spider */
    if (K[j].p.id === 'senso' && m.sty === 'A' && !d.fl.senso) { d.fl.senso = 1; dodged[j] = true; W.out = 'evitato'; say(j, 'passive', { id: 'senso', n: K[j].p.n }); say(j, 'miss', { fx: 'dodge' }); d.stat.passives++; continue; }
    if (d.fl.ironspider && m.unavoid && !d.fl.isUsed) { d.fl.isUsed = 1; mul('Tuta Iron Spider', 0.5); say(j, 'passive', { id: 'ironspider', n: 'Mentore e allievo' }); d.stat.passives++; }
    /* Difesa */
    if (dm.sty === 'D' && m.sty === 'A') {
      const red = (dm.red == null ? 0.5 : dm.red) * (dm.id === d.last ? 0.5 : 1);
      const speedOk = dm.evade && !m.unavoid && (dm.always || (effSpd(d) + 10 + (sc.dodge || 0) + ((d.g && d.g.schiva) || 0) >= effSpd(a) - 15)) && !(d.st.stordito > 0);
      if (dm.evade && speedOk) {
        dodged[j] = true; W.out = 'evitato'; say(j, 'miss', { fx: 'dodge', n: dm.n }); guarded[j] = true;
        if (dm.react && dm.react.on.indexOf(m.sty) >= 0) counter[j] += d.A * dm.react.dmg * (dm.id === d.last ? REP : 1) * (dm.react.pierce ? 1 : 1); if (dm.react) say(j, 'counter', { n: dm.react.n || dm.n, tag: dm.react.tag }), d.stat.counters++;
        continue;
      }
      const eff = dm.evade ? red * 0.5 : red;   /* schivata fallita: parata dimezzata */
      const pr = Math.min(1, (m.pierce || 0) + ((a.g && a.g.perfora) || 0)), gx = Math.min(1, (1 - eff * (1 - pr)) * ((d.g && d.g.guardia) || 1));
      mul('Difesa ' + dm.n + (pr > 0 ? ' (ne ignora il ' + r1(pr * 100) + '%)' : ''), gx, 'guard'); guarded[j] = true; d.stat.guard = (d.stat.guard || 0) + 1;
      if (dm.react && dm.react.on.indexOf(m.sty) >= 0 && !(dm.evade && !speedOk)) { counter[j] += d.A * dm.react.dmg * (dm.id === d.last ? REP : 1); say(j, 'counter', { n: dm.react.n || dm.n, tag: dm.react.tag }); d.stat.counters++; }
    } else if (dm.sty === 'D' && m.sty === 'C' && warded[i]) { guarded[j] = true; if (dm.react && dm.react.on.indexOf('C') >= 0) { counter[j] += d.A * dm.react.dmg; say(j, 'counter', { n: dm.react.n || dm.n, tag: dm.react.tag }); d.stat.counters++; } }
    else if (dm.sty === 'D') { /* Controllo/Carica contro Difesa non parante */ }
    /* passive difensive generiche */
    if (d.g && d.g.fortifica && d.pv / d.pvMax > d.g.fortifica.thr && dmg > 0) { mul(K[j].p.n, 1 - d.g.fortifica.r, 'pas'); d.stat.passives++; }
    /* passive difensive */
    if (K[j].p.id === 'tempo' && !d.fl.tempo && dmg > 0.2 * d.pvMax) { d.fl.tempo = 1; mul('Manipolazione temporale', 0.5, 'pas'); say(j, 'passive', { id: 'tempo', n: K[j].p.n }); d.stat.passives++; }
    /* Scudo */
    if (d.shield > 0) { const ab = Math.min(d.shield, dmg); d.shield -= ab; dmg -= ab; if (ab > 0) { W.absorbed = r1(ab); say(j, 'absorb', { v: r1(ab) }); } }
    taken[j] += dmg; landed[i] = dmg > 0; W.final = r1(dmg); cxs[j].why = W; wasCut[j] = false; ev.push({ s: j, t: 'why', why: W });
  }
  /* contrattacchi: non si possono parare, ma gli Scudi li assorbono; contano resistenze e scenario del tipo di danno della contromossa */
  for (let j = 0; j < 2; j++) if (counter[j] > 0) {
    const o = F[1 - j], rk = KIT[F[j].id].m.find((x) => x.react), tg = rk && rk.react.tag;
    let c = counter[j] * REACTK * (tg ? (o.m[tg] || 1) * (o.vul[tg] || 1) * ((sc.tag && sc.tag[tg]) || 1) : 1);
    if (o.shield > 0) { const ab = Math.min(o.shield, c); o.shield -= ab; c -= ab; }
    taken[1 - j] += c; landed[j] = landed[j] || c > 0;
  }
  /* applicazione dei danni */
  const dealt = [0, 0];
  for (let j = 0; j < 2; j++) {
    const d = F[j], x = r1(taken[j]); if (x <= 0) continue;
    let hit = x;
    d.pv -= hit; dealt[1 - j] = hit;
    if (d.pv <= 0 && d.g && d.g.tenacia && !d.fl.ten) { d.fl.ten = 1; d.pv = 1; say(j, 'passive', { id: 'tenacia', n: K[j].p.n }); d.stat.passives++; } F[1 - j].stat.dealt += hit; d.stat.taken += hit;
    say(j, 'dmg', { v: hit, fx: mv[1 - j].ult ? 'ult' : 'hit', tag: mv[1 - j].tag || null, by: 1 - j, crit: hit >= d.pvMax * 0.2 });
    if (K[j].p.id === 'rabbia' && hit >= d.pvMax * 0.12) { d.en = Math.min(ENMAX, d.en + 1); say(j, 'passive', { id: 'rabbia', n: K[j].p.n }); d.stat.passives++; }
  }
  /* ---- fase 4: effetti (stati, risorse) ---- */
  const dE = [0, 0], dH = [0, 0];
  const apply = (t, s, e) => {   /* applica un operatore al combattente t (indice s) */
    const k = e[0];
    if (k === 'st') {
      if (K[s].p.id === 'rigen' && !t.fl.quarta && ['stordito', 'sigillato', 'rallentato', 'esposto', 'indebolito', 'ardente'].indexOf(e[1]) >= 0 && F[1 - s]) { t.fl.quarta = 1; say(s, 'passive', { id: 'quarta', n: 'Quarta parete' }); t.stat.passives++; return; }
      if (t.g && t.g.immune && t.g.immune.indexOf(e[1]) >= 0) { say(s, 'passive', { id: 'immune', n: K[s].p.n }); t.stat.passives++; return; }
      if (t.fl.arcane && e[1] === 'sigillato') { say(s, 'passive', { id: 'arcane', n: 'Mistica e tuono' }); return; }
      let dur = e[2]; if (K[s].p.id === 'fame') { dur -= 1; if (dur <= 0) { say(s, 'passive', { id: 'fame', n: 'Fame di mondi' }); return; } }
      t.st[e[1]] = Math.max(t.st[e[1]] || 0, dur); t.fl.newst = (t.fl.newst || []).concat(e[1]); say(s, 'status', { st: e[1], dur });
    } else if (k === 'sh') { t.shield += r1(e[1] * (sc.sh || 1)); t.shLife = 2; say(s, 'shield', { v: r1(e[1] * (sc.sh || 1)) }); }
    else if (k === 'sh0') { if (t.shield > 0) say(s, 'break', {}); t.shield = 0; }
    else if (k === 'cleanse') { const had = BAD.some((b) => t.st[b] > 0); BAD.forEach((b) => delete t.st[b]); if (had) say(s, 'cleanse', {}); }
    else if (k === 'heal') dH[s] += r1(t.pvMax * e[1]);
    else if (k === 'en') dE[s] += e[1];
  };
  for (let i = 0; i < 2; i++) {
    const f = F[i], o = F[1 - i], m = mv[i];
    const ok = !cut[i] && !warded[i];
    /* effetti sul nemico: solo se la mossa va a segno */
    if (m.foe) {
      const hits = !(m.dmg > 0) || (landed[i] && !dodged[1 - i]);
      const throughGuard = m.sty === 'C' || !guarded[1 - i] || m.pierce >= 0.5;
      if (ok && hits && throughGuard && !dodged[1 - i]) for (const e of m.foe) apply(o, 1 - i, e);
      else if (!ok) say(i, 'note', { t2: 'fizzle', n: m.n, why: cut[i] ? 'interrotta' : 'annullata' });
      else if (guarded[1 - i] && m.dmg > 0) say(i, 'note', { t2: 'blocked', n: m.n });
    }
    /* effetti su di sé */
    if (m.self) for (const e of m.self) { if (m.sty === 'S' && surp[i] && (e[0] === 'heal' || e[0] === 'sh')) { if (e[0] === 'heal') apply(f, i, ['heal', e[1] / 2]); else apply(f, i, e); } else if (!cut[i] || m.sty !== 'C') apply(f, i, e); }
    if (m.sty === 'S') { const half = surp[i] || mv[i].id === f.last; dE[i] += Math.floor((m.en != null ? m.en : 2) / (half ? 2 : 1)) + (half && (m.en || 2) % 2 && false ? 1 : 0); if (m.heal) dH[i] += r1(f.pvMax * m.heal / (half ? 2 : 1)); if (m.gem && f.gem < 3 && !surp[i]) { f.gem++; say(i, 'passive', { id: 'gemma', n: 'Gemma dell’Infinito (' + f.gem + ')' }); } if (surp[i]) say(i, 'note', { t2: 'surprised', n: m.n }); else if (half) say(i, 'note', { t2: 'repeat', n: m.n }); }
    if (m.sty === 'D') {
      const absorbed = guarded[i] || wins[i] || sty[1 - i] !== 'C' || warded[1 - i];
      if (m.sh) apply(f, i, ['sh', m.sh]);
      if (m.heal) dH[i] += r1(f.pvMax * m.heal);
      if (m.self) for (const e of m.self) apply(f, i, e);
      if (wins[i] || (sty[1 - i] === 'A' && guarded[i])) dE[i] += 1;   /* una Difesa riuscita dà 1 Energia */
      if (K[i].p.id === 'campo' && (wins[i] || guarded[i]) && sty[1 - i] === 'A') apply(f, i, ['sh', 10]);
      if (K[i].p.id === 'comando' && guarded[i] && sty[1 - i] === 'A') { f.fl.cmd = 2; dE[i] += 1; say(i, 'passive', { id: 'comando', n: K[i].p.n }); f.stat.passives++; }
      if (f.fl.united && guarded[i] && !f.fl.unitedUsed && sty[1 - i] === 'A') { f.fl.unitedUsed = 1; dE[i] += 1; say(i, 'passive', { id: 'united', n: 'Avengers uniti' }); }
      if (sty[1 - i] === 'C' && !warded[1 - i] && !wins[i]) say(i, 'note', { t2: 'bypassed', n: m.n });
    }
    if (m.sty === 'S' && sty[1 - i] === 'D') { dE[i] += 1; say(i, 'note', { t2: 'tempo', n: m.n });
    }
    if (m.drain && dealt[i] > 0) dH[i] += r1(dealt[i] * m.drain);
    if (f.g && dealt[i] > 0) {
      if (f.g.vampiro) { dH[i] += r1(dealt[i] * f.g.vampiro); say(i, 'passive', { id: 'vampiro', n: K[i].p.n }); f.stat.passives++; }
      if (f.g.colpisce && m.sty === 'A' && !f.fl.hit1 && !dodged[1 - i]) { f.fl.hit1 = 1; apply(o, 1 - i, ['st', f.g.colpisce.st, f.g.colpisce.dur]); say(i, 'passive', { id: 'colpisce', n: K[i].p.n }); f.stat.passives++; }
    }
    if (counter[i] > 0 && m.react) { if (m.react.foe) for (const e of m.react.foe) apply(o, 1 - i, e); if (m.react.self) for (const e of m.react.self) apply(f, i, e); if (m.react.en) dE[i] += m.react.en; }
    if (K[i].p.id === 'simbionte' && dealt[i] > 0) { dH[i] += r1(dealt[i] * 0.25); say(i, 'passive', { id: 'simbionte', n: K[i].p.n }); f.stat.passives++; }
    if (m.sty === 'A' && K[i].p.id === 'comando' && f.fl.cmd) { /* il bonus si consuma */ }
  }
  /* risorse */
  F.forEach((f, i) => {
    if (dH[i] > 0) { const sc2 = sc.rec || 1; let x = Math.min(f.pvMax - f.pv, r1(dH[i] * ((mv[i].sty === 'S' || mv[i].sty === 'D') ? sc2 : 1))); if (x > 0) { f.pv += x; f.stat.heal += x; say(i, 'heal', { v: x }); } }
    if (dE[i]) { const before = f.en; f.en = clamp(f.en + dE[i], 0, ENMAX); if (f.en !== before) say(i, 'en', { v: f.en - before }); }
    if (K[i].p.id === 'comando' && f.fl.cmd && mv[i].sty === 'A') f.fl.cmd = 0; else if (f.fl.cmd) f.fl.cmd--;
    if (f.g && f.g.ultimo && !f.fl.ult2 && f.pv > 0 && f.pv / f.pvMax < f.g.ultimo.thr) { f.fl.ult2 = 1; f.shield += f.g.ultimo.sh; f.shLife = 2; BAD.forEach((b) => delete f.st[b]); say(i, 'passive', { id: 'ultimo', n: K[i].p.n }); say(i, 'shield', { v: f.g.ultimo.sh }); f.stat.passives++; }
    /* Piano di riserva */
    if (K[i].p.id === 'piano' && !f.fl.piano && f.pv > 0 && f.pv / f.pvMax < 0.4) { f.fl.piano = 1; f.shield += 25; f.shLife = 2; BAD.forEach((b) => delete f.st[b]); say(i, 'passive', { id: 'piano', n: K[i].p.n }); say(i, 'shield', { v: 25 }); f.stat.passives++; }
    /* Armatura adattiva: primo colpo di un tipo */
    if (K[i].p.id === 'adatta') { const w = F[i].fl.lastHitTag; const t = mv[1 - i].dmg > 0 && taken[i] > 0 ? mv[1 - i].tag : null; if (t && !f.fl['ad_' + t]) { f.fl['ad_' + t] = 1; f.m[t] = (f.m[t] || 1) * 0.75; say(i, 'passive', { id: 'adatta', n: K[i].p.n, tag: t }); f.stat.passives++; } }
    f.fl.prepActive = (mv[i].sty === 'S' && !surp[i] && mv[i].id !== f.last) ? 1 : 0;
    f.last = mv[i].id; f.lastSty = mv[i].sty;
  });
  return finish(M, ev, ids, mv, { wins, cut, warded, surp, rel });
}
function finish(M, ev, ids, mv, extra) {
  const D = M.duel, F = [cur(M, 0), cur(M, 1)];
  F.forEach((f) => { for (const k in f.st) { if (f.fl.newst && f.fl.newst.indexOf(k) >= 0) continue; f.st[k]--; if (f.st[k] <= 0) delete f.st[k]; } f.fl.newst = null; if (f.shield > 0) { f.shLife--; if (f.shLife <= 0) f.shield = 0; } });
  D.hist[0].push(ids[0]); D.hist[1].push(ids[1]);
  const ko = F.map((f) => f.pv <= 0);
  const end = ko[0] || ko[1] || D.round >= (M.opt.rounds || ROUNDS); let res = null;
  if (extra) ev.push({ t: 'rel', wins: extra.wins, cut: extra.cut, warded: extra.warded, surp: extra.surp });
  if (end) {
    let w = -1;
    if (ko[0] && ko[1]) w = -1; else if (ko[0]) w = 1; else if (ko[1]) w = 0; else { const p0 = F[0].pv / F[0].pvMax, p1 = F[1].pv / F[1].pvMax; w = p0 > p1 + 1e-9 ? 0 : p1 > p0 + 1e-9 ? 1 : F[0].pv > F[1].pv ? 0 : F[1].pv > F[0].pv ? 1 : -1; }
    res = { winner: w, ko: ko[0] || ko[1], byPoints: !(ko[0] || ko[1]), round: D.round }; D.done = true; D.res = res;
    F.forEach((f, i) => { if (w !== i) { f.out = true; f.pv = Math.min(f.pv, 0); } else if (ko[1 - i]) f.stat.kos++; });
    ev.push({ s: w, t: 'end', ko: ko[0] || ko[1] });
    const T = M.teams; if (T.some((t) => alive(t).length === 0)) { M.over = true; const a0 = alive(T[0]).length, a1 = alive(T[1]).length; M.winner = a0 === 0 && a1 === 0 ? -1 : a0 === 0 ? 1 : 0; }
    else if (w >= 0) { const W = F[w]; W.pv += r1((W.pvMax - W.pv) * 0.2); }
  } else D.round++;
  return { events: ev, done: D.done, res };
}
function nextIdx(M, s) { const T = M.teams[s], f = T.fs[T.cur]; if (f.pv > 0 && !f.out) return T.cur; const a = alive(T); return a.length ? a[0] : -1; }
function advance(M, pa, pb) {
  if (M.over) return false;
  const ok = (s, i) => i != null && M.teams[s].fs[i] && M.teams[s].fs[i].pv > 0 && !M.teams[s].fs[i].out;
  startDuel(M, ok(0, pa) ? pa : nextIdx(M, 0), ok(1, pb) ? pb : nextIdx(M, 1)); return true;
}
function needsPick(M, s) { const T = M.teams[s], f = T.fs[T.cur]; return !M.over && (f.pv <= 0 || !!f.out) && alive(T).length > 1; }

/* ---------- Anteprima senza rivelare la scelta del nemico ----------
 * Per ogni mossa legale del nemico si simula il round su una copia: l'intervallo min–max è quindi VALIDO per qualunque scelta del nemico e non dipende da quale scelga. */
function lclone(M) {
  return { rules: M.rules, opt: M.opt, scn: M.scn, duel: clone(M.duel), over: M.over, winner: M.winner, n: M.n,
    last: M.last, teams: M.teams.map((T) => ({ ids: T.ids, info: T.info, cur: T.cur, fs: T.fs.map((f, i) => (i === T.cur ? clone(f) : f)) })) };
}
function sim(M, a, b) { const C = lclone(M); const r = resolve(C, a, b); return { C, r }; }
function preview(M, s, moveId) {
  /* Intervalli su TUTTE le risposte legali del nemico (la scelta della CPU non è rivelata). Danni, cure, scudi ed esito sono contati dagli EVENTI,
   * mai dalla differenza dei PV: l'eliminazione ai punti e il recupero del vincitore non sono danni né cure della mossa. */
  const foeMoves = legal(M, 1 - s), rg = () => [Infinity, 0];
  const out = { dealt: rg(), taken: rg(), heal: rg(), shield: rg(), dot: rg(), en: [Infinity, -Infinity], elim: { win: false, lose: false, winPts: false, losePts: false, draw: false }, rows: [] };
  const me0 = cur(M, s);
  const ext = (a, v) => { a[0] = Math.min(a[0], v); a[1] = Math.max(a[1], v); };
  for (const fm of foeMoves) {
    const { C, r } = sim(M, s === 0 ? moveId : fm, s === 0 ? fm : moveId); if (r.rejected) continue;
    const me = cur(C, s), t = { dealt: 0, taken: 0, heal: 0, shield: 0, dot: 0 };
    for (const e of r.events) {
      if (e.t === 'dmg') { const dot = e.fx === 'haz' || e.fx === 'burn'; if (e.s === s) t[dot ? 'dot' : 'taken'] += e.v; else t[dot ? 'dot' : 'dealt'] += e.v; }
      else if (e.t === 'heal' && e.s === s) t.heal += e.v;
      else if (e.t === 'shield' && e.s === s) t.shield += e.v;
    }
    for (const k of ['dealt', 'taken', 'heal', 'shield', 'dot']) { t[k] = r1(t[k]); ext(out[k], t[k]); }
    ext(out.en, me.en - me0.en);
    const res = r.res; if (res) { if (res.winner === s) out.elim[res.ko ? 'win' : 'winPts'] = true; else if (res.winner === 1 - s) out.elim[res.ko ? 'lose' : 'losePts'] = true; else out.elim.draw = true; }
    out.rows.push({ foe: fm, dealt: t.dealt, taken: t.taken, heal: t.heal, shield: t.shield });
  }
  if (!isFinite(out.dealt[0])) for (const k of ['dealt', 'taken', 'heal', 'shield', 'dot']) out[k] = [0, 0];
  if (!isFinite(out.en[0])) out.en = [0, 0];
  return out;
}

/* ---------- Testo generato dai parametri (mai in disaccordo col motore) ---------- */
const TAGN = { fisico: 'Fisico', tuono: 'Tuono', magia: 'Magia', tecnologia: 'Tecnologia', magnetismo: 'Magnetismo', cosmico: 'Cosmico', abisso: 'Abisso', energia: 'Energia', psichico: 'Psichico', fuoco: 'Fuoco', elettrico: 'Elettrico', gelo: 'Gelo', veleno: 'Veleno', sonico: 'Sonico' };
function describe(m) {
  const l = [];
  if (m.dmg > 0) l.push('Danno ×' + String(m.dmg).replace('.', ',') + ' (' + (TAGN[m.tag] || m.tag) + ')' + (m.unavoid ? ', non schivabile' : '') + (m.pierce ? ', ignora il ' + r1(m.pierce * 100) + '% della Difesa' : ''));
  if (m.sty === 'D') l.push((m.evade ? 'Schiva l’Attacco' + (m.always ? ' (sempre)' : '') + '; se fallisce, para il ' + r1((m.red == null ? 0.55 : m.red) * 50) + '%' : 'Riduce l’Attacco del ' + r1((m.red == null ? 0.55 : m.red) * 100) + '%') + (m.beats && m.beats.indexOf('C') >= 0 ? ' e annulla il Controllo' : ''));
  if (m.react) l.push('Contromossa «' + (m.react.n || m.n) + '»: risponde con danno ×' + String(m.react.dmg).replace('.', ',') + (m.react.pierce ? ' (ignora le difese)' : ''));
  if (m.exec) l.push('Esecuzione sotto il ' + r1(m.exec * 100) + '% dei PV (×1,9)');
  const fe = (a) => a.map((e) => e[0] === 'st' ? ST[e[1]].n + ' ' + e[2] + 'r' : e[0] === 'en' ? (e[1] > 0 ? '+' : '') + e[1] + ' Energia' : e[0] === 'sh0' ? 'spezza lo Scudo' : e[0] === 'sh' ? 'Scudo ' + e[1] : e[0] === 'heal' ? 'cura ' + r1(e[1] * 100) + '%' : e[0] === 'cleanse' ? 'rimuove gli stati' : '').filter(Boolean).join(', ');
  if (m.foe) l.push('Sul nemico: ' + fe(m.foe));
  const me = (m.self || []).concat(m.sh ? [['sh', m.sh]] : [], m.heal ? [['heal', m.heal]] : [], m.sty === 'S' ? [['en', m.en != null ? m.en : 2]] : []); if (me.length) l.push('Su di sé: ' + fe(me));
  if (m.gem) l.push('+1 Gemma (max 3)'); if (m.drain) l.push('Si cura del ' + r1(m.drain * 100) + '% del danno');
  if (m.unint && m.sty === 'C') l.push('Non interrompibile');
  return l;
}

/* ---------- CPU ----------
 * Livelli: recluta (istintiva, semplice) · agente (best-reply su ciò che ha osservato) · stratega (gioco misto: equilibrio approssimato della matrice 1-ply). Nessun bonus a statistiche o risorse. */
function evalSide(M, s) {
  const me = cur(M, s), fo = cur(M, 1 - s);
  let v = 100 * (Math.max(0, me.pv) / me.pvMax - Math.max(0, fo.pv) / fo.pvMax);
  v += 4 * (Math.min(me.en, 5) - Math.min(fo.en, 5)) + 0.05 * (me.shield - fo.shield) + (me.used.ult ? 0 : 3) - (fo.used.ult ? 0 : 3) + (me.fl.prepActive ? 6 : 0) - (fo.fl.prepActive ? 6 : 0);
  const bad = (f) => (f.st.stordito ? 7 : 0) + (f.st.esposto ? 8 : 0) + (f.st.rallentato ? 4 : 0) + (f.st.sigillato ? 5 : 0) + (f.st.ardente ? 5 : 0) - (f.st.furia ? 6 : 0);
  v -= bad(me) - bad(fo);
  if (me.pv <= 0) v -= 1000; if (fo.pv <= 0) v += 1000;
  return v;
}
function matrix(M, s) {
  const mine = legal(M, s), theirs = legal(M, 1 - s), P = [];
  for (const a of mine) { const row = []; for (const b of theirs) { const { C } = sim(M, s === 0 ? a : b, s === 0 ? b : a); row.push(evalSide(C, s)); } P.push(row); }
  return { mine, theirs, P };
}
function nash(P, it) {   /* gioco a somma zero: gioco fittizio, ritorna la strategia mista del giocatore di riga */
  const n = P.length, m = P[0].length, cr = new Array(n).fill(0), cc = new Array(m).fill(0); let ri = 0, ci = 0;
  for (let t = 0; t < (it || 400); t++) {
    cr[ri]++; cc[ci]++;
    let bi = 0, bv = -Infinity; for (let i = 0; i < n; i++) { let v = 0; for (let j = 0; j < m; j++) v += P[i][j] * cc[j]; if (v > bv) { bv = v; bi = i; } } ri = bi;
    let bj = 0, bw = Infinity; for (let j = 0; j < m; j++) { let v = 0; for (let i = 0; i < n; i++) v += P[i][j] * cr[i]; if (v < bw) { bw = v; bj = j; } } ci = bj;
  }
  const tot = cr.reduce((a, b) => a + b, 0); return cr.map((x) => x / tot);
}
function pick(M, s, level, rnd, memo) {
  const lg = legal(M, s); if (lg.length === 1) return lg[0];
  const f = cur(M, s), fo = cur(M, 1 - s), r = rnd || Math.random;
  if (level === 'recluta') {
    const w = lg.map((id) => { const m = moveOf(f, id); let x = m.sty === 'A' ? 3 : m.sty === 'D' ? 1.4 : m.sty === 'S' ? 1.2 : 1.6; if (m.ult) x = 3.5; if (id === f.last) x *= 0.5; if (f.pv / f.pvMax < 0.35 && m.sty === 'D') x *= 2; return x; });
    let t = w.reduce((a, b) => a + b, 0) * r(), i = 0; while (i < w.length - 1 && t > w[i]) { t -= w[i]; i++; } return lg[i];
  }
  const mx = matrix(M, s);
  if (level === 'agente') {
    /* modello dell'avversario: frequenza degli stili osservati (con prior uniforme) */
    const hist = M.duel.hist[1 - s], cnt = { A: 1, D: 1, C: 1, S: 1 }; hist.forEach((id) => { const m = moveOf(fo, id); if (m) cnt[m.sty] += 2; });
    const wt = mx.theirs.map((id) => cnt[moveOf(fo, id).sty]); const tw = wt.reduce((a, b) => a + b, 0);
    let bi = 0, bv = -Infinity; mx.P.forEach((row, i) => { let v = 0; row.forEach((x, j) => { v += x * wt[j] / tw; }); v += (r() - 0.5) * 0.4; if (v > bv) { bv = v; bi = i; } }); return mx.mine[bi];
  }
  const mixed = nash(mx.P, 300); let t = r(), i = 0, acc = 0; for (; i < mixed.length; i++) { acc += mixed[i]; if (t <= acc) break; } return mx.mine[Math.min(i, mixed.length - 1)];
}
function mkRng(seed, n) { let a = (seed >>> 0) + (n || 0) * 0x9E3779B9; const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return f; }

/* G1.13 — kit dei 108 combattenti restanti (generati da tools/g113/gen_kits.js): fusione idempotente nel registro dei kit, delle sinergie e dei costi. */
(function () {
  if (typeof process !== 'undefined' && process.env && process.env.TVA_PILOT_ONLY) return;   /* riferimento stabile G1.12.1: solo i 12 pilota (test e generatori di forza) */
  let X = null; try { X = typeof module !== 'undefined' && module.exports ? require('./kits108.js') : root.TvaKits108; } catch (e) { X = null; }
  if (!X) return;
  for (const id in X.KIT) if (!KIT[id]) { KIT[id] = X.KIT[id]; ULT_COST[id] = X.KIT[id].u.cost; }
  for (const id in (X.COSTADJ || {})) COSTADJ[id] = X.COSTADJ[id];   /* G1.13: ricalibrazione dei soli costi (statistiche mai alterate) sul roster completo */
  for (const sy of (X.SYN || [])) if (!SYN.some((o) => o.ids.length === sy.ids.length && o.ids.every((i) => sy.ids.indexOf(i) >= 0))) SYN.push(sy);
})();
/* stesso personaggio in due versioni (base + trasformazione): non possono stare nella stessa squadra */
const sameChar = (a, b) => !!(a && b && a.id !== b.id && (a.base === b.id || b.base === a.id || (a.base && a.base === b.base)));
const api = { sameChar, RULES, REV, ROUNDS, ENMAX, EN0, BUDGET, STY, BEATS, ST, BAD, SCN, KIT, SYN, COST, COSTADJ, ULT_COST, costOf, tcost, makeFighter, newMatch, startDuel, advance, resolve, legal, why, moveOf, allMoves, needsPick, nextIdx, alive, cur, effSpd,
  preview, sim, lclone, describe, matrix, nash, pick, evalSide, mkRng, REP, TAGN };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TvaCombat12 = api;
})(typeof window !== 'undefined' ? window : globalThis);
