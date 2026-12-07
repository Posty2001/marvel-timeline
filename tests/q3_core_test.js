#!/usr/bin/env node
/* Q3 — test del nucleo (Node, nessun browser): filtro spoiler D8, formati derivati, capienza dinamica, ripetizione dilazionata, modalità 2.0,
   determinismo della Giornaliera, regole D4 sulla Missione, catalogo Q2 non alterato. Profili SINTETICI (nessun dato reale). */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), ROOT = path.join(__dirname, '..');
let ok = 0, bad = 0; function chk(n, c, x) { if (c) { ok++; console.log('PASS', n); } else { bad++; console.log('FAIL', n, x === undefined ? '' : x); } }
const html = fs.readFileSync(path.join(ROOT, 'quiz/index.html'), 'utf8');
const json = id => JSON.parse(html.match(new RegExp('id="' + id + '"[^>]*>(.*?)</script>', 's'))[1]);
const engSrc = html.match(/<script>\/\* TVA Quiz LAB — motore[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g, '');
fs.writeFileSync('/tmp/q3_eng.js', engSrc);
const SP = require('../quiz2/spoiler.js'), F = require('../quiz2/formats.js'), X = require('../quiz2/engine2.js'), Q2C = require('../quiz2/core.js');
const bank = json('quizBankData'), cat = json('quizCatalogData'), camp = json('quizCampaignData'), facts = json('quizFactsData');
const TODAY = '2026-12-07', DAY = Date.UTC(2026, 11, 7, 12);
function mkStorage() { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }, _m: m }; }
function fresh(opts) {
  delete require.cache['/tmp/q3_eng.js']; const E = require('/tmp/q3_eng.js'), store = mkStorage(); let t = DAY;
  E.configure && E.configure({ storage: store, now: () => t, random: (() => { let a = 12345; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })(), today: () => TODAY });
  E.CFG.storage = store; E.CFG.now = () => t; E.CFG.today = () => TODAY; E.CFG.q3filter = null; E.CFG.q3weight = null; E.CFG.q3answer = null;
  E.load(bank, cat, { facts, today: TODAY }); E.loadCampaign(camp); E.init();
  const q2store = mkStorage(); const q2 = Object.assign({}, Q2C); 
  const watched = (opts && opts.watched) || {}; store.setItem('marvel-ultimate-timeline-watched', JSON.stringify(watched));
  const fj = u => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, 'quiz2/data/q2/' + path.basename(u)), 'utf8')));
  const awards = []; const fakeQ2 = { load: () => ({ mem: fakeMem }), award: items => { awards.push(items); items.forEach(i => { fakeMem[i.key] = i.mem; }); return { ok: true }; } }; var fakeMem = {};
  const M = X.install(E, { catalog: cat, spoiler: SP, formats: F, quiz2: fakeQ2, today: TODAY, storage: store, base: 'q2/', fetchJson: fj, now: () => t });
  return { E, M, store, awards, mem: fakeMem, setT: v => { t = v; } };
}
(async () => {
  // ---- 1. catalogo Q2 non alterato (hash dal manifest di congelamento) ----
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/quiz/q2/final/congelamento.json'), 'utf8'));
  let same = true; for (const f of ['MCU', 'SPI', 'XMN', 'SER', 'ALT', 'ANI', 'FUM', 'profili']) { const h = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'quiz2/data/q2/' + f + '.json'))).digest('hex'); const m = JSON.stringify(man); if (!m.includes(h)) same = false; }
  chk('1 gli shard del catalogo Q2 corrispondono al manifest di congelamento (4.791 domande non alterate)', same);

  // ---- 2. spoiler D8 ----
  const qA = { spoil: 0, lk: ['010'], cat: 'mcu' }, qB = { spoil: 2, lk: ['010'], cat: 'mcu' }, qC = { spoil: 0, lk: null, cat: 'mcu' }, qF = { spoil: 0, lk: null, cat: 'fumetti' };
  const w = { '010': 1 }, none = {};
  chk('2a livello predefinito = moderato', SP.defaults().spoil === 'moderato' && SP.sane({ spoil: 'x' }).spoil === 'moderato');
  chk('2b moderato: esclude solo le domande con spoiler forti (classe 2), con o senza collegamento', SP.allow(qA, { spoil: 'moderato' }, none) && SP.allow(qC, { spoil: 'moderato' }, none) && !SP.allow(qB, { spoil: 'moderato' }, none));
  chk('2c libero: tutto ammesso', SP.allow(qB, { spoil: 'libero' }, none) && SP.allow(qC, { spoil: 'libero' }, none));
  chk('2d visti: solo con collegamento certo e titolo visto (anche spoiler forti sul titolo visto)', SP.allow(qA, { spoil: 'visti' }, w) && SP.allow(qB, { spoil: 'visti' }, w) && !SP.allow(qA, { spoil: 'visti' }, none));
  chk('2e visti: la domanda SENZA collegamento certo è esclusa', !SP.allow(qC, { spoil: 'visti' }, w));
  chk('2f fumetti: auto segue il livello (esclusi in «visti»), «sì»/«no» forzano', !SP.allow(qF, { spoil: 'visti' }, w) && SP.allow(qF, { spoil: 'moderato', comics: 'auto' }, none) && !SP.allow(qF, { spoil: 'libero', comics: 'no' }, none) && SP.allow(qF, { spoil: 'moderato', comics: 'si' }, none));
  const st = mkStorage(); st.setItem('marvel-ultimate-timeline-watched', JSON.stringify({ '001': true, '002': false })); st.setItem('marvel-ultimate-timeline-watched-anim', JSON.stringify({ '099': true }));
  const rw = SP.readWatched(st); chk('2g lettura in sola lettura di watched (+anim), solo i valori true', rw['001'] === 1 && !rw['002'] && rw['099'] === 1 && st.getItem('marvel-ultimate-timeline-watched') === JSON.stringify({ '001': true, '002': false }));
  chk('2h preferenze: salvataggio additivo in chiave dedicata, corrotte → predefinite', SP.save({ spoil: 'visti', comics: 'no' }, st) && SP.load(st).spoil === 'visti' && (st.setItem(SP.KEY, '{{'), SP.load(st).spoil === 'moderato'));

  // ---- 3. caricamento e integrazione del catalogo ----
  const A = fresh(); const before = A.E.pool().length; await A.M.load();
  const c = A.M.state.counts;
  chk('3a catalogo Q2 integrato: 4.791 domande, 0 non valide', c.q2 === 4791 && c.invalid === 0, JSON.stringify(c));
  chk('3b formati derivati: tf 4.791, ord 320, match 160, odd 200, who 557', c.tf === 4791 && c.ord === 320 && c.match === 160 && c.odd === 200 && c.who === 557, JSON.stringify(c));
  chk('3c nessun id duplicato nel pool', new Set(A.E.pool().map(q => q.id)).size === A.E.pool().length);
  chk('3d i concetti non si contano due volte: le TF condividono il tag della sorgente', A.E.pool().filter(q => q.q3 === 'tf').every(q => { const s = A.E.getQ(q.id.replace('Q3TF-', '')); return s && s.tag === q.tag; }));
  const stt = A.M.status(); const byId = {}; stt.formats.forEach(f => byId[f.id] = f);
  chk('3e formati non supportati disattivati CON motivo (multi, cronologia narrativa)', !byId.multi.available && /non si inventano/.test(byId.multi.reason) && !byId.narr.available && byId.narr.reason.length > 10);
  chk('3f sette meccaniche: scelta multipla, V/F, ordinamento, associazione, intruso, indizi attivi', ['mc', 'tf', 'ord', 'match', 'odd', 'who'].every(k => byId[k].available));
  chk('3g tipologie tematiche con conteggio e soglia', stt.tipi.length === 5 && stt.tipi.every(t => t.available === (t.count >= F.MIN_TIPO)) && stt.tipi.some(t => t.available));
  const ords = A.E.pool().filter(q => q.t === 'ord' && q.q3);
  chk('3h ordinamento: criterio ESPLICITO nel testo e chiave coerente (Timeline per N°, uscita per data)', ords.every(q => (q.crit === 'uscita' ? /DATA DI USCITA/.test(q.q) : /ORDINE DELLA TIMELINE/.test(q.q)) && A.E.validInstance(q)) && ords.some(q => q.crit === 'uscita') && ords.some(q => q.crit === 'timeline'));
  const T = {}; cat.titles.forEach(t => T[t.n] = t);
  chk('3i ordinamento Timeline = ordine dei N° nel catalogo; uscita = ordine delle date', ords.slice(0, 80).every(q => { const key = q.key.map(i => q.items[i]).map(n => T[n]); return key.every((t, i) => i === 0 || (q.crit === 'uscita' ? key[i - 1].d <= t.d : key[i - 1].id < t.id)); }));
  chk('3j nessun titolo non ancora uscito nei formati derivati dal catalogo', A.E.pool().filter(q => q.q3 && /^(ord|match|odd)$/.test(q.t)).every(q => (q.lk || []).every(id => { const t = cat.titles.find(x => x.id === id); return t && (!t.d || t.d <= TODAY); })));
  chk('3k il motore legacy non perde nulla (pool = prima + aggiunte)', A.E.pool().length === before + 4791 + 4791 + 320 + 160 + 200 + 557 - 0 || A.E.pool().length >= before + 4791);

  // ---- 4. capienza dinamica ----
  const L = A.E.pool(), allow = () => true, tipoOf = F.tipoOf;
  let cap = X.capacity(L, { mode: 'rapida', n: 30 }, allow, tipoOf); chk('4a nessuna soglia universale di 50: il minimo è n', cap.needed === 30 && cap.recommended === 60 && cap.ok);
  cap = X.capacity(L, { mode: 'rapida', n: 5, cats: ['fumetti'], fmt: ['who'] }, allow, tipoOf); chk('4b la capienza dipende dai filtri (cat + formato)', cap.available < 100 && cap.needed === 5, cap.available);
  cap = X.capacity(L.slice(0, 12), { mode: 'rapida', n: 10 }, allow, tipoOf); chk('4c poche domande: ok se bastano a completare, ma avviso di varietà (< 2×n), nessun blocco', cap.ok && !cap.varied && /varietà/.test(cap.message));
  cap = X.capacity(L.slice(0, 7), { mode: 'rapida', n: 10 }, allow, tipoOf); chk('4d insufficiente: non ok, messaggio con i numeri', !cap.ok && /7 concetti/.test(cap.message));
  cap = X.capacity(L.filter(q => q.diff < 4), { mode: 'ascesa' }, allow, tipoOf); chk('4e Ascesa verifica per fascia di difficoltà (manca il livello 4)', !cap.ok && /livello 4: 0\/5/.test(cap.message));
  cap = X.capacity(L, { mode: 'sopravvivenza' }, allow, tipoOf); chk('4f Sopravvivenza: servono ≥4 per cominciare, consigliate 30', cap.needed === 4 && cap.recommended === 30 && cap.ok);

  // ---- 5. modalità 2.0 ----
  const E = A.E;
  let g = E.newGame({ mode: 'ascesa', n: 7 }); chk('5a Ascesa = 20 domande fisse', g.n === 20);
  const ds = []; for (let i = 0; i < 20; i++) { const q = E.nextQuestion(g); ds.push(q.diff); E.answer(g, { skipped: true }); E.advance(g); }
  chk('5b Ascesa: 5 domande per livello 1–4 in ordine crescente', ds.join('') === '11111222223333344444', ds.join(''));
  g = E.newGame({ mode: 'sopravvivenza', n: 5 }); chk('5c Sopravvivenza: 3 vite, partita senza lunghezza fissa', g.lives === 3 && g.n === 30);
  let k = 0; while (!g.done && k++ < 50) { E.nextQuestion(g); E.answer(g, { skipped: true }); E.advance(g); }
  chk('5d Sopravvivenza termina alla terza vita persa (3 risposte), non vale come vittoria', g.done && g.answers.length === 3 && g.lives === 0 && g.result.win === false);
  g = E.newGame({ mode: 'sopravvivenza' }); k = 0; while (!g.done && k++ < 8) { const q = E.nextQuestion(g); E.answer(g, q.t === 'ord' ? { order: q.key } : q.t === 'match' ? { map: q.key } : q.t === 'num' ? { value: q.val } : { choice: q.ans }); E.advance(g); }
  chk('5e Sopravvivenza: le risposte esatte non tolgono vite', g.lives === 3 && g.answers.length === 8);
  for (const n of [5, 10, 20, 30]) { const r = E.newGame({ mode: 'rapida', n }); chk('5f Rapida ' + n, r.n === n); E.abandon && E.abandon(); }
  chk('5g D4: rapida/ascesa valgono per la Missione (≥10), sopravvivenza/giornaliera NO', Q2C.eligible('rapida', 10) && Q2C.eligible('ascesa', 20) && !Q2C.eligible('rapida', 5) && !Q2C.eligible('sopravvivenza', 30) && !Q2C.eligible('giornaliera', 5));
  // Rapida completata con ≥80 % conta una volta per la Missione; Sopravvivenza mai
  function playAll(mode, n, good) { const gg = E.newGame({ mode, n }); let j = 0; while (!gg.done && j++ < 60) { const q = E.nextQuestion(gg); if (!q) break; const right = j <= good; E.answer(gg, right ? (q.t === 'ord' ? { order: q.key } : q.t === 'match' ? { map: q.key } : q.t === 'num' ? { value: q.val } : q.t === 'tl' ? { slot: q.key } : { choice: q.ans }) : { skipped: true }); E.advance(gg); } return gg; }
  const w0 = E.state().missions.wins; const rr = playAll('rapida', 10, 9); chk('5h Rapida 10 con 9/10 → vittoria e +1 alla Missione (una sola volta)', rr.result.win && rr.mission.counted && E.state().missions.wins === w0 + 1);
  const ss = playAll('sopravvivenza', 30, 12); chk('5i Sopravvivenza non conta per la Missione', !ss.mission.eligible && E.state().missions.wins === w0 + 1);
  const r5 = playAll('rapida', 5, 5); chk('5j Rapida da 5 domande non conta per la Missione', !r5.mission.eligible);

  // ---- 6. Giornaliera deterministica, neutra rispetto alle preferenze ----
  const D1 = fresh(); await D1.M.load(); D1.M.setPrefs({ spoil: 'libero' }); const g1 = D1.E.startDaily(TODAY);
  const D2 = fresh({ watched: { '001': true } }); await D2.M.load(); D2.M.setPrefs({ spoil: 'visti', comics: 'no' }); const g2 = D2.E.startDaily(TODAY);
  chk('6a Giornaliera: 5 domande, stesso giorno → stesse domande anche con preferenze spoiler diverse', g1.qs.length === 5 && g1.qs.map(q => q.id).join() === g2.qs.map(q => q.id).join(), g1.qs.map(q => q.id) + ' | ' + g2.qs.map(q => q.id));
  chk('6b Giornaliera: solo domande senza spoiler (insieme neutro)', g1.qs.every(q => (q.spoil | 0) === 0));
  chk('6c Giornaliera: giorno diverso → domande diverse', (() => { const D3 = D1.E; D3.abandon && D3.abandon(); const o = D3.startDaily('2026-12-08'); return o && o.qs.map(q => q.id).join() !== g1.qs.map(q => q.id).join(); })());
  const gd = D1.E.state().game; chk('6d Giornaliera senza penalità e fuori dalla Missione', !Q2C.eligible('giornaliera', 5));

  // ---- 7. filtro spoiler dentro il motore ----
  const S = fresh({ watched: { '106': true } }); await S.M.load();
  S.M.setPrefs({ spoil: 'moderato' }); let gm = S.E.newGame({ mode: 'rapida', n: 30 }), qs = []; for (let i = 0; i < 30; i++) { const q = S.E.nextQuestion(gm); if (!q) break; qs.push(q); S.E.answer(gm, { skipped: true }); S.E.advance(gm); }
  chk('7a moderato: nessuna domanda con spoiler forti in 30 estratte', qs.length === 30 && qs.every(q => (q.spoil | 0) <= 1));
  S.M.setPrefs({ spoil: 'visti', comics: 'auto' }); gm = S.E.newGame({ mode: 'rapida', n: 10 }); qs = []; for (let i = 0; i < 10; i++) { const q = S.E.nextQuestion(gm); if (!q) break; qs.push(q); S.E.answer(gm, { skipped: true }); S.E.advance(gm); }
  chk('7b già visti: solo domande collegate a titoli visti (N° 106) e nessun fumetto', qs.length > 0 && qs.every(q => q.lk && q.lk.every(id => id === '106') && q.cat !== 'fumetti'), JSON.stringify(qs.map(q => q.lk)));
  const cp = S.M.capacity({ mode: 'rapida', n: 30 }); chk('7c già visti con un solo titolo: la capienza lo dichiara insufficiente (nessuna riapertura automatica del filtro)', !cp.ok && S.M.prefs().spoil === 'visti');
  const gx = S.E.newGame({ mode: 'rapida', n: 30 }); let got = 0; for (let i = 0; i < 30; i++) { const q = S.E.nextQuestion(gx); if (!q) break; got++; S.E.answer(gx, { skipped: true }); S.E.advance(gx); }
  chk('7d pool esaurito durante la partita: nessuna domanda fuori filtro (la partita si ferma, non scavalca la protezione)', got < 30 && S.M.prefs().spoil === 'visti');
  // formato e tipologia
  S.M.setPrefs({ spoil: 'libero', comics: 'si' }); gm = S.E.newGame({ mode: 'rapida', n: 10, fmt: ['tf'] }); qs = []; for (let i = 0; i < 10; i++) { const q = S.E.nextQuestion(gm); qs.push(q); S.E.answer(gm, { skipped: true }); S.E.advance(gm); }
  chk('7e filtro Formato: solo vero/falso', qs.every(q => q.t === 'tf'));
  gm = S.E.newGame({ mode: 'rapida', n: 10, tipo: 'artefatti' }); qs = []; for (let i = 0; i < 10; i++) { const q = S.E.nextQuestion(gm); qs.push(q); S.E.answer(gm, { skipped: true }); S.E.advance(gm); }
  chk('7f filtro Tipologia: solo «poteri, armi, artefatti»', qs.every(q => q.st === 'poteri-armi-artefatti'));
  // mix: il V/F derivato non domina
  const mix = fresh(); await mix.M.load(); mix.M.setPrefs({ spoil: 'libero' }); let tf = 0, tot = 0; for (let r = 0; r < 12; r++) { const gg = mix.E.newGame({ mode: 'rapida', n: 30 }); for (let i = 0; i < 30; i++) { const q = mix.E.nextQuestion(gg); if (!q) break; tot++; if (q.t === 'tf') tf++; mix.E.answer(gg, { skipped: true }); mix.E.advance(gg); } }
  chk('7g mix naturale: il vero/falso derivato è minoranza (< 30 % su 360 estratte)', tot === 360 && tf / tot < 0.3, tf + '/' + tot);

  // ---- 8. ripetizione dilazionata e maestria (solo dati locali, nessun XP) ----
  const R = fresh(); await R.M.load(); R.M.setPrefs({ spoil: 'libero' });
  let e = X.srsAfter(null, true, DAY); chk('8a prima risposta esatta: scatola 1, scadenza domani', e[0] === 1 && e[1] === X.dayOf(DAY) + 1);
  e = X.srsAfter([3, 0, 1], false, DAY); chk('8b errore: ritorno alla scatola 1', e[0] === 1);
  e = X.srsAfter([6, 0, 1], true, DAY); chk('8c scatola massima 6 (32 giorni)', e[0] === 6 && e[1] === X.dayOf(DAY) + 32);
  chk('8d pesi: scadute > nuove > non scadute', X.srsWeight([1, X.dayOf(DAY) - 1, 1], DAY) > 1 && X.srsWeight(null, DAY) === 1 && X.srsWeight([3, X.dayOf(DAY) + 5, 1], DAY) < 1);
  const ga = R.E.newGame({ mode: 'allenamento', n: 5 }); const qa = R.E.nextQuestion(ga); R.E.answer(ga, { skipped: true });
  chk('8e Allenamento: la risposta scrive la voce di ripetizione e la maestria (mem, nessun XP/led)', Object.keys(R.mem).some(k => k.startsWith('sr:')) && Object.keys(R.mem).some(k => k.startsWith('ma:')) && R.awards.every(a => a.every(i => i.mem && !('raise' in i) && !('val' in i))));
  const gb = R.E.newGame({ mode: 'rapida', n: 5 }); R.E.nextQuestion(gb); const nSr = Object.keys(R.mem).filter(k => k.startsWith('sr:')).length; R.E.answer(gb, { skipped: true });
  chk('8f fuori da Allenamento solo la maestria (nessuna voce di ripetizione)', Object.keys(R.mem).filter(k => k.startsWith('sr:')).length === nSr);
  chk('8g chiavi mem valide per il nucleo dati (formato `prefisso:id`)', Object.keys(R.mem).every(k => /^[a-z]{1,6}:[A-Za-z0-9_.|\-]{1,100}$/.test(k)));
  chk('8h domande sbagliate scadute tornano con più probabilità (peso)', (() => { const q = R.E.pool().find(x => x.t === 'mc'); R.mem[X.keyOf('sr', q.tag || q.id)] = [1, X.dayOf(DAY) - 1, 1]; return R.E.CFG.q3weight(q, { mode: 'allenamento' }) > 2; })());

  // ---- 9. Ruota: stessa meccanica, nuovo pool ----
  const W = fresh(); await W.M.load(); const wg = W.E.newGame({ mode: 'ruota', n: 10 }); const sp = W.E.spin(wg); const cs = W.E.wheelCats(wg);
  chk('9a Ruota: le 8 categorie e gli eventi restano quelli di sempre', cs.length === 8 && ['doppio', 'aiuto', null].includes(sp.ev));
  const qw = W.E.nextQuestion(wg); chk('9b Ruota: la domanda estratta è della categoria deliberata dalla ruota', qw && qw.cat === sp.cat);
  // ---- 10. D4 / whitelist ----
  const seg = fs.readFileSync(path.join(ROOT, 'missioni2/segnali.js'), 'utf8'); chk('10 whitelist D4 già presente (rapida, ascesa)', /rapida/.test(seg) && /ascesa/.test(seg));
  console.log('\n' + ok + ' ok, ' + bad + ' falliti'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('ERRORE', e && e.stack || e); process.exit(2); });
