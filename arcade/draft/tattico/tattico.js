/* Scontro tattico 4.1 — G1.7: roster completo (120 combattenti), archivio versionato `tva-draft-tattico-v4`, Coppa tattica. UI solo DOM creato da codice; la logica è in combat.js (puro). */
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
const LVL = { recluta: 'Recluta', agente: 'Agente', stratega: 'Stratega' };
const ST = window.TvaTattico4Store;
const S = { rec: {}, ids: [], team: [], q: '', fg: 'all', fc: 'all', fr: 'all', so: 'power', db: null, dbs: 'new', cupOn: false, scn: 'asgard', lvl: 'agente', opt: { free: true, en: 'persist', rounds: 6 }, mode: 'standard', log: [], M: null, order: [], busy: false, fast: false, pm: null, disp: [0, 0], cpuIds: [], cpuOrd: [] };
window.__tattico = S; /* esposto per i test */
const cardRec = (r) => { const k = C.KIT[r.id]; return Object.assign({}, r, { ab: k.p[1], abDesc: k.p[2], portrait: '../../assets/draft_portraits/' + r.id + '.webp' }); };
const miniCard = (r, o) => TC.create(cardRec(r), Object.assign({ mode: 'mini', base: '' }, o || {}));
const clear = (n) => { while (n.firstChild) n.removeChild(n.firstChild); };

async function boot() {
  try {
    const [j, k] = await Promise.all([fetch('roster120.json').then((x) => x.json()), fetch('kits120.json').then((x) => x.json())]);
    C.loadKits(k); j.forEach((r) => { S.rec[r.id] = r; }); S.ids = j.map((r) => r.id);
    if (S.ids.length !== 120 || S.ids.some((i) => !C.KIT[i])) throw new Error('kit incompleti');
    if (/[?&]pilota=1\b/.test(location.search)) { const P12 = 'spider-man-peter-parker hulk iron-man thor captain-america doctor-doom magneto doctor-strange thanos knull galactus deadpool'.split(' '); S.ids = S.ids.filter((i) => P12.indexOf(i) >= 0); S.pilot = true; }
  } catch (e) { app.textContent = 'Impossibile caricare i dati dello Scontro tattico.'; return; }
  try { const l = ST.load(localStorage); S.db = l.data; S.dbs = l.state; } catch (e) { S.db = ST.empty(); S.dbs = 'nostorage'; }
  if (S.db.last) { const l = S.db.last; S.team = l.team.filter((i) => S.rec[i] && S.ids.indexOf(i) >= 0).slice(0, 3); if (C.SCN[l.scn]) S.scn = l.scn; if (LVL[l.lvl]) S.lvl = l.lvl; S.mode = l.mode; S.opt = Object.assign({}, l.opt); }
  S.cupOn = !!S.db.cup; if (S.cupOn) { S.team = S.db.cup.team.slice(); S.scn = ST.cupScn(S.db.cup); S.lvl = S.db.cup.lvl; }
  renderSetup();
}
function persist() { if (!S.db) return; if (S.dbs === 'corrupt') S.dbs = 'ok'; ST.save(localStorage, S.db, S.dbs); }
function remember() { if (!S.db || S.team.length === undefined) return; S.db.last = { team: S.team.slice(0, 3), scn: S.scn, lvl: S.lvl, mode: S.mode, opt: { free: !!S.opt.free, en: S.opt.en, rounds: S.opt.rounds } }; persist(); }
function shell(title, sub) {
  clear(app); const w = $('div', 'wrap'), top = $('div', 'top'), a = $('a', null, '← Draft'); a.href = '../index.html';
  const t = $('div'); t.append($('div', 'ttl', title), $('div', 'sub', sub || '')); top.append(a, t, $('span', 'sub', 'Regole ' + C.RULES)); w.append(top); app.append(w); return w;
}

