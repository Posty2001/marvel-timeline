/* G1.12 — Arena 4.2 (prototipo giocabile). Solo presentazione + flusso: tutte le regole stanno in combat12.js. Nessun salvataggio di partita; solo preferenze locali (tva-g112-v1). Niente innerHTML. */
(function () {
'use strict';
const C = window.TvaCombat12, TP = window.TvaPortraits, FXOK = typeof window.TvaFx === 'object', CN = window.TvaCine || null;
const NS = 'http://www.w3.org/2000/svg', PDEF = '../../assets/draft_portraits/', PKEY = 'tva-g112-v1';
const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const $ = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const clear = (e) => { while (e.firstChild) e.removeChild(e.firstChild); return e; };
const sv = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
const wait = (ms) => new Promise((r) => setTimeout(r, S.skip ? 0 : S.fast ? ms * 0.4 : ms));
const say = (t) => { const e = document.getElementById('sr'); if (e) e.textContent = t; };
let REC = {}, IDS = [];
const pref = (() => { try { const o = JSON.parse(localStorage.getItem(PKEY) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } })();
const savePref = () => { try { localStorage.setItem(PKEY, JSON.stringify({ lvl: S.lvl, scn: S.scn, n: S.nLib || S.n, fast: S.fast, tut: pref.tut })); } catch (e) { /* ignorato */ } };
const S = { screen: 'menu', lvl: pref.lvl || 'agente', scn: pref.scn || 'asgard', n: pref.n === 1 ? 1 : 3, nLib: pref.n === 1 ? 1 : 3, fast: !!pref.fast, sel: [], M: null, rn: null, busy: false, pick: null, skip: false, log: [], stats: null };
const TAGC = { fisico: '#ecd2a2', tuono: '#ffe27a', magia: '#d98aa0', tecnologia: '#9fc3d6', magnetismo: '#c4c7ce', cosmico: '#e0bb6c', abisso: '#9a6aa8' };
const STN = { A: 'Attacco', D: 'Difesa', C: 'Controllo', S: 'Carica', U: 'Suprema' };
const portUrl = (id) => { const u = TP && TP.url && TP.url(id); return u || PDEF + id + '.webp'; };
/* ---- icone di stile ---- */
const ICO = { A: ['M5 19 L17 7', 'M13 5 L19 11', 'M17 7 L21 3'], D: ['M12 3 L20 6 V12 C20 17 16 20 12 21 C8 20 4 17 4 12 V6 Z'], C: ['M3 12 C6 6 18 6 21 12 C18 18 6 18 3 12 Z', 'M12 9.5 a2.5 2.5 0 1 0 0.01 0'], S: ['M13 3 L5 14 H11 L10 21 L19 9 H13 Z'], U: ['M12 2 L14.5 9 L22 9.5 L16 14 L18 21.5 L12 17.5 L6 21.5 L8 14 L2 9.5 L9.5 9 Z'],
  back: ['M15 5 L8 12 L15 19'], info: ['M12 11 V17', 'M12 7.2 V7.3', 'M12 3 a9 9 0 1 0 0.01 0'], log: ['M5 6 H19', 'M5 12 H19', 'M5 18 H13'], fast: ['M5 6 L12 12 L5 18', 'M13 6 L20 12 L13 18'], snd: ['M4 10 H8 L13 6 V18 L8 14 H4 Z', 'M16 9 a4 4 0 0 1 0 6', 'M18.5 6.5 a8 8 0 0 1 0 11'], help: ['M9.5 9 a2.6 2.6 0 1 1 3.6 2.4 C12.4 11.8 12 12.4 12 13.5', 'M12 17 V17.1', 'M12 3 a9 9 0 1 0 0.01 0'], x: ['M6 6 L18 18', 'M18 6 L6 18'], up: ['M6 15 L12 9 L18 15'], down: ['M6 9 L12 15 L18 9'] };
const icon = (k) => { const s = sv('svg', { viewBox: '0 0 24 24', class: 'i', 'aria-hidden': 'true', focusable: 'false' }); (ICO[k] || []).forEach((d) => sv('path', { d }, s)); return s; };
const sKey = (m) => (m.ult ? 'U' : m.sty);
const fnm = (id) => (REC[id] ? REC[id].name.replace(/ \(.*\)$/, '') : id);
const f1 = (n) => String(n).replace('.', ',');
const SCNN = (k) => (C.SCN[k] ? C.SCN[k].n : '');
/* ---- sfondi di scenario (SVG originali, solo transform/opacity) ---- */
function backdrop(scn) {
  const w = $('div', 'bd'); const s = sv('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, w); const d = sv('defs', {}, s);
  const lg = (id, a, b) => { const g = sv('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, d); sv('stop', { offset: 0, 'stop-color': a }, g); sv('stop', { offset: 1, 'stop-color': b }, g); };
  if (scn === 'asgard') { lg('bg' + scn, '#2a1d10', '#0d0a08'); sv('rect', { width: 100, height: 100, fill: 'url(#bg' + scn + ')' }, s);
    for (let i = 0; i < 4; i++) sv('path', { d: 'M-10 ' + (62 - i * 7) + ' Q50 ' + (8 + i * 6) + ' 110 ' + (62 - i * 7), fill: 'none', stroke: ['#ddbb82', '#a8324a', '#ecd2a2', '#c9923a'][i], 'stroke-width': 1.1, opacity: 0.32 - i * 0.04, class: 'dr' }, s);
    for (let i = 0; i < 9; i++) sv('path', { d: 'M' + (i * 12 - 4) + ' 100 V' + (74 - (i % 3) * 7) + ' L' + (i * 12 + 2) + ' ' + (66 - (i % 3) * 7) + ' L' + (i * 12 + 8) + ' ' + (74 - (i % 3) * 7) + ' V100 Z', fill: '#0a0807', opacity: 0.9 }, s);
    for (let i = 0; i < 18; i++) sv('circle', { cx: (i * 37) % 100, cy: (i * 23) % 50, r: 0.35, fill: '#fff', opacity: 0.5 }, s); }
  else if (scn === 'wakanda') { lg('bg' + scn, '#12261e', '#07100c'); sv('rect', { width: 100, height: 100, fill: 'url(#bg' + scn + ')' }, s);
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const x = c * 13 + (r % 2) * 6.5, y = r * 11.3; sv('polygon', { points: [0, 1, 2, 3, 4, 5].map((k) => (x + 6.2 * Math.cos(k * Math.PI / 3 + 0.52)).toFixed(1) + ',' + (y + 6.2 * Math.sin(k * Math.PI / 3 + 0.52)).toFixed(1)).join(' '), fill: 'none', stroke: '#6fa88a', 'stroke-width': 0.25, opacity: 0.35 }, s); }
    sv('circle', { cx: 50, cy: 50, r: 30, fill: 'none', stroke: '#ddbb82', 'stroke-width': 0.4, opacity: 0.4, class: 'sp' }, s); [20, 50, 80].forEach((x, i) => sv('rect', { x: x - 2, y: 55 + i * 3, width: 4, height: 45, fill: '#ddbb82', opacity: 0.1, class: 'dr' }, s)); }
  else if (scn === 'quantum') { lg('bg' + scn, '#241018', '#0a0508'); sv('rect', { width: 100, height: 100, fill: 'url(#bg' + scn + ')' }, s);
    const g = sv('g', { class: 'sp' }, s); for (let i = 1; i < 8; i++) sv('circle', { cx: 50, cy: 50, r: i * 7.5, fill: 'none', stroke: i % 2 ? '#d98aa0' : '#ecd2a2', 'stroke-width': 0.35, 'stroke-dasharray': i * 2 + ' ' + (i + 3), opacity: 0.4 }, g);
    for (let i = 0; i < 30; i++) sv('circle', { cx: (i * 41) % 100, cy: (i * 29) % 100, r: 0.5, fill: '#ecd2a2', opacity: 0.45, class: 'dr' }, s); }
  else { lg('bg' + scn, '#2a0e0e', '#0b0505'); sv('rect', { width: 100, height: 100, fill: 'url(#bg' + scn + ')' }, s);
    [[8, 20, 20, 12], [60, 14, 30, 14], [30, 58, 26, 16], [70, 62, 24, 12], [4, 74, 16, 10]].forEach((p, i) => sv('path', { d: 'M' + p[0] + ' ' + p[1] + ' l' + p[2] + ' ' + (p[3] * 0.4) + ' l-' + (p[2] * 0.3) + ' ' + p[3] + ' l-' + (p[2] * 0.8) + ' -' + (p[3] * 0.5) + ' Z', fill: '#1a0c0b', stroke: '#a8324a', 'stroke-width': 0.4, opacity: 0.95, class: 'dr', style: 'animation-delay:' + (i * 0.7) + 's' }, s));
    for (let i = 0; i < 14; i++) sv('path', { d: 'M' + ((i * 53) % 100) + ' 100 q4 -10 ' + (i % 2 ? 5 : -5) + ' -22', fill: 'none', stroke: '#d46a40', 'stroke-width': 0.35, opacity: 0.35 }, s); }
  return w;
}
/* ---- fogli ---- */
function sheet(build, onclose) { const ov = $('div', 'ov'); const sh = $('div', 'shx'); ov.append(sh); const close = () => { ov.remove(); if (onclose) onclose(); }; ov.addEventListener('click', (e) => { if (e.target === ov) close(); }); build(sh, close); document.body.append(ov); const b = sh.querySelector('button'); if (b) b.focus(); return close; }
function closeBtn(sh, close) { const b = $('button', 'btn sec', 'Chiudi'); b.type = 'button'; b.style.marginTop = '14px'; b.style.width = '100%'; b.addEventListener('click', close); sh.append(b); }
function rulesSheet() {
  sheet((sh, close) => { sh.append($('h3', null, 'Come si gioca'), $('p', null, 'Ogni round scegli una mossa; il nemico sceglie in segreto. Le mosse hanno uno stile, e gli stili si battono a vicenda.'));
    const L = $('div', 'legend'); [['A', 'Attacco', 'Interrompe il Controllo e sorprende la Carica. Perde contro la Difesa.'], ['C', 'Controllo', 'Aggira la Difesa e blocca la Carica. Se subisce un Attacco viene interrotto.'], ['D', 'Difesa', 'Para o schiva l’Attacco e può contrattaccare. Il Controllo la aggira.'], ['S', 'Carica', 'Dà Energia e un po’ di Scudo, e rende più forte la mossa dopo (+30%). Se sei sorpreso perdi metà dell’effetto.']].forEach((r) => { const d = $('div'); d.className = 's' + r[0]; d.style.setProperty('--k', 'var(--' + r[0] + ')'); d.append(icon(r[0]), (() => { const x = $('div'); x.append($('b', null, r[1] + ' · '), document.createTextNode(r[2])); return x; })()); L.append(d); }); sh.append(L);
    sh.append($('h4', null, 'Energia e Suprema'), $('p', null, 'Hai da 0 a 6 Energia: +1 a ogni round. Le mosse forti costano Energia. La Suprema si usa una sola volta per duello e costa 4–5.'), $('h4', null, 'Ripetersi non paga'), $('p', null, 'Usare due volte di fila la stessa mossa la indebolisce del 20%. Cambiare mossa è sempre un’opzione.'), $('h4', null, 'Squadra'), $('p', null, 'Con budget 13 scegli tre combattenti: scendono in campo nell’ordine 1, 2, 3. Alcune coppie hanno una sinergia che si attiva quando il secondo entra dopo la caduta del compagno.'));
    closeBtn(sh, close); try { pref.tut = 1; savePref(); } catch (e) { /* */ } });
}
function kitSheet(id, rc) {
  const k = C.KIT[id], r = REC[id]; sheet((sh, close) => { sh.append($('h3', null, r.name), $('p', null, r.clsName + ' · costo ' + C.costOf(r)));
    const st = $('div', 'stat'); sh.append(st); [['Potenza', r.stats.power], ['Intelletto', r.stats.intelligence], ['Velocità', r.stats.speed], ['Resistenza', r.stats.durability], ['Versatilità', r.stats.versatility]].forEach((x) => { st.append($('span', null, x[0])); const b = $('i'); b.style.width = x[1] + '%'; st.append(b); });
    sh.append($('h4', null, 'Passiva · ' + k.p.n), $('p', null, k.p.d), $('h4', null, 'Mosse')); const kv = $('div', 'kv'); sh.append(kv);
    C.allMoves({ id }).forEach((m) => { const d = $('div', 'm s' + sKey(m)); d.style.setProperty('--k', 'var(--' + sKey(m) + ')'); d.append(icon(sKey(m))); const x = $('div'); const t = $('b', null, m.n); t.append($('small', null, STN[sKey(m)] + ' · ' + (m.cost ? m.cost + ' En' : 'gratis'))); x.append(t); C.describe(m).forEach((l) => x.append($('p', null, '· ' + l))); if (m.f) x.append($('p', null, m.f)); d.append(x); kv.append(d); });
    sh.append($('h4', null, 'Punto debole'), $('p', null, k.w)); const sy = C.SYN.filter((s) => s.ids.indexOf(id) >= 0); if (sy.length) { sh.append($('h4', null, 'Sinergie')); sy.forEach((s) => sh.append($('p', null, '· ' + s.n + ' (con ' + s.ids.filter((x) => x !== id).map(fnm).join(', ') + '): ' + s.d))); }
    if (rc && S.screen === 'recruit') {
      if (S.n > 1 && S.sel.indexOf(id) < 0) { const rs = RC.reasons(S.sel, id, REC).filter((x) => x.k !== 'val'); sh.append($('h4', null, 'Con la tua squadra')); if (rs.length) rs.forEach((x) => sh.append($('p', null, '· ' + x.t))); else sh.append($('p', null, S.sel.length ? '· Nessuna intesa particolare con chi hai già scelto.' : '· Sceglilo per vedere come si intende con gli altri.')); }
      const sel = S.sel.indexOf(id) >= 0, w = sel ? null : RC.why(S.sel, id, S.n, REC); const act = $('button', 'btn pri', sel ? 'Togli dalla squadra' : S.n === 1 ? 'Scegli' : 'Aggiungi alla squadra'); act.type = 'button'; act.style.width = '100%'; act.style.marginTop = '14px'; act.disabled = !!w; act.addEventListener('click', () => { close(); pickFighter(id); }); sh.append(act); if (w) sh.append($('p', 'hint', w));
    }
    closeBtn(sh, close); });
}
/* ---- schermate ---- */
const app = () => document.getElementById('app');
function topbar(title, back) { const t = $('div', 'top'); if (back) { const b = $('button', 'ic'); b.type = 'button'; b.setAttribute('aria-label', 'Indietro'); b.append(icon('back')); b.addEventListener('click', back); t.append(b); } t.append($('h1', null, title)); const h = $('button', 'ic'); h.type = 'button'; h.setAttribute('aria-label', 'Come si gioca'); h.append(icon('help')); h.addEventListener('click', rulesSheet); t.append(h); return t; }
function renderMenu() {
  if (FULL) { if (LS) MP = S42.mpLoad(LS, known); return renderMenuFull(); }
  S.screen = 'menu'; const a = clear(app()); a.append(topbar('Arena 4.2 · prototipo G1.12')); const sc = $('div', 'scr'); a.append(sc);
  const hero = $('div', 'hero'); hero.append($('h2', null, 'Secret Wars Draft'), $('p', null, 'Dodici combattenti, cinque mosse ciascuno. Semplice da imparare, difficile da padroneggiare.')); sc.append(hero);
  const grp = (title, opts, key, val) => { const g = $('div', 'grp'); g.append($('h3', null, title)); const o = $('div', 'opts'); opts.forEach((x) => { const b = $('button', 'opt' + (key === 'scn' ? ' scn' : ''), null); b.type = 'button'; b.setAttribute('aria-pressed', String(val === x[0])); if (key === 'scn') { const m = backdrop(x[0]); m.className = 'bdm'; b.append(m); } b.append($('b', null, x[1]), $('small', null, x[2])); b.addEventListener('click', () => { S[key] = x[0]; savePref(); renderMenu(); }); o.append(b); }); g.append(o); return g; };
  sc.append(grp('Modalità', [[1, 'Duello 1 contro 1', 'Un solo combattente, subito in campo'], [3, 'Squadra 3 contro 3', 'Budget 13, ordine di schieramento, sinergie']], 'n', S.n));
  sc.append(grp('Scenario', Object.keys(C.SCN).map((k) => [k, C.SCN[k].n, C.SCN[k].d.split('.')[0]]), 'scn', S.scn));
  sc.append(grp('Avversario', [['recluta', 'Recluta', 'Istintivo e imperfetto'], ['agente', 'Agente', 'Legge le tue abitudini'], ['stratega', 'Stratega', 'Gioca in modo misto, difficile da prevedere']], 'lvl', S.lvl));
  const cta = $('div', 'cta'); const go = $('button', 'btn pri', 'Scegli i combattenti'); go.type = 'button'; go.addEventListener('click', () => { S.sel = []; renderRecruit(); }); const rl = $('button', 'btn sec', 'Come si gioca'); rl.type = 'button'; rl.addEventListener('click', rulesSheet); const bk = $('a', 'btn sec', 'Torna al Draft'); bk.href = 'index.html'; bk.style.textAlign = 'center'; bk.style.textDecoration = 'none'; cta.append(go, rl, bk); sc.append(cta);
  sc.append($('p', 'str', 'Prototipo di prova: i salvataggi, le statistiche e i progressi del Draft non vengono toccati.'));
  if (!pref.tut) setTimeout(rulesSheet, 300);
}
/* ---- reclutamento (G1.12.1): squadra sempre visibile, consigli con motivo, composizione automatica, catalogo completo ---- */
const RC = window.TvaRecruit12;
const synOf = (ids) => C.SYN.filter((s) => s.ids.every((i) => ids.indexOf(i) >= 0));
const cst = (id) => C.costOf(REC[id]);
const usedBud = () => S.sel.reduce((x, i) => x + cst(i), 0);
const feasible = (id) => RC.feasible(S.sel, id, S.n, REC);
const FLT = { role: '', only: false, sort: 'costo', adv: false, all: window.innerWidth >= 900, flt: false };
const SHORT = (m) => (/Squadra completa/.test(m) ? 'Squadra piena' : /^Costa/.test(m) ? 'Troppo caro' : /completare/.test(m) ? 'Non completabile' : 'Già scelto');
function say2(t) { const m = document.getElementById('rcm'); if (m) m.textContent = t; say(t); }
function pickFighter(id) {
  const pos = S.sel.indexOf(id);
  if (pos >= 0) { S.sel.splice(pos, 1); S.rcMsg = fnm(id) + ' tolto dalla squadra.'; }
  else if (S.n === 1) { S.sel = [id]; S.rcMsg = fnm(id) + ' scelto.'; }
  else { const w = RC.why(S.sel, id, S.n, REC); if (w) { say2(fnm(id) + ': ' + w); return; } S.sel.push(id); S.rcMsg = fnm(id) + ' aggiunto come ' + S.sel.length + '°.'; }
  renderRecruit();
}
function thumb(id, cls) { const w = $('span', cls || 'th'); const im = $('img'); im.src = portUrl(id); im.alt = ''; w.append(im); return w; }
function squadPanel() {
  const P2 = $('section', 'sqp'); P2.id = 'sqp'; P2.setAttribute('aria-label', 'La tua squadra');
  const used = usedBud(), left = C.BUDGET - used, free = S.n - S.sel.length;
  if (S.n > 1) {
    const h = $('div', 'sqh'); h.append($('b', null, 'La tua squadra'), $('span', 'sqs', 'Budget ' + used + '/' + C.BUDGET + ' · restano ' + left + ' · ' + (free ? free + (free === 1 ? ' posto libero' : ' posti liberi') : 'completa'))); P2.append(h);
    const bd = $('div', 'bud'); for (let i = 0; i < C.BUDGET; i++) bd.append($('i', i < used ? 'on' : '')); P2.append(bd);
  } else { const h = $('div', 'sqh'); h.append($('b', null, 'Il tuo combattente')); P2.append(h); }
  const sl = $('div', 'slots3'); sl.style.setProperty('--n', S.n);
  for (let i = 0; i < S.n; i++) {
    const id = S.sel[i], d = $('div', 'sl' + (id ? ' full' : '')); d.dataset.i = String(i);
    d.append($('span', 'n', String(i + 1)));
    if (id) { d.className = 'sl full'; const b = $('button', 'slb'); b.type = 'button'; b.setAttribute('aria-label', 'Togli ' + fnm(id) + ' dalla squadra (' + (i + 1) + '°)'); b.addEventListener('click', () => pickFighter(id)); b.append(thumb(id), $('b', 'nm', fnm(id)), $('span', 'cc', S.n > 1 ? 'costo ' + cst(id) : RC.roleOf(id))); d.append(b, $('span', 'x', '×')); }
    else { d.append($('span', 'ph', 'libero')); }
    sl.append(d);
  }
  P2.append(sl);
  const sy = synOf(S.sel); if (sy.length) { const d = $('div', 'syn'); sy.forEach((s) => { const i = $('i', null, '✦ ' + s.n); i.title = s.d; d.append(i); }); P2.append(d); }
  return P2;
}
function recCards() {
  const recs = RC.recommend(S.sel, S.n, REC, 3); if (!recs.length) return null;
  const sec = $('section', 'rec'); sec.id = 'rec'; sec.append($('h3', null, S.sel.length ? 'Consigliati ora' : 'Per iniziare'));
  const lst = $('div', 'rcl');
  recs.forEach((r) => {
    const card = $('div', 'rcd'); card.dataset.id = r.id;
    const main = $('button', 'rcm'); main.type = 'button'; main.setAttribute('aria-label', 'Scegli ' + REC[r.id].name + ', costo ' + cst(r.id) + '. ' + r.reasons.join('. '));
    main.append(thumb(r.id, 'th big')); const tx = $('span', 'tx'); const hd = $('span', 'hd2'); hd.append($('b', null, fnm(r.id)), $('span', 'cc', S.n > 1 ? 'costo ' + cst(r.id) : RC.roleOf(r.id))); tx.append(hd);
    r.reasons.forEach((t, i) => tx.append($('span', 'why' + (i ? ' sub' : ''), t))); main.append(tx); main.addEventListener('click', () => pickFighter(r.id));
    const inf = $('button', 'inf'); inf.type = 'button'; inf.setAttribute('aria-label', 'Dettagli di ' + REC[r.id].name); inf.append(icon('info')); inf.addEventListener('click', () => kitSheet(r.id, true));
    card.append(main, inf); lst.append(card);
  });
  sec.append(lst); return sec;
}
const STRAT_HINT = { potenza: 'i più forti', equilibrio: 'ruoli e punti deboli', sinergie: 'più intese' };
function autoRow() {
  if (S.n === 1) return null; const sec = $('section', 'aut'); sec.id = 'aut';
  sec.append($('h3', null, 'Completa in automatico'), $('p', 'hint', S.sel.length >= S.n ? 'Squadra completa: togli qualcuno per riusare la composizione automatica.' : S.sel.length ? 'Tengo chi hai già scelto e scelgo il resto nel budget. Poi puoi cambiare tutto.' : 'Scelgo io i tre combattenti nel budget. Poi puoi cambiare tutto.'));
  const row = $('div', 'aur'); const full = S.sel.length >= S.n;
  Object.keys(RC.STRATS).forEach((k) => { const b = $('button', 'au'); b.type = 'button'; b.dataset.s = k; b.disabled = full; b.append($('b', null, RC.STRATS[k]), $('small', null, STRAT_HINT[k]));
    b.addEventListener('click', () => { const r = RC.autoComplete(S.sel, S.n, REC, k); S.sel = r.ids; S.rcMsg = (r.note || (RC.STRATS[k] + ': squadra completata.')); renderRecruit(); }); row.append(b); });
  sec.append(row); return sec;
}
function catalogue() {
  const sec = $('section', 'cat'); sec.id = 'cat';
  const tg = $('button', 'btn sec cat-t'); tg.type = 'button'; tg.id = 'catT'; tg.setAttribute('aria-expanded', String(FLT.all)); tg.append($('span', null, 'Tutti i combattenti (' + IDS.length + ')'), icon(FLT.all ? 'up' : 'down'));
  tg.addEventListener('click', () => { FLT.all = !FLT.all; renderRecruit(); }); sec.append(tg); if (!FLT.all) return sec;
  const ft = $('button', 'btn sec flt-t'); ft.type = 'button'; ft.id = 'fltT'; ft.setAttribute('aria-expanded', String(FLT.flt)); ft.textContent = FLT.flt ? 'Nascondi filtri' : 'Filtri e ordinamento'; ft.addEventListener('click', () => { FLT.flt = !FLT.flt; renderRecruit(); }); sec.append(ft);
  if (FLT.flt) {
    const f = $('div', 'flt'); f.id = 'flt';
    const chips = $('div', 'chips'); [''].concat(RC.ROLE_LABELS).forEach((r) => { const c = $('button', 'chip', r || 'Tutti'); c.type = 'button'; c.setAttribute('aria-pressed', String(FLT.role === r)); c.addEventListener('click', () => { FLT.role = r; renderRecruit(); }); chips.append(c); }); f.append($('span', 'fl', 'Ruolo'), chips);
    const so = $('div', 'chips'); [['costo', 'Costo'], ['forza', 'Forza'], ['nome', 'Nome']].forEach((x) => { const c = $('button', 'chip', x[1]); c.type = 'button'; c.setAttribute('aria-pressed', String(FLT.sort === x[0])); c.addEventListener('click', () => { FLT.sort = x[0]; renderRecruit(); }); so.append(c); }); f.append($('span', 'fl', 'Ordina per'), so);
    const op = $('div', 'chips'); [['only', 'Solo acquistabili'], ['adv', 'Dati avanzati']].forEach((x) => { const c = $('button', 'chip', x[1]); c.type = 'button'; c.setAttribute('aria-pressed', String(FLT[x[0]])); c.addEventListener('click', () => { FLT[x[0]] = !FLT[x[0]]; renderRecruit(); }); op.append(c); }); f.append($('span', 'fl', 'Mostra'), op); sec.append(f);
  }
  let ids = IDS.slice(); if (FLT.role) ids = ids.filter((i) => (FLT.role === 'Versatile' ? RC.roleOf(i) === 'Versatile' : RC.role[i][FLT.role] >= 0.5 || RC.roleOf(i) === FLT.role));
  if (FLT.only) ids = ids.filter((i) => S.sel.indexOf(i) >= 0 || feasible(i));
  ids.sort((a, b) => (FLT.sort === 'costo' ? cst(a) - cst(b) : FLT.sort === 'forza' ? RC.strength(b) - RC.strength(a) : 0) || (fnm(a) < fnm(b) ? -1 : 1));
  const pool = $('div', 'pool'); pool.id = 'pool';
  if (!ids.length) pool.append($('p', 'hint', 'Nessun combattente con questi filtri.'));
  ids.forEach((id) => {
    const r = REC[id], pos = S.sel.indexOf(id), sel = pos >= 0, w = sel ? null : RC.why(S.sel, id, S.n, REC), ok = sel || !w;
    const wrap = $('div', 'tlw'); const b = $('button', 'tl' + (sel ? ' sel' : '') + (ok ? '' : ' off')); b.type = 'button'; b.dataset.id = id; b.setAttribute('aria-pressed', String(sel)); b.setAttribute('aria-label', r.name + (S.n > 1 ? ', costo ' + cst(id) : '') + (sel ? ', posizione ' + (pos + 1) : '') + (ok ? '' : ', non selezionabile: ' + w));
    const im = $('img'); im.src = portUrl(id); im.alt = ''; im.loading = 'lazy'; b.append(im, $('div', 'sh')); if (!(TP && TP.has && TP.has(id))) b.append($('div', 'mn', 'RITRATTO MANCANTE'));
    if (S.n > 1) b.append($('div', 'cs', String(cst(id)))); if (sel && S.n > 1) b.append($('div', 'nb', String(pos + 1))); if (!ok) b.append($('div', 'no', SHORT(w))); b.append($('div', 'nm', fnm(id)));
    const inf = $('span', 'ri', 'i'); inf.setAttribute('role', 'button'); inf.setAttribute('aria-label', 'Dettagli di ' + r.name); inf.addEventListener('click', (e) => { e.stopPropagation(); kitSheet(id, true); }); b.append(inf);
    b.addEventListener('click', () => pickFighter(id)); wrap.append(b);
    if (FLT.adv) wrap.append($('div', 'tlx', RC.roleOf(id) + ' · forza ' + Math.round(RC.strength(id) * 100) + '%'));
    pool.append(wrap);
  });
  sec.append(pool); return sec;
}
function renderRecruit() {
  S.screen = 'recruit'; const a = clear(app()); a.append(topbar(S.n === 1 ? 'Scegli il combattente' : 'Scegli la squadra', renderMenu));
  const sc = $('div', 'rcs'); sc.id = 'rcs'; a.append(sc);
  sc.append(squadPanel()); const m = $('p', 'rcm2', S.rcMsg || (S.n > 1 && S.sel.length >= S.n ? 'Squadra completa. Tocca un combattente per toglierlo, oppure passa all’ordine di schieramento.' : S.n > 1 ? 'Tocca un combattente per aggiungerlo. L’ordine di scelta sarà l’ordine di ingresso: potrai cambiarlo prima di combattere.' : 'Tocca un combattente per sceglierlo.')); m.id = 'rcm'; m.setAttribute('aria-live', 'polite'); sc.append(m); S.rcMsg = '';
  const lft = $('div', 'lft'), rgt = $('div', 'rgt'); lft.append(...sc.childNodes); const r = recCards(); if (r) lft.append(r); const au = autoRow(); if (au) lft.append(au); rgt.append(catalogue()); sc.append(lft, rgt);
  const bar = $('div', 'sq'); const go = $('button', 'btn pri', S.gm === 'sim' ? 'Conferma la squadra A' : S.gm === 'coppa' ? 'Inizia la Coppa' : S.n > 1 ? 'Ordina e combatti' : 'Via'); go.type = 'button'; go.id = 'vi'; go.disabled = S.sel.length < S.n;
  go.addEventListener('click', () => { if (FULL && S.gm === 'sim') { SIM.teamA = S.sel.slice(); return renderSim(); } if (FULL && S.gm === 'coppa') return startCup(false); return S.n > 1 ? renderOrder() : startMatch(); }); const rs = $('button', 'btn sec', 'Svuota'); rs.type = 'button'; rs.id = 'rst'; rs.disabled = !S.sel.length; rs.addEventListener('click', () => { S.sel = []; S.rcMsg = 'Squadra svuotata.'; renderRecruit(); }); bar.append(rs, go); a.append(bar);
}
/* ---- ordine di schieramento ---- */
function renderOrder() {
  S.screen = 'order'; if (FULL && !S.foe) S.foe = foeTeam(); if (FULL) persist('order'); const a = clear(app()); a.append(topbar('Ordine di schieramento', FULL && (S.gm === 'draft' || S.gm === 'coppa') ? renderMenu : renderRecruit)); const sc = $('div', 'rcs'); sc.id = 'ordr'; a.append(sc);
  sc.append($('p', 'rcm2', 'Chi sta in cima apre il combattimento. Quando un combattente cade, entra il successivo della lista.'));
  const lst = $('ol', 'ord'); S.sel.forEach((id, i) => {
    const li = $('li', 'oc'); li.dataset.id = id; li.append($('span', 'n', String(i + 1)), thumb(id), (() => { const t = $('span', 'tx'); t.append($('b', null, fnm(id)), $('span', 'sub', RC.roleOf(id) + ' · costo ' + cst(id))); return t; })());
    const ar = $('span', 'arr'); [['up', -1, 'Sposta in alto'], ['down', 1, 'Sposta in basso']].forEach((x) => { const b = $('button', 'mvb'); b.type = 'button'; b.setAttribute('aria-label', x[2] + ' ' + fnm(id)); b.dataset.d = x[0]; const j = i + x[1]; b.disabled = j < 0 || j >= S.sel.length; b.append(icon(x[0])); b.addEventListener('click', () => { const t = S.sel[i]; S.sel[i] = S.sel[j]; S.sel[j] = t; S.rcMsg = fnm(t) + ' ora è ' + (j + 1) + '°.'; renderOrder(); }); ar.append(b); });
    li.append(ar); lst.append(li);
  }); sc.append(lst);
  const adv = RC.orderAdvice(S.sel, REC); const box = $('section', 'adv'); box.id = 'adv'; box.append($('h3', null, 'Cosa cambia con questo ordine')); adv.lines.forEach((l) => box.append($('p', null, l))); sc.append(box);
  if (S.rcMsg) { const m = $('p', 'rcm2', S.rcMsg); m.id = 'rcm'; m.setAttribute('aria-live', 'polite'); sc.append(m); S.rcMsg = ''; }
  const bar = $('div', 'sq'); const sg = $('button', 'btn sec', 'Ordine consigliato'); sg.type = 'button'; sg.id = 'sgo'; sg.addEventListener('click', () => { S.sel = RC.suggestOrder(S.sel); S.rcMsg = 'Ordine consigliato applicato.'; renderOrder(); });
  const go = $('button', 'btn pri', 'Combatti'); go.type = 'button'; go.id = 'go'; go.addEventListener('click', startMatch); bar.append(sg, go); a.append(bar);
}
function foeTeam() { /* G1.13b: campiona su TUTTO il roster (budget, identità, trasformazioni, difficoltà) — vedi TvaRecruit12.cpuTeam */
  if (FULL && S.seed != null) { const c = S.gm === 'coppa' ? cupOf() : null; return RC.cpuTeam(IDS, REC, C.mkRng(c ? (c.seed + 7919 * c.n) & 0x7fffffff : S.seed ^ 0x5bd1, 0), S.lvl, S.sel, S.n); }
  return RC.cpuTeam(IDS, REC, C.mkRng((Date.now() ^ 0x5bd1) & 0x7fffffff), S.lvl, S.sel, S.n);
}
function startMatch() {
  if (FULL) {
    if (S.seed == null || !S.rid) freshMatchIds(); const foe = S.foe && S.foe.length === S.n ? S.foe : foeTeam(); S.foe = foe;
    S.M = C.newMatch(S.sel, foe, REC, S.scn); S.pick = null; S.busy = false; S.skip = false;
  } else { const foe = foeTeam(); S.M = C.newMatch(S.sel, foe, REC, S.scn); S.rn = C.mkRng((Date.now() ^ 0x9e37) & 0x7fffffff); S.log = []; S.pick = null; S.busy = false; }
  S.stats = [0, 1].map((s) => { const o = {}; S.M.teams[s].ids.forEach((i) => { o[i] = { dealt: 0, taken: 0, pas: 0, cnt: 0, ult: 0 }; }); return o; }); savePref(); if (FULL) saveLast(); C.startDuel(S.M, 0, 0); S.screen = ''; newDuel(true);
}
/* ---- battaglia ---- */
const P = [null, null];
const curF = (s) => C.cur(S.M, s);
function card(s) {
  const c = $('div', 'fc s' + s); const cd = $('div', 'cd'); const im = $('img'); im.alt = ''; cd.append(im, $('div', 'sh')); const nm = $('div', 'nm'); nm.append($('em', 'who', s === 0 ? 'TU' : 'CPU'), $('span')); nm.firstChild.style.fontStyle = 'normal'; cd.append(nm);
  const pas = $('div', 'pas'); cd.append(pas); const ft = $('div', 'ft'); const hp = $('div', 'hp'); const hi = $('i'), hu = $('u'), hb = $('b'), hs = $('s'); hp.append(hs, hi, hu, hb); const pips = $('div', 'pips'); const stc = $('div', 'stc'); ft.append(hp, pips, stc); cd.append(ft); const fxl = $('div', 'fxl'); cd.append(fxl); c.append(cd);
  P[s] = { hs, en0: -1, c, cd, im, nm: nm.lastChild, hi, hu, hb, hp, pips, stc, fxl, pas }; return c;
}
function paint(s) {
  const f = curF(s), p = P[s], k = C.KIT[f.id]; p.nm.textContent = fnm(f.id); if (CN) { if (!p.cb) { p.cb = $('em', 'cbadge'); p.nm.parentNode.append(p.cb); } p.cb.textContent = f.cls; p.cb.setAttribute('aria-label', 'Classe ' + f.cls); } if (p.im.getAttribute('data-id') !== f.id) { p.im.src = portUrl(f.id); p.im.setAttribute('data-id', f.id); }
  const pc = Math.max(0, f.pv) / f.pvMax; p.hi.style.width = (pc * 100) + '%'; if (p.hs) p.hs.style.width = (pc * 100) + '%'; p.cd.dataset.cls = String(f.cls || 'D').replace('+', 'p'); p.hu.style.width = Math.min(100, f.shield / f.pvMax * 100) + '%'; p.hu.style.display = f.shield > 0 ? '' : 'none'; p.hb.textContent = Math.max(0, Math.round(f.pv)) + '/' + f.pvMax + (f.shield > 0 ? ' · ◈' + Math.round(f.shield) : ''); p.hp.classList.toggle('lo', pc < 0.3);
  clear(p.pips); for (let i = 0; i < C.ENMAX; i++) p.pips.append($('i', i < f.en ? 'on' + (!RM && p.en0 >= 0 && i >= p.en0 && i < f.en ? ' gain' : '') : '')); p.en0 = f.en; p.pips.append($('span', null, f.en + ' En'));
  clear(p.stc); Object.keys(f.st).forEach((n) => { const d = C.ST[n]; if (!d) return; const i = $('i', C.BAD.indexOf(n) >= 0 ? '' : 'g', d.n + ' ' + f.st[n]); i.title = d.d; i.setAttribute('aria-label', d.n + ': ' + d.d); p.stc.append(i); });
  if (f.fl.prepActive) { const i = $('i', 'g', 'Preparazione'); i.title = 'La prossima mossa Attacco o Controllo fa +30%'; p.stc.append(i); }
  p.pas.textContent = k.p.n; p.pas.title = k.p.d; p.cd.classList.toggle('ko', f.pv <= 0);
}
function roundDots(a) { const h = $('div', 'rnd'); const r = S.M.duel ? S.M.duel.round : 1; for (let i = 1; i <= (S.M.opt.rounds || 6); i++) h.append($('i', i < r ? 'on' : i === r ? 'cur' : '')); a.replaceChildren ? a.replaceChildren(h) : (clear(a), a.append(h)); }
function squadDots(s) { const w = $('div', 'sq3'); S.M.teams[s].fs.forEach((f, i) => w.append($('i', f.out || f.pv <= 0 ? 'out' : i === S.M.teams[s].cur ? 'cur on' : 'on'))); return w; }
function renderBattle() {
  S.screen = 'battle'; const a = clear(app()); const bt = $('div', 'bt'); a.append(bt);
  const hd = $('div', 'hd'); const bk = $('button', 'ic'); bk.type = 'button'; bk.setAttribute('aria-label', 'Esci dalla partita'); bk.append(icon('back')); const leave = () => { if (S.screen === 'end') return; if (S.busy && !S.M.over) { S.skip = true; say('Attendi la fine del round…'); setTimeout(leave, 150); } else renderMenu(); }; bk.addEventListener('click', () => (FULL ? leave() : renderMenu()));
  const sc = $('div', 'sc', C.SCN[S.M.scn].n); sc.title = C.SCN[S.M.scn].d; const rd = $('div'); rd.id = 'rd'; const lg = $('button', 'ic'); lg.type = 'button'; lg.setAttribute('aria-label', 'Registro della partita'); lg.append(icon('log')); lg.addEventListener('click', logSheet); const fs = $('button', 'ic'); fs.type = 'button'; fs.setAttribute('aria-label', 'Animazioni veloci'); fs.setAttribute('aria-pressed', String(S.fast)); fs.append(icon('fast')); fs.style.borderColor = S.fast ? 'var(--gold)' : ''; fs.addEventListener('click', () => { S.fast = !S.fast; savePref(); fs.setAttribute('aria-pressed', String(S.fast)); fs.style.borderColor = S.fast ? 'var(--gold)' : ''; });
  hd.append(bk, sc); if (S.n > 1) { const t = $('div'); t.id = 'sqd'; hd.append(t); } let sb = null; if (CN) { sb = $('button', 'ic snd'); sb.type = 'button'; sb.setAttribute('aria-label', 'Suoni'); sb.setAttribute('aria-pressed', String(!!CN.sound.on)); sb.append(icon('snd')); sb.addEventListener('click', () => { CN.setSound(!CN.sound.on); sb.setAttribute('aria-pressed', String(CN.sound.on)); sb.title = CN.sound.on ? 'Suoni attivi' : 'Suoni spenti'; }); sb.title = CN.sound.on ? 'Suoni attivi' : 'Suoni spenti'; }
  hd.append(rd); if (sb) hd.append(sb); hd.append(fs, lg); bt.append(hd);
  const ar = $('div', 'ar'); ar.id = 'ar'; ar.append(backdrop(S.M.scn)); if (CN && !RM) ar.append(CN.layers(S.M.scn)); const mid = $('div', 'mid'); mid.append($('span', 'vs', 'VS')); const m0 = $('div', 'mc'), m1 = $('div', 'mc'); m0.id = 'mc0'; m1.id = 'mc1'; mid.prepend(m0); mid.append(m1);
  ar.append(card(1), mid, card(0)); bt.append(ar); const st = $('div', 'str'); st.id = 'hint'; bt.append(st); const pv = $('div'); pv.id = 'pvw'; bt.append(pv); const dk = $('div', 'dock'); dk.id = 'dock'; bt.append(dk); refresh(); renderDock();
}
function refresh() { paint(0); paint(1); const rd = document.getElementById('rd'); if (rd) roundDots(rd); if (S.n > 1) { const q = document.getElementById('sqd'); if (q) { clear(q); const w = $('div', 'sq3'); S.M.teams[0].fs.forEach((f, i) => w.append($('i', f.out || f.pv <= 0 ? 'out' : i === S.M.teams[0].cur ? 'cur on' : 'on'))); q.append(w); } } }
function relOf(m, sty) { const beats = m.beats || C.BEATS[m.sty] || ''; const loses = Object.keys(C.BEATS).filter((x) => C.BEATS[x].indexOf(m.sty) >= 0 && x !== m.sty); return { beats: beats.split('').map((x) => C.STY[x]), loses: loses.map((x) => C.STY[x]) }; }
function renderDock() {
  const dk = document.getElementById('dock'), f = curF(0); if (!dk) return; clear(dk); dk.classList.toggle('busy', S.busy); const hint = document.getElementById('hint');
  if (hint) hint.textContent = S.busy ? '' : S.pick ? '' : 'Scegli una mossa: il nemico sceglie in segreto.';
  C.allMoves(f).forEach((m) => { const why = C.why(S.M, 0, m), k = sKey(m); const b = $('button', 'mv s' + k); b.type = 'button'; b.disabled = !!why || S.busy; b.setAttribute('aria-pressed', String(S.pick === m.id)); b.setAttribute('aria-label', STN[k] + ': ' + m.n + ', costo ' + m.cost + (why ? ', non disponibile: ' + why : ''));
    b.append(icon(k), $('b', null, m.n)); const cp = $('div', 'cp'); if (why) cp.append($('em', null, why === 'Energia insufficiente' ? 'serve ' + m.cost + ' En' : why === 'Suprema già usata' ? 'già usata' : why.toLowerCase())); else if (m.cost) for (let i = 0; i < m.cost; i++) cp.append($('i')); else cp.append($('em', null, 'gratis')); b.append(cp); b.addEventListener('click', () => { S.pick = S.pick === m.id ? null : m.id; renderDock(); renderPreview(); }); dk.append(b); });
  renderPreview();
}
function renderPreview() {
  const w = document.getElementById('pvw'); if (!w) return; clear(w); w.className = ''; if (!S.pick || S.busy) return; const f = curF(0), m = C.moveOf(f, S.pick); if (!m) return; const pr = C.preview(S.M, 0, m.id), k = sKey(m), rl = relOf(m); w.className = 'pvw'; w.style.setProperty('--k', 'var(--' + k + ')');
  const t = $('div', 't'); t.append(icon(k), $('b', null, m.n), $('small', null, STN[k] + ' · ' + (m.cost ? m.cost + ' En' : 'gratis'))); w.append(t);
  const r = $('div', 'rel'); r.append(document.createTextNode('Batte: ')); r.append($('em', null, rl.beats.length ? rl.beats.join(', ') : 'nessuno (ma dà Energia)')); r.append(document.createTextNode(' · Perde con: ')); r.append($('em', null, rl.loses.length ? rl.loses.join(', ') : '—')); w.append(r);
  const rg = (a) => (a[0] === a[1] ? String(Math.round(a[0])) : Math.round(a[0]) + '–' + Math.round(a[1])); const n = $('div', 'nums');
  const c1 = $('div', 'd'); c1.append($('b', null, rg(pr.dealt)), $('small', null, 'danno al nemico')); const c2 = $('div'); c2.append($('b', null, rg(pr.taken)), $('small', null, 'danno subito')); const c3 = $('div', 'e'); const ea = [f.en + pr.en[0], f.en + pr.en[1]]; c3.append($('b', null, rg(ea)), $('small', null, 'Energia dopo')); n.append(c1, c2, c3); w.append(n);
  const bt = $('div', 'bt2'); const go = $('button', 'btn pri', 'Conferma'); go.type = 'button'; go.addEventListener('click', () => commit(m.id)); const dt = $('button', 'btn sec'); dt.type = 'button'; dt.setAttribute('aria-label', 'Dettagli della mossa'); dt.append(icon('info')); dt.addEventListener('click', () => sheet((sh, close) => { sh.append($('h3', null, m.n), $('p', null, STN[k] + ' · ' + (m.cost ? 'costo ' + m.cost + ' Energia' : 'gratis'))); const ul = $('ul'); C.describe(m).forEach((l) => ul.append($('li', null, l))); sh.append(ul); if (m.f) sh.append($('p', null, m.f)); sh.append($('h4', null, 'Intervalli'), $('p', null, 'Danni e Energia sono calcolati su ogni possibile risposta del nemico: valgono qualunque cosa scelga.')); closeBtn(sh, close); })); bt.append(go, dt); w.append(bt);
}
/* ---- esecuzione del round ---- */
function fxOn(s, tag, kind, big) { if (CN) CN.play(kind === 'hit' || kind === 'cast' ? 'hit' : kind, !!big); if (!FXOK || RM || !P[s]) return; try { const o = window.TvaFx.make(tag || 'fisico', kind, big); o.el.style.setProperty('--c', TAGC[tag] || '#ecd2a2'); P[s].fxl.append(o.el); setTimeout(() => o.el.remove(), o.ms + 120); } catch (e) { /* senza effetti */ } }
function fnum(s, txt, cls) { const n = $('div', 'fn ' + (cls || ''), txt); P[s].fxl.append(n); setTimeout(() => n.remove(), 1200); }
function callout(s, txt, pas) { const n = $('div', 'co' + (pas ? ' p' : ''), txt); P[s].cd.append(n); setTimeout(() => n.remove(), 1600); }
function banner(t, sub) { const ar = document.getElementById('ar'); if (!ar) return; const n = $('div', 'rb'); n.append($('b', null, t)); if (sub) n.append($('small', null, sub)); ar.append(n); setTimeout(() => n.remove(), 1600); }
function shake(s) { if (RM) return; P[s].cd.classList.remove('shake'); void P[s].cd.offsetWidth; P[s].cd.classList.add('shake'); setTimeout(() => P[s].cd.classList.remove('shake'), 420); }
function moveChip(s, m) { const e = document.getElementById('mc' + s); if (!e) return; clear(e); const k = sKey(m); e.className = 'mc on s' + k; e.append(icon(k), $('span', null, m.n)); }
const tagOf = (m) => m.tag || 'fisico';
async function commit(myId) {
  if (S.busy || !S.M || S.M.over || S.M.duel.done) return; S.busy = true; S.pick = null; S.skip = false; const ar = document.getElementById('ar'); const skip = () => { S.skip = true; }; if (ar) ar.addEventListener('click', skip, { once: true });
  const foeId = C.pick(S.M, 1, S.lvl, S.rn); const f0 = curF(0), f1 = curF(1), mm = [C.moveOf(f0, myId), C.moveOf(f1, foeId)];
  const pre = [f0.pv, f1.pv]; const r = C.resolve(S.M, myId, foeId); if (r.rejected) { S.busy = false; renderDock(); return; }
  renderDock(); document.getElementById('pvw') && clear(document.getElementById('pvw')); const rn = S.M.duel.done ? S.M.duel.res.round : S.M.duel.round - 1;
  S.log.push({ dn: S.M.n, rn, a: myId, b: foeId, mm: [mm[0].n, mm[1].n], names: [fnm(f0.id), fnm(f1.id)], ev: r.events, scn: S.M.scn }); persist('duel');
  /* 1) rivelazione */ moveChip(0, mm[0]); await wait(260); moveChip(1, mm[1]); await wait(520);
  const rel = r.events.find((e) => e.t === 'rel'); const cutI = rel ? (rel.cut[0] ? 0 : rel.cut[1] ? 1 : -1) : -1;
  if (mm[0].ult || mm[1].ult) { const u = mm[0].ult ? 0 : 1; if (CN && ar) { const uf = curF(u); const q = CN.ult(u, fnm(uf.id), mm[u].n, tagOf(mm[u]), portUrl(uf.id), uf.cls, { rm: RM }); ar.append(q.el); setTimeout(() => q.el.remove(), q.ms + 80); await wait(Math.min(q.ms, 1500)); } else { const x = $('div', 'ult'); const w = $('div'); w.append($('small', null, u === 0 ? 'SUPREMA' : 'SUPREMA DEL NEMICO'), $('b', null, mm[u].n)); x.append(w); if (ar) ar.append(x); setTimeout(() => x.remove(), 1300); await wait(900); } }
  /* 2) relazione tra gli stili */
  if (rel) { const who = rel.wins[0] ? 0 : rel.wins[1] ? 1 : -1; if (who >= 0) { const o = 1 - who; const t = cutI >= 0 ? 'INTERROTTO' : rel.warded[o] ? 'AGGIRATO' : mm[who].sty === 'D' ? 'PARATO' : rel.surp[o] ? 'SORPRESO' : mm[who].sty === 'C' ? 'AGGIRATO' : 'IN VANTAGGIO'; banner(t, STN[sKey(mm[who])] + ' batte ' + STN[sKey(mm[o])].toLowerCase()); await wait(700); } }
  /* 3) eventi */
  const ev = r.events, ents = [];
  for (const e of ev) {
    if (e.t === 'move') { const m = mm[e.s]; if (m.sty === 'S' || m.sty === 'D') fxOn(e.s, m.sty === 'D' ? 'tecnologia' : 'magia', m.sty === 'D' ? 'shield' : 'cast', false); }
    else if (e.t === 'dmg') { const att = e.by != null ? e.by : 1 - e.s; if (e.fx === 'burn' || e.fx === 'haz') { fnum(e.s, '−' + e.v, 't'); shake(e.s); } else { fxOn(e.s, e.tag || tagOf(mm[att]), 'hit', !!e.crit || e.fx === 'ult'); fnum(e.s, '−' + e.v, e.crit || e.fx === 'ult' ? 'big' : ''); shake(e.s); S.stats[att][curF(att).id].dealt += e.v; S.stats[e.s][curF(e.s).id].taken += e.v; } await wait(430); }
    else if (e.t === 'heal') { fxOn(e.s, 'magia', 'heal'); fnum(e.s, '+' + e.v, 'heal'); await wait(300); }
    else if (e.t === 'shield') { fxOn(e.s, 'tecnologia', 'shield'); fnum(e.s, '+' + e.v + ' Scudo', 'sh t'); await wait(240); }
    else if (e.t === 'status') { const d = C.ST[e.st]; if (d) { fxOn(e.s, 'abisso', 'status'); callout(e.s, d.n.toUpperCase(), C.BAD.indexOf(e.st) < 0); await wait(240); } }
    else if (e.t === 'passive') { callout(e.s, 'PASSIVA · ' + e.n, true); S.stats[e.s][curF(e.s).id].pas++; await wait(520); }
    else if (e.t === 'counter') { callout(e.s, 'CONTROMOSSA · ' + e.n, false); S.stats[e.s][curF(e.s).id].cnt++; await wait(520); }
    else if (e.t === 'miss') { fnum(e.s, 'SCHIVATA', 't'); await wait(380); }
    else if (e.t === 'absorb') { fnum(e.s, '◈ ' + e.v, 'sh t'); }
    else if (e.t === 'note' && (e.t2 === 'fizzle' || e.t2 === 'surprised' || e.t2 === 'bypassed' || e.t2 === 'blocked')) { callout(e.s, ({ fizzle: 'INTERROTTA', surprised: 'SORPRESA', bypassed: 'AGGIRATA', blocked: 'PARATA' })[e.t2] + ' · ' + e.n, false); }
  }
  S.stats[0][f0.id].ult += mm[0].ult ? 1 : 0; S.stats[1][f1.id].ult += mm[1].ult ? 1 : 0;
  refresh(); await wait(450); if (ar) ar.removeEventListener('click', skip);
  [0, 1].forEach((s) => { const e = document.getElementById('mc' + s); if (e) e.className = 'mc'; });
  say('Round ' + rn + ': ' + fnm(f0.id) + ' ' + Math.round(f0.pv) + ' PV, ' + fnm(f1.id) + ' ' + Math.round(f1.pv) + ' PV');
  if (r.done) await endDuel(r.res); else { S.busy = false; renderDock(); }
}
async function endDuel(res) {
  const ar = document.getElementById('ar'), w = res.winner; const st = $('div', 'stamp' + (w === 0 ? ' w' : '')); st.textContent = w < 0 ? 'DOPPIO KO' : res.ko ? 'K.O.' : 'AI PUNTI'; if (CN && res.ko && ar) { const lo = res.winner === 0 ? 1 : 0; const q = CN.ko(lo, res.winner < 0 ? 'Doppio K.O.' : fnm(curF(lo).id), { rm: RM }); ar.append(q.el); setTimeout(() => q.el.remove(), q.ms + 80); } if (ar) ar.append(st); await wait(1300); st.remove();
  if (S.M.over) return endMatch();
  const nxt = [0, 1].map((s) => { const T = S.M.teams[s]; const al = T.fs.map((f, i) => (f.pv > 0 && !f.out ? i : -1)).filter((i) => i >= 0); return al.includes(T.cur) ? T.cur : al[0]; }); C.advance(S.M, nxt[0], nxt[1]); S.busy = false; S.pick = null; newDuel(false);
}
async function newDuel(first) {
  if (S.screen !== 'battle') renderBattle(); else { refresh(); renderDock(); }
  const ar = document.getElementById('ar'); refresh(); renderDock();
  const a = curF(0), b = curF(1); const sy = S.M.duel.syn.filter(Boolean);
  if (ar && !S.fast) { if (CN) { const q = CN.vs({ name: fnm(a.id), cls: a.cls, url: portUrl(a.id) }, { name: fnm(b.id), cls: b.cls, url: portUrl(b.id) }, sy, { rm: RM }); ar.append(q.el); setTimeout(() => q.el.remove(), q.ms + 80); } else { const ov = $('div', 'vsi'); const w = $('div'); w.append($('b', null, 'VS'), $('p', null, fnm(a.id) + '  ·  ' + fnm(b.id))); if (sy.length) w.append($('small', null, '✦ Sinergia: ' + sy.join(', '))); ov.append(w); ar.append(ov); setTimeout(() => ov.remove(), 1700); } }
  if (sy.length) { S.M.duel.syn.forEach((n, s) => { if (n) setTimeout(() => callout(s, 'SINERGIA · ' + n, true), 400); }); }
  say('Duello: ' + fnm(a.id) + ' contro ' + fnm(b.id)); persist('duel');
}
function endMatch() {
  if (FULL) recordResult();
  if (!window.TvaFinale) return endMatchLegacy();
  S.screen = 'end'; const a = clear(app()); const FN = window.TvaFinale; const A = FN.analyze(S.M, S.log, fnm); const sc = $('div', 'scr fin f' + A.result); a.append(topbar('Fine partita')); a.append(sc);
  S.fin = A; const cls = (c) => 'k' + String(c || 'D').replace('+', 'p');
  /* 1) esito: tre presentazioni diverse */
  const H = $('header', 'fh');
  const T = { win: ['Vittoria', 'La tua squadra resta in piedi.'], lose: ['Sconfitta', 'La CPU chiude la partita.'], draw: ['Pareggio', 'Nessuno ha prevalso.'] }[A.result];
  H.append($('small', 'k', SCNN(A.scn)), $('h2', null, T[0]), $('p', null, T[1] + ' ' + A.duelsWon[0] + '–' + A.duelsWon[1] + ' nei duelli.'));
  if (A.result === 'win' && !RM) { const cf = $('div', 'fconf'); cf.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 18; i++) { const x = $('i'); x.style.setProperty('--x', (i * 5.6 + (i % 3) * 2) + '%'); x.style.setProperty('--d', (i % 6) * 0.18 + 's'); cf.append(x); } H.append(cf); }
  if (FULL && S.gm === 'coppa') { const c = cupOf(), cr = S.cupRes; const L = cr && cr.champion ? 'Campione di Battleworld! La Coppa è tua.' : cr && cr.done ? 'Eliminato: la Coppa finisce qui.' : c ? 'Incontro superato. Prossimo: incontro ' + (c.n + 1) + ' di 3.' : 'Coppa conclusa.'; H.append($('p', 'fcup', L)); }
  if (FULL && S.saveFail) H.append($('p', 'str warn', 'Non è stato possibile registrare l’esito (archivio non disponibile o di una versione più recente): la partita resta salvata e non è stata contata.'));
  sc.append(H);
  /* 2) protagonista (MVP) */
  const mv = A.mvp; if (mv) {
    const P1 = $('section', 'fmvp ' + cls(mv.cls)); const im = $('img'); im.alt = ''; im.src = portUrl(mv.id); im.addEventListener('error', () => { im.remove(); P1.classList.add('noimg'); });
    const tx = $('div', 'mt'); tx.append($('small', 'k', mv.s === 0 ? 'Il tuo MVP' : 'MVP della CPU'), $('h3', null, mv.name), $('p', 'fmc', 'Classe ' + mv.cls + ' · punteggio ' + f1(mv.score)));
    const why = $('ul', 'mw'); mv.why.forEach((w) => why.append($('li', null, w.n + ' ' + w.label + ' (+' + f1(Math.round(w.pts * 10) / 10) + ')'))); tx.append(why);
    const fm = $('details', 'fm'); fm.append($('summary', null, 'Come si calcola l’MVP')); const fl = $('p', null, 'Punteggio = ' + A.formula.map((x) => (x.w === 1 ? '' : f1(x.w) + '× ') + x.label).join(' + ') + '. A parità vince chi ha giocato per primo nella lista.'); fm.append(fl); tx.append(fm);
    P1.append(im, tx); sc.append(P1);
  }
  /* 3) confronto squadre */
  const CM = $('section', 'cmp'); CM.append($('h3', null, 'Le due squadre'));
  const rows = [['Danni inflitti', 'dealt'], ['Danni subiti', 'taken'], ['PV curati', 'heal'], ['K.O.', 'kos'], ['Suprema', 'ult'], ['Passive', 'passives'], ['Contromosse', 'counters']];
  rows.forEach(([lab, k]) => { const x = A.team[0][k], y = A.team[1][k], m = Math.max(1, x, y); const r = $('div', 'cr'); const bl = $('div', 'bl'); const bi = $('i'); bi.style.width = (x / m * 100) + '%'; bl.append(bi); const br = $('div', 'br'); const bj = $('i'); bj.style.width = (y / m * 100) + '%'; br.append(bj); r.append($('b', null, String(x)), bl, $('span', null, lab), br, $('b', null, String(y))); r.setAttribute('role', 'img'); r.setAttribute('aria-label', lab + ': tu ' + x + ', CPU ' + y); CM.append(r); });
  const lg0 = $('div', 'cl'); lg0.append($('em', null, 'Tu'), $('em', null, 'CPU')); CM.append(lg0); sc.append(CM);
  /* 4) i sei combattenti */
  const SX = $('section', 'six'); SX.append($('h3', null, 'I sei combattenti'));
  const grid = $('div', 'sg'); A.fighters.forEach((f) => {
    const c = $('article', 'sf ' + cls(f.cls) + (f.s === 1 ? ' ffoe' : '') + (f.out ? ' fko' : '') + (mv && mv.id === f.id && mv.s === f.s ? ' fmv' : '')); const im = $('img'); im.alt = ''; im.src = portUrl(f.id); im.loading = 'lazy'; im.addEventListener('error', () => im.remove());
    const hd = $('div', 'sh2'); hd.append($('b', null, f.name), $('small', null, (f.s === 0 ? 'Tu' : 'CPU') + ' · ' + f.cls + (f.out ? ' · K.O.' : ' · ' + f.pvPct + '% PV')));
    const st = $('dl', 'ss'); [['Danni', f.dealt], ['Subiti', f.taken], ['Cure', f.heal], ['K.O.', f.kos], ['Passive', f.passives], ['Contro.', f.counters], ['Suprema', f.ult]].forEach(([k, v]) => { const d = $('div'); d.append($('dt', null, k), $('dd', null, String(v))); st.append(d); });
    c.append(im, hd, st); grid.append(c);
  }); SX.append(grid); sc.append(SX);
  /* 5) momenti decisivi (solo dal registro reale) */
  if (A.moments.length) { const MS = $('section', 'mom'); MS.append($('h3', null, 'Momenti decisivi')); const ol = $('ol'); A.moments.forEach((m) => { const li = $('li', m.s === 0 ? 'me' : 'ffoe'); li.append($('small', null, 'Duello ' + m.dn + ' · Round ' + m.rn), $('span', null, m.text)); ol.append(li); }); MS.append(ol); sc.append(MS); }
  /* 6) analisi breve */
  const AN = $('section', 'ana'); AN.append($('h3', null, 'Analisi della partita')); A.analysis.forEach((t) => AN.append($('p', null, t))); sc.append(AN);
  /* 7) azioni */
  const cta = $('div', 'cta fcta'); const mkb = (cls, txt, fn, id) => { const b = $('button', cls, txt); b.type = 'button'; if (id) b.id = id; b.addEventListener('click', fn); return b; };
  const bk = mkb('btn sec', 'Modalità', renderMenu);
  if (!FULL) cta.append(mkb('btn pri', 'Rivincita', startMatch), mkb('btn sec', 'Cambia squadra', () => { S.sel = []; renderRecruit(); }), bk);
  else {
    S.foe = null;
    if (S.gm === 'libero') cta.append(mkb('btn pri', 'Rivincita', () => { freshMatchIds(); startMatch(); }, 'again'), mkb('btn sec', 'Cambia squadra', () => { freshMatchIds(); S.sel = []; renderRecruit(); }), bk);
    else if (S.gm === 'draft') cta.append(mkb('btn pri', 'Nuovo Draft', () => beginMode('draft'), 'again'), bk);
    else if (S.gm === 'coppa') { const c = cupOf(); cta.append(c ? mkb('btn pri', 'Prossimo incontro', () => { freshMatchIds(); S.cupN = c.n; S.scn = S42.cupScn(c); S.sel = c.team.slice(); renderOrder(); }, 'again') : mkb('btn pri', 'Nuova Coppa', () => beginMode('coppa'), 'again'), bk); }
    else cta.append(bk);
  }
  sc.append(cta);
  /* 8) approfondimenti secondari */
  const dp = $('details', 'deep'); dp.append($('summary', null, 'Tabella dettagliata e registro')); const tb = $('div', 'ftb'); const h = $('div', 'h'); ['Combattente', 'Danni', 'Subiti', 'Passive', 'Contro.'].forEach((x) => h.append($('span', null, x))); tb.append(h);
  A.fighters.forEach((f) => { const d = $('div'); d.append($('b', null, (f.s === 0 ? '' : '[CPU] ') + f.name)); [f.dealt, f.taken, f.passives, f.counters].forEach((x) => d.append($('span', null, String(x)))); tb.append(d); }); dp.append(tb);
  const lgb = $('button', 'btn sec', 'Apri il registro dei round'); lgb.type = 'button'; lgb.addEventListener('click', logSheet); dp.append(lgb); sc.append(dp);
  say(T[0] + '. ' + (mv ? 'MVP ' + mv.name + '.' : ''));
}
function endMatchLegacy() {
  const a = clear(app()); const won = S.M.winner === 0; const sc = $('div', 'scr'); a.append(topbar('Fine partita')); a.append(sc); const e = $('div', 'end ' + (won ? 'w' : 'l')); e.append($('h2', null, S.M.winner < 0 ? 'Pareggio' : won ? 'Vittoria' : 'Sconfitta'));
  let best = null; S.M.teams[0].ids.forEach((i) => { const s = S.stats[0][i]; if (!best || s.dealt > best.s.dealt) best = { i, s }; }); if (best) e.append($('p', null, 'Miglior combattente: ' + fnm(best.i) + ' (' + Math.round(best.s.dealt) + ' danni)'));
  const tb = $('div', 'tb'); const h = $('div', 'h'); ['Combattente', 'Danni', 'Subiti', 'Passive', 'Contromosse'].forEach((x) => h.append($('span', null, x))); tb.append(h); [0, 1].forEach((s) => S.M.teams[s].ids.forEach((i) => { const t = S.stats[s][i], d = $('div'); d.append($('b', null, (s === 0 ? '' : '[CPU] ') + fnm(i))); [Math.round(t.dealt), Math.round(t.taken), t.pas, t.cnt].forEach((x) => d.append($('span', null, String(x)))); tb.append(d); })); e.append(tb);
  const cta = $('div', 'cta'); cta.style.width = '100%'; const rr = $('button', 'btn pri', 'Rivincita'); rr.type = 'button'; rr.addEventListener('click', startMatch); const mm = $('button', 'btn sec', 'Cambia squadra'); mm.type = 'button'; mm.addEventListener('click', () => { S.sel = []; renderRecruit(); }); const lg = $('button', 'btn sec', 'Registro'); lg.type = 'button'; lg.addEventListener('click', logSheet); cta.append(rr, mm, lg); e.append(cta); sc.append(e);
}
function narr(e, names) {
  const n = (s) => names[s], t = e.t;
  if (t === 'move') return n(e.s) + ' usa ' + e.n + (e.ult ? ' (Suprema)' : '') + (e.rep ? ' — ripetuta, −20%' : '');
  if (t === 'dmg') return e.fx === 'burn' ? n(e.s) + ' brucia: −' + e.v : e.fx === 'haz' ? n(e.s) + ' è colpito dai frammenti: −' + e.v : n(e.s) + ' subisce ' + e.v + ' danni';
  if (t === 'heal') return n(e.s) + ' recupera ' + e.v + ' PV'; if (t === 'shield') return n(e.s) + ' guadagna Scudo ' + e.v; if (t === 'status') return n(e.s) + ': ' + (C.ST[e.st] ? C.ST[e.st].n : e.st) + ' per ' + e.dur + ' round';
  if (t === 'passive') return 'Passiva di ' + n(e.s) + ': ' + e.n; if (t === 'counter') return 'Contromossa di ' + n(e.s) + ': ' + e.n; if (t === 'miss') return n(e.s) + ' schiva'; if (t === 'absorb') return 'Lo Scudo di ' + n(e.s) + ' assorbe ' + e.v;
  if (t === 'note') return ({ fizzle: 'interrotta', surprised: 'sorpresa', bypassed: 'aggirata', blocked: 'parata', repeat: 'ripetuta', tempo: 'tempo guadagnato' })[e.t2] ? n(e.s) + ': ' + e.n + ' ' + ({ fizzle: 'interrotta', surprised: 'sorpresa', bypassed: 'aggirata', blocked: 'parata', repeat: 'ripetuta', tempo: 'dà tempo' })[e.t2] : null;
  if (t === 'en' && e.v) return n(e.s) + ' ' + (e.v > 0 ? '+' : '') + e.v + ' Energia'; if (t === 'end') return e.s < 0 ? 'Doppio KO' : n(e.s) + ' vince il duello'; return null;
}
function logSheet() {
  sheet((sh, close) => { sh.append($('h3', null, 'Registro')); const lg = $('div', 'lg'); sh.append(lg); if (!S.log.length) lg.append($('p', 'sys', 'Nessun round ancora.'));
    S.log.forEach((L) => { lg.append($('p', 'sys', 'Duello ' + (L.dn || '?') + ' · Round ' + L.rn + ' · ' + L.names[0] + ': ' + L.mm[0] + ' · ' + L.names[1] + ': ' + L.mm[1])); L.ev.forEach((e) => { const x = narr(e, L.names); if (!x) return; lg.append($('p', e.s === 0 ? 'me' : 'foe', x)); if (e.t === 'why' && e.why && e.why.steps.length) { const d = $('details'); d.append($('summary', null, 'Perché ' + e.why.final + ' danni?')); e.why.steps.forEach((s) => d.append($('div', null, s.lab + ' ×' + f1(Math.round(s.x * 100) / 100)))); lg.append(d); } }); });
    const hb = $('button', 'btn sec', 'Come si gioca'); hb.type = 'button'; hb.style.cssText = 'margin-top:14px;width:100%'; hb.addEventListener('click', () => { close(); rulesSheet(); }); sh.append(hb); closeBtn(sh, close); });
}
/* ===== G1.13b — modalità integrate (Libero · Draft tattico · Coppa Battleworld · Simulatore) con archivio v42 e ripresa ===== */
const S42 = window.TvaTattico42Store, RD0 = window.TvaRecruit, FULL = !!(window.TVA_ROSTER && S42 && RD0);
const LS = (() => { try { return window.localStorage; } catch (e) { return null; } })();
let RD = null, DB = { data: S42 ? S42.empty() : null, state: 'nostorage', fixes: [] }, MP = { mp: null, state: 'none' };
const known = (i) => !!REC[i];
const GMN = { libero: 'Scontro libero', draft: 'Draft tattico', coppa: 'Coppa Battleworld', sim: 'Simulatore' };
const counted = (seed) => { const r = C.mkRng(seed, 0); const f = () => { f.n++; return r(); }; f.n = 0; return f; };
const resumedRng = (seed, n) => { const f = counted(seed); for (let i = 0; i < n; i++) f(); return f; };
const newSeed = () => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] & 0x7fffffff; } catch (e) { return (Date.now() ^ (Math.random() * 0x7fffffff)) & 0x7fffffff; } };
/* pulizia del salvataggio di partita: mai a vuoto se l'originale non si è potuto conservare (stato `protected`) */
function clearMp() { const ok = S42.mpClear(LS, known); MP = ok ? { mp: null, state: 'none' } : S42.mpLoad(LS, known); if (!ok && S42.why() === 'protected') MP = { mp: MP.mp || null, state: MP.state === 'ok' ? 'ok' : 'protected' }; return ok; }
function loadDB() { if (!FULL || !LS) { DB.state = 'nostorage'; return; } DB = S42.load(LS, known); MP = S42.mpLoad(LS, known); }
function notice(t) { S.note = t; const n = document.getElementById('note42'); if (n) n.textContent = t; say(t); }
/* salva la partita in corso (dopo ogni round risolto e a ogni cambio di fase): la ripresa riparte da qui */
function persist(stage) {
  if (!FULL || !LS || !S.gm || S.gm === 'sim') return true;
  const mp = { gm: S.gm, stage, cfg: { scn: S.scn, lvl: S.lvl, n: S.n, rid: S.rid, cupN: S.cupN || 0, fast: !!S.fast }, rng: { seed: S.seed, n: S.rn ? S.rn.n : 0 }, sel: S.sel.slice(), foe: (S.foe || []).slice(), log: S.log, t: new Date().toISOString() };
  if (stage === 'duel') mp.M = S.M; if (stage === 'recruit') mp.rec = S.R;
  const ok = S42.mpSave(LS, mp, known); if (!ok && !S.saveWarn) { S.saveWarn = 1; notice('Salvataggio della partita non riuscito (' + (S42.why() || 'errore') + '): se chiudi ora non potrai riprenderla.'); } if (ok) S.saveWarn = 0; return ok;
}
function saveLast() { if (!FULL || !LS || DB.state === 'future' || DB.state === 'nostorage' || DB.state === 'protected') return; const l = { team: S.sel.filter(known).slice(0, 3), scn: S.scn, lvl: S.lvl, n: S.n === 1 ? 1 : 3, gm: S.gm || 'libero' }; const o = JSON.parse(JSON.stringify(DB.data)); o.last = l; if (S42.save(LS, o, DB.state)) { DB.data = o; if (DB.state === 'new' || DB.state === 'corrupt') DB.state = 'ok'; } }
function freshMatchIds() { S.seed = newSeed(); S.rn = counted(S.seed); S.rid = 'm' + S.seed.toString(36) + Date.now().toString(36); S.log = []; S.saveWarn = 0; }
/* squadra CPU: sul seme del match (ripetibile), su tutto il roster */
function cpuFor(seed, lvl, avoid, n) { return RC.cpuTeam(IDS, REC, C.mkRng(seed, 0), lvl, avoid, n); }
const cupOf = () => (DB.data && DB.data.cup) || null;
/* ---- modalità: avvio ---- */
function beginMode(gm) {
  S.gm = gm; S.foe = null; S.R = null; S.sel = []; S.cupN = 0; freshMatchIds();
  if (gm === 'libero') { S.n = S.nLib; renderRecruit(); }
  else if (gm === 'draft') { S.n = 3; freshMatchIds(); RD = RD || RD0.create(C); S.R = RD.start(IDS, REC, S.seed, S.lvl); S.draftMsg = ''; persist('recruit'); renderDraft(); }
  else if (gm === 'coppa') { S.n = 3; renderRecruit(); }
  else if (gm === 'sim') { S.n = 3; renderSim(); }
}
function startCup(cont) {
  const c = cupOf(); S.gm = 'coppa'; S.n = 3; S.foe = null;
  if (cont && c) { freshMatchIds(); S.sel = c.team.slice(); S.lvl = c.lvl; S.cupScn0 = c.scn; S.scn = S42.cupScn(c); S.cupN = c.n; renderOrder(); return; }
  /* nuova Coppa: la squadra scelta e lo scenario di partenza vengono salvati subito (la Coppa si può riprendere) */
  const o = JSON.parse(JSON.stringify(DB.data)); o.cup = S42.cupNew(S.sel, S.scn, S.lvl, newSeed());
  if (!S42.save(LS, o, DB.state)) { notice('Impossibile salvare la Coppa: archivio non disponibile o di una versione più recente.'); return; }
  DB.data = o; if (DB.state === 'new' || DB.state === 'corrupt') DB.state = 'ok'; S.cupN = 0; renderOrder();
}
/* ---- Draft tattico ---- */
const SEQN = ['Tu', 'CPU', 'CPU', 'Tu', 'Tu', 'CPU'];
async function draftLoop() {
  while (RD && !RD.done(S.R) && RD.mover(S.R) === 1) {
    renderDraft(); await wait(750); if (S.screen !== 'draft') return;
    const id = RD.cpuPick(S.R, REC, S.lvl, 1); S.R = RD.pick(S.R, REC, 1, id); S.draftMsg = 'La CPU recluta ' + fnm(id) + '.'; persist('recruit');
  }
  if (S.screen !== 'draft') return; renderDraft();
  if (RD.done(S.R)) { S.sel = S.R.me.slice(); S.foe = RC.suggestOrder(S.R.cpu); S.R = null; S.rcMsg = 'Draft concluso: scegli l’ordine di ingresso.'; renderOrder(); }
}
function renderDraft() {
  S.screen = 'draft'; const a = clear(app()); a.append(topbar('Draft tattico', renderMenu)); const sc = $('div', 'scr'); sc.id = 'drs'; a.append(sc); const R = S.R;
  const mine = RD.mover(R) === 0 && !RD.done(R);
  const head = $('section', 'drh'); const t1 = $('b', null, RD.done(R) ? 'Draft concluso' : 'Scelta ' + (R.turn + 1) + ' di 6 · ' + (mine ? 'tocca a te' : 'tocca alla CPU')); head.append(t1);
  const bud = (lab, side, ids) => { const d = $('div', 'drb'); d.append($('span', null, lab + ' · budget ' + R.b[side] + '/' + C.BUDGET)); const r = $('div', 'drt'); for (let i = 0; i < 3; i++) { if (ids[i]) r.append(thumb(ids[i])); else r.append($('i', 'drv', '·')); } d.append(r); return d; };
  head.append(bud('Tu', 0, R.me), bud('CPU', 1, R.cpu)); sc.append(head);
  const m = $('p', 'rcm2', S.draftMsg || (mine ? 'Scegli uno dei combattenti in offerta. Dopo ogni scelta il più vecchio scade e ne arriva uno nuovo.' : 'La CPU sta scegliendo…')); m.id = 'rcm'; m.setAttribute('aria-live', 'polite'); sc.append(m);
  const g = $('div', 'opts drm'); g.id = 'market'; R.market.forEach((id) => {
    const why = mine ? RD.why(R, REC, 0, id) : 'attendi'; const b = $('button', 'opt dro'); b.type = 'button'; b.dataset.id = id; b.disabled = !!why; b.append(thumb(id), $('b', null, fnm(id)), $('small', null, RC.roleOf(id) + ' · costo ' + cst(id)));
    if (why && mine) b.append($('small', 'drw', why)); b.addEventListener('click', () => draftPick(id)); g.append(b);
  }); sc.append(g);
  if (R.exp.length) sc.append($('p', 'str', 'Scaduti: ' + R.exp.slice(-4).map(fnm).join(', ') + '.'));
  if (RD.done(R)) { const go = $('button', 'btn pri', 'Ordina e combatti'); go.type = 'button'; go.addEventListener('click', () => draftLoop()); sc.append(go); }
}
function draftPick(id) {
  if (!S.R || RD.mover(S.R) !== 0) return; const w = RD.why(S.R, REC, 0, id); if (w) { S.draftMsg = fnm(id) + ': ' + w + '.'; renderDraft(); return; }
  S.R = RD.pick(S.R, REC, 0, id); S.draftMsg = fnm(id) + ' è tuo (costo ' + cst(id) + ').'; persist('recruit'); draftLoop();
}
/* ---- Simulatore (CPU contro CPU, nessun XP, nessuna statistica salvata) ---- */
const SIM = { n: 100, la: 'agente', lb: 'agente', teamA: [], run: null };
function renderSim() {
  S.screen = 'sim'; const a = clear(app()); a.append(topbar('Simulatore', renderMenu)); const sc = $('div', 'scr'); a.append(sc);
  sc.append($('p', 'rcm2', 'Due squadre CPU si sfidano più volte con il motore 4.2: serve a capire come rendono i combattenti. Non assegna XP e non modifica le tue statistiche.'));
  const grp = (title, opts, get, set) => { const g = $('div', 'grp'); g.append($('h3', null, title)); const o = $('div', 'opts'); opts.forEach((x) => { const b = $('button', 'opt'); b.type = 'button'; b.setAttribute('aria-pressed', String(get() === x[0])); b.append($('b', null, x[1])); b.addEventListener('click', () => { set(x[0]); renderSim(); }); o.append(b); }); g.append(o); return g; };
  sc.append(grp('Partite', [[50, '50'], [100, '100'], [300, '300'], [600, '600']], () => SIM.n, (v) => { SIM.n = v; }));
  sc.append(grp('Scenario', Object.keys(C.SCN).map((k) => [k, C.SCN[k].n]), () => S.scn, (v) => { S.scn = v; savePref(); }));
  const lv = [['recluta', 'Recluta'], ['agente', 'Agente'], ['stratega', 'Stratega']];
  sc.append(grp('Livello squadra A', lv, () => SIM.la, (v) => { SIM.la = v; }), grp('Livello squadra B', lv, () => SIM.lb, (v) => { SIM.lb = v; }));
  const ta = $('section', 'grp'); ta.append($('h3', null, 'Squadra A')); ta.append($('p', 'hint', SIM.teamA.length === 3 ? SIM.teamA.map(fnm).join(' · ') : 'Una squadra casuale diversa a ogni partita. Puoi scegliere tu la squadra A: la squadra B resta casuale.')); const row = $('div', 'cta');
  const ch = $('button', 'btn sec', SIM.teamA.length === 3 ? 'Cambia squadra A' : 'Scegli la squadra A'); ch.type = 'button'; ch.addEventListener('click', () => { S.gm = 'sim'; S.n = 3; S.sel = SIM.teamA.slice(); renderRecruit(); }); row.append(ch);
  if (SIM.teamA.length) { const cl = $('button', 'btn sec', 'Squadre casuali'); cl.type = 'button'; cl.addEventListener('click', () => { SIM.teamA = []; renderSim(); }); row.append(cl); } ta.append(row); sc.append(ta);
  const go = $('button', 'btn pri', 'Avvia la simulazione'); go.type = 'button'; go.id = 'simgo'; go.addEventListener('click', runSim); sc.append(go);
  const pr = $('p', 'str'); pr.id = 'simp'; sc.append(pr);
}
function runSim() {
  const go = document.getElementById('simgo'); if (go) go.disabled = true; const pr = document.getElementById('simp'); const T = { n: 0, a: 0, b: 0, d: 0, dmg: [0, 0], rounds: 0, duels: 0, f: {} }; const N = SIM.n, seed0 = newSeed(); let i = 0, stop = false;
  const st = $('button', 'btn sec', 'Annulla'); st.type = 'button'; st.addEventListener('click', () => { stop = true; }); if (pr) pr.append(st); S.simStop = () => { stop = true; };
  const step = () => {
    if (S.screen !== 'sim') return; const t0 = Date.now();
    while (i < N && !stop && Date.now() - t0 < 40) {
      const A = SIM.teamA.length === 3 ? SIM.teamA : cpuFor(seed0 + i * 2, SIM.la, [], 3), B = cpuFor(seed0 + i * 2 + 1, SIM.lb, A, 3);
      const r = RC.simMatch(C, REC, RC.suggestOrder(A), RC.suggestOrder(B), S.scn, SIM.la, SIM.lb, C.mkRng(seed0 + i, 1), C.mkRng(seed0 + i, 2));
      T.n++; if (r.w === 0) T.a++; else if (r.w === 1) T.b++; else T.d++; T.dmg[0] += r.dealt[0]; T.dmg[1] += r.dealt[1]; T.rounds += r.rounds; T.duels += r.duels;
      r.fl.forEach((tm, s) => tm.forEach((x) => { const f = T.f[x.id] || (T.f[x.id] = { g: 0, w: 0, dealt: 0, kos: 0 }); f.g++; if (r.w === s) f.w++; f.dealt += x.dealt; f.kos += x.kos; })); i++;
    }
    if (i < N && !stop) { const p = document.getElementById('simp'); if (p && p.firstChild) p.firstChild.textContent = 'Simulate ' + i + ' di ' + N + '…'; else if (p) p.prepend(document.createTextNode('Simulate ' + i + ' di ' + N + '…')); setTimeout(step, 0); return; }
    renderSimResult(T, stop);
  }; if (pr) pr.prepend(document.createTextNode('Simulate 0 di ' + N + '…')); setTimeout(step, 0);
}
function renderSimResult(T, stopped) {
  S.screen = 'sim'; const a = clear(app()); a.append(topbar('Risultati del simulatore', renderSim)); const sc = $('div', 'scr'); a.append(sc); const pc = (x) => (T.n ? Math.round(x / T.n * 1000) / 10 : 0);
  sc.append($('p', 'rcm2', (stopped ? 'Interrotto dopo ' : '') + T.n + ' partite · ' + SCNN(S.scn) + ' · A ' + SIM.la + ' contro B ' + SIM.lb + '.'));
  const g = $('section', 'cmp'); g.append($('h3', null, 'Esito')); [['Squadra A vince', T.a], ['Squadra B vince', T.b], ['Pareggi', T.d]].forEach(([lab, v]) => { const r = $('div', 'cr'); const bl = $('div', 'bl'); const bi = $('i'); bi.style.width = pc(v) + '%'; bl.append(bi); r.append($('b', null, f1(pc(v)) + '%'), bl, $('span', null, lab)); g.append(r); }); sc.append(g);
  const avg = (x) => (T.n ? Math.round(x / T.n) : 0); sc.append($('p', 'str', 'Per partita: ' + f1(Math.round(T.rounds / Math.max(1, T.n) * 10) / 10) + ' round, ' + f1(Math.round(T.duels / Math.max(1, T.n) * 10) / 10) + ' duelli, danni A ' + avg(T.dmg[0]) + ' · danni B ' + avg(T.dmg[1]) + '.'));
  const fl = Object.keys(T.f).map((id) => Object.assign({ id }, T.f[id])).filter((x) => x.g >= Math.max(5, T.n * 0.02)).sort((x, y) => y.w / y.g - x.w / x.g || y.g - x.g); const top = $('section', 'six'); top.append($('h3', null, 'Combattenti più efficaci (almeno ' + Math.max(5, Math.round(T.n * 0.02)) + ' partite)'));
  const tb = $('div', 'ftb'); const h = $('div', 'h'); ['Combattente', 'Vittorie', 'Partite', 'Danni medi', 'K.O. medi'].forEach((x) => h.append($('span', null, x))); tb.append(h);
  fl.slice(0, 10).concat(fl.length > 14 ? fl.slice(-4) : []).forEach((x) => { const d = $('div'); d.append($('b', null, fnm(x.id))); [f1(Math.round(x.w / x.g * 1000) / 10) + '%', String(x.g), String(Math.round(x.dealt / x.g)), f1(Math.round(x.kos / x.g * 10) / 10)].forEach((v) => d.append($('span', null, v))); tb.append(d); }); top.append(tb); sc.append(top);
  const cta = $('div', 'cta'); const again = $('button', 'btn pri', 'Simula ancora'); again.type = 'button'; again.addEventListener('click', renderSim); const bk = $('button', 'btn sec', 'Modalità'); bk.type = 'button'; bk.addEventListener('click', renderMenu); cta.append(again, bk); sc.append(cta);
}
/* ---- statistiche e storico ---- */
function statsSheet() {
  sheet((sh, close) => {
    const s = DB.data.stats; sh.append($('h3', null, 'Statistiche e storico')); if (DB.state === 'future') sh.append($('p', 'str', 'Archivio creato da una versione più recente: resta intatto e i nuovi risultati non vengono salvati.'));
    const dl = $('dl', 'ss'); [['Partite', s.played], ['Vittorie', s.won], ['Sconfitte', s.lost], ['Pareggi', s.draw], ['Serie attuale', s.streak], ['Serie migliore', s.best], ['Coppe giocate', s.cups], ['Coppe vinte', s.champ], ['Duelli', s.duels], ['K.O.', s.ko]].forEach(([k, v]) => { const d = $('div'); d.append($('dt', null, k), $('dd', null, String(v))); dl.append(d); }); sh.append(dl);
    const fl = Object.keys(s.f).map((id) => ({ id, g: s.f[id][0], w: s.f[id][1] })).filter((x) => REC[x.id]).sort((x, y) => y.g - x.g).slice(0, 6); if (fl.length) { sh.append($('h3', null, 'I più usati')); fl.forEach((x) => sh.append($('p', 'sys', fnm(x.id) + ' · ' + x.g + ' partite, ' + x.w + ' vinte'))); }
    const hs = DB.data.hist.slice(0, 10); sh.append($('h3', null, 'Ultime partite')); if (!hs.length) sh.append($('p', 'sys', 'Ancora nessuna partita registrata.')); hs.forEach((h) => sh.append($('p', h.w === 1 ? 'me' : 'sys', h.t + ' · ' + ({ match: 'Libero', draft: 'Draft', cup: 'Coppa' })[h.kind] + ' · ' + SCNN(h.scn) + ' · ' + (h.w === 1 ? 'Vittoria' : h.w === -1 ? 'Sconfitta' : 'Pareggio') + ' · ' + h.team.map(fnm).join(', '))));
    closeBtn(sh, close);
  });
}
function confirmSheet(title, text, label, fn) { sheet((sh, close) => { sh.append($('h3', null, title), $('p', null, text)); const b = $('button', 'btn pri', label); b.type = 'button'; b.style.cssText = 'margin-top:14px;width:100%'; b.addEventListener('click', () => { close(); fn(); }); sh.append(b); closeBtn(sh, close); }); }
/* ---- ripresa ---- */
function resumeMp(mp) {
  S.gm = mp.gm; S.scn = mp.cfg.scn; S.lvl = mp.cfg.lvl; S.n = mp.cfg.n; S.fast = mp.cfg.fast; S.rid = mp.cfg.rid; S.cupN = mp.cfg.cupN; S.seed = mp.rng.seed; S.rn = resumedRng(mp.rng.seed, mp.rng.n);
  S.sel = mp.sel.slice(); S.foe = mp.foe.length ? mp.foe.slice() : null; S.log = mp.log; S.pick = null; S.busy = false; S.saveWarn = 0;
  if (mp.stage === 'recruit') { RD = RD || RD0.create(C); S.R = mp.rec; S.draftMsg = 'Draft ripreso.'; S.screen = 'draft'; return draftLoop(); }
  if (mp.stage === 'order') return renderOrder();
  S.M = mp.M; S.stats = [0, 1].map((s) => { const o = {}; S.M.teams[s].ids.forEach((i) => { o[i] = { dealt: 0, taken: 0, pas: 0, cnt: 0, ult: 0 }; }); return o; }); S.screen = '';
  if (S.M.over) return endMatch();
  if (S.M.duel && S.M.duel.done) { const nxt = [0, 1].map((s) => { const T = S.M.teams[s]; const al = T.fs.map((f, i) => (f.pv > 0 && !f.out ? i : -1)).filter((i) => i >= 0); return al.includes(T.cur) ? T.cur : al[0]; }); C.advance(S.M, nxt[0], nxt[1]); }
  newDuel(false);
}
function menuExtras(sc) {
  if (DB.state === 'future') sc.append($('p', 'str warn', 'L’archivio delle statistiche è stato creato da una versione più recente dell’app: resta intatto, ma le nuove partite non vengono registrate.'));
  if (DB.state === 'corrupt') sc.append($('p', 'str warn', 'L’archivio delle statistiche non era leggibile: una copia è conservata e ne è stato creato uno nuovo.'));
  if (DB.state === 'protected') sc.append($('p', 'str warn', 'L’archivio delle statistiche non è leggibile e non è stato possibile conservarne una copia (spazio esaurito?): resta com’è, intatto, e le nuove partite non vengono registrate finché non si libera spazio.'));
  if (DB.state === 'nostorage') sc.append($('p', 'str warn', 'Il salvataggio locale non è disponibile: puoi giocare, ma niente verrà ricordato.'));
  if (DB.fixes && DB.fixes.length) sc.append($('p', 'str', 'Alcuni dati (Coppa o ultima squadra) facevano riferimento a combattenti non più presenti e sono stati messi da parte; statistiche e storico sono intatti.'));
  if (MP.state === 'ok') { const mp = MP.mp, box = $('section', 'grp resume'); box.append($('h3', null, 'Partita in corso')); box.append($('p', null, GMN[mp.gm] + ' · ' + SCNN(mp.cfg.scn) + (mp.stage === 'duel' ? ' · duello ' + (mp.M.n || 1) : mp.stage === 'recruit' ? ' · scelta dei combattenti' : ' · ordine di ingresso') + (mp.cfg.cupN || mp.gm === 'coppa' ? ' · incontro ' + (mp.cfg.cupN + 1) + ' di 3' : '')));
    const row = $('div', 'cta'); const r = $('button', 'btn pri', 'Riprendi'); r.type = 'button'; r.id = 'resume'; r.addEventListener('click', () => resumeMp(mp)); const d = $('button', 'btn sec', 'Scarta'); d.type = 'button'; d.addEventListener('click', () => confirmSheet('Scartare la partita?', 'La partita in corso andrà persa; le statistiche restano com’erano.', 'Scarta la partita', () => { if (!clearMp()) notice('Impossibile scartare la partita: non è stato possibile conservarne una copia, resta com’è.'); renderMenu(); })); row.append(r, d); box.append(row); sc.prepend(box); }
  if (MP.state === 'future') { const box = $('section', 'grp resume'); box.append($('p', 'str warn', 'Esiste una partita salvata da una versione più recente: non viene toccata né letta.')); const d = $('button', 'btn sec', 'Eliminala (conservo una copia)'); d.type = 'button'; d.addEventListener('click', () => confirmSheet('Eliminare il salvataggio?', 'Verrà conservata una copia di sicurezza.', 'Elimina', () => { S42.mpForceClear(LS); MP = { mp: null, state: 'none' }; renderMenu(); })); box.append(d); sc.prepend(box); }
  if (MP.state === 'protected' || (MP.state === 'corrupt' && MP.kept === false)) sc.prepend($('p', 'str warn', 'Un salvataggio di partita non è leggibile e non è stato possibile conservarne una copia (spazio esaurito?): resta com’è, intatto, e non viene né ripreso né eliminato.'));
  else if (MP.state === 'corrupt') sc.prepend($('p', 'str warn', 'Un salvataggio di partita non era valido: è stato messo da parte (copia conservata) e non viene ripreso.'));
}
function renderMenuFull() {
  S.screen = 'menu'; const a = clear(app()); a.append(topbar('Secret Wars Draft · Scontro tattico 4.2')); const sc = $('div', 'scr'); a.append(sc);
  const hero = $('div', 'hero'); hero.append($('h2', null, 'Scontro tattico 4.2'), $('p', null, '120 combattenti, quattro modalità. Semplice da imparare, difficile da padroneggiare.')); sc.append(hero);
  const nt = $('p', 'str', S.note || ''); nt.id = 'note42'; sc.append(nt); S.note = '';
  menuExtras(sc);
  const tiles = $('div', 'opts gms'); const T = [['libero', 'Scontro libero', '1 contro 1 o squadra 3 contro 3: scegli tu i combattenti.'], ['draft', 'Draft tattico', 'Reclutamento alternato con la CPU: 6 scelte, budget 13, mercato che scade.'], ['coppa', 'Coppa Battleworld', 'Tre incontri di fila in scenari diversi: perdi e sei fuori.'], ['sim', 'Simulatore', 'CPU contro CPU, tante partite: scopri come rendono i combattenti.']];
  T.forEach((x) => { const b = $('button', 'opt gm'); b.type = 'button'; b.dataset.gm = x[0]; b.append($('b', null, x[1]), $('small', null, x[2])); b.addEventListener('click', () => onMode(x[0])); tiles.append(b); }); sc.append(tiles);
  const grp = (title, opts, key, val) => { const g = $('div', 'grp'); g.append($('h3', null, title)); const o = $('div', 'opts'); opts.forEach((x) => { const b = $('button', 'opt' + (key === 'scn' ? ' scn' : ''), null); b.type = 'button'; b.setAttribute('aria-pressed', String(val === x[0])); if (key === 'scn') { const m = backdrop(x[0]); m.className = 'bdm'; b.append(m); } b.append($('b', null, x[1]), $('small', null, x[2])); b.addEventListener('click', () => { S[key] = x[0]; if (key === 'nLib') S.n = x[0]; savePref(); renderMenu(); }); o.append(b); }); g.append(o); return g; };
  sc.append(grp('Formato del Libero', [[1, 'Duello 1 contro 1', 'Un solo combattente'], [3, 'Squadra 3 contro 3', 'Budget 13, ordine, sinergie']], 'nLib', S.nLib));
  sc.append(grp('Scenario', Object.keys(C.SCN).map((k) => [k, C.SCN[k].n, C.SCN[k].d.split('.')[0]]), 'scn', S.scn));
  sc.append(grp('Avversario', [['recluta', 'Recluta', 'Istintivo e imperfetto'], ['agente', 'Agente', 'Legge le tue abitudini'], ['stratega', 'Stratega', 'Gioca in modo misto']], 'lvl', S.lvl));
  const cta = $('div', 'cta'); const st = $('button', 'btn sec', 'Statistiche e storico'); st.type = 'button'; st.id = 'stbtn'; st.addEventListener('click', statsSheet); const rl = $('button', 'btn sec', 'Come si gioca'); rl.type = 'button'; rl.addEventListener('click', rulesSheet);
  const hi = $('a', 'btn sec', 'Modalità storiche'); hi.href = 'index.html'; hi.style.textAlign = 'center'; hi.style.textDecoration = 'none'; const bk = $('a', 'btn sec', 'Torna al Draft'); bk.href = '../index.html'; bk.style.textAlign = 'center'; bk.style.textDecoration = 'none'; cta.append(st, rl, hi, bk); sc.append(cta);
  sc.append($('p', 'str', 'Le partite si salvano da sole e si possono riprendere. Statistiche e storico di questa versione sono separati da quelli delle modalità storiche, che restano intatti.'));
  if (!pref.tut) setTimeout(rulesSheet, 300);
}
/* una partita salvata in corso non viene mai sostituita in silenzio: serve una conferma esplicita, che poi la elimina davvero */
function otherGameGuard(gm, fn) {
  if (MP.state !== 'ok' || gm === 'sim') return fn();
  confirmSheet('Esiste una partita in corso', 'Iniziarne una nuova la sostituisce. Puoi invece riprendere quella in corso dal riquadro in alto.', 'Inizia la nuova', () => { if (!clearMp()) { notice('Impossibile eliminare la partita in corso: non è stata sostituita.'); return; } fn(); });
}
function onMode(gm) {
  if (gm === 'coppa') {
    const c = cupOf(); if (!c) return otherGameGuard('coppa', () => beginMode('coppa'));
    /* la partita salvata appartiene a QUESTA Coppa (stesso incontro): si riprende quella, senza aprirne un'altra */
    const mine = MP.state === 'ok' && MP.mp.gm === 'coppa' && MP.mp.cfg.cupN === c.n && MP.mp.sel.join() === c.team.join() ? MP.mp : null;
    return sheet((sh, close) => { sh.append($('h3', null, 'Coppa in corso'), $('p', null, 'Incontro ' + (c.n + 1) + ' di 3 · ' + SCNN(S42.cupScn(c)) + ' · ' + c.team.map(fnm).join(', ') + '.'));
      const go = $('button', 'btn pri', mine ? 'Riprendi l’incontro' : 'Continua la Coppa'); go.type = 'button'; go.addEventListener('click', () => { close(); if (mine) return resumeMp(mine); otherGameGuard('coppa', () => startCup(true)); });
      const nw = $('button', 'btn sec', 'Nuova Coppa (abbandona questa)'); nw.type = 'button'; nw.addEventListener('click', () => { close(); confirmSheet('Abbandonare la Coppa?', 'La Coppa in corso verrà chiusa senza esito: non conta come sconfitta.', 'Abbandona e ricomincia', () => { const o = JSON.parse(JSON.stringify(DB.data)); o.cup = null; if (!S42.save(LS, o, DB.state)) { notice('Impossibile chiudere la Coppa: archivio non disponibile o protetto.'); return; } DB.data = o; if (MP.state === 'ok' && MP.mp.gm === 'coppa') clearMp(); otherGameGuard('coppa', () => beginMode('coppa')); }); });
      go.style.cssText = nw.style.cssText = 'margin-top:12px;width:100%'; sh.append(go, nw); closeBtn(sh, close); });
  }
  otherGameGuard(gm, () => beginMode(gm));
}
/* ---- registrazione dell'esito (una sola volta) ---- */
function recordResult() {
  S.cupRes = null; S.saveFail = false; if (!FULL || !LS || !S.gm || S.gm === 'sim') return;
  const M = S.M, w = M.winner === 0 ? 1 : M.winner === 1 ? -1 : 0;
  const r = { w, scn: M.scn, lvl: S.lvl, team: M.teams[0].ids.slice(), cpu: M.teams[1].ids.slice(), duels: M.n, ko: M.teams[0].fs.reduce((x, f) => x + f.stat.kos, 0), kind: S.gm === 'coppa' ? 'cup' : S.gm === 'draft' ? 'draft' : 'match', t: S42.day() };
  const res = S42.recordOnce(LS, DB.data, DB.state, S.rid, r);
  if (res.applied) { DB.data = res.o; if (DB.state === 'new' || DB.state === 'corrupt') DB.state = 'ok'; S.cupRes = res.cup; clearMp(); }
  else if (res.why === 'doppia') { DB.data = res.o; clearMp(); const c = cupOf(); S.cupRes = c ? { done: false, champion: false } : null; }
  else S.saveFail = true;
}

/* ---- avvio ---- */
async function boot() {
  try { const r = await fetch(window.TVA_ROSTER || 'roster12.json'); const j = await r.json(); j.forEach((x) => { REC[x.id] = x; }); IDS = j.map((x) => x.id); } catch (e) { clear(app()).append($('p', 'str', 'Impossibile caricare i combattenti.')); return; }
  if (TP && TP.ready) { try { await Promise.race([TP.ready, new Promise((r) => setTimeout(r, 1500))]); } catch (e) { /* manichini */ } }
  loadDB(); renderMenu();
}
window.TvaG112 = { S, REC: () => REC };
boot();
})();
