/* Scontro tattico — prototipo giocabile G1.6 (12 combattenti). UI solo DOM creato da codice; la logica è in combat.js (puro). */
(function () {
'use strict';
const C = window.TvaCombat, TC = window.TvaCard;
const app = document.getElementById('app');
const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = (ms) => (RM || S.fast ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));
const $ = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const svgI = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.append(p); return s; };
const ICON = { assalto: 'M4 20 20 4M13 4h7v7', guardia: 'M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z', schivata: 'M5 6l6 6-6 6M12 6l6 6-6 6', recupero: 'M12 5v14M5 12h14', speciale: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z' };
const TAGC = { fisico: '#ecd2a2', tuono: '#ffe27a', magia: '#d98aa0', tecnologia: '#9fc3d6', magnetismo: '#c4c7ce', cosmico: '#e0bb6c', abisso: '#9a6aa8' };
const LVL = { recluta: 'Recluta', stratega: 'Stratega', maestro: 'Maestro' };
const S = { rec: {}, ids: [], team: [], scn: 'asgard', lvl: 'stratega', M: null, order: [], busy: false, fast: false, pm: null, disp: [0, 0], cpuIds: [], cpuOrd: [] };
window.__tattico = S; /* esposto per i test */
const cardRec = (r) => { const k = C.KIT[r.id]; return Object.assign({}, r, { ab: k.p[1], abDesc: k.p[2], portrait: '../../assets/draft_portraits/' + r.id + '.webp' }); };
const miniCard = (r, o) => TC.create(cardRec(r), Object.assign({ mode: 'mini', base: '' }, o || {}));
const clear = (n) => { while (n.firstChild) n.removeChild(n.firstChild); };

async function boot() {
  try { const j = await (await fetch('roster12.json')).json(); j.forEach((r) => { S.rec[r.id] = r; }); S.ids = j.map((r) => r.id); }
  catch (e) { app.textContent = 'Impossibile caricare i dati del prototipo.'; return; }
  renderSetup();
}
function shell(title, sub) {
  clear(app); const w = $('div', 'wrap'), top = $('div', 'top'), a = $('a', null, '← Draft'); a.href = '../index.html';
  const t = $('div'); t.append($('div', 'ttl', title), $('div', 'sub', sub || '')); top.append(a, t, $('span', 'sub', 'Regole ' + C.RULES)); w.append(top); app.append(w); return w;
}

/* ================= ALLESTIMENTO ================= */
function teamCost(ids) { return ids.reduce((a, i) => a + C.costOf(S.rec[i]), 0); }
function renderSetup() {
  const w = shell('Scontro tattico', 'Prototipo con 12 combattenti · 3 per squadra · budget ' + C.BUDGET);
  const g = $('div', 'setup'), left = $('div'), right = $('div'); right.style.display = 'grid'; right.style.gap = '12px';
  /* squadra */
  const tp = $('div', 'panel'); tp.append($('p', 'lbl', 'La tua squadra'));
  const cost = teamCost(S.team), m = $('div', 'meter'), mi = $('i'); mi.style.width = Math.min(100, 100 * cost / C.BUDGET) + '%'; m.append(mi);
  const cl = $('div', 'sub', 'Budget impiegato: ' + cost + ' / ' + C.BUDGET); cl.style.margin = '0 0 6px';
  const tray = $('div', 'tray');
  for (let i = 0; i < 3; i++) { const s = $('div', 'slot'); const id = S.team[i]; if (id) { s.style.border = '0'; s.style.padding = '0'; const wr = $('div'); wr.style.width = '100%'; wr.append(miniCard(S.rec[id])); s.append(wr); } else s.textContent = 'Slot ' + (i + 1); tray.append(s); }
  tp.append(cl, m, $('div', null, ''), tray);
  const syn = $('div', 'syn'); const info = C.teamInfo(S.team, S.rec);
  info.syn.forEach((s) => { const d = $('div'); const b = $('b', null, s.n + ': '); d.append(b, document.createTextNode(s.d)); syn.append(d); });
  if (info.comp) { const d = $('div'); d.append($('b', null, 'Squadra completa: '), document.createTextNode('tre ruoli ideali diversi → +1 Energia iniziale a tutti.')); syn.append(d); }
  S.team.forEach((id) => C.SYN.forEach((s) => { if (s.ids.indexOf(id) >= 0 && !s.ids.every((x) => S.team.indexOf(x) >= 0)) { const p = s.ids.find((x) => x !== id); const d = $('div', 'off'); d.textContent = 'Con ' + S.rec[p].name + ': ' + s.n + ' — ' + s.d; syn.append(d); } }));
  if (!syn.children.length) { const d = $('div', 'off', 'Scegli 3 combattenti: le sinergie compaiono qui.'); syn.append(d); }
  tp.append(syn); right.append(tp);
  /* scenario */
  const sp = $('div', 'panel'); sp.append($('p', 'lbl', 'Scenario'));
  const sc = $('div', 'chips'); Object.keys(C.SCN).forEach((k) => { const b = $('button', 'chip', C.SCN[k].n); b.type = 'button'; b.setAttribute('aria-pressed', String(S.scn === k)); b.onclick = () => { S.scn = k; S.pm = null; renderSetup(); }; sc.append(b); });
  sp.append(sc, $('p', 'note', C.SCN[S.scn].d)); right.append(sp);
  const lp = $('div', 'panel'); lp.append($('p', 'lbl', 'Avversario CPU'));
  const lc = $('div', 'chips'); Object.keys(LVL).forEach((k) => { const b = $('button', 'chip', LVL[k]); b.type = 'button'; b.setAttribute('aria-pressed', String(S.lvl === k)); b.onclick = () => { S.lvl = k; renderSetup(); }; lc.append(b); });
  lp.append(lc, $('p', 'note', S.lvl === 'recluta' ? 'Gioca d’istinto.' : S.lvl === 'stratega' ? 'Valuta Energia, usi e stati e impara dalle tue scelte.' : 'Anticipa due round, mescola le mosse e sceglie l’ordine migliore.')); right.append(lp);
  const go = $('button', 'btn', 'Conferma squadra'); go.type = 'button'; go.disabled = S.team.length !== 3; go.onclick = pickCpu; right.append(go);
  /* pool */
  const stk = $('div', 'stk'); const stt = $('div', 'stt'); stt.append($('b', null, 'Squadra ' + cost + '/' + C.BUDGET), document.createTextNode(S.team.length ? ' · ' + S.team.map((i) => S.rec[i].name.split(' (')[0]).join(' · ') : ' · scegli 3 combattenti')); const go2 = $('button', 'btn', 'Conferma'); go2.type = 'button'; go2.disabled = S.team.length !== 3; go2.onclick = pickCpu; stk.append(stt, go2); left.append(stk);
  const pp = $('div', 'panel'); pp.append($('p', 'lbl', 'Combattenti disponibili — tocca per scegliere · tieni premuto sulla carta per il dossier tattico'));
  const pool = $('div', 'pool');
  S.ids.slice().sort((a, b) => S.rec[b].power - S.rec[a].power).forEach((id) => {
    const r = S.rec[id], b = $('button', 'pc'); b.type = 'button'; const sel = S.team.indexOf(id) >= 0;
    b.setAttribute('aria-pressed', String(sel)); b.setAttribute('aria-label', r.name + ', costo ' + C.costOf(r));
    b.disabled = !sel && (S.team.length >= 3 || cost + C.costOf(r) > C.BUDGET);
    b.append(miniCard(r), $('span', 'cost', String(C.costOf(r))));
    b.onclick = () => { const i = S.team.indexOf(id); if (i >= 0) S.team.splice(i, 1); else S.team.push(id); renderSetup(); };
    let tm = 0; b.addEventListener('pointerdown', () => { tm = setTimeout(() => { tm = -1; sheet(id); }, 520); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((e) => b.addEventListener(e, () => clearTimeout(tm)));
    b.addEventListener('contextmenu', (e) => { e.preventDefault(); sheet(id); });
    b.addEventListener('click', (e) => { if (tm === -1) { e.stopImmediatePropagation(); e.preventDefault(); tm = 0; } }, true);
    pool.append(b);
  });
  pp.append(pool, $('p', 'note', 'Costo = classe G1.5 (D1 · C2 · B3 · A4 · S6 · S+8) con aggiustamenti dichiarati. Le statistiche non vengono modificate: il bilanciamento è nel reclutamento.'));
  left.append(pp); g.append(left, right); w.append(g);
}

/* scheda tattica di un combattente */
function sheet(id, live) {
  const r = S.rec[id], k = C.KIT[id], o = $('div', 'ov'), s = $('div', 'sheet'); o.onclick = (e) => { if (e.target === o) o.remove(); };
  s.append($('h3', null, r.name), $('div', 'sub', r.cls + ' · ' + r.clsName + ' · valore ' + r.power + ' · ruolo ideale ' + r.ideal + ' · costo ' + C.costOf(r)));
  const f = C.makeFighter(r); const kv = [['PV massimi', f.pvMax], ['Danno base', Math.round(f.A)], ['Velocità di duello', f.spd], ['Energia iniziale', f.en]];
  const st = $('div'); kv.forEach(([a, b]) => { const p = $('span', 'pill', a + ' ' + b); st.append(p); }); s.append($('h4', null, 'Valori di duello'), st);
  s.append($('h4', null, 'Passiva · ' + k.p[1]), $('p', null, k.p[2]));
  s.append($('h4', null, 'Speciale · ' + k.s.n + ' (costo ' + k.s.cost + ' Energia, ' + k.s.uses + (k.s.uses === 1 ? ' uso' : ' usi') + ' per partita)'), $('p', null, k.s.d));
  s.append($('h4', null, 'Contromossa · ' + k.c[1]), $('p', null, k.c[2] + (k.cMatch ? ' (1× per partita)' : '')));
  const res = $('div'), vul = $('div'); const all = Object.assign({}, k.res || {}); Object.keys(all).forEach((t) => res.append($('span', 'pill g', t + ' ×' + all[t])));
  Object.keys(k.vul || {}).forEach((t) => vul.append($('span', 'pill r', t + ' ×' + k.vul[t])));
  s.append($('h4', null, 'Resistenze'), res.children.length ? res : $('p', null, 'Nessuna particolare.'), $('h4', null, 'Vulnerabilità'), vul.children.length ? vul : $('p', null, 'Nessuna particolare.'));
  const sy = $('div'); C.SYN.forEach((x) => { if (x.ids.indexOf(id) >= 0) { const p = x.ids.find((y) => y !== id); sy.append($('span', 'pill', x.n + ' (con ' + S.rec[p].name + ')')); } });
  s.append($('h4', null, 'Sinergie narrative'), sy.children.length ? sy : $('p', null, 'Nessuna tra i 12 del prototipo.'));
  const cl = $('button', 'btn sec', 'Chiudi'); cl.type = 'button'; cl.style.marginTop = '14px'; cl.onclick = () => o.remove(); s.append(cl); o.append(s); document.body.append(o);
}

/* ================= CPU: scelta della squadra ================= */
function pairMatrix() {
  if (S.pm && S.pm.scn === S.scn) return S.pm.m; const m = {}, rnd = C.rng(5);
  S.ids.forEach((a) => { m[a] = {}; S.ids.forEach((b) => { if (a === b) return; const M = C.newMatch([a], [b], S.rec, S.scn); const w = C.playMatch(M, 'stratega', 'stratega', rnd); const f0 = M.teams[0].fs[0], f1 = M.teams[1].fs[0]; m[a][b] = (w === 0 ? 1 : w === 1 ? 0 : 0.5) + 0.25 * (Math.max(0, f0.pv) / f0.pvMax - Math.max(0, f1.pv) / f1.pvMax); }); });
  S.pm = { scn: S.scn, m }; return m;
}
function cpuTeam() {
  const rnd = S.rng || (S.rng = C.rng((Date.now() & 0xfffff) + 1)), teams = C.legalTeams(S.ids, S.rec, C.BUDGET);
  if (S.lvl === 'recluta') return teams[Math.floor(rnd() * teams.length)];
  const m = pairMatrix(); let best = [], bv = -1e9;
  const others = (T) => (S.lvl === 'maestro' ? S.team : S.ids.filter((x) => T.indexOf(x) < 0));
  teams.forEach((T) => { const O = others(T); let v = 0, n = 0; T.forEach((a) => O.forEach((b) => { if (a !== b) { v += m[a][b]; n++; } })); v /= Math.max(1, n); const inf = C.teamInfo(T, S.rec); if (S.lvl === 'maestro') v += 0.06 * inf.syn.length + (inf.comp ? 0.03 : 0); v += 0.002 * inf.cost; v += rnd() * 0.02; if (v > bv) { bv = v; best = T; } });
  return best;
}
function pickCpu() {
  const w = shell('Scontro tattico', 'La CPU sta scegliendo la squadra…'); w.append($('div', 'panel', 'Analisi dei combattenti disponibili…'));
  setTimeout(() => { S.cpuIds = cpuTeam(); renderOrder(); }, 30);
}

/* ================= ORDINE DI SCHIERAMENTO ================= */
function renderOrder() {
  const w = shell('Ordine di schieramento', 'Il primo combattente sfida il primo avversario; chi vince resta.');
  const oi = C.teamInfo(S.cpuIds, S.rec); const op = $('div', 'panel'); op.append($('p', 'lbl', 'Squadra avversaria (' + LVL[S.lvl] + ') — l’ordine è segreto'));
  const ot = $('div', 'oppt'); S.cpuIds.forEach((id) => { const u = $('div', 'u'); u.append(miniCard(S.rec[id])); ot.append(u); }); op.append(ot);
  const sy = $('p', 'note', oi.syn.length || oi.comp ? 'Sinergie avversarie: ' + oi.syn.map((x) => x.n).concat(oi.comp ? ['Squadra completa'] : []).join(', ') : 'Nessuna sinergia avversaria.'); op.append(sy);
  const mp = $('div', 'panel'); mp.append($('p', 'lbl', 'Tocca i tuoi combattenti nell’ordine in cui scenderanno in campo'));
  const od = $('div', 'ord'); S.order = [];
  const paint = () => { clear(od); S.team.forEach((id, i) => { const b = $('button', 'o'); b.type = 'button'; b.append(miniCard(S.rec[id])); const p = S.order.indexOf(i); if (p >= 0) b.append($('span', 'n', String(p + 1))); b.onclick = () => { const q = S.order.indexOf(i); if (q >= 0) S.order.splice(q); else S.order.push(i); paint(); go.disabled = S.order.length !== 3; }; od.append(b); }); };
  const go = $('button', 'btn', 'Inizia lo scontro'); go.type = 'button'; go.disabled = true; go.onclick = startMatch;
  const sc = $('p', 'note', C.SCN[S.scn].n + ': ' + C.SCN[S.scn].d);
  paint(); mp.append(od, sc);
  const g = $('div', 'setup'); const l = $('div'); l.style.display = 'grid'; l.style.gap = '12px'; l.append(mp); const r = $('div'); r.style.display = 'grid'; r.style.gap = '12px'; r.append(op, go); g.append(l, r); w.append(g);
}
function startMatch() {
  const rnd = S.rng || (S.rng = C.rng(99)); const mine = S.order.map((i) => S.team[i]);
  const ord = C.cpuOrder(S.cpuIds, S.team, S.rec, S.scn, S.lvl, rnd); S.cpuOrd = ord.map((i) => S.cpuIds[i]);
  S.M = C.newMatch(mine, S.cpuOrd, S.rec, S.scn); S.duels = 0; C.advance(S.M); renderBattle();
}

/* ================= BATTAGLIA ================= */
const P = [{}, {}];
function renderBattle() {
  const M = S.M, w = shell('Scontro tattico', C.SCN[S.scn].n); S.w = w;
  const top = $('div', 'bt-top'); S.ui = { top };
  const ld0 = $('div', 'pips'), ld1 = $('div', 'pips'); const lad = $('div'); lad.style.display = 'flex'; lad.style.gap = '10px'; lad.style.alignItems = 'center'; lad.append($('span', 'sub', 'Tu'), ld0, $('span', 'sub', 'CPU'), ld1);
  const rnd = $('div', 'rnd'); const scn = $('div', 'scn', C.SCN[S.scn].n + ' — ' + C.SCN[S.scn].d);
  top.append(lad, rnd); w.append(top, scn);
  const ar = $('div', 'arena'); const vs = $('div', 'vs', 'VS'); ar.append(buildSide(0), vs, buildSide(1)); w.append(ar);
  const lg = $('div', 'logb'); w.append(lg); const ac = $('div', 'acts'); w.append(ac); const hint = $('div', 'hint'); w.append(hint);
  Object.assign(S.ui, { ld: [ld0, ld1], rnd, ar, lg, ac, hint, vs });
  S.disp = [C.cur(M, 0).pv, C.cur(M, 1).pv]; sync(); buildActions(); say([{ s: 2, text: 'Duello ' + (S.duels + 1) + ': ' + C.cur(M, 0).name + ' contro ' + C.cur(M, 1).name }]);
}
function buildSide(s) {
  const f = C.cur(S.M, s), r = S.rec[f.id], fp = $('div', 'fp'), cw = $('div', 'cardw'); const bt = $('button'); bt.type = 'button'; bt.style.cssText = 'all:unset;display:block;width:100%;cursor:pointer'; bt.setAttribute('aria-label', 'Dossier tattico di ' + r.name); bt.append(miniCard(r)); bt.onclick = () => sheet(f.id); cw.append(bt);
  const fx = $('div', 'fxl'); cw.append(fx); fp.append(cw);
  const hp = $('div', 'hpb'), gh = $('div', 'gh'), fl = $('div', 'fl'), sh = $('div', 'sh'); hp.append(gh, fl, sh);
  const hn = $('div', 'hpn'), hv = $('span'), hs = $('span'); hn.append(hv, hs);
  const en = $('div', 'en'), sts = $('div', 'sts'), spc = $('div', 'spc');
  fp.append(hp, hn, en, sts, spc); Object.assign(P[s], { fp, cw, fx, gh, fl, sh, hp, hv, hs, en, sts, spc, f, r }); return fp;
}
function sync() {
  const M = S.M, D = M.duel;
  for (let s = 0; s < 2; s++) {
    const f = C.cur(M, s), p = P[s], pv = Math.max(0, S.disp[s]);
    p.fl.style.width = (100 * pv / f.pvMax) + '%'; p.gh.style.width = (100 * pv / f.pvMax) + '%'; p.sh.style.width = Math.min(100, 100 * f.shield / f.pvMax) + '%'; p.hp.classList.toggle('lo', pv / f.pvMax < 0.3);
    p.hv.textContent = Math.round(pv) + ' / ' + f.pvMax + ' PV'; p.hs.textContent = f.shield > 0 ? 'Scudo ' + Math.round(f.shield) : '';
    clear(p.en); for (let i = 0; i < C.ENMAX; i++) p.en.append($('i', i < f.en ? 'on' : '')); p.en.append($('span', null, 'Energia ' + f.en));
    clear(p.sts); Object.keys(f.st).forEach((k) => p.sts.append($('span', 'stc' + (k === 'furia' ? ' good' : ''), C.ST[k].n + ' ' + f.st[k]))); if (!p.sts.children.length) p.sts.append($('span', 'sub', '\u00a0'));
    p.sts.title = Object.keys(f.st).map((k) => C.ST[k].n + ': ' + C.ST[k].d).join(' · ');
    p.spc.textContent = ''; const b = $('b', null, f.sp.n); p.spc.append(b, document.createTextNode(' · costo ' + f.sp.cost + ' · ' + (f.uses > 0 ? f.uses + (f.uses === 1 ? ' uso' : ' usi') : 'esaurito')));
  }
  [0, 1].forEach((s) => { const T = M.teams[s], el = S.ui.ld[s]; clear(el); T.fs.forEach((f, i) => el.append($('i', 'pip' + (f.out ? ' out' : i === T.cur ? ' on' : '')))); });
  const rn = S.ui.rnd; clear(rn); rn.append(document.createTextNode('Round ')); for (let i = 1; i <= C.MAXR; i++) rn.append($('i', i < D.round ? 'on' : i === D.round && !D.done ? 'cur' : '')); rn.append(document.createTextNode(' ' + Math.min(D.round, C.MAXR) + '/' + C.MAXR));
}
function say(lines, reset) { const lg = S.ui.lg; if (reset) clear(lg); lines.forEach((l) => lg.append($('p', l.s === 0 ? 'me' : l.s === 1 ? 'foe' : 'sys', l.text))); while (lg.children.length > 8) lg.removeChild(lg.firstChild); }
function reasons(f) {
  if (f.st.sigillato > 0) return 'Sigillato'; if (f.uses <= 0) return 'Esaurito'; if (f.en < f.sp.cost) return 'Serve Energia ' + f.sp.cost; return '';
}
function buildActions() {
  const M = S.M, me = C.cur(M, 0), ac = S.ui.ac, lg = C.legal(M, 0); clear(ac); S.pick = null;
  const sub = { assalto: 'Danno ' + Math.round(me.A), guardia: 'Scudo · +1 En', schivata: 'Vel. ' + Math.round(me.spd), recupero: '+' + me.heal + ' PV · +2 En', speciale: '' };
  C.ACT.forEach((a) => {
    const b = $('button', 'act' + (a === 'speciale' ? ' sp' : '')); b.type = 'button'; b.append(svgI(ICON[a]), $('b', null, C.AN[a]));
    let small = sub[a]; if (a === 'speciale') small = reasons(me) || (me.sp.n + ' · ' + me.sp.cost + ' En');
    if (a === 'schivata') { const foe = C.cur(M, 1); const have = me.spd + (me.st.rallentato > 0 ? -25 : 0) + 10 + ((C.SCN[S.scn] || {}).dodge || 0), need = foe.spd + (foe.st.rallentato > 0 ? -25 : 0); small = have >= need && !(me.st.stordito > 0) ? 'riesce vs Assalto' : 'fallisce vs Assalto'; }
    b.append($('small', null, small)); b.dataset.a = a; b.disabled = lg.indexOf(a) < 0; b.onclick = () => play(a); ac.append(b);
  });
  S.ui.hint.textContent = me.st.stordito > 0 ? 'Sei Stordito: l’Assalto è più debole e la Schivata fallisce.' : 'Scegli la tua azione: la CPU sceglie in segreto, poi le due azioni si rivelano insieme.';
}
async function play(a) {
  if (S.busy) return; S.busy = true; const M = S.M, ac = S.ui.ac; [...ac.children].forEach((b) => { b.disabled = true; b.setAttribute('aria-pressed', String(b.dataset.a === a)); });
  S.ui.hint.textContent = 'La CPU sta decidendo…'; await sleep(220);
  const b = C.cpuAction(M, 1, S.lvl, S.rng || (S.rng = C.rng(Date.now() & 0xffff)));
  const r = C.resolve(M, a, b); await animate([a, b], r.events); S.disp = [Math.max(0, C.cur(M, 0).pv), Math.max(0, C.cur(M, 1).pv)]; sync();
  if (r.done) { await endDuel(r); S.busy = false; return; }
  buildActions(); S.busy = false;
}
/* ---- effetti ---- */
function rect(el, ref) { const a = el.getBoundingClientRect(), b = ref.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 }; }
function floatText(s, txt, cls, col) { const n = $('div', 'fxn ' + (cls || ''), txt); if (col) n.style.setProperty('--c', col); P[s].fx.append(n); setTimeout(() => n.remove(), 1100); }
function burst(s, cls, col) { const n = $('div', cls); if (col) n.style.setProperty('--c', col); P[s].fx.append(n); setTimeout(() => n.remove(), 900); }
function anim(s, cls, ms) { const e = P[s].cw; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); setTimeout(() => e.classList.remove(cls), ms || 600); }
function toast(s, txt) { const n = $('div', 'fxt', txt); P[s].fx.append(n); setTimeout(() => n.remove(), 1200); }
async function projectile(from, to, col) {
  if (RM || S.fast) return; const ar = S.ui.ar, p = $('div', 'proj'); p.style.setProperty('--c', col); ar.append(p);
  const a = rect(P[from].cw, ar), b = rect(P[to].cw, ar); const an = p.animate([{ transform: 'translate(' + (a.x - 23) + 'px,' + (a.y - 23) + 'px) scale(.6)', opacity: 0.9 }, { transform: 'translate(' + (b.x - 23) + 'px,' + (b.y - 23) + 'px) scale(1.3)', opacity: 1 }], { duration: 360, easing: 'ease-in' });
  await an.finished.catch(() => {}); p.remove();
}
async function animate(acts, evs) {
  const ui = S.ui; ui.lg.querySelectorAll('p').forEach((p) => p.remove()); const old = ui.ar.querySelectorAll('.badge'); old.forEach((x) => x.remove());
  [0, 1].forEach((s) => { const b = $('div', 'badge'); b.append(svgI(ICON[acts[s]]), document.createTextNode(C.AN[acts[s]])); b.style.top = '52%'; P[s].fp.append(b); });
  say([{ s: 2, text: 'Tu: ' + C.AN[acts[0]] + ' — CPU: ' + C.AN[acts[1]] }]);
  await sleep(650);
  [0, 1].forEach((s) => { if (acts[s] === 'assalto') { const e = P[s].cw; e.style.setProperty('--dx', (s === 0 ? 34 : -34) + 'px'); anim(s, 'lunge', 450); } });
  await sleep(220);
  for (const e of evs) {
    const s = e.s, col = TAGC[e.tag] || '#ecd2a2';
    if (e.t === 'special' && e.fx === 'cast') { toast(s, (e.text || '').replace(/^.* usa /, '')); burst(s, 'fxr', col); await projectile(s, 1 - s, col); }
    else if (e.t === 'dmg') { if (e.fx === 'haz') { floatText(s, '−' + e.v, 'sm', '#d9b36a'); } else { burst(s, 'fxf', col); if (e.fx === 'special') burst(s, 'fxr', col); anim(s, 'shk', 450); floatText(s, '−' + e.v, '', col); } S.disp[s] = Math.max(0, S.disp[s] - e.v); P[s].hv.textContent = Math.round(S.disp[s]) + ' / ' + P[s].f.pvMax + ' PV'; P[s].fl.style.width = (100 * S.disp[s] / P[s].f.pvMax) + '%'; P[s].gh.style.width = P[s].fl.style.width; }
    else if (e.t === 'heal') { floatText(s, '+' + e.v, 'heal', '#ecd2a2'); burst(s, 'fxs'); anim(s, 'glow', 800); S.disp[s] = Math.min(P[s].f.pvMax, S.disp[s] + e.v); P[s].fl.style.width = (100 * S.disp[s] / P[s].f.pvMax) + '%'; P[s].gh.style.width = P[s].fl.style.width; }
    else if (e.t === 'shield') { burst(s, 'fxs'); if (e.v) floatText(s, '+' + e.v + ' Scudo', 'sm heal'); }
    else if (e.t === 'absorb') { burst(s, 'fxs'); floatText(s, 'assorbe ' + e.v, 'sm heal'); }
    else if (e.t === 'miss') { P[s].cw.style.setProperty('--dx', (s === 0 ? -42 : 42) + 'px'); anim(s, 'dodge', 550); toast(s, 'Evitato!'); }
    else if (e.t === 'status') { toast(s, C.ST[e.st] ? C.ST[e.st].n : 'Stato'); burst(s, 'fxr', '#a8324a'); }
    else if (e.t === 'note') { if (e.fx === 'dodgefail') toast(s, 'Schivata fallita'); else if (e.fx === 'cancel') toast(s, 'Recupero interrotto'); else toast(s, (e.text || '').split(':')[1] ? (e.text.split(':')[1] || '').trim().slice(0, 28) : (e.text || '').slice(0, 28)); }
    else if (e.t === 'en') { floatText(s, (e.v > 0 ? '+' : '') + e.v + ' En', 'sm', '#ddbb82'); }
    if (e.text && e.t !== 'end') say([{ s: s === 0 || s === 1 ? s : 2, text: e.text + (e.v ? ' (' + e.v + ')' : '') }]);
    const ms = e.t === 'dmg' || e.t === 'special' ? 520 : e.t === 'note' || e.t === 'status' ? 330 : 220; await sleep(ms);
  }
  ui.ar.querySelectorAll('.badge').forEach((x) => x.remove());
}
async function endDuel(r) {
  const M = S.M, F = [C.cur(M, 0), C.cur(M, 1)], ac = S.ui.ac; S.duels++;
  [0, 1].forEach((s) => { const c = P[s].cw.querySelector('.tc'); if (r.res.winner === s) c && c.classList.add('win'); else c && c.classList.add('lose'); });
  say([{ s: 2, text: r.res.winner < 0 ? 'Scambio fatale: entrambi fuori.' : (r.res.winner === 0 ? 'Hai vinto il duello! ' : 'Duello perso. ') + F[r.res.winner].name + ' resta in piedi' + (r.res.ko ? ' (KO).' : ' (ai punti).') }]);
  clear(ac); S.ui.hint.textContent = '';
  const b = $('button', 'btn', M.over ? 'Vedi l’esito' : 'Prossimo duello'); b.type = 'button'; b.style.gridColumn = '1 / -1'; b.onclick = () => { if (M.over) renderResult(); else { C.advance(M); renderBattle(); } }; ac.append(b);
}

/* ================= ESITO ================= */
function renderResult() {
  const M = S.M, w = shell('Esito dello scontro', C.SCN[S.scn].n + ' · CPU ' + LVL[S.lvl]); const r = $('div', 'res');
  const win = M.winner;
  r.append($('div', 'big', win === 0 ? 'Vittoria' : win === 1 ? 'Sconfitta' : 'Pareggio'));
  r.append($('p', 'sub', win === 0 ? 'La tua squadra ha eliminato tutti gli avversari.' : win === 1 ? 'La CPU ha eliminato tutta la tua squadra.' : 'Le due squadre si sono eliminate a vicenda.'));
  const g = $('div', 'oppt'); g.style.width = 'min(560px,100%)'; [0, 1].forEach((s) => M.teams[s].fs.forEach((f) => { const u = $('div', 'u'); const c = miniCard(S.rec[f.id]); u.append(c); const t = $('p', 'note', (s === 0 ? 'Tu · ' : 'CPU · ') + f.name + ': ' + (f.out ? 'eliminato' : Math.round(100 * Math.max(0, f.pv) / f.pvMax) + '% PV')); u.append(t); g.append(u); })); g.style.gridTemplateColumns = 'repeat(3,minmax(0,1fr))';
  r.append(g);
  const row = $('div', 'chips'); const a = $('button', 'btn', 'Rivincita'); a.type = 'button'; a.onclick = () => { renderOrder(); }; const b = $('button', 'btn sec', 'Nuova squadra'); b.type = 'button'; b.onclick = () => { S.team = []; renderSetup(); };
  row.append(a, b); r.append(row); w.append(r);
}
boot();
})();
