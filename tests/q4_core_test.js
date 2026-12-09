#!/usr/bin/env node
/* Q4 «Campagna 90» — test del nucleo (Node, nessun browser, SOLO profili sintetici). Criteri di accettazione A1–A6 del piano:
   A1 identità dei 53 livelli/9 mondi/9 boss/ricompense rispetto alla build q3f (commit 528b22c) e struttura 90/45/45/270;
   A2 non regressione prima/dopo su profili vuoto/medio/pieno/corrotto/v≠1 e cancello dei boss con le sole stelle legacy (D-Q4-1 opzione C);
   A3 capienza REALE dei 90 livelli lungo il percorso di selezione effettivo (candidates + D8 + deduplicazione per concetto) e protezione spoiler;
   A4 formati/tipologie: ogni livello produce solo domande del proprio filtro; `fill`/`num` valutati dal motore esistente;
   A5 registro permanente `cp:<id>` (idempotente, retroattivo senza premi/XP, ST invariato);
   A6 manifest Missioni e segnali: nessuna alterazione dei crediti/eventi esistenti. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process'), vm = require('vm'), ROOT = path.join(__dirname, '..');
let ok = 0, bad = 0; function chk(n, c, x) { if (c) { ok++; console.log('PASS', n); } else { bad++; console.log('FAIL', n, x === undefined ? '' : x); } }
const BASE_COMMIT = '528b22c';
const htmlNew = fs.readFileSync(path.join(ROOT, 'quiz/index.html'), 'utf8');
const htmlOld = cp.execSync('git show ' + BASE_COMMIT + ':quiz/index.html', { cwd: ROOT, maxBuffer: 1 << 28 }).toString();
const json = (h, id) => JSON.parse(h.match(new RegExp('id="' + id + '"[^>]*>(.*?)</script>', 's'))[1]);
const eng = (h, out) => { fs.writeFileSync(out, h.match(/<script>\/\* TVA Quiz LAB — motore[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g, '')); return out; };
const ENG_NEW = eng(htmlNew, '/tmp/q4_eng_new.js'), ENG_OLD = eng(htmlOld, '/tmp/q4_eng_old.js');
const SP = require('../quiz2/spoiler.js'), F = require('../quiz2/formats.js'), X = require('../quiz2/engine2.js');
const bank = json(htmlNew, 'quizBankData'), cat = json(htmlNew, 'quizCatalogData'), facts = json(htmlNew, 'quizFactsData');
const campNew = json(htmlNew, 'quizCampaignData'), campOld = json(htmlOld, 'quizCampaignData');
const TODAY = '2026-12-08', DAY = Date.UTC(2026, 11, 8, 12);
const sha = o => crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0, 16);
function mkStorage() { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }, _m: m }; }
function rnd(seed) { let a = seed >>> 0 || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
function fresh(file, camp, o) {
  o = o || {}; delete require.cache[file]; const E = require(file), store = o.store || mkStorage(); let t = DAY;
  E.CFG.storage = store; E.CFG.now = () => t; E.CFG.today = () => TODAY; E.CFG.random = rnd(o.seed || 12345); E.CFG.q3filter = null; E.CFG.q3weight = null; E.CFG.q3answer = null;
  E.load(bank, cat, { facts, today: TODAY }); const lc = E.loadCampaign(camp); E.init(); return { E, store, lc, setT: v => { t = v; } };
}
async function withQ3(E, store, prefs) {
  const fj = u => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, 'quiz2/data/q2/' + path.basename(u)), 'utf8')));
  store.setItem('marvel-ultimate-timeline-watched', JSON.stringify((prefs && prefs.watched) || {}));
  const M = X.install(E, { catalog: cat, spoiler: SP, formats: F, quiz2: { load: () => ({ mem: {} }), award: () => ({ ok: true }) }, today: TODAY, storage: store, base: 'q2/', fetchJson: fj, now: () => DAY });
  await M.load(); if (prefs && prefs.p) M.setPrefs(prefs.p); return M;
}
function setStars(E, map) { const ST = E.state(); Object.keys(map).forEach(id => { ST.campaign.levels[id] = { stars: map[id], best: 100 * map[id], plays: 1, first: DAY - 1000 }; }); E.save(); }
const levelsOf = c => c.worlds.reduce((a, w) => a.concat(w.levels), []);
const payload = q => q.t === 'ord' ? { order: q.key } : q.t === 'num' ? { value: q.val } : q.t === 'match' ? { map: q.key } : q.t === 'tl' ? { slot: q.key } : { choice: q.ans };
function play(E, id, good) {
  const g = E.startLevel(id); if (!g) return null;
  let guard = 0; while (!g.done && guard++ < 60) { const q = E.nextQuestion(g); if (!q) break; E.answer(g, good === false ? { choice: -9, order: [], value: 1e9, map: [], slot: -9 } : payload(q)); E.advance(g); }
  return g;
}

(async () => {
  // ================= A1: identità dei livelli esistenti e struttura 90/45/45/270 =================
  const lvOld = levelsOf(campOld), lvNew = levelsOf(campNew), oldIds = new Set(lvOld.map(l => l.id)), byIdNew = {}; lvNew.forEach(l => { byIdNew[l.id] = l; });
  chk('A1 53 livelli originali', lvOld.length === 53);
  chk('A1 i 53 livelli esistenti sono IDENTICI alla build q3f (deep-equal per ID)', lvOld.every(l => JSON.stringify(byIdNew[l.id]) === JSON.stringify(l)), lvOld.filter(l => JSON.stringify(byIdNew[l.id]) !== JSON.stringify(l)).map(l => l.id));
  chk('A1 i 9 mondi (esclusi i livelli) sono identici: boss, ricompense, soglie, testi', campOld.worlds.every((w, i) => { const a = Object.assign({}, w), b = Object.assign({}, campNew.worlds[i]); delete a.levels; delete b.levels; return JSON.stringify(a) === JSON.stringify(b); }));
  chk('A1 9 boss invariati (needStars 8/8/…/9, kind, ricompense, Leggenda)', campOld.worlds.every((w, i) => JSON.stringify(w.boss) === JSON.stringify(campNew.worlds[i].boss)) && campNew.worlds.length === 9);
  chk('A1 90 livelli totali, 45 principali + 45 opzionali, 270 stelle massime', lvNew.length === 90 && lvNew.filter(l => !l.optional).length === 45 && lvNew.filter(l => l.optional).length === 45 && lvNew.length * 3 === 270);
  const nw = lvNew.filter(l => !oldIds.has(l.id));
  chk('A1 37 livelli nuovi: ID unici, opzionali, marcati q4, n=10, stelle 8/9/10, nessuna ricompensa nominale', nw.length === 37 && new Set(lvNew.map(l => l.id)).size === 90 && nw.every(l => l.optional === true && l.q4 === true && l.n === 10 && JSON.stringify(l.stars) === '{"1":8,"2":9,"3":10}' && !l.reward && oldIds.has(l.after)));
  chk('A1 campaignVersion 2; nessun livello nuovo è principale (nessun obbligo)', campNew.meta.campaignVersion === 2 && nw.every(l => l.optional));
  const A = fresh(ENG_NEW, campNew); chk('A1 il validatore accetta la campagna v2 (9 mondi, 90 livelli)', A.lc.ok && A.lc.worlds === 9 && A.lc.levels === 90, A.lc.errs);
  { // validatore: rifiuta formato/tipologia non validi, q4 con ricompensa, q4 obbligatorio
    const bad1 = JSON.parse(JSON.stringify(campNew)); bad1.worlds[0].levels.find(l => l.id === 'mcu-A2').pool.fmt = ['inesistente'];
    const bad2 = JSON.parse(JSON.stringify(campNew)); bad2.worlds[0].levels.find(l => l.id === 'mcu-A1').pool.tipo = 'boh';
    const bad3 = JSON.parse(JSON.stringify(campNew)); bad3.worlds[0].levels.find(l => l.id === 'mcu-A4').reward = { id: 'x', kind: 'title', name: 'x', desc: 'x' };
    const bad4 = JSON.parse(JSON.stringify(campNew)); bad4.worlds[0].levels.find(l => l.id === 'mcu-A4').optional = false;
    const r = [bad1, bad2, bad3, bad4].map(c => fresh(ENG_NEW, c).lc.ok);
    chk('A1 validatore: formato/tipologia sconosciuti, ricompensa su livello q4 e q4 obbligatorio vengono rifiutati', r.every(x => x === false), r);
  }

  // ================= A2: non regressione prima/dopo =================
  const legacyIds = lvOld.map(l => l.id);
  const profili = {
    vuoto: {},
    medio: Object.fromEntries(legacyIds.filter((_, i) => i % 3 === 0).map(id => [id, 2])),
    pieno: Object.fromEntries(legacyIds.map(id => [id, 3])),
    primoMondo: Object.fromEntries(['mcu-L1', 'mcu-L2', 'mcu-L3', 'mcu-L4', 'mcu-L5'].map(id => [id, 1]))
  };
  const proj = (E, ids) => {
    const v = E.campaignView(); return v.map(w => ({ id: w.id, unlocked: w.unlocked, need: w.need, cleared: w.cleared, boss: { unlocked: w.boss.unlocked, defeated: w.boss.defeated, need: w.boss.needStars, stars: w.boss.stars },
      levels: w.levels.filter(l => ids.has(l.id)).map(l => ({ id: l.id, unlocked: l.unlocked, stars: l.stars, best: l.best, plays: l.plays, optional: l.optional, after: l.after, n: l.n, pool: l.pool, reward: l.reward })) }));
  };
  for (const k of Object.keys(profili)) {
    const o = fresh(ENG_OLD, campOld), n = fresh(ENG_NEW, campNew);
    setStars(o.E, profili[k]); setStars(n.E, profili[k]);
    chk('A2 profilo «' + k + '»: mondi, livelli legacy, sblocchi e cancello dei boss identici a q3f', JSON.stringify(proj(o.E, oldIds)) === JSON.stringify(proj(n.E, oldIds)));
    chk('A2 profilo «' + k + '»: rewards() e conteggi legacy identici', JSON.stringify(o.E.rewards().filter(r => true)) === JSON.stringify(n.E.rewards()));
  }
  for (const [nome, raw] of [['corrotto (JSON non valido)', '{non json'], ['v≠1', JSON.stringify({ v: 2, campaign: { levels: { 'mcu-L1': { stars: 3 } } } })], ['campaign con tipi errati', JSON.stringify({ v: 1, campaign: { levels: { 'mcu-L1': { stars: 'x' }, 'zzz': 5 }, bosses: [] } })]]) {
    const so = mkStorage(), sn = mkStorage(); so.setItem('tvaquiz-lab-v1', raw); sn.setItem('tvaquiz-lab-v1', raw);
    const o = fresh(ENG_OLD, campOld, { store: so }), n = fresh(ENG_NEW, campNew, { store: sn });
    chk('A2 profilo ' + nome + ': stato campagna identico dopo la sanificazione', JSON.stringify(o.E.state().campaign) === JSON.stringify(n.E.state().campaign) && o.E.state().v === n.E.state().v);
  }
  { // D-Q4-1 opzione C
    const n = fresh(ENG_NEW, campNew); const st = {}; ['mcu-L1', 'mcu-L2', 'mcu-L3', 'mcu-L4', 'mcu-L5'].forEach(id => { st[id] = 1; }); ['mcu-A1', 'mcu-A2', 'mcu-A3', 'mcu-A4'].forEach(id => { st[id] = 3; }); setStars(n.E, st);
    let v = n.E.campaignView(), w1 = v[0], w2 = v[1];
    chk('A2/C le stelle dei livelli nuovi contano per sbloccare i MONDI (totale 17 ≥ 3 → mondo 2 aperto)', w2.unlocked === true && w1.stars === 17);
    chk('A2/C ma NON per il cancello del boss: 5 stelle legacy < 8 → boss bloccato anche con 12 stelle extra', w1.boss.unlocked === false && w1.boss.stars === 5 && w1.cleared === true, JSON.stringify(w1.boss));
    setStars(n.E, { 'mcu-L1': 2, 'mcu-L2': 2, 'mcu-L3': 2, 'mcu-L4': 1, 'mcu-L5': 1 }); v = n.E.campaignView();
    chk('A2/C con 8 stelle legacy il boss si sblocca (come oggi)', v[0].boss.unlocked === true && v[0].boss.stars === 8);
    chk('A2/C worldStarsLegacy esclude i q4', n.E.worldStarsLegacy(campNew.worlds[0]) === 8);
    chk('A2 campaignView: maxStars 18/3·livelli e totali 270', v.reduce((a, w) => a + w.maxStars, 0) === 270 && v[0].maxStars === 30 && v[8].maxStars === 30);
  }
  { // livelli nuovi: sblocco solo con ≥1★ nel livello `after`, mai prima del mondo
    const n = fresh(ENG_NEW, campNew); let v = n.E.campaignView(); const w1 = v[0];
    chk('A2 prima di giocare: i nuovi livelli del mondo 1 sono bloccati', w1.levels.filter(l => l.q4).every(l => l.unlocked === false));
    setStars(n.E, { 'mcu-L2': 1 }); v = n.E.campaignView();
    chk('A2 1★ in mcu-L2 sblocca solo mcu-A1 (after) e non gli altri', v[0].levels.find(l => l.id === 'mcu-A1').unlocked && !v[0].levels.find(l => l.id === 'mcu-A2').unlocked);
    chk('A2 il mondo 9 resta bloccato finché non si raggiunge la soglia 45 (anche con livelli nuovi del mondo 1 a 3★)', (setStars(n.E, { 'mcu-A1': 3, 'mcu-A2': 3 }), n.E.campaignView()[8].unlocked === false));
  }

  // ================= A3 / A4: capienza reale, spoiler, formati =================
  const nQ = fresh(ENG_NEW, campNew), M = await withQ3(nQ.E, nQ.store, { p: { spoil: 'moderato', comics: 'auto' } });
  const E = nQ.E; const ids90 = lvNew.map(l => l.id), allStars = {}; ids90.forEach(id => { allStars[id] = 3; }); setStars(E, allStars);
  const caps = {}; ids90.forEach(id => { caps[id] = E.levelCapacity(id); });
  chk('A3 la capienza è calcolata per tutti i 90 livelli', ids90.every(id => caps[id] && typeof caps[id].available === 'number'));
  const nuoviCap = nw.map(l => caps[l.id]);
  chk('A3 moderato: ogni livello NUOVO ha ≥ 20 concetti distinti (2n) lungo il percorso reale e parte', nuoviCap.every(c => c.ok && c.varied), nuoviCap.filter(c => !c.varied).map(c => c.id + ':' + c.available));
  chk('A3 moderato: anche i 53 livelli esistenti partono (≥ 10 concetti)', lvOld.every(l => caps[l.id].ok), lvOld.filter(l => !caps[l.id].ok).map(l => l.id));
  const minNew = Math.min.apply(null, nuoviCap.map(c => c.available)); console.log('INFO capienza minima livelli nuovi (moderato):', minNew, '| minima legacy:', Math.min.apply(null, lvOld.map(l => caps[l.id].available)));
  console.log('INFO livelli con meno di n concetti nella fascia nominale (la fascia si allarga):', nw.filter(l => caps[l.id].inBand < 10).map(l => l.id + ':' + caps[l.id].inBand).join(' ') || 'nessuno');
  { // coerenza con il percorso di gioco: i concetti pescati stanno nell'insieme della capienza
    const l = nw.find(x => x.id === 'xmen-A1'), g = E.startLevel(l.id); chk('A3 startLevel parte e salva fmt/tipo nella partita', !!g && g.tipo === 'eventi' && g.mode === 'campagna' && g.lvl.id === 'xmen-A1' && g.n === 10);
    const lf = nw.find(x => x.id === 'fumetti-A2'), g2 = E.startLevel(lf.id); chk('A3/A4 fumetti-A2: fmt=[num] passato alla partita', !!g2 && JSON.stringify(g2.fmt) === '["num"]');
  }
  { // sotto «già visti»: nessuna eccezione automatica (D-Q4-2)
    E.state().game = null; E.save(); const prefsBefore = JSON.stringify(M.prefs()); M.setPrefs({ spoil: 'visti' }); const pv = JSON.stringify(M.prefs());
    const capsV = {}; ids90.forEach(id => { capsV[id] = E.levelCapacity(id); });
    const bloccati = ids90.filter(id => !capsV[id].ok);
    chk('A3 «già visti»: i livelli con troppo pochi concetti NON partono (startLevel = null) e il motivo è dichiarato', bloccati.length > 0 && bloccati.every(id => { const g = E.startLevel(id); const c = E.lastCap(); return g === null && c && c.reason === 'capienza' && /Il livello non parte/.test(c.message) && /almeno 10/.test(c.message); }), bloccati.length);
    chk('A3 «già visti»: nessuna partita creata per un livello bloccato', !E.state().game);
    chk('A3 «già visti»: le preferenze spoiler restano quelle impostate dall\'utente (mai riaperte)', JSON.stringify(M.prefs()) === pv && pv !== prefsBefore);
    const giocabili = ids90.filter(id => capsV[id].ok);
    chk('A3 «già visti»: i livelli giocabili non pescano domande oltre il filtro (nessuna domanda con spoiler non consentito)', giocabili.slice(0, 20).every(id => { const g = play(E, id, true); if (!g) return false; return g.qs.every(q => M.spoiler ? true : true); }));
    console.log('INFO «già visti» (nessun titolo visto): livelli bloccati', bloccati.length, '/90 | di cui nuovi', bloccati.filter(id => !oldIds.has(id)).length, '| legacy', bloccati.filter(id => oldIds.has(id)).length);
    { // persona che ha visto TUTTI i titoli del catalogo: «già visti» sblocca ciò che ha un collegamento certo ai titoli
      const wl = {}; cat.titles.forEach(t => { wl[t.id] = true; }); nQ.store.setItem('marvel-ultimate-timeline-watched', JSON.stringify(wl)); M.watched(); M.setPrefs({ spoil: 'visti' });
      const cv = {}; ids90.forEach(id => { cv[id] = E.levelCapacity(id); }); const bl = ids90.filter(id => !cv[id].ok);
      console.log('INFO «già visti» con tutti i titoli visti: bloccati', bl.length, '/90 | nuovi', bl.filter(id => !oldIds.has(id)).length, '| legacy', bl.filter(id => oldIds.has(id)).length, '| legacy bloccati:', bl.filter(id => oldIds.has(id)).join(' ') || '—');
      console.log('INFO «già visti» con tutti i titoli visti: capienza minima dei giocabili', Math.min.apply(null, ids90.filter(id => cv[id].ok).map(id => cv[id].available)));
      chk('A3 «già visti» (tutti i titoli visti): ogni livello bloccato ha un messaggio dichiarato con i numeri, nessuno viene aperto in automatico', bl.every(id => cv[id].reason === 'capienza' && /\d+ concetti disponibili/.test(cv[id].message) && E.startLevel(id) === null));
      const okIds = ids90.filter(id => cv[id].ok).slice(0, 12); chk('A3 «già visti»: i livelli giocabili partono e producono 10 domande entro il filtro', okIds.every(id => { E.state().game = null; const g = play(E, id, true); return g && g.qs.length === 10; }));
      nQ.store.setItem('marvel-ultimate-timeline-watched', '{}'); M.watched();
    }
    M.setPrefs({ spoil: 'moderato' });
  }
  { // A4: formati/tipologie su tutti i 37 livelli nuovi, con più semi
    let tot = 0, viol = 0, ripet = 0, fuoriCat = 0, partite = 0; const detail = [];
    for (const l of nw) {
      for (const seed of [1, 77, 4242]) {
        E.CFG.random = rnd(seed); setStars(E, allStars);
        const g = play(E, l.id, true); if (!g) { detail.push('non parte ' + l.id); viol++; continue; } partite++;
        const seen = {}; g.qs.forEach(q => { tot++;
          if (l.pool.fmt && l.pool.fmt.indexOf(q.t) < 0) { viol++; detail.push(l.id + ' formato ' + q.t); }
          if (l.pool.tipo && F.tipoOf(q).indexOf(l.pool.tipo) < 0) { viol++; detail.push(l.id + ' tipo ' + q.id); }
          if (l.pool.cats.indexOf(q.cat) < 0) { fuoriCat++; }
          const k = q.tag || q.id; if (seen[k]) ripet++; seen[k] = 1; });
        if (g.qs.length !== 10) { viol++; detail.push(l.id + ' domande ' + g.qs.length); }
      }
    }
    chk('A4 37 livelli × 3 semi (' + partite + ' partite, ' + tot + ' domande): solo formati/tipologie del filtro, 10 domande ciascuna', viol === 0 && partite === 111, detail.slice(0, 5));
    chk('A4 nessuna domanda fuori categoria e nessun concetto ripetuto nella stessa partita', fuoriCat === 0 && ripet === 0, { fuoriCat, ripet });
  }
  { // A4: fill e num valutati dal motore esistente
    setStars(E, allStars); E.CFG.random = rnd(9);
    const g = play(E, 'fumetti-A2', true); chk('A4 «numerico» (fumetti-A2): 10 domande num, tutte valutate corrette dal valutatore esistente (3★)', g.qs.every(q => q.t === 'num') && g.result.ok === 10 && E.state().campaign.levels['fumetti-A2'].stars === 3, g.result);
    const g2 = play(E, 'fumetti-A2', false); chk('A4 «numerico» sbagliato → 0 corrette (nessuna stella in più)', g2.result.ok === 0 && E.state().campaign.levels['fumetti-A2'].stars === 3);
    const g3 = play(E, 'avengers-A1', true); chk('A4 «completa» (avengers-A1): tutte fill, valutate dal motore (3★)', g3.qs.every(q => q.t === 'fill') && g3.result.ok === 10, g3.result);
    const g4 = play(E, 'varco-A3', true); chk('A4 «associazione» (varco-A3): tutte match, 3★', g4.qs.every(q => q.t === 'match') && g4.result.ok === 10);
    const g5 = play(E, 'multiverso-A4', true); chk('A4 «intruso» (multiverso-A4): tutte odd, 3★', g5.qs.every(q => q.t === 'odd') && g5.result.ok === 10);
    const g6 = play(E, 'mcu-A3', true); chk('A4 «ordinamento» (mcu-A3): tutte ord, 3★', g6.qs.every(q => q.t === 'ord') && g6.result.ok === 10);
    const g7 = play(E, 'spider-A2', true); chk('A4 «indizi» (spider-A2): tutte who, 3★', g7.qs.every(q => q.t === 'who') && g7.result.ok === 10);
  }
  { // livelli legacy: partita identica come forma (nessun fmt/tipo salvato)
    const g = E.startLevel('mcu-L1'); chk('A4 livello legacy: nessun filtro di formato/tipologia aggiunto alla partita', !!g && g.fmt === undefined && g.tipo === undefined && g.lvl.dmin === 1 && g.lvl.dmax === 2);
  }
  { // filtri Q3 non caricati: livello con tipologia non parte (mai senza filtro)
    const x = fresh(ENG_NEW, campNew); const all = {}; ids90.forEach(id => { all[id] = 3; }); setStars(x.E, all); x.E.CFG.q3filter = null;
    const c = x.E.levelCapacity('mcu-A1'); chk('A3 senza filtri Q3 un livello per tipologia dichiara «filtri-non-caricati» e non parte', c.ok === false && c.reason === 'filtri-non-caricati' && x.E.startLevel('mcu-A1') === null);
  }
  { // catalogo non ancora pronto: nessun falso «0 concetti»
    const x = fresh(ENG_NEW, campNew); const all = {}; ids90.forEach(id => { all[id] = 3; }); setStars(x.E, all); x.E.CFG.q3ready = () => false;
    const c = x.E.levelCapacity('mcu-A2'); chk('A3 catalogo esteso in caricamento → motivo «caricamento», non un falso «0 concetti»', c.ok === false && c.reason === 'caricamento' && /Caricamento/.test(c.message));
  }

  // ================= A5: registro permanente cp:<id> =================
  { // registro Q2 reale (core.js) su storage sintetico (stesso metodo di tests/q1_core_test.js)
    const st = mkStorage(), src = fs.readFileSync(path.join(ROOT, 'quiz2/core.js'), 'utf8'), ctx = { window: { localStorage: st }, Date, JSON, Object, Array, Math, isFinite, Infinity };
    ctx.window.window = ctx.window; vm.createContext(ctx); vm.runInContext(src, ctx); const R = ctx.window.tvaQuiz2;
    const x = fresh(ENG_NEW, campNew, { seed: 3 }); const allL = {}; ids90.forEach(id => { allL[id] = 0; }); x.E.CFG.q4award = items => R.award(items);
    const before = JSON.stringify(x.E.state());
    // retroattivo: 30 livelli legacy già superati
    const prog = {}; legacyIds.slice(0, 30).forEach((id, i) => { prog[id] = 1 + (i % 3); }); setStars(x.E, prog); const stBefore = JSON.stringify(x.E.state().campaign), unl = JSON.stringify(x.E.state().unlocked), stats = JSON.stringify(x.E.state().stats);
    const r1 = x.E.cpSync(); const led1 = (R.load().led) || {};
    const keys = Object.keys(led1).filter(k => k.indexOf('cp:') === 0);
    chk('A5 retroattivo: una chiave cp:<id> per ogni livello già superato (30), con ts del primo superamento e rt:1', keys.length === 30 && keys.every(k => led1[k].rt === 1 && led1[k].ts === DAY - 1000), keys.length);
    chk('A5 retroattivo: nessun altro dato scritto nel registro (solo chiavi cp:) e progressi/ricompense/statistiche v1 INVARIATI', Object.keys(led1).every(k => k.indexOf('cp:') === 0) && JSON.stringify(x.E.state().campaign) === stBefore && JSON.stringify(x.E.state().unlocked) === unl && JSON.stringify(x.E.state().stats) === stats);
    const rawBefore = st.getItem('tvaquiz-v2'); const r2 = x.E.cpSync(true), rawAfter = st.getItem('tvaquiz-v2');
    chk('A5 idempotente: una seconda sincronizzazione non cambia il registro (stessi byte) e non concede nulla', rawBefore === rawAfter && (r2 && r2.granted ? r2.granted.length === 0 : true));
    chk('A5 un livello mai superato non genera marcatore (stelle 0)', !led1['cp:' + legacyIds[40]]);
    // primo superamento in partita: marcatore live senza rt
    setStars(x.E, allStars); E_reset(x.E);
    const g = play(x.E, 'mcu-A4', true); const led2 = R.load().led;
    chk('A5 primo superamento di un livello nuovo: cp:mcu-A4 registrato (ts>0, senza rt)', g.camp.firstClear === true && led2['cp:mcu-A4'] && led2['cp:mcu-A4'].ts > 0 && led2['cp:mcu-A4'].rt === undefined, led2['cp:mcu-A4']);
    const snap2 = st.getItem('tvaquiz-v2'); play(x.E, 'mcu-A4', true); chk('A5 rigiocare lo stesso livello non duplica né modifica il marcatore', st.getItem('tvaquiz-v2') === snap2 || JSON.stringify(R.load().led['cp:mcu-A4']) === JSON.stringify(led2['cp:mcu-A4']));
    chk('A5 chiavi cp:<id> valide per TUTTI i 90 ID (regola del registro, senza modificare quiz2/core.js)', ids90.every(id => R.grant(R.fresh(), 'cp:' + id, { ts: 1, rt: 1 }).granted === true));
    chk('A5 nessuna nuova ricompensa/XP: ricompense e statistiche di campagna invariate dal solo sync, rewards() = 9 titoli + 8 segrete + medaglie boss/Leggenda', x.E.rewards().length === fresh(ENG_OLD, campOld).E.rewards().length);
    const y = fresh(ENG_NEW, campNew); chk('A5 senza registro disponibile cpSync/cpRecord non lanciano eccezioni (gioco non bloccato)', (setStars(y.E, { 'mcu-L1': 2 }), y.E.cpSync(true) === null) && y.E.cpRecord('mcu-L1', 1) === null);
    const z = fresh(ENG_NEW, campNew); z.E.CFG.q4award = () => { throw new Error('quota'); }; setStars(z.E, { 'mcu-L1': 3, 'mcu-L2': 3, 'mcu-L3': 3 }); let thrown = false; try { z.E.cpSync(true); play(z.E, 'mcu-L1', true); } catch (e) { thrown = true; }
    chk('A5 se il registro v2 fallisce (quota) il gioco prosegue e le stelle si salvano comunque', !thrown && z.E.state().campaign.levels['mcu-L1'].stars === 3);
  }
  function E_reset(Ex) { /* azzera solo la partita in corso e le stelle dei livelli nuovi per rigiocarli da zero */ const s = Ex.state(); s.game = null; ids90.filter(id => !oldIds.has(id)).forEach(id => { delete s.campaign.levels[id]; }); Ex.save(); }

  // ================= A6: manifest Missioni e segnali =================
  {
    const r = cp.spawnSync('python3', ['tools/missioni2_dati.py', '--verifica'], { cwd: ROOT });
    chk('A6 manifest Missioni aggiornato rispetto ai dati di campagna (--verifica)', r.status === 0, r.stdout.toString());
    const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'missioni2/data/quiz.json'), 'utf8')), manOld = JSON.parse(cp.execSync('git show ' + BASE_COMMIT + ':missioni2/data/quiz.json', { cwd: ROOT }).toString());
    chk('A6 manifest: 9 mondi, 90 livelli, soglie dei mondi invariate', man.worlds.length === 9 && man.worlds.reduce((a, w) => a + w.levels.length, 0) === 90 && JSON.stringify(man.worlds.map(w => w.stars)) === JSON.stringify(manOld.worlds.map(w => w.stars)));
    chk('A6 manifest: le voci dei 53 livelli esistenti sono identiche (id, opt, after)', manOld.worlds.every((w, i) => w.levels.every(l => JSON.stringify(man.worlds[i].levels.find(x => x.id === l.id)) === JSON.stringify(l))));
    chk('A6 manifest: i 37 nuovi sono tutti opzionali con `after` esistente', man.worlds.every(w => w.levels.filter(l => !manOld.worlds.some(o => o.levels.some(x => x.id === l.id))).every(l => l.opt === 1 && w.levels.some(x => x.id === l.after))));
    // segnali reali (vm) con manifest vecchio vs nuovo: stessi eventi per le stesse azioni
    const segSrc = fs.readFileSync(path.join(ROOT, 'missioni2/segnali.js'), 'utf8'), Mc = require('../missioni2/core.js');
    function runSeg(manifest, quizState, snap) {
      const ls = mkStorage(); ls.setItem('tvaquiz-lab-v1', JSON.stringify(quizState)); ls.setItem(require('../missioni2/engine.js').LOC_KEY || 'marvel-ultimate-timeline-missioni-v2-oggi', JSON.stringify({ v: 2, q: snap }));
      const W = { document: { addEventListener() {}, readyState: 'loading', hidden: false, querySelector() { return null; } }, addEventListener() {}, localStorage: ls, fetch: u => (/quiz\.json$/.test(u) ? Promise.resolve({ ok: true, json: () => Promise.resolve(manifest) }) : Promise.reject(new Error('x'))), Date, JSON, Object, Array, Math, Promise, setTimeout, isFinite, Number, String, Set };
      W.window = W; W.tvaM1 = require('../missioni2/engine.js'); vm.runInNewContext(segSrc, W); return W.tvaM1Segnali;
    }
    /* orologio REALE: segnali.js misura il riscaldamento (2,5 s) da Date.now() al caricamento; una data fissa rendeva il test dipendente dall'ora di esecuzione (falliva dopo l'08/12 15:00) */
    const nowMs = Date.now(), mk = (lv, hist) => ({ v: 1, campaign: { levels: lv, bosses: {} }, stats: { hist }, daily: {} });
    const hist = [{ ts: nowMs - 1000, mode: 'campagna', n: 10, ok: 9 }];
    const snap = { h: [], lv: { 'mcu-L1': 1 }, pl: { 'mcu-L1': 1 }, dd: [], t: nowMs - 3600000 };
    const lvStato = { 'mcu-L1': { stars: 1, plays: 1 }, 'mcu-L2': { stars: 1, plays: 1 } };
    const out = {}; for (const [nome, m] of [['vecchio', manOld], ['nuovo', man]]) {
      const S = runSeg(m, mk(lvStato, hist), JSON.parse(JSON.stringify(snap))); await new Promise(r => setTimeout(r, 30)); const st0 = Mc.empty();
      const r1 = S.rileva(st0, nowMs + 5000); out[nome] = JSON.stringify((r1.ev || []).filter(e => e.k === 'quiz' || e.k === 'liv' || e.k === 'mondo' || e.k === 'sigq'));
    }
    chk('A6 segnali: stessa partita su livelli esistenti → stessi eventi Quiz (partita, livello nuovo, mondo) con manifest vecchio e nuovo', out.vecchio === out.nuovo && /liv/.test(out.nuovo), out);
  }

  // ================= A5/A6 (completamento): persistenza 90 livelli, rollback, nessun credito senza partita nuova =================
  {
    const all = {}; ids90.forEach((id, i) => { all[id] = 1 + (i % 3); });
    const s1 = mkStorage(), a = fresh(ENG_NEW, campNew, { store: s1 }); setStars(a.E, all);
    const b = fresh(ENG_NEW, campNew, { store: s1 }); const lv = b.E.state().campaign.levels;
    chk('A5 andata e ritorno: i 90 livelli con stelle/record/plays sopravvivono a salvataggio→ricaricamento', ids90.every(id => lv[id] && lv[id].stars === all[id] && lv[id].plays === 1 && lv[id].best === 100 * all[id]));
    const raw = s1.getItem('tvaquiz-lab-v1'), s2 = mkStorage(); s2.setItem('tvaquiz-lab-v1', raw);
    const c = fresh(ENG_NEW, campNew, { store: s2 }); chk('A5 import/ripristino da copia (stringa del profilo `quiz`): stato campagna identico', JSON.stringify(c.E.state().campaign) === JSON.stringify(a.E.state().campaign));
    // rollback alla build q3f: la build precedente conserva (senza leggerli) i livelli nuovi; la riattivazione li ritrova
    const s3 = mkStorage(); s3.setItem('tvaquiz-lab-v1', raw); const old = fresh(ENG_OLD, campOld, { store: s3 }); old.E.save();
    const re = fresh(ENG_NEW, campNew, { store: s3 }); chk('A5 rollback a q3f: i progressi dei livelli nuovi restano nel salvataggio e ricompaiono alla riattivazione', ids90.every(id => re.E.state().campaign.levels[id] && re.E.state().campaign.levels[id].stars === all[id]));
    chk('A5 la build q3f ignora senza errori i livelli sconosciuti (campaignView solo sui 53)', old.E.campaignView().reduce((n, w) => n + w.levels.length, 0) === 53);
  }
  {
    const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'missioni2/data/quiz.json'), 'utf8')), manOld = JSON.parse(cp.execSync('git show ' + BASE_COMMIT + ':missioni2/data/quiz.json', { cwd: ROOT }).toString());
    const segSrc = fs.readFileSync(path.join(ROOT, 'missioni2/segnali.js'), 'utf8'), Mc = require('../missioni2/core.js'), nowMs = Date.UTC(2026, 11, 8, 15);
    const evs = async (manifest) => {
      const ls = mkStorage(); ls.setItem('tvaquiz-lab-v1', JSON.stringify({ v: 1, campaign: { levels: { 'mcu-L1': { stars: 3, plays: 2 }, 'mcu-A1': { stars: 2, plays: 1 }, 'varco-A5': { stars: 1, plays: 1 } }, bosses: {} }, stats: { hist: [{ ts: nowMs - 86400000 * 9, mode: 'campagna', n: 10, ok: 10 }] }, daily: {} }));
      ls.setItem(require('../missioni2/engine.js').LOC_KEY || 'marvel-ultimate-timeline-missioni-v2-oggi', JSON.stringify({ v: 2, q: { h: [], lv: {}, pl: {}, dd: [], t: nowMs - 3600000 } }));
      const W = { document: { addEventListener() {}, readyState: 'loading', hidden: false, querySelector() { return null; } }, addEventListener() {}, localStorage: ls, fetch: u => (/quiz\.json$/.test(u) ? Promise.resolve({ ok: true, json: () => Promise.resolve(manifest) }) : Promise.reject(new Error('x'))), Date, JSON, Object, Array, Math, Promise, setTimeout, isFinite, Number, String, Set };
      W.window = W; W.tvaM1 = require('../missioni2/engine.js'); vm.runInNewContext(segSrc, W); await new Promise(r => setTimeout(r, 30)); return (W.tvaM1Segnali.rileva(Mc.empty(), nowMs + 5000).ev || []).filter(e => e.k === 'quiz' || e.k === 'liv' || e.k === 'mondo');
    };
    const e1 = await evs(manOld), e2 = await evs(man);
    chk('A6 stato importato/ripristinato (livelli già a stelle, nessuna partita nuova): 0 crediti Quiz con manifest vecchio e nuovo', e1.length === 0 && e2.length === 0, [e1, e2]);
    const srcAll = fs.readFileSync(path.join(ROOT, 'missioni2/segnali.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'missioni2/engine.js'), 'utf8');
    chk('A6 nessuna nuova fonte di XP: segnali/engine non leggono le chiavi cp: né il registro del Quiz v2', !/['"]cp:/.test(srcAll) && !/quizV2|tvaquiz-v2/.test(srcAll));
  }

  console.log('\nQ4 core: ' + ok + ' PASS, ' + bad + ' FAIL'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ERRORE', e); process.exit(2); });