/* ================= ALLESTIMENTO ================= */
function teamCost(ids) { return ids.reduce((a, i) => a + C.costOf(S.rec[i]), 0); }
function renderSetup() {
  const w = shell('Scontro tattico', (S.pilot ? 'Roster pilota a 12 (prova)' : '120 combattenti') + ' · 3 per squadra · budget ' + C.BUDGET + (S.cupOn ? ' · Coppa tattica: incontro ' + (S.db.cup.n + 1) + ' di 3' : ''));
  if (S.dbs === 'corrupt' || S.dbs === 'future' || S.dbs === 'nostorage') w.append($('p', 'note', S.dbs === 'corrupt' ? 'L’archivio locale dello Scontro tattico non era leggibile: l’originale è conservato e ne parte uno nuovo. Classica e altri progressi non sono toccati.' : S.dbs === 'future' ? 'L’archivio proviene da una versione più recente: lo Scontro tattico lavora senza salvare, per non sovrascriverlo.' : 'Il browser non permette il salvataggio locale: statistiche e Coppa non verranno conservate.'));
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
  if (info.comp) { const d = $('div'); d.append($('b', null, 'Squadra completa: '), document.createTextNode('tre ruoli ideali diversi → +1 Energia iniziale (una volta) e Scudo 8 a inizio di ogni duello.')); syn.append(d); }
  S.team.forEach((id) => C.SYN.forEach((s) => { if (s.ids.indexOf(id) >= 0 && !s.ids.every((x) => S.team.indexOf(x) >= 0)) { const p = s.ids.find((x) => x !== id); const d = $('div', 'off'); d.textContent = 'Con ' + S.rec[p].name + ': ' + s.n + ' — ' + s.d; syn.append(d); } }));
  if (!syn.children.length) { const d = $('div', 'off', 'Scegli 3 combattenti: le sinergie compaiono qui.'); syn.append(d); }
  tp.append(syn); right.append(tp);
  /* scenario */
  const sp = $('div', 'panel'); sp.append($('p', 'lbl', 'Scenario'));
  const sc = $('div', 'chips'); Object.keys(C.SCN).forEach((k) => { const b = $('button', 'chip', C.SCN[k].n); b.type = 'button'; b.setAttribute('aria-pressed', String(S.scn === k)); b.disabled = S.cupOn; b.onclick = () => { S.scn = k; S.pm = null; remember(); renderSetup(); }; sc.append(b); });
  sp.append(sc, $('p', 'note', C.SCN[S.scn].d)); right.append(sp);
  const lp = $('div', 'panel'); lp.append($('p', 'lbl', 'Avversario CPU'));
  const lc = $('div', 'chips'); Object.keys(LVL).forEach((k) => { const b = $('button', 'chip', LVL[k]); b.type = 'button'; b.setAttribute('aria-pressed', String(S.lvl === k)); b.disabled = S.cupOn; b.onclick = () => { S.lvl = k; remember(); renderSetup(); }; lc.append(b); });
  lp.append(lc, $('p', 'note', S.lvl === 'recluta' ? 'Gioca d’istinto, con regole semplici e qualche errore: ideale per imparare.' : S.lvl === 'agente' ? 'Calcola l’esito di ogni mossa con le regole reali (Energia, usi, stati, resistenze) e sceglie la più solida.' : 'Anticipa anche la tua risposta, alterna le mosse per non essere prevedibile e sceglie squadra e ordine contro la tua.') + ' Nessun livello ha statistiche o risorse maggiori: cambia solo la qualità delle decisioni, prese senza conoscere la tua azione.'); right.append(lp);
  const rp = $('div', 'panel'); rp.append($('p', 'lbl', 'Regole di partita'));
  const rc = $('div', 'chips'); const tg = (lab, on, fn) => { const b = $('button', 'chip', lab); b.type = 'button'; b.setAttribute('aria-pressed', String(on)); b.onclick = () => { fn(); renderSetup(); }; rc.append(b); };
  tg('Sostituzione libera', S.opt.free, () => { S.opt.free = !S.opt.free; }); tg('Energia: si conserva', S.opt.en === 'persist', () => { S.opt.en = S.opt.en === 'persist' ? 'reset' : 'persist'; });
  rp.append(rc, $('p', 'note', (S.opt.free ? 'Chi perde il duello sceglie chi entra (la CPU senza vedere la tua scelta); ' : 'Entra il prossimo in ordine di schieramento; ') + (S.opt.en === 'persist' ? 'PV ed Energia restano quelli del duello precedente (il vincitore recupera il 20% dei PV mancanti).' : 'ogni nuovo duello riparte con l’Energia iniziale (i PV restano).'))); right.append(rp);
  const mp2 = $('div', 'panel'); mp2.append($('p', 'lbl', 'Durata e anteprima'));
  const dc = $('div', 'chips'); [4, 6].forEach((n) => { const b = $('button', 'chip', n === 4 ? 'Duelli brevi · 4 round' : 'Duelli lunghi · 6 round'); b.type = 'button'; b.setAttribute('aria-pressed', String(S.opt.rounds === n)); b.onclick = () => { S.opt.rounds = n; renderSetup(); }; dc.append(b); });
  const MODES = { standard: ['Standard', 'Tocca un’azione: vedi costi, effetto e rischi, poi conferma.'], assistita: ['Assistita', 'Come Standard, più la tabella degli esiti contro ogni risposta della CPU e un indicatore (consigliata · sicura · rischiosa) su ogni azione.'], rapida: ['Rapida', 'Nessuna anteprima: un tocco gioca l’azione. Per chi conosce già le regole.'] };
  const mc = $('div', 'chips'); Object.keys(MODES).forEach((k) => { const b = $('button', 'chip', MODES[k][0]); b.type = 'button'; b.setAttribute('aria-pressed', String(S.mode === k)); b.onclick = () => { S.mode = k; renderSetup(); }; mc.append(b); });
  mp2.append(dc, $('p', 'note', S.opt.rounds === 6 ? 'Più spazio per Speciali e contromosse: più duelli decisi per KO.' : 'Più rapidi: più duelli decisi ai punti (PV in percentuale).'), mc, $('p', 'note', MODES[S.mode][1])); right.append(mp2);
  right.append(careerPanel());
  const go = $('button', 'btn', S.cupOn ? 'Conferma squadra · incontro ' + (S.db.cup.n + 1) + ' di 3' : 'Conferma squadra'); go.type = 'button'; go.disabled = S.team.length !== 3; go.onclick = pickCpu; right.append(go);
  /* pool */
  const stk = $('div', 'stk'); const stt = $('div', 'stt'); stt.append($('b', null, 'Squadra ' + cost + '/' + C.BUDGET), document.createTextNode(S.team.length ? ' · ' + S.team.map((i) => S.rec[i].name.split(' (')[0]).join(' · ') : ' · scegli 3 combattenti')); const go2 = $('button', 'btn', 'Conferma'); go2.type = 'button'; go2.disabled = S.team.length !== 3; go2.onclick = pickCpu; stk.append(stt, go2); left.append(stk);
  const pp = $('div', 'panel'); pp.append($('p', 'lbl', 'Combattenti disponibili — tocca per scegliere · «Dossier» (o pressione prolungata) per la scheda tattica'));
  const pool = $('div', 'pool'); fillPool(pool, cost);
  pp.append(poolBar(pool, cost));
  pp.append(pool, $('p', 'note', 'Costo = classe G1.5 (D1 · C2 · B3 · A4 · S6 · S+8) con aggiustamenti dichiarati. Le statistiche non vengono modificate: il bilanciamento è nel reclutamento.'));
  left.append(pp); g.append(left, right); w.append(g);
}

/* pool a 120: ricerca, filtri, ordinamento (solo presentazione; la scelta resta nella squadra S.team) */
const ROLES = { avanguardia: 'Avanguardia', ricognitore: 'Ricognitore', stratega: 'Stratega', specialista: 'Specialista', difensore: 'Difensore' };
const GROUPS = ['Avengers e alleati', 'X-Men e mutanti', 'Spider-Verse e simbionti', 'Cosmici e altri'];
const norm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function poolList() {
  const q = norm(S.q.trim());
  const l = S.ids.filter((i) => { const r = S.rec[i]; return (!q || norm(r.name).indexOf(q) >= 0 || norm(r.universe || '').indexOf(q) >= 0) && (S.fg === 'all' || r.group === S.fg) && (S.fc === 'all' || r.cls === S.fc) && (S.fr === 'all' || r.ideal === S.fr); });
  const by = { power: (a, b) => S.rec[b].power - S.rec[a].power, cost: (a, b) => C.costOf(S.rec[a]) - C.costOf(S.rec[b]) || S.rec[b].power - S.rec[a].power, name: (a, b) => S.rec[a].name.localeCompare(S.rec[b].name, 'it') };
  return l.sort(by[S.so] || by.power);
}
function fillPool(pool, cost) {
  clear(pool); const list = poolList();
  list.forEach((id) => {
    const r = S.rec[id], wr = $('div', 'pw'), b = $('button', 'pc'); b.type = 'button'; const sel = S.team.indexOf(id) >= 0;
    const dupe = !sel && S.team.some((t) => C.sameChar(S.rec[t], r));
    b.setAttribute('aria-pressed', String(sel)); b.setAttribute('aria-label', r.name + ', costo ' + C.costOf(r) + (dupe ? ', stesso personaggio di un compagno di squadra' : ''));
    b.disabled = S.cupOn || (!sel && (S.team.length >= 3 || cost + C.costOf(r) > C.BUDGET || dupe));
    b.append(miniCard(r), $('span', 'cost', String(C.costOf(r))));
    b.onclick = () => { const i = S.team.indexOf(id); if (i >= 0) S.team.splice(i, 1); else S.team.push(id); remember(); renderSetup(); };
    let tm = 0; b.addEventListener('pointerdown', () => { tm = setTimeout(() => { tm = -1; sheet(id); }, 520); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((e) => b.addEventListener(e, () => clearTimeout(tm)));
    b.addEventListener('contextmenu', (e) => { e.preventDefault(); sheet(id); });
    b.addEventListener('click', (e) => { if (tm === -1) { e.stopImmediatePropagation(); e.preventDefault(); tm = 0; } }, true);
    const d = $('button', 'dsr', 'Dossier'); d.type = 'button'; d.setAttribute('aria-label', 'Dossier tattico di ' + r.name); d.onclick = () => sheet(id);
    wr.append(b, d); pool.append(wr);
  });
  if (!list.length) pool.append($('p', 'note', 'Nessun combattente corrisponde ai filtri.'));
  const cnt = document.getElementById('pcount'); if (cnt) cnt.textContent = list.length + ' di ' + S.ids.length + ' combattenti';
}
function poolBar(pool, cost) {
  const bar = $('div', 'pbar'), inp = $('input', 'psearch'); inp.type = 'search'; inp.placeholder = 'Cerca per nome o universo'; inp.value = S.q; inp.setAttribute('aria-label', 'Cerca un combattente'); inp.maxLength = 40;
  inp.addEventListener('input', () => { S.q = inp.value; fillPool(pool, cost); });
  const sel = (lab, key, opts) => { const w = $('label', 'psel'); w.append($('span', null, lab)); const e = $('select'); opts.forEach(([v, t]) => { const o = $('option', null, t); o.value = v; e.append(o); }); e.value = S[key]; e.addEventListener('change', () => { S[key] = e.value; fillPool(pool, cost); }); w.append(e); return w; };
  const row = $('div', 'prow');
  row.append(sel('Gruppo', 'fg', [['all', 'Tutti']].concat(GROUPS.map((g) => [g, g]))), sel('Classe', 'fc', [['all', 'Tutte']].concat(['S+', 'S', 'A', 'B', 'C', 'D'].map((c) => [c, c]))), sel('Ruolo', 'fr', [['all', 'Tutti']].concat(Object.keys(ROLES).map((k) => [k, ROLES[k]]))), sel('Ordina', 'so', [['power', 'Potenza'], ['cost', 'Costo'], ['name', 'Nome']]));
  const c = $('span', 'sub'); c.id = 'pcount'; c.setAttribute('aria-live', 'polite'); c.textContent = poolList().length + ' di ' + S.ids.length + ' combattenti'; bar.append(inp, row, c); return bar;
}

function careerPanel() {
  const p = $('div', 'panel'), st = S.db.stats; p.append($('p', 'lbl', 'Carriera e Coppa tattica'));
  p.append($('p', 'note', st.played ? 'Partite ' + st.played + ' · vinte ' + st.won + ' · perse ' + st.lost + ' · pari ' + st.draw + ' · serie attuale ' + st.streak + ' (migliore ' + st.best + ') · Coppe vinte ' + st.champ + '/' + st.cups : 'Ancora nessuna partita registrata. I risultati restano su questo dispositivo, separati da Classica e dagli altri salvataggi del Draft.'));
  const row = $('div', 'chips'); const cup = $('button', 'chip', S.cupOn ? 'Abbandona la Coppa' : 'Avvia la Coppa tattica (3 incontri)'); cup.type = 'button';
  cup.disabled = !S.cupOn && S.team.length !== 3;
  cup.onclick = () => { if (S.cupOn) { S.db.cup = null; S.cupOn = false; S.db.stats.cups++; persist(); } else { S.db.cup = ST.cupNew(S.team, S.scn, S.lvl, (Date.now() & 0x7fffffff) >>> 0); S.cupOn = true; persist(); } renderSetup(); };
  const sb = $('button', 'chip', 'Statistiche e storico'); sb.type = 'button'; sb.onclick = statsSheet; row.append(cup, sb); p.append(row);
  p.append($('p', 'note', S.cupOn ? 'Coppa in corso: squadra e difficoltà sono fissate; lo scenario cambia a ogni incontro e si prosegue solo vincendo.' : 'La Coppa è una serie di 3 scontri consecutivi, uno per scenario a rotazione: si prosegue solo vincendo. Non dà XP né ricompense.'));
  return p;
}
function statsSheet() {
  const o = $('div', 'ov'), s = $('div', 'sheet'), st = S.db.stats; o.onclick = (e) => { if (e.target === o) o.remove(); }; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Statistiche dello Scontro tattico');
  s.append($('h3', null, 'Statistiche · Scontro tattico ' + C.REV), $('p', 'note', 'Solo su questo dispositivo, solo regole 4.x. Nessun XP, PC o ricompensa.'));
  const top = Object.keys(st.f).map((i) => [i, st.f[i][0], st.f[i][1]]).filter((x) => S.rec[x[0]]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  s.append($('h4', null, 'Più schierati'), top.length ? $('p', null, top.map((x) => S.rec[x[0]].name + ' (' + x[1] + ' partite, ' + x[2] + ' vinte)').join(' · ')) : $('p', null, 'Nessun dato.'));
  const sc = Object.keys(st.s).map((k) => C.SCN[k].n + ' ' + st.s[k][1] + '/' + st.s[k][0]).join(' · '); s.append($('h4', null, 'Per scenario (vinte/giocate)'), $('p', null, sc || 'Nessun dato.'));
  s.append($('h4', null, 'Duelli'), $('p', null, st.duels + ' giocati · ' + st.ko + ' chiusi per KO.'));
  const h = $('div'); S.db.hist.slice(0, 10).forEach((x) => h.append($('p', null, x.t + ' · ' + (x.w === 1 ? 'Vittoria' : x.w === -1 ? 'Sconfitta' : 'Pareggio') + ' · ' + C.SCN[x.scn].n + ' · CPU ' + LVL[x.lvl] + (x.kind === 'cup' ? ' · Coppa' : '') + ' · ' + x.team.map((i) => S.rec[i] ? S.rec[i].name.split(' (')[0] : i).join(', ')))); s.append($('h4', null, 'Ultime partite'), h.children.length ? h : $('p', null, 'Nessuna partita.'));
  const cl = $('button', 'btn sec', 'Chiudi'); cl.type = 'button'; cl.style.marginTop = '14px'; cl.onclick = () => o.remove(); s.append(cl); o.append(s); document.body.append(o); cl.focus({ preventScroll: true });
}

/* scheda tattica di un combattente (Dossier interattivo G1.7) */
function sheet(id, live) {
  const r = S.rec[id], k = C.KIT[id], dx = C.DOSS[id] || {}, o = $('div', 'ov'), s = $('div', 'sheet'); o.onclick = (e) => { if (e.target === o) o.remove(); }; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Dossier tattico di ' + r.name);
  const top = $('div', 'dtop'); const im = $('img'); im.src = PORT + id + '.webp'; im.alt = ''; im.width = 72; im.height = 72; const hd = $('div'); hd.append($('h3', null, r.name), $('div', 'sub', r.group + ' · ' + r.cls + ' · ' + r.clsName)); top.append(im, hd); s.append(top);
  const pr = $('div'); [['Costo ' + C.costOf(r), ''], ['Valore ' + r.power, ''], ['Ruolo ideale ' + (ROLES[r.ideal] || r.ideal), ''], ['Danno ' + (k.atk || 'fisico'), '']].forEach(([t]) => pr.append($('span', 'pill', t))); s.append(pr);
  if (r.version && r.base && S.rec[r.base]) { const b = $('p', 'note', 'Trasformazione di ' + S.rec[r.base].name + ': costa di più e non può stare nella stessa squadra del personaggio base.'); s.append(b); }
  if (dx.role) s.append($('h4', null, 'Ruolo tattico · ' + dx.role), $('p', null, dx.strat || ''));
  const f = C.makeFighter(r); const kv = [['PV massimi', f.pvMax], ['Danno base', Math.round(f.A)], ['Velocità di duello', f.spd], ['Energia iniziale', f.en]];
  const st = $('div'); kv.forEach(([a, b]) => st.append($('span', 'pill', a + ' ' + b))); s.append($('h4', null, 'Valori di duello'), st);
  s.append($('h4', null, 'Passiva · ' + k.p[1]), $('p', null, k.p[2]));
  s.append($('h4', null, 'Speciale · ' + k.s.n + ' (costo ' + k.s.cost + ' Energia, ' + k.s.uses + (k.s.uses === 1 ? ' uso' : ' usi') + ' per partita)'), $('p', null, k.s.d));
  s.append($('h4', null, 'Contromossa · ' + k.c[1]), $('p', null, k.c[2] + (k.cMatch ? ' (1× per partita)' : '')));
  const res = $('div'), vul = $('div'); const all = Object.assign({}, k.res || {}); Object.keys(all).forEach((t) => res.append($('span', 'pill g', t + ' ×' + all[t])));
  Object.keys(k.vul || {}).forEach((t) => vul.append($('span', 'pill r', t + ' ×' + k.vul[t])));
  s.append($('h4', null, 'Resistenze'), res.children.length ? res : $('p', null, 'Nessuna particolare.'), $('h4', null, 'Vulnerabilità'), vul.children.length ? vul : $('p', null, 'Nessuna particolare.'));
  if (dx.why) s.append($('p', 'note', 'Perché: ' + dx.why));
  const sy = $('div'); C.SYN.forEach((x) => { if (x.ids.indexOf(id) >= 0) { const p = x.ids.find((y) => y !== id); const b = $('button', 'pill lk', x.n + ' · con ' + (S.rec[p] ? S.rec[p].name : p)); b.type = 'button'; b.title = x.d; b.onclick = () => { o.remove(); sheet(p); }; sy.append(b); } });
  s.append($('h4', null, 'Sinergie narrative'), sy.children.length ? sy : $('p', null, 'Nessuna sinergia narrativa dichiarata.'));
  if (S.db && S.db.stats.f[id]) { const g = S.db.stats.f[id]; s.append($('p', 'note', 'Nelle tue partite: ' + g[0] + ' schierato, ' + g[1] + ' vinte.')); }
  const row = $('div', 'chips'); row.style.marginTop = '14px';
  if (!live && S.ids.indexOf(id) >= 0 && S.team.indexOf(id) < 0 && S.team.length < 3 && !S.cupOn) { const ad = $('button', 'btn', 'Aggiungi alla squadra'); ad.type = 'button'; const cc = teamCost(S.team) + C.costOf(r); ad.disabled = cc > C.BUDGET || S.team.some((t) => C.sameChar(S.rec[t], r)); ad.onclick = () => { S.team.push(id); remember(); o.remove(); renderSetup(); }; row.append(ad); }
  const cl = $('button', 'btn sec', 'Chiudi'); cl.type = 'button'; cl.onclick = () => o.remove(); row.append(cl); s.append(row); o.append(s); document.body.append(o); cl.focus({ preventScroll: true });
  o.addEventListener('keydown', (e) => { if (e.key === 'Escape') o.remove(); });
}

/* ================= CPU: scelta della squadra ================= */
function cpuTeam() {
  const rnd = S.rng || (S.rng = C.rng((Date.now() & 0xfffff) + 1));
  /* G1.6.2: scelta a costo LIMITATO (indipendente dal numero di combattenti): vedi C.cpuPickTeam. Solo lo Stratega conosce la tua squadra. */
  const r = C.cpuPickTeam(S.ids, S.rec, S.scn, S.lvl, rnd, S.lvl === 'stratega' ? { refs: S.team } : {}); S.pickStats = r.stats; return r.ids;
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
  S.M = C.newMatch(mine, S.cpuOrd, S.rec, S.scn, { free: !!S.opt.free, en: S.opt.en, rounds: S.opt.rounds }); S.duels = 0; S.log = []; S.kinds = []; S.recorded = false; S.cupMsg = null; remember(); C.advance(S.M); renderBattle();
}

/* ================= BATTAGLIA ================= */
const P = [{}, {}];
const IMG = '../../../assets/images/tva/', PORT = '../../assets/draft_portraits/';
const SCNBG = { asgard: 'luoghi', wakanda: 'universi', quantum: 'multiverso', battleworld: 'eventi' };
const sr = (t) => { const e = document.getElementById('sr'); if (e) e.textContent = t; };
const r0 = (x) => Math.round(x);
function actDesc(a, me, foe) {
  const sc = C.SCN[S.scn] || {};
  if (a === 'assalto') return 'Colpisci con il danno base (≈' + r0(me.A) + '). Una Guardia lo riduce, una Schivata riuscita lo annulla.';
  if (a === 'guardia') return 'Subisci circa il ' + r0(100 * me.gm) + '% del danno e crei uno Scudo; +1 Energia. Non infligge danno e resta debole contro gli attacchi che ignorano la Guardia.';
  if (a === 'schivata') { const have = me.spd + (me.st.rallentato > 0 ? -25 : 0) + 10 + (sc.dodge || 0), need = foe.spd + (foe.st.rallentato > 0 ? -25 : 0); return 'Eviti un colpo schivabile se la tua Velocità (' + r0(have) + ') batte quella avversaria (' + r0(need) + '). ' + (have >= need && !(me.st.stordito > 0) ? 'Ora riuscirebbe.' : 'Ora fallirebbe: subiresti il colpo ridotto del 20%.') + ' Non funziona contro attacchi non schivabili.'; }
  if (a === 'recupero') return 'Recuperi ≈' + r0(me.heal * (sc.rec || 1)) + ' PV e +2 Energia. Se vieni colpito il Recupero è interrotto e il danno subito aumenta del 40%.';
  return me.sp.n + ': ' + me.sp.d + ' Costo ' + me.sp.cost + ' Energia · ' + (me.uses > 0 ? me.uses + (me.uses === 1 ? ' uso rimasto' : ' usi rimasti') : 'esaurito') + '.';
}
function renderBattle() {
  const M = S.M, w = shell('Scontro tattico', C.SCN[S.scn].n); S.w = w; if (!S.log) S.log = [];
  const bt = $('div', 'bt'); bt.append(teamBar(0), centerBar(), teamBar(1));
  const ar = $('div', 'arena scn-' + S.scn); ar.style.setProperty('--bgimg', 'url(' + IMG + SCNBG[S.scn] + '.webp)'); ar.setAttribute('role', 'group'); ar.setAttribute('aria-label', 'Arena: ' + C.SCN[S.scn].n);
  const bg = $('div', 'abg'); const mo = $('div', 'amo'); ar.append(bg, mo, buildSide(0), $('div', 'vs', 'VS'), buildSide(1));
  const scn = $('div', 'scn'); scn.append($('b', null, C.SCN[S.scn].n + ' — '), document.createTextNode(C.SCN[S.scn].d));
  const lw = $('section', 'logw'); lw.setAttribute('aria-label', 'Registro dello scontro');
  const lh = $('div', 'logh'), lt = $('b', null, 'Cronaca'), lb = $('button', 'link', 'Registro completo ▾'); lb.type = 'button'; lb.setAttribute('aria-expanded', 'false'); lh.append(lt, lb);
  const lg = $('div', 'logb'); lg.setAttribute('role', 'log'); lg.setAttribute('aria-live', 'off'); lw.append(lh, lg);
  lb.onclick = () => { const ex = lw.classList.toggle('open'); lb.setAttribute('aria-expanded', String(ex)); lb.textContent = ex ? 'Riduci ▴' : 'Registro completo ▾'; paintLog(); lg.scrollTop = lg.scrollHeight; };
  const ac = $('div', 'acts'); ac.setAttribute('role', 'group'); ac.setAttribute('aria-label', 'Le tue azioni'); const hint = $('div', 'hint'); const pv = $('div', 'prev'); pv.hidden = true;
  w.append(bt, ar, scn, ac, hint, lw); document.body.append(pv);
  S.ui = { bt, ar, lg, lw, ac, hint, scn, pv, rnd: bt.querySelector('.cb') };
  S.disp = [C.cur(M, 0).pv, C.cur(M, 1).pv]; S.cur = [M.teams[0].cur, M.teams[1].cur];
  logPush({ s: 2, text: 'Duello ' + (S.duels + 1) + ': ' + C.cur(M, 0).name + ' contro ' + C.cur(M, 1).name, hd: 1 }); paintLog(); sync(); buildActions(); sr('Duello ' + (S.duels + 1) + ': ' + C.cur(M, 0).name + ' contro ' + C.cur(M, 1).name);
}
function teamBar(s) {
  const d = $('div', 'tb tb' + s); d.setAttribute('aria-label', s === 0 ? 'La tua squadra' : 'Squadra CPU'); S.tbs = S.tbs || [];
  S.M.teams[s].fs.forEach((f, i) => { const c = $('div', 'tm'); const im = $('img'); im.src = PORT + f.id + '.webp'; im.alt = ''; im.width = 34; im.height = 34; const b = $('i'), bi = $('u'); b.append(bi); c.append(im, b, $('span', null, f.name.split(' ')[0])); c.dataset.i = i; d.append(c); });
  return d;
}
function centerBar() { const c = $('div', 'cb'); c.setAttribute('aria-label', 'Round'); return c; }
function buildSide(s) {
  const f = C.cur(S.M, s), r = S.rec[f.id], fp = $('div', 'fp'), cw = $('div', 'cardw'); const bt = $('button'); bt.type = 'button'; bt.style.cssText = 'all:unset;display:block;width:100%;cursor:pointer'; bt.setAttribute('aria-label', 'Dossier tattico di ' + r.name); bt.append(miniCard(r)); bt.onclick = () => sheet(f.id, true); cw.append(bt);
  const fx = $('div', 'fxl'); cw.append(fx); fp.append(cw);
  const hp = $('div', 'hpb'), gh = $('div', 'gh'), fl = $('div', 'fl'), sh = $('div', 'sh'); hp.append(gh, fl, sh); hp.setAttribute('role', 'progressbar'); hp.setAttribute('aria-valuemin', '0');
  const hn = $('div', 'hpn'), hv = $('span'), hs = $('span'); hn.append(hv, hs);
  const en = $('div', 'en'), sts = $('div', 'sts'), std = $('div', 'std'), spc = $('div', 'spc');
  fp.append(hp, hn, en, sts, std, spc); Object.assign(P[s], { fp, cw, fx, gh, fl, sh, hp, hv, hs, en, sts, std, spc, f, r }); return fp;
}
function sync() {
  const M = S.M, D = M.duel;
  for (let s = 0; s < 2; s++) {
    const f = C.cur(M, s), p = P[s], pv = Math.max(0, S.disp[s]); p.f = f;
    p.fl.style.width = (100 * pv / f.pvMax) + '%'; p.gh.style.width = (100 * pv / f.pvMax) + '%'; p.sh.style.width = Math.min(100, 100 * f.shield / f.pvMax) + '%'; p.hp.classList.toggle('lo', pv / f.pvMax < 0.3);
    p.hp.setAttribute('aria-valuenow', String(r0(pv))); p.hp.setAttribute('aria-valuemax', String(f.pvMax)); p.hp.setAttribute('aria-label', f.name + ' punti vita');
    p.hv.textContent = r0(pv) + ' / ' + f.pvMax + ' PV'; p.hs.textContent = f.shield > 0 ? 'Scudo ' + r0(f.shield) : '';
    clear(p.en); for (let i = 0; i < C.ENMAX; i++) p.en.append($('i', i < f.en ? 'on' : '')); p.en.append($('span', null, 'Energia ' + f.en + '/' + C.ENMAX));
    clear(p.sts); clear(p.std); const ks = Object.keys(f.st);
    ks.forEach((k) => { p.sts.append($('span', 'stc' + (k === 'furia' ? ' good' : ''), C.ST[k].n + ' · ' + f.st[k] + (f.st[k] === 1 ? ' round' : ' round'))); p.std.append($('p', null, C.ST[k].n + ': ' + C.ST[k].d)); });
    if (!ks.length) p.sts.append($('span', 'stn', 'Nessuno stato attivo'));
    clear(p.spc); p.spc.append($('b', null, f.sp.n), document.createTextNode(' · costo ' + f.sp.cost + ' · ' + (f.uses > 0 ? f.uses + (f.uses === 1 ? ' uso' : ' usi') : 'esaurito')));
    p.fp.classList.toggle('stun', !!(f.st.stordito > 0)); p.fp.classList.toggle('furia', !!(f.st.furia > 0)); p.fp.classList.toggle('seal', !!(f.st.sigillato > 0));
    const tb = S.ui.bt.querySelectorAll('.tb' + s + ' .tm'); M.teams[s].fs.forEach((x, i) => { const c = tb[i]; c.classList.toggle('on', i === M.teams[s].cur); c.classList.toggle('out', !!x.out || x.pv <= 0 && i !== M.teams[s].cur); const live = i === M.teams[s].cur ? Math.max(0, S.disp[s]) : Math.max(0, x.pv); c.querySelector('u').style.width = (100 * Math.min(1, live / x.pvMax)) + '%'; c.title = x.name + ' · ' + r0(live) + '/' + x.pvMax + ' PV · Energia ' + x.en + (x.out ? ' · fuori' : ''); });
  }
  const rn = S.ui.rnd; clear(rn); rn.append($('b', null, 'Round'), document.createTextNode(' ')); for (let i = 1; i <= C.maxR(S.M); i++) rn.append($('i', i < D.round || D.done && i <= D.round ? 'on' : i === D.round && !D.done ? 'cur' : '')); rn.append($('span', null, ' ' + Math.min(D.round, C.MAXR) + '/' + C.MAXR));
}
/* ---- registro e spiegazione dei colpi ---- */
function logPush(l) { S.log.push(l); }
function whyEl(w) {
  const d = $('span', 'why'); const parts = [];
  d.append(document.createTextNode(w.src + ' di ' + w.by + ': base ' + w.base));
  (w.steps || []).forEach((st) => { const t = $('em', st.k, ' · ' + st.lab + ' ×' + (Math.round(st.x * 100) / 100)); d.append(t); });
  if (w.absorbed) d.append($('em', 'ab', ' · Scudo assorbe ' + w.absorbed));
  d.append(document.createTextNode(' → ' + w.final + ' PV')); return d;
}
function paintLog() {
  const lg = S.ui.lg, open = S.ui.lw.classList.contains('open'); clear(lg); const L = open ? S.log : S.log.slice(-7);
  L.forEach((l) => { const p = $('p', l.hd ? 'hd' : l.s === 0 ? 'me' : l.s === 1 ? 'foe' : 'sys'); p.append($('span', 't', l.text)); if (l.why) p.append(whyEl(l.why)); if (l.note) p.append($('span', 'why', l.note)); lg.append(p); }); lg.scrollTop = lg.scrollHeight;
}
function say(lines) { lines.forEach(logPush); paintLog(); }
/* ---- scelta azione con anteprima ---- */
const SHORT = { assalto: 'Assalto', guardia: 'Guardia', schivata: 'Schivata', recupero: 'Recupero', speciale: 'Speciale' };
const costTxt = (a, me) => (a === 'speciale' ? me.sp.cost + ' En' : a === 'guardia' ? '+1 En' : a === 'recupero' ? '+2 En' : '0 En');
function buildActions() {
  const M = S.M, me = C.cur(M, 0), foe = C.cur(M, 1), ac = S.ui.ac, lgl = C.legal(M, 0); clear(ac); S.pick = null; closePrev();
  const adv = S.mode === 'assistita' ? C.advise(M, 0) : null; S.adv = adv;
  C.ACT.forEach((a) => {
    const b = $('button', 'act cmp' + (a === 'speciale' ? ' sp' : '')); b.type = 'button'; b.dataset.a = a;
    const nm = $('b', null, SHORT[a]), cost = $('em', 'ac', costTxt(a, me));
    b.append(svgI(ICON[a]), nm, cost);
    if (a === 'speciale' && reasons(me) && lgl.indexOf(a) < 0) b.append($('small', 'why0', reasons(me)));
    b.disabled = lgl.indexOf(a) < 0; b.setAttribute('aria-pressed', 'false');
    let lab = SHORT[a] + (a === 'speciale' ? ' ' + me.sp.n : '') + ', ' + costTxt(a, me);
    if (adv && adv.rows[a]) { const x = adv.rows[a]; b.dataset.rate = x.label; b.append($('i', 'rt r-' + x.label)); lab += ', valutazione ' + x.label + ' ' + x.rating + ' su 100'; }
    b.setAttribute('aria-label', lab + (b.disabled ? ', non disponibile' + (a === 'speciale' ? ': ' + reasons(me) : '') : ''));
    b.onclick = () => (S.mode === 'rapida' ? play(a) : openPrev(a)); ac.append(b);
  });
  S.ui.hint.textContent = me.st.stordito > 0 ? 'Sei Stordito: l’Assalto è più debole e la Schivata fallisce.' : S.mode === 'rapida' ? 'Modalità rapida: un tocco gioca l’azione. La CPU decide in segreto; le due azioni si rivelano insieme.' : 'Tocca un’azione per vedere costi, effetti e rischi, poi conferma. La CPU decide in segreto.';
  requestAnimationFrame(() => { const h = ac.offsetHeight; document.documentElement.style.setProperty('--abh', h + 'px'); });
}
function reasons(f) { if (f.st.sigillato > 0) return 'Sigillato'; if (f.uses <= 0) return 'usi esauriti'; if (f.en < f.sp.cost) return 'serve En ' + f.sp.cost + ' (hai ' + f.en + ')'; return ''; }
function placePrev() { const ac = S.ui && S.ui.ac; if (ac) document.documentElement.style.setProperty('--abh', Math.max(0, Math.round(window.innerHeight - ac.getBoundingClientRect().top)) + 'px'); }
function escPrev(e) { if (e.key === 'Escape' && S.pick) closePrev(); }
window.addEventListener('resize', () => { if (S.pick) placePrev(); }); window.addEventListener('scroll', () => { if (S.pick) placePrev(); }, { passive: true }); document.addEventListener('keydown', escPrev);
function closePrev() { const pv = S.ui && S.ui.pv; if (pv) { pv.hidden = true; clear(pv); } if (S.ui && S.ui.ac) [...S.ui.ac.children].forEach((b) => b.setAttribute('aria-pressed', 'false')); S.pick = null; }
function outcomeNote(r, fc) {
  const nt = [];
  if (r.outcome === 'ko-vinci') nt.push('KO: vinci il duello'); else if (r.outcome === 'ko-perdi') nt.push('KO: perdi il duello'); else if (r.outcome === 'ko-doppio') nt.push('Scambio fatale: entrambi KO');
  else if (r.outcome === 'punti-vinci') nt.push('Fine duello: vinci ai punti (non è KO)'); else if (r.outcome === 'punti-perdi') nt.push('Fine duello: perdi ai punti (eliminato, non KO)'); else if (r.outcome === 'parita') nt.push('Fine duello: parità, entrambi fuori');
  r.foeNew.forEach((k) => nt.push(C.ST[k].n + ' a lui')); r.myNew.forEach((k) => nt.push(C.ST[k].n + ' a te')); if (r.absorbed > 0) nt.push('Scudo assorbe ' + r0(r.absorbed));
  return nt;
}
function openPrev(a) {
  if (S.busy) return; const M = S.M, me = C.cur(M, 0), foe = C.cur(M, 1), pv = S.ui.pv; S.pick = a; [...S.ui.ac.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.a === a)));
  const fc = C.forecast(M, 0, a); clear(pv); pv.hidden = false; pv.setAttribute('role', 'dialog'); pv.setAttribute('aria-label', 'Dettagli ' + C.AN[a]);
  const h = $('div', 'ph'); h.append(svgI(ICON[a]), $('b', null, C.AN[a] + (a === 'speciale' ? ' · ' + me.sp.n : '')));
  const ct = a === 'speciale' ? 'Costo ' + me.sp.cost + ' En (hai ' + me.en + ' → ' + (me.en - me.sp.cost) + ') · usi dopo: ' + (me.uses - 1) : a === 'guardia' ? 'Nessun costo · En +' + fc.info.gain + ' (→ ' + Math.min(C.ENMAX, me.en + fc.info.gain) + ')' : a === 'recupero' ? 'Nessun costo · En +2 (→ ' + Math.min(C.ENMAX, me.en + 2) + ')' : 'Nessun costo · En +1 a fine round';
  h.append($('span', 'pcs', ct)); pv.append(h);
  pv.append($('p', 'pd', actDesc(a, me, foe)));
  if (fc.lastRound) pv.append($('p', 'last', 'Ultimo round del duello: se nessuno va KO, vince chi ha più PV in percentuale. Chi perde ai punti è eliminato, ma non è un KO.'));
  if (S.mode === 'assistita' && S.adv && S.adv.rows[a]) { const x = S.adv.rows[a]; pv.append($('p', 'asst r-' + x.label, 'Valutazione indicativa: ' + x.label + ' (' + x.rating + '/100) · esito migliore ' + (x.best >= 0 ? '+' : '') + x.best + ' · peggiore ' + (x.worst >= 0 ? '+' : '') + x.worst + '. Non conosce la scelta della CPU.')); }
  if (S.mode === 'assistita') {
    const tb = $('div', 'ptb'); tb.setAttribute('role', 'table'); tb.setAttribute('aria-label', 'Esiti previsti in base alla scelta della CPU');
    const hd = $('div', 'pr ph0'); ['Se la CPU sceglie', 'Infliggi', 'Subisci', 'Cure', 'Note'].forEach((t) => hd.append($('span', null, t))); tb.append(hd);
    fc.rows.forEach((r) => { const row = $('div', 'pr'); row.setAttribute('role', 'row'); const nt = outcomeNote(r, fc);
      const cu = (r.healMe ? '+' + r0(r.healMe) + ' tu' : '') + (r.healMe && r.healFoe ? ' · ' : '') + (r.healFoe ? '+' + r0(r.healFoe) + ' lui' : '');
      row.append($('span', 'who', C.AN[r.foe]), $('span', 'dl', r0(r.dealt) + ' PV'), $('span', 'tk' + (r.taken > r.dealt ? ' bad' : ''), r0(r.taken) + ' PV'), $('span', 'cu', cu || '—'), $('span', 'nt', nt.join(' · ') || '—')); tb.append(row); });
    pv.append(tb); pv.append($('p', 'note', 'Danni = PV effettivamente tolti (dopo Scudi e resistenze), distinti dalle cure. Stime con le regole reali contro ogni risposta possibile della CPU.'));
  } else if (S.mode === 'standard') {
    const loss = fc.rows.filter((r) => r.ko[0]).length; if (loss) pv.append($('p', 'bad', 'Rischio KO: ' + loss + ' risposta/e della CPU ti mettono KO.'));
  }
  const rk = $('ul', 'prk'); fc.risks.forEach((t) => { if (a === 'speciale' && t.indexOf(me.sp.n) === 0) return; rk.append($('li', null, t)); }); if (rk.children.length) pv.append(rk);
  const bar = $('div', 'pb'); const ok = $('button', 'btn', 'Conferma ' + C.AN[a]); ok.type = 'button'; const no = $('button', 'btn sec', 'Annulla'); no.type = 'button'; ok.onclick = () => { closePrev(); play(a); }; no.onclick = () => { closePrev(); const b = S.ui.ac.querySelector('[data-a=' + a + ']'); if (b) b.focus(); }; bar.append(ok, no); pv.append(bar);
  placePrev(); pv.onkeydown = (e) => { if (e.key === 'Escape') no.onclick(); }; sr('Dettagli ' + C.AN[a] + '. ' + ct);
}
async function play(a) {
  if (S.busy) return; S.busy = true; const M = S.M, ac = S.ui.ac; [...ac.children].forEach((b) => { b.disabled = true; b.setAttribute('aria-pressed', String(b.dataset.a === a)); });
  S.ui.hint.textContent = 'La CPU sta decidendo…'; await sleep(220);
  const b = C.cpuAction(M, 1, S.lvl, S.rng || (S.rng = C.rng(Date.now() & 0xffff)));
  const rn = M.duel.round, r = C.resolve(M, a, b);
  if (r.rejected) { S.ui.hint.textContent = 'Azione non valida: ' + r.error; S.busy = false; buildActions(); return; }
  logPush({ s: 2, hd: 1, text: 'Round ' + rn + ' — tu: ' + C.AN[a] + ' · CPU: ' + C.AN[b] });
  await animate([a, b], r.events); S.disp = [Math.max(0, C.cur(M, 0).pv), Math.max(0, C.cur(M, 1).pv)]; sync();
  if (r.done) { await endDuel(r); S.busy = false; return; }
  buildActions(); S.busy = false;
}
/* ---- effetti ---- */
function rect(el, ref) { const a = el.getBoundingClientRect(), b = ref.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 }; }
function floatText(s, txt, cls, col) { const n = $('div', 'fxn ' + (cls || ''), txt); if (col) n.style.setProperty('--c', col); P[s].fx.append(n); setTimeout(() => n.remove(), 1100); }
function burst(s, cls, col) { const n = $('div', cls); if (col) n.style.setProperty('--c', col); P[s].fx.append(n); setTimeout(() => n.remove(), 900); }
function anim(s, cls, ms) { const e = P[s].cw; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); setTimeout(() => e.classList.remove(cls), ms || 600); }
function toast(s, txt) { const n = $('div', 'fxt', txt); P[s].fx.append(n); setTimeout(() => n.remove(), 1200); }
function banner(s, txt, col) { const n = $('div', 'fxb s' + s, txt); if (col) n.style.setProperty('--c', col); S.ui.ar.append(n); setTimeout(() => n.remove(), 1300); }
async function projectile(from, to, col) {
  if (RM || S.fast) return; const ar = S.ui.ar, p = $('div', 'proj'); p.style.setProperty('--c', col); ar.append(p);
  const a = rect(P[from].cw, ar), b = rect(P[to].cw, ar); const an = p.animate([{ transform: 'translate(' + (a.x - 23) + 'px,' + (a.y - 23) + 'px) scale(.6)', opacity: 0.9 }, { transform: 'translate(' + (b.x - 23) + 'px,' + (b.y - 23) + 'px) scale(1.3)', opacity: 1 }], { duration: 380, easing: 'ease-in' });
  await an.finished.catch(() => {}); p.remove();
}
async function animate(acts, evs) {
  const ui = S.ui; ui.ar.querySelectorAll('.badge').forEach((x) => x.remove());
  [0, 1].forEach((s) => { const b = $('div', 'badge'); b.append(svgI(ICON[acts[s]]), document.createTextNode(C.AN[acts[s]])); P[s].fp.append(b); });
  paintLog(); sr('Tu: ' + C.AN[acts[0]] + ', CPU: ' + C.AN[acts[1]]);
  await sleep(650);
  [0, 1].forEach((s) => { if (acts[s] === 'assalto') { const e = P[s].cw; e.style.setProperty('--dx', (s === 0 ? 34 : -34) + 'px'); anim(s, 'lunge', 450); } });
  await sleep(220);
  for (const e of evs) {
    const s = e.s, col = TAGC[e.tag] || '#ecd2a2';
    if (e.t === 'special' && e.fx === 'cast') { const nm = (e.text || '').replace(/^.* usa /, ''); toast(s, nm); banner(s, nm, col); burst(s, 'fxr', col); await projectile(s, 1 - s, col); }
    else if (e.t === 'dmg') { if (e.fx === 'haz') { floatText(s, '−' + e.v, 'sm', '#d9b36a'); } else { burst(s, 'fxf', col); if (e.fx === 'special') { burst(s, 'fxr', col); burst(s, 'fxa', col); } anim(s, 'shk', 450); floatText(s, '−' + e.v, '', col); } S.disp[s] = Math.max(0, S.disp[s] - e.v); P[s].fl.style.width = (100 * S.disp[s] / P[s].f.pvMax) + '%'; P[s].gh.style.width = P[s].fl.style.width; }
    else if (e.t === 'heal') { floatText(s, '+' + e.v, 'heal', '#ecd2a2'); burst(s, 'fxs'); anim(s, 'glow', 800); S.disp[s] = Math.min(P[s].f.pvMax, S.disp[s] + e.v); P[s].fl.style.width = (100 * S.disp[s] / P[s].f.pvMax) + '%'; P[s].gh.style.width = P[s].fl.style.width; }
    else if (e.t === 'shield') { burst(s, 'fxs'); if (e.v) floatText(s, '+' + e.v + ' Scudo', 'sm heal'); }
    else if (e.t === 'absorb') { burst(s, 'fxs'); floatText(s, 'assorbe ' + e.v, 'sm heal'); }
    else if (e.t === 'miss') { P[s].cw.style.setProperty('--dx', (s === 0 ? -42 : 42) + 'px'); anim(s, 'dodge', 550); toast(s, 'Evitato!'); }
    else if (e.t === 'status') { toast(s, C.ST[e.st] ? C.ST[e.st].n : 'Stato'); burst(s, 'fxr', '#a8324a'); }
    else if (e.t === 'note') { if (e.fx === 'dodgefail') toast(s, 'Schivata fallita'); else if (e.fx === 'cancel') toast(s, 'Recupero interrotto'); else { const t = (e.text || '').split(':')[1]; toast(s, (t || e.text || '').trim().slice(0, 30)); } }
    else if (e.t === 'en') { floatText(s, (e.v > 0 ? '+' : '') + e.v + ' En', 'sm', '#ddbb82'); }
    if (e.text && e.t !== 'end' && e.t !== 'act') { logPush({ s: s === 0 || s === 1 ? s : 2, text: (s === 0 ? 'Tu · ' : s === 1 ? 'CPU · ' : '') + e.text + (e.v && e.t !== 'dmg' ? ' (' + e.v + ')' : e.t === 'dmg' ? ' −' + e.v + ' PV' : ''), why: e.why }); paintLog(); }
    const ms = e.t === 'dmg' || e.t === 'special' ? 520 : e.t === 'note' || e.t === 'status' ? 330 : 220; await sleep(ms);
  }
  ui.ar.querySelectorAll('.badge').forEach((x) => x.remove());
}
async function endDuel(r) {
  const M = S.M, F = [C.cur(M, 0), C.cur(M, 1)], ac = S.ui.ac; S.duels++; (S.kinds = S.kinds || []).push(r.res.ko ? 'ko' : 'punti');
  [0, 1].forEach((s) => { const c = P[s].cw.querySelector('.tc'); if (r.res.winner === s) c && c.classList.add('win'); else c && c.classList.add('lose'); });
  const msg = r.res.winner < 0 ? 'Duello senza vincitori: entrambi fuori.' : (r.res.winner === 0 ? 'Hai vinto il duello! ' : 'Duello perso. ') + F[r.res.winner].name + ' resta in campo' + (r.res.ko ? ' (KO).' : ' (ai punti: più PV in percentuale, non è un KO).') + (r.res.winner >= 0 && !M.over ? ' Recupera il 20% dei PV mancanti.' : '');
  say([{ s: 2, text: msg }]); sr(msg); clear(ac); S.ui.hint.textContent = ''; S.ui.hint.textContent = '';
  const b = $('button', 'btn', M.over ? 'Vedi l’esito' : 'Prossimo duello'); b.type = 'button'; b.style.gridColumn = '1 / -1'; b.onclick = () => { if (M.over) renderResult(); else nextDuel(); }; ac.append(b); b.focus({ preventScroll: true });
}
function nextDuel() {
  const M = S.M, rnd = S.rng || (S.rng = C.rng(Date.now() & 0xffff)); const need0 = C.needsPick(M, 0), need1 = C.needsPick(M, 1);
  const go = (p0) => { const p1 = need1 && M.opt.free ? C.cpuReplace(M, 1, S.lvl, rnd) : null; C.advance(M, p0, p1); S.disp = [0, 0]; clear(S.w); document.querySelectorAll('.prev').forEach((n) => n.remove()); renderBattle(); };
  if (!(need0 && M.opt.free)) { go(null); return; }
  const ac = S.ui.ac; clear(ac); S.ui.hint.textContent = 'Il tuo combattente è fuori: scegli chi entra. La CPU sceglie senza conoscere la tua scelta.';
  const wrap = $('div', 'chg'); wrap.style.gridColumn = '1 / -1'; wrap.append($('p', 'lbl', 'Scegli chi entra in campo'));
  const row = $('div', 'chr'); M.teams[0].fs.forEach((f, i) => { if (f.out || f.pv <= 0) return; const b = $('button', 'chb'); b.type = 'button'; const im = $('img'); im.src = PORT + f.id + '.webp'; im.alt = ''; im.width = 44; im.height = 44; const t = $('span'); t.append($('b', null, f.name), $('small', null, r0(f.pv) + '/' + f.pvMax + ' PV · Energia ' + f.en + ' · ' + f.sp.n + (f.uses > 0 ? ' (' + f.uses + ')' : ' (esaurito)'))); b.append(im, t); b.onclick = () => go(i); row.append(b); });
  wrap.append(row); ac.append(wrap); const fb = row.querySelector('button'); if (fb) fb.focus({ preventScroll: true });
}
/* ================= ESITO ================= */
function renderResult() {
  document.querySelectorAll('.prev').forEach((n) => n.remove());
  const M = S.M, w = shell('Esito dello scontro', C.SCN[S.scn].n + ' · CPU ' + LVL[S.lvl]); const r = $('div', 'res');
  const win = M.winner;
  const wv = win === 0 ? 1 : win === 1 ? -1 : 0, kd = S.kinds || [];
  if (!S.recorded) { S.recorded = true; let cupNote = null;
    S.db = ST.record(S.db, { w: wv, scn: S.scn, lvl: S.lvl, team: S.team.slice(), cpu: S.cpuIds.slice(), duels: kd.length, ko: kd.filter((x) => x === 'ko').length, kind: S.cupOn ? 'cup' : 'match' });
    if (S.cupOn) { const st = ST.cupStep(S.db, wv); S.db = st.o; S.cupOn = !st.done && !!S.db.cup; cupNote = st.done ? (st.champion ? 'Campione della Coppa tattica! Tre vittorie consecutive.' : 'Coppa terminata: il percorso si ferma qui.') : 'Coppa: incontro superato. Prossimo scenario: ' + C.SCN[ST.cupScn(S.db.cup)].n + '.'; if (S.cupOn) S.scn = ST.cupScn(S.db.cup); }
    S.cupMsg = cupNote; persist(); }
  r.append($('div', 'big', win === 0 ? 'Vittoria' : win === 1 ? 'Sconfitta' : 'Pareggio'));
  r.append($('p', 'sub', win === 0 ? 'La tua squadra ha eliminato tutti gli avversari.' : win === 1 ? 'La CPU ha eliminato tutta la tua squadra.' : 'Le due squadre si sono eliminate a vicenda.'));
  const sm = C.summary(M), pan = $('div', 'panel sm'); pan.append($('p', 'lbl', 'Rendimento dei combattenti'));
  const tw = $('div', 'tblw'), tb = $('table', 'tbl'); const th = $('tr'); ['Combattente', 'PV finali', 'Danni inflitti', 'Danni subiti', 'Curati', 'Speciali', 'Schivate', 'Guardie', 'KO'].forEach((h) => th.append($('th', null, h))); tb.append(th);
  const best = { d: 0, id: null }; sm.forEach((T) => T.forEach((x) => { if (x.dealt > best.d) best.d = x.dealt, best.id = x.id; }));
  sm.forEach((T, s) => T.forEach((x) => { const tr = $('tr', (s === 0 ? 'me' : 'foe') + (x.out ? ' out' : '')); const c0 = $('td'); const im = $('img'); im.src = PORT + x.id + '.webp'; im.alt = ''; im.width = 28; im.height = 28; c0.append(im, $('span', null, (s === 0 ? 'Tu · ' : 'CPU · ') + x.name + (x.id === best.id ? ' ★' : ''))); tr.append(c0);
    [x.out ? 'fuori' : r0(x.pv) + '/' + x.pvMax, r0(x.dealt), r0(x.taken), r0(x.heal), x.spec, x.dodge, x.guard, x.kos].forEach((v) => tr.append($('td', null, String(v)))); tb.append(tr); }));
  tw.append(tb); pan.append(tw, $('p', 'note', '★ = più danni inflitti. Danni e cure sono conteggiati su tutta la partita; PV finali dopo l’eventuale recupero del 20% tra duelli.'));
  const tot = $('div', 'tots'); [0, 1].forEach((s) => { const a = sm[s].reduce((q, x) => q + x.dealt, 0), b = sm[s].reduce((q, x) => q + x.taken, 0); tot.append($('span', 'pill', (s === 0 ? 'Tu' : 'CPU') + ': inflitti ' + r0(a) + ' · subiti ' + r0(b))); }); pan.append(tot);
  { const k = S.kinds || [], nk = k.filter((x) => x === 'ko').length; pan.append($('p', 'note', 'Duelli giocati: ' + k.length + ' · chiusi per KO: ' + nk + ' · chiusi ai punti (più PV in percentuale, non KO): ' + (k.length - nk) + ' · modalità ' + S.mode + ' · ' + S.opt.rounds + ' round.')); }
  r.append(pan); if (S.cupMsg) r.append($('p', 'sub', S.cupMsg));
  const lg = $('details', 'panel fulllog'); lg.append($('summary', null, 'Registro completo dello scontro (' + S.log.length + ' righe)')); const bx = $('div', 'logb open'); S.log.forEach((l) => { const p = $('p', l.hd ? 'hd' : l.s === 0 ? 'me' : l.s === 1 ? 'foe' : 'sys'); p.append($('span', 't', l.text)); if (l.why) p.append(whyEl(l.why)); bx.append(p); }); lg.append(bx); r.append(lg);
  const row = $('div', 'chips'); const a = $('button', 'btn', 'Rivincita'); a.type = 'button'; a.textContent = S.cupOn ? 'Prossimo incontro della Coppa' : 'Rivincita'; a.onclick = () => { S.log = []; S.recorded = false; S.cupMsg = null; if (S.cupOn) pickCpu(); else renderOrder(); }; const b = $('button', 'btn sec', 'Nuova squadra'); b.type = 'button'; b.onclick = () => { S.team = []; S.log = []; S.recorded = false; S.cupMsg = null; renderSetup(); };
  row.append(a, b); r.append(row); w.append(r); sr('Esito: ' + (win === 0 ? 'vittoria' : win === 1 ? 'sconfitta' : 'pareggio'));
}
boot();
})();
