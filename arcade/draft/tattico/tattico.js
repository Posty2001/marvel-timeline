/* Secret Wars Draft · Scontro tattico 4.1 — G1.8: modalità (Scontro libero, Draft tattico, Coppa Battleworld, Simulatore), schermate separate su smartphone,
 * partita in corso salvata e riprendibile, reclutamento alternato. Motore combat.js 4.1.0 INVARIATO. UI solo DOM creato da codice. */
(function () {
'use strict';
const C = window.TvaCombat, TC = window.TvaCard, RC = window.TvaRecruit && window.TvaRecruit.create(C);
const app = document.getElementById('app');
const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = (ms) => (RM || S.fast ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));
const $ = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const svgI = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.append(p); return s; };
const ICON = { assalto: 'M4 20 20 4M13 4h7v7', guardia: 'M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z', schivata: 'M5 6l6 6-6 6M12 6l6 6-6 6', recupero: 'M12 5v14M5 12h14', speciale: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z' };
const TAGC = { fisico: '#ecd2a2', tuono: '#ffe27a', magia: '#d98aa0', tecnologia: '#9fc3d6', magnetismo: '#c4c7ce', cosmico: '#e0bb6c', abisso: '#9a6aa8' };
const LVL = { recluta: 'Recluta', agente: 'Agente', stratega: 'Stratega' };
const REVS = C.REV.split('.').slice(0, 2).join('.'); /* revisione mostrata ovunque: «4.1» (l'id interno delle regole, 4.0-tattico, non si mostra) */
const ST = window.TvaTattico4Store;
const GMN = { libero: 'Scontro libero', draft: 'Draft tattico', coppa: 'Coppa Battleworld', sim: 'Simulatore' };
const S = { rec: {}, ids: [], team: [], q: '', fg: 'all', fc: 'all', fr: 'all', so: 'power', db: null, dbs: 'new', cupOn: false, scn: 'asgard', lvl: 'agente', opt: { free: true, en: 'persist', rounds: 6 }, mode: 'standard', log: [], M: null, order: [], busy: false, fast: false, pm: null, disp: [0, 0], cpuIds: [], cpuOrd: [], gm: 'libero', tab: 'cat', screen: 'hub', mp: null, mps: 'none', seed: 1, rng: null, R: null, kinds: [], duels: 0 };
window.__tattico = S; /* esposto per i test */
/* ---- G1.11: UX. Helper puri (ux.js) + preferenze locali di sola presentazione (chiave propria, fuori dal backup Arcade). */
const UX = window.TvaDraftUx.create(C);
const UXK = 'tva-dux-v1';
function uxGet() { try { const o = JSON.parse(localStorage.getItem(UXK) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function uxSet(p) { try { localStorage.setItem(UXK, JSON.stringify(Object.assign(uxGet(), p))); return true; } catch (e) { return false; } }
S.fb = 'all'; S.view = uxGet().view === 'cards' || uxGet().view === 'list' ? uxGet().view : (matchMedia('(max-width:899px)').matches ? 'list' : 'cards'); S.tut = null; S.dp = null;
const initial = (id) => String(S.rec[id].name).trim().charAt(0).toUpperCase();
function thumb(id, px) { const t = $('span', 'th'); t.style.setProperty('--px', px + 'px'); t.append($('i', null, initial(id))); if (hasReal(id)) { const im = $('img'); im.alt = ''; im.width = px; im.height = px; im.loading = 'lazy'; im.src = portUrl(id); im.onerror = () => im.remove(); t.append(im); } return t; }

/* ---- G1.9: ritratti sostituibili — punto di integrazione per immagini AUTORIZZATE.
   Manifest locale `tva-draft-portraits-v1` {v:1, map:{<id>:{src, auth:true, credit}}}: SOLO metadati e riferimenti; nessuna immagine è inclusa o scaricata dal gioco.
   Un riferimento vale solo se l'utente lo ha dichiarato autorizzato (auth===true) e se è un data:image (≤300 KB) o un percorso locale sotto assets/draft_portraits/.
   Qualsiasi altro valore è ignorato e si usa il ritratto predefinito: nessun ritratto approvato viene mai sovrascritto o rimosso. */
const PKEY = 'tva-draft-portraits-v1', PDEF = '../../assets/draft_portraits/';
const portOk = (e) => !!e && e.auth === true && typeof e.src === 'string' && ((/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(e.src) && e.src.length <= 400000) || (e.src.startsWith(PDEF) && /^[a-z0-9/_.-]+\.(webp|png|jpg)$/.test(e.src) && !e.src.includes('..', PDEF.length)));
function portMap() { try { const o = JSON.parse(localStorage.getItem(PKEY) || 'null'); return o && o.v === 1 && o.map && typeof o.map === 'object' ? o.map : {}; } catch (e) { return {}; } }
const TP = window.TvaPortraits;   /* G1.10: archivio privato + ponte Atlante (sola lettura); null se non c'è un ritratto reale */
function portUrl(id) { const pv = TP && TP.url(id); if (pv) return pv; const e = portMap()[id]; return portOk(e) ? e.src : PDEF + id + '.webp'; }
window.TvaDraftPortraits = {
  get: (id) => portUrl(id),
  set(id, src, credit) { if (!C.KIT[id]) return false; const m = portMap(), e = { src, auth: true, credit: String(credit || '').slice(0, 120) }; if (!portOk(e)) return false; m[id] = e; try { localStorage.setItem(PKEY, JSON.stringify({ v: 1, map: m })); return true; } catch (er) { return false; } },
  remove(id) { const m = portMap(); delete m[id]; try { localStorage.setItem(PKEY, JSON.stringify({ v: 1, map: m })); return true; } catch (e) { return false; } },
  list: () => Object.keys(portMap()).filter((k) => portOk(portMap()[k]))
};
const cardRec = (r) => { const k = C.KIT[r.id]; return Object.assign({}, r, { ab: k.p[1], abDesc: k.p[2], portrait: portUrl(r.id) }); };
const PILOT12 = 'spider-man-peter-parker hulk iron-man thor captain-america doctor-doom magneto doctor-strange thanos knull galactus deadpool'.split(' ');
function openPortraits(focus, onclose) { if (!window.TvaPortraitsUI) return; window.TvaPortraitsUI.open({ roster: S.ids.map((i) => S.rec[i]), pilot: PILOT12, focus: focus || null, fallback: (id) => PDEF + id + '.webp', onclose }); }
function portChip() { const c = TP ? TP.counts(S.ids) : { reali: 0, tot: S.ids.length }; const b = $('button', 'chip', 'Ritratti ' + c.reali + '/' + c.tot); b.type = 'button'; b.id = 'ptchip'; b.setAttribute('aria-label', 'Ritratti dei combattenti: ' + c.reali + ' reali su ' + c.tot + ', gli altri sono manichini'); b.onclick = () => openPortraits(null, () => { b.textContent = 'Ritratti ' + TP.counts(S.ids).reali + '/' + S.ids.length; }); return b; }
const hasReal = (id) => !!(TP && TP.has(id)) || portOk(portMap()[id]);
const miniCard = (r, o) => { const c = TC.create(cardRec(r), Object.assign({ mode: 'mini', base: '' }, o || {})); const tcn = c.classList.contains('tc') ? c : (c.querySelector('.tc') || c); if (hasReal(r.id)) tcn.classList.add('rp'); else { const a = c.querySelector('.art'); if (a) { const t = document.createElement('span'); t.className = 'spr'; t.textContent = 'Ritratto mancante'; a.append(t); } } return c; };
if (TP) TP.onchange((id) => { const u = portUrl(id); document.querySelectorAll('.tc[data-id="' + id + '"]').forEach((c) => { const im = c.querySelector('.art img'); if (im) im.src = u; const had = c.querySelector('.spr'); if (hasReal(id)) { c.classList.add('rp'); if (had) had.remove(); } else { c.classList.remove('rp'); if (!had) { const a = c.querySelector('.art'); if (a) { const t = document.createElement('span'); t.className = 'spr'; t.textContent = 'Ritratto mancante'; a.append(t); } } } }); });
const clear = (n) => { while (n.firstChild) n.removeChild(n.firstChild); };
const known = (i) => !!S.rec[i];
const wide = () => matchMedia('(min-width:900px)').matches;
const short = (id) => S.rec[id].name.split(' (')[0];

/* casualità con contatore: ripresa dopo la chiusura = stesse scelte della CPU */
function mkRng(seed, n) { const f = C.rng(seed); let c = 0; for (; c < (n || 0); c++) f(); const g = () => { c++; return f(); }; g.seed = seed; g.count = () => c; return g; }
const newSeed = () => (((Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0) % 2147483646) + 1;

/* ritratti: caricamento robusto durante lo scorrimento (lazy nativo + ripetizione se un'immagine non arriva o resta incompleta) */
const PRETRY = 2;
function retryImg(im) { const n = +(im.dataset.rt || 0); if (n >= PRETRY) { const c = im.closest('.tc'); if (c) c.classList.add('noimg'); return; } im.dataset.rt = String(n + 1); im.loading = 'eager'; const b = im.src.split('?')[0]; im.src = b + '?r=' + (n + 1); }
let IO = null;
function watchPortraits(root) {
  root.querySelectorAll('img').forEach((im) => {
    if (im.dataset.pw) return; im.dataset.pw = '1'; im.addEventListener('error', () => setTimeout(() => retryImg(im), 350 * ((+im.dataset.rt || 0) + 1)));
    if (!('IntersectionObserver' in window)) return;
    if (!IO) IO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const m = e.target; if (!(m.complete && m.naturalWidth > 0)) setTimeout(() => { if (!(m.complete && m.naturalWidth > 0) && document.contains(m)) retryImg(m); }, 1600); } }), { rootMargin: '500px 0px' });
    IO.observe(im);
  });
}

/* ================= AVVIO ================= */
async function boot() {
  try {
    const [j, k] = await Promise.all([fetch('roster120.json').then((x) => x.json()), fetch('kits120.json').then((x) => x.json())]);
    C.loadKits(k); j.forEach((r) => { S.rec[r.id] = r; }); S.ids = j.map((r) => r.id);
    if (S.ids.length !== 120 || S.ids.some((i) => !C.KIT[i]) || !RC) throw new Error('kit incompleti');
    if (/[?&]pilota=1\b/.test(location.search)) { const P12 = 'spider-man-peter-parker hulk iron-man thor captain-america doctor-doom magneto doctor-strange thanos knull galactus deadpool'.split(' '); S.ids = S.ids.filter((i) => P12.indexOf(i) >= 0); S.pilot = true; }
  } catch (e) { app.textContent = 'Impossibile caricare i dati dello Scontro tattico.'; return; }
  if (TP) { try { await Promise.race([TP.ready, new Promise((r) => setTimeout(r, 1500))]); } catch (e) { /* senza ritratti privati: manichini */ } }
  try { const l = ST.load(localStorage, known); S.db = l.data; S.dbs = l.state; S.fixes = l.fixes || []; if (S.fixes.length && S.dbs !== 'future' && S.dbs !== 'nostorage') ST.save(localStorage, S.db, S.dbs); } catch (e) { S.db = ST.empty(); S.dbs = 'nostorage'; S.fixes = []; }
  try { const m = ST.mpLoad(localStorage, known); S.mp = m.mp; S.mps = m.state; S.mpKept = m.kept; } catch (e) { S.mp = null; S.mps = 'nostorage'; }
  if (S.db.last) { const l = S.db.last; S.team = l.team.filter((i) => S.rec[i] && S.ids.indexOf(i) >= 0).slice(0, 3); if (C.SCN[l.scn]) S.scn = l.scn; if (LVL[l.lvl]) S.lvl = l.lvl; S.mode = l.mode; S.opt = Object.assign({}, l.opt); }
  const m = (location.search.match(/[?&]m=(libero|draft|coppa|sim)\b/) || [])[1];
  if (m) enter(m); else renderHub();
}
/* errori di salvataggio: mai silenziosi. Un solo avviso persistente, aggiornato, con motivo e conseguenza. */
const WHY = { nostorage: 'il browser non consente il salvataggio locale', future: 'nel dispositivo c’è un salvataggio di una versione più recente, che non viene toccato', invalid: 'lo stato della partita non ha superato i controlli di coerenza', size: 'lo stato è troppo grande', quota: 'la memoria del browser è piena o non scrivibile' };
function warn(what, why) {
  const key = what + '|' + why; S.wd = S.wd || {}; if (S.wd[key] && document.getElementById('svw') === null) return; S.wd[key] = 1;
  let n = document.getElementById('svw'); if (!n) { n = $('div', 'svw'); n.id = 'svw'; n.setAttribute('role', 'alert'); document.body.append(n); }
  clear(n); const t = $('span', null, what + ' — ' + (WHY[why] || why || 'motivo non noto') + '.'), x = $('button', 'chip', 'Ho capito'); x.type = 'button'; x.onclick = () => n.remove(); n.append(t, x); S.lastWarn = { what, why };
}
function unwarn() { const n = document.getElementById('svw'); if (n) n.remove(); }
function persist() { if (!S.db) return false; if (S.dbs === 'corrupt') S.dbs = 'ok'; if (S.dbs === 'future' || S.dbs === 'nostorage') { warn('Statistiche e storico non salvati', S.dbs === 'future' ? 'l’archivio è di una versione più recente e non viene sovrascritto' : 'nostorage'); return false; } const ok = ST.save(localStorage, S.db, S.dbs); if (!ok) warn('Statistiche e storico non salvati', 'quota'); return ok; }
function remember() { if (!S.db || S.tut) return; const keep = S.gm === 'draft' ? (S.db.last ? S.db.last.team : []) : S.team.slice(0, 3); S.db.last = { team: keep, scn: S.scn, lvl: S.lvl, mode: S.mode, opt: { free: !!S.opt.free, en: S.opt.en, rounds: S.opt.rounds } }; persist(); }
function url(m) { try { history.replaceState(null, '', location.pathname + (m || S.pilot ? '?' + [m ? 'm=' + m : '', S.pilot ? 'pilota=1' : ''].filter(Boolean).join('&') : '')); } catch (e) { /* file:// */ } }
function closeDp() { document.querySelectorAll('.ov.dp').forEach((n) => n.remove()); document.body.classList.remove('dp-open'); S.dp = null; }
function shell(title, sub, back, keep) {
  setTimeout(tutSync, 60);
  if (!keep) closeDp(); clear(app); document.querySelectorAll('.prev').forEach((n) => n.remove()); const w = $('div', 'wrap'), top = $('div', 'top'); let a;
  if (back === 'draft') { a = $('a', null, '← Arcade'); a.href = '../../index.html'; } else { a = $('button', 'link bk', '← Modalità'); a.type = 'button'; a.onclick = renderHub; }
  const t = $('div'); t.append($('div', 'ttl', title), $('div', 'sub', sub || '')); top.append(a, t, $('span', 'sub rv', 'Regole ' + REVS)); w.append(top); app.append(w); return w;
}

/* ================= PARTITA IN CORSO: salvataggio e ripresa ================= */
function snap(stage, res, extra) {
  if (!S.db || S.tut) return false;
  if (S.dbs === 'nostorage' || S.mps === 'nostorage') { if (!S.lastWarn || S.lastWarn.what !== 'Partita non salvabile') warn('Partita non salvabile', 'nostorage'); return false; }
  const c = { scn: S.scn, lvl: S.lvl, mode: S.mode, opt: { free: !!S.opt.free, en: S.opt.en, rounds: S.opt.rounds }, team: S.team.slice(0, 3), cpuIds: S.cpuIds.slice(0, 3), cpuOrd: S.cpuOrd.slice(0, 3), order: S.order.slice(0, 3), duels: S.duels | 0, kinds: (S.kinds || []).slice(), cup: !!S.cupOn };
  const mp = { v: 1, rules: ST.RULES, rev: C.REV, t: new Date().toISOString(), gm: S.gm === 'sim' ? 'libero' : S.gm, stage, cfg: c, rng: { seed: S.seed, n: S.rng ? S.rng.count() : 0 }, log: (S.log || []).concat(extra || []).slice(-60).map((l) => ({ s: l.s === 0 || l.s === 1 ? l.s : 2, text: String(l.text).slice(0, 300), hd: l.hd ? 1 : 0 })) };
  if (stage === 'recruit') mp.rec = S.R; if (stage === 'duel' || stage === 'between') mp.M = S.M; if (res) mp.res = res;
  const ok = ST.mpSave(localStorage, mp, known); if (ok) { S.mp = mp; S.mps = S.mps === 'future' ? 'future' : 'ok'; if (S.lastWarn && S.lastWarn.what === 'Partita non salvata') unwarn(); } else { S.mpFail = ST.why(); warn('Partita non salvata', S.mpFail); } return ok;
}
function dropMp() { const ok = ST.mpClear(localStorage); S.mp = null; if (S.mps !== 'future') S.mps = 'none'; return ok; }
const STG = { recruit: 'reclutamento', order: 'ordine di schieramento', duel: 'duello in corso', between: 'tra due duelli' };
function mpInfo(mp) { const c = mp.cfg, mn = GMN[mp.gm] || 'Partita', d = mp.M && mp.M.duel ? ' · duello ' + ((c.duels | 0) + (mp.stage === 'between' ? 0 : 1)) + ' di 3+' + ' · round ' + Math.min(mp.M.duel.round, mp.M.opt.rounds) + '/' + mp.M.opt.rounds : ''; return mn + ' · ' + C.SCN[c.scn].n + ' · CPU ' + LVL[c.lvl] + ' · ' + (STG[mp.stage] || '') + d; }
function applyMp(mp) {
  const c = mp.cfg; S.gm = mp.gm; S.scn = c.scn; S.lvl = c.lvl; S.mode = c.mode; S.opt = Object.assign({}, c.opt); S.team = c.team.slice(); S.cpuIds = c.cpuIds.slice(); S.cpuOrd = c.cpuOrd.slice(); S.order = c.order.slice(); S.duels = c.duels; S.kinds = c.kinds.slice(); S.cupOn = c.cup && !!S.db.cup;
  S.seed = mp.rng.seed; S.rng = mkRng(mp.rng.seed, mp.rng.n); S.log = mp.log.map((l) => ({ s: l.s, text: l.text, hd: l.hd ? 1 : 0 })); S.recorded = false; S.cupMsg = null; S.pickStats = null;
}
function resume() {
  const mp = S.mp; if (!mp) return renderHub();
  try {
    applyMp(mp); url(mp.gm);
    if (mp.stage === 'recruit') { S.R = JSON.parse(JSON.stringify(mp.rec)); renderRecruit(); return; }
    if (mp.stage === 'order') { renderOrder(); return; }
    S.M = JSON.parse(JSON.stringify(mp.M)); C.legal(S.M, 0); /* prova a vuoto: se lo stato non è coerente col motore, si scarta */
    renderBattle(true); if (mp.stage === 'between') showEnd(mp.res);
  } catch (e) { try { localStorage.setItem(ST.MPKEY + '-corrupt', JSON.stringify(mp).slice(0, 200000)); } catch (x) { /* quota */ } dropMp(); S.M = null; S.R = null; renderHub('La partita salvata non era coerente con le regole e non è stata ripresa: l’originale è conservato, nulla altro è stato toccato.'); }
}
/* chiede conferma prima di sostituire una partita in corso (senza window.confirm) */
function guardMp(next) {
  if (!S.mp) { next(); return; }
  const o = $('div', 'ov'), s = $('div', 'sheet'); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Partita in corso');
  s.append($('h3', null, 'Hai una partita in corso'), $('p', null, mpInfo(S.mp)), $('p', 'note', 'Iniziarne una nuova la sostituisce: la partita salvata andrebbe persa. Statistiche e storico non vengono toccati.'));
  const row = $('div', 'chips'); const a = $('button', 'btn', 'Riprendi la partita'), b = $('button', 'btn sec', 'Abbandona e inizia nuova'), c = $('button', 'btn sec', 'Annulla');
  [a, b, c].forEach((x) => { x.type = 'button'; row.append(x); }); a.onclick = () => { o.remove(); resume(); }; b.onclick = () => { o.remove(); dropMp(); next(); }; c.onclick = () => o.remove(); s.append(row); o.append(s); document.body.append(o); a.focus({ preventScroll: true });
  o.addEventListener('keydown', (e) => { if (e.key === 'Escape') o.remove(); });
}

/* ================= HUB DELLE MODALITÀ ================= */
function mcard(id, title, desc, extra, onclick, cls) {
  const b = $('button', 'mcard' + (cls ? ' ' + cls : '')); b.type = 'button'; b.dataset.m = id; b.append($('b', null, title), $('span', null, desc)); if (extra) b.append($('em', null, extra)); b.onclick = onclick; return b;
}
function renderHub(msg) {
  S.screen = 'hub'; url(null); if (S.tut) { S.tut = null; } tutSync();
  const w = shell('Secret Wars Draft', 'Scontro tattico ' + REVS + ' · 120 combattenti · squadre da 3 · budget ' + C.BUDGET, 'draft');
  if (msg) w.append($('p', 'note warn', msg));
  if (S.dbs === 'corrupt' || S.dbs === 'future' || S.dbs === 'nostorage') w.append($('p', 'note', S.dbs === 'corrupt' ? 'L’archivio locale dello Scontro tattico non era leggibile: l’originale è conservato e ne parte uno nuovo. Classica e altri progressi non sono toccati.' : S.dbs === 'future' ? 'L’archivio proviene da una versione più recente: lo Scontro tattico lavora senza salvare, per non sovrascriverlo.' : 'Il browser non permette il salvataggio locale: statistiche, Coppa e partita in corso non verranno conservate.'));
  if (S.fixes && S.fixes.length) w.append($('p', 'note', S.fixes.indexOf('cup') >= 0 ? 'La Coppa salvata conteneva combattenti che non esistono più nel roster ed è stata chiusa senza toccare statistiche e storico (l’originale è conservato).' : 'Alcuni combattenti dell’ultima squadra non esistono più nel roster e sono stati tolti dalla selezione.'));
  if (S.mps === 'future') {
    const p = $('section', 'panel mpb'); p.setAttribute('aria-label', 'Partita di una versione più recente'); p.append($('p', 'lbl', 'Partita salvata da una versione più recente'), $('p', 'note', 'Nel dispositivo c’è una partita in corso creata da una revisione dello Scontro tattico più recente di questa (' + REVS + '). Non viene ripresa né modificata. Finché resta lì, le nuove partite si giocano ma NON vengono salvate per la ripresa.'));
    const r = $('div', 'chips'), d = $('button', 'chip', 'Elimina quella partita (ne conservo una copia)'); d.type = 'button'; d.onclick = () => { if (ST.mpForceClear(localStorage)) { S.mps = 'none'; unwarn(); renderHub('Partita eliminata: una copia è conservata nel dispositivo.'); } else warn('Eliminazione non riuscita', 'quota'); }; r.append(d); p.append(r); w.append(p);
  } else if (S.mps === 'corrupt') w.append($('p', 'note', 'Una partita in corso salvata non superava i controlli di coerenza' + (S.mpKept === false ? ' (e non è stato possibile conservarne una copia)' : ': l’originale è conservato') + ' e non è stata ripresa. Archivio, statistiche e Coppa non sono toccati.'));
  if (S.mp) {
    const p = $('section', 'panel mpb'); p.setAttribute('aria-label', 'Partita in corso'); p.append($('p', 'lbl', 'Partita in corso'), $('p', null, mpInfo(S.mp)), $('p', 'note', 'Salvata il ' + new Date(S.mp.t).toLocaleString('it-IT') + '. Si riprende esattamente da qui, anche dopo aver chiuso l’app.'));
    const r = $('div', 'chips'), a = $('button', 'btn', 'Riprendi'), b = $('button', 'btn sec', 'Abbandona'); a.type = b.type = 'button'; a.onclick = resume;
    b.onclick = () => { const o = $('div', 'ov'), s = $('div', 'sheet'); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); s.append($('h3', null, 'Abbandonare la partita?'), $('p', null, 'La partita salvata verrà eliminata. Statistiche, storico e Coppa restano come sono.')); const q = $('div', 'chips'), y = $('button', 'btn', 'Sì, abbandona'), n = $('button', 'btn sec', 'No, torna indietro'); y.type = n.type = 'button'; y.onclick = () => { o.remove(); dropMp(); renderHub(); }; n.onclick = () => o.remove(); q.append(y, n); s.append(q); o.append(s); document.body.append(o); n.focus({ preventScroll: true }); o.addEventListener('keydown', (e) => { if (e.key === 'Escape') o.remove(); }); };
    r.append(a, b); p.append(r); w.append(p); a.focus && 0;
  }
  const st = S.db.stats, last = S.db.last && S.db.last.team.filter(known).length === 3 ? S.db.last.team.map(short).join(' · ') : '';
  const ux = uxGet();
  if (!ux.tut) {
    const t = $('section', 'panel tutb'); t.setAttribute('aria-label', 'Tutorial'); t.append($('b', null, 'Prima volta qui?'), $('span', null, 'Una partita guidata di due minuti, facoltativa: non viene registrata.'));
    const r = $('div', 'chips'), a = $('button', 'btn', 'Inizia il tutorial'), b = $('button', 'chip', 'No, grazie'); a.type = b.type = 'button'; a.id = 'tutgo'; a.onclick = startTutorial; b.onclick = () => { uxSet({ tut: 'skip' }); renderHub(); }; r.append(a, b); t.append(r); w.append(t);
  }
  const g = $('div', 'mgrid'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Modalità di gioco');
  g.append(
    mcard('libero', 'Scontro libero', 'Scegli 3 combattenti e sfida la CPU in duelli a round.', last ? 'Ultima squadra: ' + last : 'Nessuna squadra salvata', () => enter('libero'), 'pri'),
    mcard('draft', 'Draft tattico', 'Recluta a turni con la CPU da un mercato di 8 offerte, poi combatti.', '6 scelte a serpente · offerte in scadenza', () => enter('draft'), 'pri'),
    mcard('coppa', 'Coppa Battleworld', 'Tre incontri di fila in tre scenari: si prosegue solo vincendo.', S.db.cup ? 'In corso: incontro ' + (S.db.cup.n + 1) + ' di 3' : 'Coppe vinte ' + st.champ + ' su ' + st.cups, () => enter('coppa')),
    mcard('sim', 'Simulatore', 'Due squadre una contro l’altra, giocate dalla CPU. Nessun salvataggio.', 'Solo analisi · nessun XP', () => enter('sim')),
    (() => { const a = $('a', 'mcard cl'); a.href = 'g113.html'; a.dataset.m = 'arena42'; a.append($('b', null, 'Arena 4.2 · 120 combattenti'), $('span', null, 'Nuovo sistema di combattimento: 4 mosse, Suprema e passiva per ogni combattente, schermata finale con MVP. In collaudo.'), $('em', null, 'Partita singola · nessun salvataggio')); return a; })(),
    (() => { const a = $('a', 'mcard cl'); a.href = '../index.html'; a.dataset.m = 'classica'; a.append($('b', null, 'Modalità classiche'), $('span', null, 'Draft Classica e Tattico precedente (G1.2), con salvataggi e Carriera propri.'), $('em', null, 'Apre le versioni storiche')); return a; })());
  w.append(g);
  const row = $('div', 'chips'); const sb = $('button', 'chip', 'Statistiche e storico'); sb.type = 'button'; sb.onclick = statsSheet; row.append(sb, portChip());
  if (ux.tut) { const tb = $('button', 'chip', 'Rifai il tutorial'); tb.type = 'button'; tb.onclick = startTutorial; row.append(tb); }
  w.append(row, $('p', 'note', 'Nessuna modalità dà XP, PC o ricompense; l’archivio dello Scontro tattico è separato da Classica e Carriera.'));
}
function enter(m) {
  S.gm = m; S.tab = 'cat'; url(m); S.cupOn = false; S.R = null;
  if (m === 'coppa' && S.db.cup) { S.cupOn = true; S.team = S.db.cup.team.filter(known); S.scn = ST.cupScn(S.db.cup); S.lvl = S.db.cup.lvl; }
  else if (m !== 'draft' && S.db.last) S.team = S.db.last.team.filter((i) => S.rec[i] && S.ids.indexOf(i) >= 0).slice(0, 3);
  if (m === 'sim') renderSim(); else renderSetup();
}
function mpBanner(w) { if (!S.mp) return; const b = $('div', 'panel mpb mini'); b.append($('span', null, 'Partita in corso: ' + mpInfo(S.mp)), (() => { const x = $('button', 'chip', 'Riprendi'); x.type = 'button'; x.onclick = resume; return x; })()); w.append(b); }

/* ================= ALLESTIMENTO (catalogo · squadra · partita) ================= */
const COST = (ids) => ids.reduce((a, i) => a + C.costOf(S.rec[i]), 0);
const teamCost = COST;
const LD = { recluta: 'Gioca d’istinto, con regole semplici e qualche errore: ideale per imparare.', agente: 'Calcola l’esito di ogni mossa con le regole reali (Energia, usi, stati, resistenze) e sceglie la più solida.', stratega: 'Anticipa anche la tua risposta, alterna le mosse per non essere prevedibile e sceglie squadra e ordine contro la tua.' };
const MODES = { standard: ['Standard', 'Tocca un’azione: vedi costi, effetto e rischi, poi conferma.'], assistita: ['Assistita', 'Come Standard, più la tabella degli esiti contro ogni risposta della CPU e un indicatore (consigliata · sicura · rischiosa) su ogni azione.'], rapida: ['Rapida', 'Nessuna anteprima: un tocco gioca l’azione. Per chi conosce già le regole.'] };
const chipRow = (items, cur, fn, off) => { const d = $('div', 'chips'); items.forEach(([v, t]) => { const b = $('button', 'chip', t); b.type = 'button'; b.setAttribute('aria-pressed', String(cur === v)); b.disabled = !!off; b.onclick = () => fn(v); d.append(b); }); return d; };
let DOM = {};
function renderSetup() {
  S.screen = 'setup'; const gm = S.gm, cat = gm !== 'draft';
  const sub = gm === 'draft' ? 'Imposta la partita, poi recluta a turni con la CPU' : gm === 'coppa' ? (S.cupOn ? 'Coppa Battleworld · incontro ' + (S.db.cup.n + 1) + ' di 3' : 'Scegli la squadra e avvia la Coppa') : (S.pilot ? 'Roster pilota a 12 (prova)' : '120 combattenti') + ' · 3 per squadra · budget ' + C.BUDGET;
  const w = shell(GMN[gm], sub); DOM = {}; mpBanner(w);
  if (S.dbs === 'corrupt' || S.dbs === 'future' || S.dbs === 'nostorage') w.append($('p', 'note', S.dbs === 'corrupt' ? 'L’archivio locale non era leggibile: l’originale è conservato e ne parte uno nuovo.' : S.dbs === 'future' ? 'L’archivio proviene da una versione più recente: si lavora senza salvare.' : 'Il browser non permette il salvataggio locale.'));
  const g = $('div', 'setup'); g.dataset.tab = cat ? S.tab : 'cfg'; DOM.g = g;
  if (cat) {
    const tabs = $('div', 'steps'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Passaggi'); DOM.tabs = tabs;
    [['cat', 'Catalogo'], ['team', 'Squadra'], ['cfg', 'Partita']].forEach(([k, t]) => { const b = $('button', 'step'); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.t = k; b.append($('span', 'sl', t), $('small', null, '')); b.onclick = () => setTab(k); tabs.append(b); });
    w.append(tabs);
    const pc = $('div', 'pcat'), pp = $('div', 'panel'); pp.id = 'p-cat'; pp.setAttribute('role', 'tabpanel'); DOM.cat = pc;
    pp.append($('p', 'lbl', 'Catalogo'));
    const pool = $('div', 'pool'); DOM.pool = pool; const sug = $('div', 'sug'); sug.hidden = true; DOM.sug = sug; pp.append(poolBar(pool), sug, pool, (() => { const d = $('details', 'more'); d.append($('summary', null, 'Come si calcola il costo'), $('p', 'note', 'Costo = classe G1.5 (D1 · C2 · B3 · A4 · S6 · S+8) con aggiustamenti dichiarati. Le statistiche non vengono modificate: il bilanciamento è nel reclutamento. Tocca per scegliere; «Dossier» apre la scheda senza uscire dalla selezione.')); return d; })()); pc.append(pp);
    const side = $('div', 'pside'); DOM.side = side;
    const tp = $('div', 'panel'); tp.id = 'p-team'; tp.setAttribute('role', 'tabpanel'); DOM.team = tp; side.append(tp);
    g.append(pc, side);
  }
  const cfgp = $('div', 'pcfg'); DOM.cfg = cfgp; if (cat) DOM.side.append(cfgp); else { const side = $('div', 'pside only'); side.append(cfgp); g.append(side); }
  w.append(g);
  const stk = $('div', 'stk'); DOM.stk = stk; w.append(stk);
  fillPool(); paintAll();
}
function setTab(k) { S.tab = k; if (DOM.g) DOM.g.dataset.tab = k; paintAll(true); const top = document.querySelector('.steps'); if (top && top.scrollIntoView && !wide()) window.scrollTo({ top: 0 }); }
function paintAll(tabOnly) { paintSteps(); if (!tabOnly) { paintTeam(); updatePool(); paintSug(); } paintCfg(); paintStk(); if (S.dp && S.dp.upd) { if (document.contains(S.dp.o)) S.dp.upd(); else S.dp = null; } tutSync(); }
function paintSteps() {
  if (!DOM.tabs) return; const n = S.team.length, cost = teamCost(S.team);
  DOM.tabs.querySelectorAll('.step').forEach((b) => { const k = b.dataset.t, on = S.tab === k; b.setAttribute('aria-selected', String(on)); b.setAttribute('aria-pressed', String(on)); b.querySelector('small').textContent = k === 'cat' ? S.ids.length + ' combattenti' : k === 'team' ? n + '/3 · ' + cost + '/' + C.BUDGET : S.cupOn ? 'Coppa' : 'Regole'; });
}
function paintTeam() {
  const tp = DOM.team; if (!tp) return; clear(tp); tp.append($('p', 'lbl', 'La tua squadra'));
  const cost = teamCost(S.team), m = $('div', 'meter'), mi = $('i'); mi.style.width = Math.min(100, 100 * cost / C.BUDGET) + '%'; m.append(mi); m.setAttribute('role', 'img'); m.setAttribute('aria-label', 'Budget impiegato ' + cost + ' su ' + C.BUDGET);
  const cl = $('div', 'sub', 'Budget impiegato: ' + cost + ' / ' + C.BUDGET); cl.style.margin = '0 0 6px';
  const tray = $('div', 'tray');
  for (let i = 0; i < 3; i++) {
    const s = $('div', 'slot'), id = S.team[i];
    if (id) { s.classList.add('full'); const wr = $('div', 'sw'); wr.append(miniCard(S.rec[id])); s.append(wr); const rm = $('button', 'rmv', 'Rimuovi'); rm.type = 'button'; rm.setAttribute('aria-label', 'Rimuovi ' + S.rec[id].name + ' dalla squadra'); rm.disabled = S.cupOn; rm.onclick = () => { S.team.splice(S.team.indexOf(id), 1); remember(); paintAll(); }; s.append(rm); } else s.append($('span', null, 'Slot ' + (i + 1)));
    tray.append(s);
  }
  tp.append(cl, m, tray);
  const syn = $('div', 'syn'); const info = C.teamInfo(S.team, S.rec);
  info.syn.forEach((s) => { const d = $('div'); d.append($('b', null, s.n + ': '), document.createTextNode(s.d)); syn.append(d); });
  if (info.comp) { const d = $('div'); d.append($('b', null, 'Squadra completa: '), document.createTextNode('tre ruoli ideali diversi → +1 Energia iniziale (una volta) e Scudo 8 a inizio di ogni duello.')); syn.append(d); }
  S.team.forEach((id) => C.SYN.forEach((s) => { if (s.ids.indexOf(id) >= 0 && !s.ids.every((x) => S.team.indexOf(x) >= 0)) { const p = s.ids.find((x) => x !== id); if (!S.rec[p]) return; const d = $('div', 'off'); d.textContent = 'Con ' + S.rec[p].name + ': ' + s.n + ' — ' + s.d; syn.append(d); } }));
  if (!syn.children.length) syn.append($('div', 'off', 'Scegli 3 combattenti: le sinergie compaiono qui.'));
  tp.append(syn);
}
function paintCfg() {
  const c = DOM.cfg; if (!c) return; clear(c); const gm = S.gm;
  c.dataset.on = (!DOM.tabs || S.tab === 'cfg') ? '1' : '0';
  const sp = $('div', 'panel'); sp.append($('p', 'lbl', 'Scenario'), chipRow(Object.keys(C.SCN).map((k) => [k, C.SCN[k].n]), S.scn, (k) => { S.scn = k; S.pm = null; remember(); paintCfg(); }, S.cupOn), $('p', 'note', C.SCN[S.scn].d + (gm === 'coppa' && !S.cupOn ? ' È lo scenario del primo incontro: gli altri due seguono a rotazione.' : ''))); c.append(sp);
  const lp = $('div', 'panel'); lp.append($('p', 'lbl', 'Avversario CPU'), chipRow(Object.keys(LVL).map((k) => [k, LVL[k]]), S.lvl, (k) => { S.lvl = k; remember(); paintCfg(); }, S.cupOn));
  lp.append($('p', 'note', LD[S.lvl] + ' Nessun livello ha statistiche o risorse maggiori: cambia solo la qualità delle decisioni, prese senza conoscere la tua azione.' + (gm === 'draft' ? ' Nel Draft tattico decide anche come recluta: la Recluta sceglie d’istinto, l’Agente pesa ruoli e sinergie, lo Stratega guarda le tue scelte e toglie dal mercato ciò che ti servirebbe.' : ''))); c.append(lp);
  const rp = $('div', 'panel'); rp.append($('p', 'lbl', 'Regole di partita'));
  const rc = $('div', 'chips'); const tg = (lab, on, fn) => { const b = $('button', 'chip', lab); b.type = 'button'; b.setAttribute('aria-pressed', String(on)); b.onclick = () => { fn(); remember(); paintCfg(); }; rc.append(b); };
  tg('Sostituzione libera', S.opt.free, () => { S.opt.free = !S.opt.free; }); tg('Energia: si conserva', S.opt.en === 'persist', () => { S.opt.en = S.opt.en === 'persist' ? 'reset' : 'persist'; });
  rp.append(rc, $('p', 'note', (S.opt.free ? 'Chi perde il duello sceglie chi entra (la CPU senza vedere la tua scelta); ' : 'Entra il prossimo in ordine di schieramento; ') + (S.opt.en === 'persist' ? 'PV ed Energia restano quelli del duello precedente (il vincitore recupera il 20% dei PV mancanti).' : 'ogni nuovo duello riparte con l’Energia iniziale (i PV restano).'))); c.append(rp);
  const mp2 = $('div', 'panel'); mp2.append($('p', 'lbl', 'Durata e anteprima'), chipRow([[4, 'Duelli brevi · 4 round'], [6, 'Duelli lunghi · 6 round']], S.opt.rounds, (n) => { S.opt.rounds = n; remember(); paintCfg(); }), $('p', 'note', S.opt.rounds === 6 ? 'Più spazio per Speciali e contromosse: più duelli decisi per KO.' : 'Più rapidi: più duelli decisi ai punti (PV in percentuale).'), chipRow(Object.keys(MODES).map((k) => [k, MODES[k][0]]), S.mode, (k) => { S.mode = k; remember(); paintCfg(); }), $('p', 'note', MODES[S.mode][1])); c.append(mp2);
  if (gm === 'coppa') c.append(cupPanel());
  if (gm === 'libero') { const st = S.db.stats, sp2 = $('div', 'panel'); sp2.append($('p', 'lbl', 'Statistiche'), $('p', 'note', st.played ? 'Partite ' + st.played + ' · vinte ' + st.won + ' · perse ' + st.lost + ' · pari ' + st.draw + ' · serie attuale ' + st.streak + ' (migliore ' + st.best + ').' : 'Ancora nessuna partita registrata. I risultati restano su questo dispositivo.')); const r2 = $('div', 'chips'), b2 = $('button', 'chip', 'Statistiche e storico'); b2.type = 'button'; b2.onclick = statsSheet; r2.append(b2); sp2.append(r2); c.append(sp2); }
  if (gm === 'draft') { const hp = $('div', 'panel'); hp.append($('p', 'lbl', 'Come funziona il reclutamento'), $('p', 'note', 'Sei scelte a serpente: tu · CPU · CPU · tu · tu · CPU. Il mercato mostra 8 offerte uguali per entrambi; chi viene reclutato esce dal gioco. Dopo ogni scelta la più vecchia offerta scade e ne entra una nuova. Ognuno ha budget ' + C.BUDGET + ' e deve lasciare almeno il costo minimo per gli slot ancora vuoti. Niente due versioni dello stesso personaggio nella stessa squadra.')); c.append(hp); }
}
function cupPanel() {
  const p = $('div', 'panel'), st = S.db.stats; p.append($('p', 'lbl', 'Coppa Battleworld'));
  p.append($('p', 'note', S.cupOn ? 'Coppa in corso: squadra e difficoltà sono fissate; lo scenario cambia a ogni incontro e si prosegue solo vincendo. Incontri superati: ' + S.db.cup.n + ' su 3.' : 'Tre scontri consecutivi, uno per scenario a rotazione, con la squadra scelta: si prosegue solo vincendo. Non dà XP né ricompense.'));
  p.append($('p', 'note', st.played ? 'Partite ' + st.played + ' · vinte ' + st.won + ' · perse ' + st.lost + ' · pari ' + st.draw + ' · serie attuale ' + st.streak + ' (migliore ' + st.best + ') · Coppe vinte ' + st.champ + '/' + st.cups : 'Ancora nessuna partita registrata. I risultati restano su questo dispositivo, separati da Classica e dagli altri salvataggi del Draft.'));
  p.append(bracket(S.cupOn ? S.db.cup : null));
  const row = $('div', 'chips'); const sb = $('button', 'chip', 'Statistiche e storico'); sb.type = 'button'; sb.onclick = statsSheet; row.append(sb, portChip());
  if (S.cupOn) { const ab = $('button', 'chip', 'Abbandona la Coppa'); ab.type = 'button'; ab.onclick = () => { S.db.cup = null; S.cupOn = false; S.db.stats.cups++; persist(); S.team = S.db.last ? S.db.last.team.filter(known) : []; fillPool(); paintAll(); }; row.append(ab); }
  p.append(row); return p;
}
/* barra squadra SEMPRE visibile: slot, budget residuo, posti liberi, azioni (G1.11) */
function slotsBar(ids, rem, onclick, remove) {
  const d = $('div', 'sq-slots'); d.setAttribute('role', 'list');
  for (let i = 0; i < 3; i++) {
    const id = ids[i], s = $('div', 'sq-s' + (id ? ' full' : ''));  s.setAttribute('role', 'listitem'); s.append($('span', 'sq-no', String(i + 1)));
    if (id) { const b = $('button', 'sq-b'); b.type = 'button'; b.setAttribute('aria-label', S.rec[id].name + ', costo ' + C.costOf(S.rec[id]) + ': apri il dossier'); b.append(thumb(id, 36), $('span', 'sq-n', short(id)), $('em', 'sq-c', String(C.costOf(S.rec[id])))); b.onclick = () => onclick(id); s.append(b);
      if (remove) { const x = $('button', 'sq-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Rimuovi ' + S.rec[id].name + ' dalla squadra'); x.disabled = S.cupOn; x.onclick = () => remove(id); s.append(x); } }
    else { s.append($('span', 'sq-e', '+'), $('span', 'sq-n', 'Posto libero')); }
    d.append(s);
  }
  return d;
}
function paintStk() {
  const stk = DOM.stk; if (!stk) return; clear(stk); const cat = S.gm !== 'draft', full = S.team.length === 3;
  const b = $('button', 'btn'); b.type = 'button'; b.id = 'go';
  if (!cat) { const t = $('div', 'stt'); t.append($('b', null, 'Draft tattico'), document.createTextNode(' · CPU ' + LVL[S.lvl] + ' · ' + C.SCN[S.scn].n)); b.textContent = 'Inizia il reclutamento'; b.onclick = () => guardMp(startRecruit); stk.append(t, b); return; }
  const bu = UX.budget(S.ids, S.rec, S.team);
  if (S.tut) { b.textContent = 'Conferma squadra'; b.disabled = !full; b.onclick = () => confirmTeam(); }
  else if (wide() || S.tab === 'cfg') { b.textContent = S.gm === 'coppa' ? (S.cupOn ? 'Gioca l’incontro ' + (S.db.cup.n + 1) + ' di 3' : 'Avvia la Coppa') : 'Conferma squadra'; b.disabled = !full; b.onclick = () => guardMp(confirmTeam); }
  else if (S.tab === 'cat') { b.textContent = full ? 'Avanti: partita' : 'Vedi squadra (' + S.team.length + '/3)'; b.onclick = () => setTab(full ? 'cfg' : 'team'); }
  else { b.textContent = 'Avanti: partita'; b.disabled = !full; b.onclick = () => setTab('cfg'); }
  const r1 = $('div', 'sq-r1'); r1.append(slotsBar(S.team, bu.rem, (id) => sheet(id, false, 'cat'), S.cupOn ? null : (id) => { S.team.splice(S.team.indexOf(id), 1); remember(); paintAll(); }), b);
  const r2 = $('div', 'sq-r2'); const meter = $('div', 'meter'), mi = $('i'); mi.style.width = Math.min(100, 100 * bu.spent / C.BUDGET) + '%'; meter.append(mi); meter.setAttribute('role', 'img'); meter.setAttribute('aria-label', 'Budget impiegato ' + bu.spent + ' su ' + C.BUDGET);
  const tx = $('span', 'sq-t'); tx.id = 'sqbud'; tx.setAttribute('aria-live', 'polite');
  tx.append(document.createTextNode('Budget residuo '), $('b', null, String(bu.rem)), document.createTextNode('/' + C.BUDGET + ' · '), $('b', null, full ? 'squadra completa' : bu.left + (bu.left === 1 ? ' posto libero' : ' posti liberi')), document.createTextNode(!full && bu.left ? ' · al massimo ' + bu.maxNext + ' per il prossimo' : ''));
  r2.append(tx, meter);
  if (!full && !S.cupOn) { const a = $('button', 'chip auto', 'Auto'); a.type = 'button'; a.id = 'autob'; a.setAttribute('aria-label', 'Completa la squadra in automatico'); a.onclick = autoTeam; r2.append(a); }
  const m = $('p', 'sq-m'); m.id = 'sqmsg'; m.setAttribute('role', 'status'); m.textContent = S.sqMsg || ''; r2.append(m);
  stk.append(r1, r2);
}
function autoTeam() {
  const r = UX.auto(S.ids, S.rec, S.team); if (!r) { S.sqMsg = 'Nessun completamento possibile con i combattenti ancora acquistabili: rimuovine uno.'; paintStk(); return; }
  S.team = r.ids.slice(); S.sqMsg = r.text; remember(); paintAll(); sr(r.text);
}
function paintSug() {
  const box = DOM.sug; if (!box) return; clear(box); const l = UX.suggest(S.ids, S.rec, S.team, 4);
  box.hidden = !l.length || S.cupOn; if (box.hidden) return; box.append($('span', 'lbl', 'Suggeriti'));
  const row = $('div', 'sug-r'); l.forEach((x) => { const b = $('button', 'sug-c'); b.type = 'button'; b.title = x.tip; b.dataset.k = x.kind; b.setAttribute('aria-label', 'Aggiungi ' + S.rec[x.id].name + ' (' + x.text + '), costo ' + C.costOf(S.rec[x.id])); b.append(thumb(x.id, 30)); const t = $('span'); t.append($('b', null, short(x.id) + ' · ' + C.costOf(S.rec[x.id])), $('small', null, x.text)); b.append(t); b.onclick = () => { S.sqMsg = ''; toggleTeam(x.id); }; row.append(b); }); box.append(row);
}
function confirmTeam() {
  if (S.team.length !== 3) return;
  if (S.gm === 'coppa' && !S.cupOn) { S.db.cup = ST.cupNew(S.team, S.scn, S.lvl, (Date.now() & 0x7fffffff) >>> 0); S.cupOn = true; persist(); }
  remember(); pickCpu();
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
const CARDS = {};
const WHY1 = {};
function cardState(id) {
  const r = S.rec[id], b = CARDS[id]; if (!b) return; const sel = S.team.indexOf(id) >= 0, w = sel ? null : UX.why(S.ids, S.rec, S.team, id), c = C.costOf(r);
  b.setAttribute('aria-pressed', String(sel)); b.setAttribute('aria-label', r.name + ', costo ' + c + (sel ? ', in squadra' : w ? ', non acquistabile: ' + w.long : ''));
  b.disabled = S.cupOn || (!sel && !!w); const wr = b.parentNode; wr.classList.toggle('nb', !sel && !!w); wr.classList.toggle('hide', S.fb === 'buy' && !sel && !!w);
  const y = WHY1[id]; if (y) y.textContent = sel ? 'In squadra' : w ? w.short : '';
}
function updatePool() {
  Object.keys(CARDS).forEach(cardState);
  const n = S.ids.filter((i) => S.team.indexOf(i) < 0 && !UX.why(S.ids, S.rec, S.team, i)).length, bc = document.getElementById('pbuy');
  if (bc) bc.textContent = S.team.length >= 3 ? 'Squadra completa' : n + ' acquistabili ora';
  document.querySelectorAll('.pbuyb').forEach((x) => x.setAttribute('aria-pressed', String((x.dataset.v === 'buy') === (S.fb === 'buy'))));
}
function toggleTeam(id) { S.sqMsg = ''; const i = S.team.indexOf(id); if (i >= 0) S.team.splice(i, 1); else if (!UX.why(S.ids, S.rec, S.team, id)) S.team.push(id); else return false; remember(); paintAll(); return true; }
function rowView(r) { const v = $('span', 'rowv'), n = $('span', 'rn'); n.append($('b', null, short(r.id)), $('small', null, r.cls + ' · ' + (ROLES[r.ideal] || r.ideal) + ' · valore ' + r.power)); v.append(thumb(r.id, 40), n); return v; }
function fillPool() {
  const pool = DOM.pool; if (!pool) return; clear(pool); pool.dataset.v = S.view; Object.keys(CARDS).forEach((k) => { delete CARDS[k]; delete WHY1[k]; }); const list = poolList();
  list.forEach((id) => {
    const r = S.rec[id], wr = $('div', 'pw'), b = $('button', 'pc'); b.type = 'button'; CARDS[id] = b;
    b.append(miniCard(r), rowView(r), $('span', 'cost', String(C.costOf(r))));
    b.onclick = () => { toggleTeam(id); };
    let tm = 0; b.addEventListener('pointerdown', () => { tm = setTimeout(() => { tm = -1; sheet(id, false, 'cat'); }, 520); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((e) => b.addEventListener(e, () => clearTimeout(tm)));
    b.addEventListener('contextmenu', (e) => { e.preventDefault(); sheet(id, false, 'cat'); });
    b.addEventListener('click', (e) => { if (tm === -1) { e.stopImmediatePropagation(); e.preventDefault(); tm = 0; } }, true);
    const d = $('button', 'dsr', 'Dossier'); d.type = 'button'; d.setAttribute('aria-label', 'Dossier tattico di ' + r.name); d.onclick = () => sheet(id, false, 'cat');
    const y = $('small', 'why1'); WHY1[id] = y;
    wr.append(b, d, y); pool.append(wr); cardState(id);
  });
  if (!list.length) pool.append($('p', 'note', 'Nessun combattente corrisponde ai filtri.'));
  const cnt = document.getElementById('pcount'); if (cnt) cnt.textContent = list.length + ' di ' + S.ids.length + ' combattenti';
  watchPortraits(pool); updatePool();
}
function poolBar(pool) {
  const bar = $('div', 'pbar'), inp = $('input', 'psearch'); inp.type = 'search'; inp.placeholder = 'Cerca per nome o universo'; inp.value = S.q; inp.setAttribute('aria-label', 'Cerca un combattente'); inp.maxLength = 40;
  inp.addEventListener('input', () => { S.q = inp.value; fillPool(); });
  const sel = (lab, key, opts) => { const w = $('label', 'psel'); w.append($('span', null, lab)); const e = $('select'); opts.forEach(([v, t]) => { const o = $('option', null, t); o.value = v; e.append(o); }); e.value = S[key]; e.addEventListener('change', () => { S[key] = e.value; fillPool(); }); w.append(e); return w; };
  const det = $('details', 'pfilters'); det.open = wide(); det.append($('summary', null, 'Filtri e ordine'));
  const row = $('div', 'prow');
  row.append(sel('Gruppo', 'fg', [['all', 'Tutti']].concat(GROUPS.map((g) => [g, g]))), sel('Classe', 'fc', [['all', 'Tutte']].concat(['S+', 'S', 'A', 'B', 'C', 'D'].map((c) => [c, c]))), sel('Ruolo', 'fr', [['all', 'Tutti']].concat(Object.keys(ROLES).map((k) => [k, ROLES[k]]))), sel('Ordina', 'so', [['power', 'Potenza'], ['cost', 'Costo'], ['name', 'Nome']]));
  det.append(row);
  const c = $('span', 'sub'); c.id = 'pcount'; c.setAttribute('aria-live', 'polite'); c.textContent = poolList().length + ' di ' + S.ids.length + ' combattenti'; const tl = $('div', 'ptools'); tl.setAttribute('role', 'group'); tl.setAttribute('aria-label', 'Vista e disponibilità');
  [['all', 'Tutti'], ['buy', 'Solo acquistabili']].forEach(([v, t]) => { const x = $('button', 'chip pbuyb', t); x.type = 'button'; x.dataset.v = v; x.setAttribute('aria-pressed', String(S.fb === v)); x.onclick = () => { S.fb = v; updatePool(); }; tl.append(x); });
  const vw = $('div', 'pview'); [['list', 'Elenco'], ['cards', 'Schede']].forEach(([v, t]) => { const x = $('button', 'chip', t); x.type = 'button'; x.setAttribute('aria-pressed', String(S.view === v)); x.onclick = () => { S.view = v; uxSet({ view: v }); pool.dataset.v = v; vw.querySelectorAll('button').forEach((y) => y.setAttribute('aria-pressed', String(y === x))); }; vw.append(x); });
  const by = $('span', 'sub pbuy'); by.id = 'pbuy'; by.setAttribute('aria-live', 'polite'); tl.append(vw);
  bar.append(inp, tl, det, c, by); return bar;
}


/* ---- statistiche e Dossier ---- */
function statsSheet() {
  const o = $('div', 'ov'), s = $('div', 'sheet'), st = S.db.stats; o.onclick = (e) => { if (e.target === o) o.remove(); }; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Statistiche dello Scontro tattico');
  s.append($('h3', null, 'Statistiche · Scontro tattico ' + REVS), $('p', 'note', 'Solo su questo dispositivo, solo regole 4.x. Nessun XP, PC o ricompensa.'));
  const top = Object.keys(st.f).map((i) => [i, st.f[i][0], st.f[i][1]]).filter((x) => S.rec[x[0]]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  s.append($('h4', null, 'Più schierati'), top.length ? $('p', null, top.map((x) => S.rec[x[0]].name + ' (' + x[1] + ' partite, ' + x[2] + ' vinte)').join(' · ')) : $('p', null, 'Nessun dato.'));
  const sc = Object.keys(st.s).map((k) => C.SCN[k].n + ' ' + st.s[k][1] + '/' + st.s[k][0]).join(' · '); s.append($('h4', null, 'Per scenario (vinte/giocate)'), $('p', null, sc || 'Nessun dato.'));
  s.append($('h4', null, 'Duelli'), $('p', null, st.duels + ' giocati · ' + st.ko + ' chiusi per KO.'));
  const h = $('div'); S.db.hist.slice(0, 10).forEach((x) => h.append($('p', null, x.t + ' · ' + (x.w === 1 ? 'Vittoria' : x.w === -1 ? 'Sconfitta' : 'Pareggio') + ' · ' + C.SCN[x.scn].n + ' · CPU ' + LVL[x.lvl] + (x.kind === 'cup' ? ' · Coppa' : '') + ' · ' + x.team.map((i) => S.rec[i] ? S.rec[i].name.split(' (')[0] : i).join(', ')))); s.append($('h4', null, 'Ultime partite'), h.children.length ? h : $('p', null, 'Nessuna partita.'));
  const cl = $('button', 'btn sec', 'Chiudi'); cl.type = 'button'; cl.style.marginTop = '14px'; cl.onclick = () => o.remove(); s.append(cl); o.append(s); document.body.append(o); cl.focus({ preventScroll: true });
}

/* scheda tattica di un combattente (Dossier interattivo G1.7) */
function sheet(id, live, ctx) {
  ctx = ctx || (live ? 'live' : 'cat'); const panel = ctx === 'cat' || ctx === 'rec'; { const pv = document.querySelector('.ov.dp'); if (pv) pv.remove(); }
  const r = S.rec[id], k = C.KIT[id], dx = C.DOSS[id] || {}, o = $('div', panel ? 'ov dp' : 'ov'), s = $('div', 'sheet'); const closeP = () => { o.remove(); document.body.classList.remove('dp-open'); if (S.dp && S.dp.o === o) S.dp = null; }; o.onclick = (e) => { if (e.target === o) closeP(); }; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', panel && wide() ? 'false' : 'true'); o.setAttribute('aria-label', 'Dossier tattico di ' + r.name);
  const top = $('div', 'dtop'); const im = $('img'); im.src = portUrl(id); im.alt = ''; im.width = 72; im.height = 72; const hd = $('div'); hd.append($('h3', null, r.name), $('div', 'sub', r.group + ' · ' + r.cls + ' · ' + r.clsName)); top.append(im, hd); s.append(top);
  { const pi = TP ? TP.info(id) : { sorgente: null }; const pr0 = $('div', 'chips'); const lab = $('span', 'pill', 'Ritratto: ' + (pi.sorgente === 'propria' ? 'proprio (privato)' : pi.sorgente === 'atlante' ? 'dall’Atlante (privato)' : 'mancante — manichino')); lab.id = 'ptstate'; const pb = $('button', 'chip', pi.sorgente === 'propria' ? 'Sostituisci ritratto' : 'Aggiungi ritratto'); pb.type = 'button'; pb.onclick = () => openPortraits(id, () => { im.src = portUrl(id); const q = TP.info(id); lab.textContent = 'Ritratto: ' + (q.sorgente === 'propria' ? 'proprio (privato)' : q.sorgente === 'atlante' ? 'dall’Atlante (privato)' : 'mancante — manichino'); }); pr0.append(lab, pb); s.append(pr0); }
  /* AT1.3: collegamento al dossier dell'Atlante (SEPARATO dal ritratto): sempre disponibile per tutti i 120; per forme e mantelli dichiara la scheda a cui rimanda */
  { const pi = TP ? TP.info(id) : null; if (pi && pi.dossier_id) { const dr = $('div', 'chips'); const rel = pi.dossier_rel === 'identita' ? 'Dossier' : 'Dossier del personaggio di base'; const da = $('a', 'chip', rel + ' nell’Atlante: ' + (pi.dossier_nome || pi.dossier_id).replace(/ \(Earth-616\)$/, '')); da.id = 'dossier-atlante'; da.href = '../../../index.html#atl=' + encodeURIComponent(pi.dossier_id); da.title = 'Apre la scheda nell’Atlante. La partita in corso resta salvata.'; dr.append(da); s.append(dr); if (pi.dossier_rel !== 'identita') s.append($('p', 'note', 'Questa carta è una forma o un mantello: il dossier mostra il personaggio di base e non descrive questa forma. Il ritratto resta sempre quello proprio della carta.')); } }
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
  const sy = $('div'); C.SYN.forEach((x) => { if (x.ids.indexOf(id) >= 0) { const p = x.ids.find((y) => y !== id); const b = $('button', 'pill lk', x.n + ' · con ' + (S.rec[p] ? S.rec[p].name : p)); b.type = 'button'; b.title = x.d; b.onclick = () => { sheet(p, live, ctx); }; sy.append(b); } });
  s.append($('h4', null, 'Sinergie narrative'), sy.children.length ? sy : $('p', null, 'Nessuna sinergia narrativa dichiarata.'));
  C.SYN.forEach((x) => { if (x.ids.indexOf(id) >= 0 && x.doc) { const p = x.ids.find((y) => y !== id); s.append($('p', 'note', 'Con ' + (S.rec[p] ? S.rec[p].name : p) + ': legame documentato nel registro dell’Atlante (' + String(x.doc.tipo).replace(/_/g, ' ') + ', fonte: ' + x.doc.fonte + '). L’effetto in gioco è dichiarato nel testo della sinergia.')); } });
  if (S.db && S.db.stats.f[id]) { const g = S.db.stats.f[id]; s.append($('p', 'note', 'Nelle tue partite: ' + g[0] + ' schierato, ' + g[1] + ' vinte.')); }
  const row = $('div', 'chips dact');
  let upd = () => {}; const msg = $('p', 'note dwhy'); msg.setAttribute('role', 'status');
  if (ctx === 'cat') {
    const ad = $('button', 'btn'); ad.type = 'button'; ad.id = 'dadd';
    upd = () => { const inT = S.team.indexOf(id) >= 0, w = inT ? null : UX.why(S.ids, S.rec, S.team, id), c = C.costOf(r), bu = UX.budget(S.ids, S.rec, S.team);
      ad.textContent = inT ? 'Rimuovi dalla squadra' : 'Aggiungi alla squadra'; ad.disabled = S.cupOn || (!inT && !!w); ad.classList.toggle('sec', inT);
      msg.textContent = S.cupOn ? 'Coppa in corso: la squadra è fissata.' : inT ? 'In squadra · costo ' + c + ' · budget residuo ' + bu.rem + '/' + C.BUDGET + '.' : w ? 'Non acquistabile: ' + w.long : 'Costo ' + c + ' · dopo averlo scelto restano ' + (bu.rem - c) + ' crediti.'; };
    ad.onclick = () => { toggleTeam(id); upd(); }; row.append(ad);
  } else if (ctx === 'rec' && S.R) {
    const rb = $('button', 'btn'); rb.type = 'button'; rb.id = 'dadd';
    upd = () => { const my = S.R && RC.mover(S.R) === 0 && !RC.done(S.R) && !S.busy, w = S.R ? RC.why(S.R, S.rec, 0, id) : 'non è più in offerta'; rb.textContent = 'Recluta · costo ' + C.costOf(r); rb.disabled = !my || !!w; msg.textContent = !my ? 'Attendi il tuo turno.' : w ? 'Non scegliibile: ' + w + '.' : 'Budget residuo ' + S.R.b[0] + ' → ' + (S.R.b[0] - C.costOf(r)) + ' dopo la scelta.'; };
    rb.onclick = () => { closeP(); humanPick(id); }; row.append(rb);
  }
  const cl = $('button', 'btn sec', 'Chiudi'); cl.type = 'button'; cl.onclick = closeP; row.append(cl); s.append(msg, row);
  if (panel) {
    const lst = ctx === 'rec' ? (S.R ? S.R.market.slice() : []) : poolList(), n = lst.length, ix = lst.indexOf(id);
    const nav = $('div', 'dnav'); const mk = (d, t, lab) => { const b = $('button', 'dn', t); b.type = 'button'; b.setAttribute('aria-label', lab); b.disabled = n < 2 || ix < 0; b.onclick = () => sheet(lst[(ix + d + n) % n], live, ctx); return b; };
    const pos = $('span', 'dpos', ix >= 0 ? (ix + 1) + ' / ' + n : ''); const x = $('button', 'dn dx', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Chiudi il dossier'); x.onclick = closeP;
    nav.append(mk(-1, '‹', 'Combattente precedente'), pos, mk(1, '›', 'Combattente successivo'), x); s.insertBefore(nav, s.firstChild);
    S.dp = { o, id, upd }; upd(); if (wide()) document.body.classList.add('dp-open');
  }
  o.append(s); document.body.append(o); cl.focus({ preventScroll: true });
  o.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeP(); });
}

/* ================= DRAFT TATTICO: reclutamento alternato ================= */
function startRecruit() {
  S.pendingSave = false; S.wd = {};
  S.seed = newSeed(); S.rng = mkRng(S.seed, 0); S.cupOn = false; S.team = []; S.cpuIds = []; S.cpuOrd = []; S.order = []; S.log = []; S.kinds = []; S.duels = 0; S.M = null; S.recorded = false; S.cupMsg = null;
  S.R = RC.start(S.ids, S.rec, S.seed, S.lvl); remember(); snap('recruit'); renderRecruit();
}
function renderRecruit() {
  S.screen = 'recruit'; const R = S.R, my = RC.mover(R) === 0 && !RC.done(R);
  const w = shell('Draft tattico', 'Reclutamento · ' + (RC.done(R) ? 'completato' : 'scelta ' + (R.turn + 1) + ' di 6') + ' · CPU ' + LVL[S.lvl], null, true);
  /* barra fissa: ordine delle scelte, la tua squadra e quella CPU, budget residuo e posti liberi */
  const head = $('div', 'stk rec rhead'); const seq = $('div', 'rseq'); seq.setAttribute('role', 'img'); seq.setAttribute('aria-label', 'Ordine delle scelte: ' + RC.SEQ.map((s, i) => (s === 0 ? 'tu' : 'CPU') + (i === R.turn ? ' (ora)' : '')).join(', '));
  RC.SEQ.forEach((s, i) => seq.append($('i', (s === 0 ? 'me' : 'foe') + (i < R.turn ? ' dn' : i === R.turn ? ' cur' : ''), s === 0 ? 'Tu' : 'CPU')));
  const side = (lab, ids, b, cls) => { const d = $('div', 'rside ' + cls), left = 3 - ids.length; const t = $('span', 'sq-t'); t.append(document.createTextNode(lab + ' · residuo '), $('b', null, String(b)), document.createTextNode('/' + C.BUDGET + ' · '), $('b', null, left ? left + (left === 1 ? ' posto' : ' posti') : 'completa')); d.append(t, slotsBar(ids, b, (id) => sheet(id, true, 'rec'), null)); return d; };
  const mt = $('div', 'meter'), mi = $('i'); mi.style.width = Math.min(100, 100 * (C.BUDGET - R.b[0]) / C.BUDGET) + '%'; mt.append(mi); mt.setAttribute('role', 'img'); mt.setAttribute('aria-label', 'Tuo budget impiegato ' + (C.BUDGET - R.b[0]) + ' su ' + C.BUDGET);
  head.append(seq, side('Tu', R.me, R.b[0], 'me'), mt, side('CPU', R.cpu, R.b[1], 'foe')); w.append(head);
  const mk = $('section', 'panel rmarket'); mk.setAttribute('aria-label', 'Mercato delle offerte');
  const last = R.hist[R.hist.length - 1];
  mk.append($('p', 'lbl', (RC.done(R) ? 'Reclutamento concluso' : my ? 'Tocca a te: scegli un’offerta' : 'La CPU sta scegliendo…') + (last ? ' · ' + (last.s === 0 ? 'hai preso ' : 'la CPU ha preso ') + S.rec[last.id].name : '')));
  if (!RC.done(R)) {
    const leftAfter = Math.max(0, 2 - R.me.length);
    mk.append($('p', 'note', (my ? 'Per questa scelta al massimo ' + (R.b[0] - R.minc * leftAfter) + ' · ' : '') + 'la prima offerta scade a ogni scelta.'));
    const opts = my ? RC.options(R, S.rec, 0) : []; let rec = null, rv = -1e9; opts.forEach((id) => { const v = RC.rate(R, S.rec, 0, id, 'agente'); if (v > rv) { rv = v; rec = id; } });
    const grid = $('div', 'pool rpool'); grid.dataset.v = S.view;
    R.market.forEach((id, i) => {
      const r = S.rec[id], wr = $('div', 'pw'), b = $('button', 'pc'); b.type = 'button'; b.dataset.id = id; const why = RC.why(R, S.rec, 0, id), hn = UX.hint(S.rec, R.me, id); b.disabled = !my || !!why;
      b.setAttribute('aria-label', r.name + ', costo ' + C.costOf(r) + (i === 0 ? ', in scadenza' : '') + (my && why ? ', non scegliibile: ' + why : '') + (hn.syn.length ? ', ' + hn.syn[0] : ''));
      if (why) b.title = why; wr.classList.toggle('nb', !!why);
      b.append(miniCard(r), rowView(r), $('span', 'cost', String(C.costOf(r)))); if (i === 0) b.append($('span', 'exp', 'In scadenza'));
      b.onclick = () => humanPick(id); const d = $('button', 'dsr', 'Dossier'); d.type = 'button'; d.setAttribute('aria-label', 'Dossier tattico di ' + r.name); d.onclick = () => sheet(id, true, 'rec');
      wr.append(b, d); const tg = $('div', 'tags'); if (my && id === rec) tg.append($('span', 'tg gold', 'Consigliato')); hn.syn.slice(0, 1).forEach((t) => tg.append($('span', 'tg syn', 'Sinergia: ' + t))); if (hn.role && !hn.syn.length) tg.append($('span', 'tg', 'Ruolo nuovo')); if (tg.children.length) wr.append(tg);
      if (my && why) wr.append($('small', 'why1', why)); grid.append(wr);
    });
    const vw = $('div', 'pview'); [['list', 'Elenco'], ['cards', 'Schede']].forEach(([v, t]) => { const x = $('button', 'chip', t); x.type = 'button'; x.setAttribute('aria-pressed', String(S.view === v)); x.onclick = () => { S.view = v; uxSet({ view: v }); grid.dataset.v = v; vw.querySelectorAll('button').forEach((y) => y.setAttribute('aria-pressed', String(y === x))); }; vw.append(x); });
    mk.append(vw, grid); watchPortraits(grid);
  } else {
    const info = [C.teamInfo(R.me, S.rec), C.teamInfo(R.cpu, S.rec)];
    mk.append($('p', 'note', 'Tu: costo ' + info[0].cost + '/' + C.BUDGET + (info[0].syn.length ? ' · sinergie: ' + info[0].syn.map((x) => x.n).join(', ') : '') + (info[0].comp ? ' · Squadra completa' : '') + '. CPU: costo ' + info[1].cost + '/' + C.BUDGET + (info[1].syn.length ? ' · sinergie: ' + info[1].syn.map((x) => x.n).join(', ') : '') + (info[1].comp ? ' · Squadra completa' : '') + '.'));
    const go = $('button', 'btn', 'Schiera i combattenti'); go.type = 'button'; go.onclick = () => { S.team = R.me.slice(); S.cpuIds = R.cpu.slice(); renderOrder(); }; mk.append(go); go.focus({ preventScroll: true });
  }
  w.append(mk);
  if (R.hist.length) { const hl = $('details', 'panel more'); hl.append($('summary', null, 'Scelte fatte (' + R.hist.length + ')')); const ul = $('ul', 'rlog'); R.hist.forEach((h) => ul.append($('li', h.s === 0 ? 'me' : 'foe', h.n + '. ' + (h.s === 0 ? 'Tu' : 'CPU') + ': ' + S.rec[h.id].name + ' (costo ' + h.c + ')'))); hl.append(ul); w.append(hl); }
  if (RC.done(R)) { S.team = R.me.slice(); S.cpuIds = R.cpu.slice(); sr('Reclutamento concluso.'); } else if (!my) recruitCpu();
  if (S.dp && S.dp.upd) { if (document.contains(S.dp.o)) S.dp.upd(); else S.dp = null; }
}
async function recruitCpu() {
  if (S.busy) return; S.busy = true; const R0 = S.R; await sleep(800);
  if (S.R !== R0 || S.screen !== 'recruit') { S.busy = false; return; }
  const id = RC.cpuPick(S.R, S.rec, S.lvl, 1); S.R = RC.pick(S.R, S.rec, 1, id); sr('La CPU ha reclutato ' + S.rec[id].name + '.'); snap('recruit'); S.busy = false; renderRecruit();
}
function humanPick(id) {
  if (S.busy || !S.R || RC.mover(S.R) !== 0) return; let n; try { n = RC.pick(S.R, S.rec, 0, id); } catch (e) { sr('Scelta non valida: ' + e.message); return; }
  S.R = n; sr('Hai reclutato ' + S.rec[id].name + '.'); snap('recruit'); renderRecruit();
}

/* ================= TUTORIAL INTERATTIVO (facoltativo, G1.11) ================= */
const TUT = {
  pick: ['1/5', 'Scegli la squadra', 'Tocca tre combattenti. In alto vedi sempre budget residuo e posti liberi; le schede spente non sono acquistabili e dicono perché. «Auto» completa la squadra al posto tuo.', '.stk', 't'],
  confirm: ['2/5', 'Conferma', 'Squadra pronta: sinergie e ruoli diversi danno bonus. Tocca «Conferma squadra».', '#go', 't'],
  order: ['3/5', 'Ordine di ingresso', 'Tocca i tuoi tre combattenti nell’ordine in cui scenderanno in campo, poi avvia lo scontro. Chi vince il duello resta in campo.', '.ord', 'b'],
  act: ['4/5', 'Il primo round', 'Barra rossa = PV, rombi = Energia. Scegli un’azione: vedrai costi e rischi prima di confermare. Per cominciare prova l’Assalto.', '.acts', 't'],
  sum: ['5/5', 'Cosa è successo', 'Qui trovi il riepilogo del round, lato per lato: danni, cure, Scudi e stati. La Guardia riduce il danno e dà +1 Energia; la Speciale costa Energia. Ora gioca liberamente.', '.rsum', 't', 'Avanti'],
  end: ['Fine', 'Tutorial concluso', 'Questa partita non è stata registrata nelle statistiche. Quando vuoi, gioca una partita vera dalle modalità.', null, 'b', 'Torna alle modalità']
};
function startTutorial() {
  S.tut = {}; S.gm = 'libero'; S.team = []; S.scn = 'asgard'; S.lvl = 'recluta'; S.mode = 'assistita'; S.opt = { free: true, en: 'persist', rounds: 4 }; S.cupOn = false; S.R = null; S.tab = 'cat'; S.sqMsg = ''; url('libero'); renderSetup();
}
function tutEnd(skip) { S.tut = null; uxSet({ tut: skip ? 'skip' : 'done' }); tutSync(); document.querySelectorAll('.coach-hl').forEach((n) => n.classList.remove('coach-hl')); }
function tutSync() {
  const old = document.getElementById('coach'), T = S.tut; document.querySelectorAll('.coach-hl').forEach((n) => n.classList.remove('coach-hl'));
  if (!T) { if (old) old.remove(); return; }
  let key = null;
  if (S.screen === 'setup') key = S.team.length < 3 ? 'pick' : 'confirm'; else if (S.screen === 'order') key = 'order';
  else if (S.screen === 'battle') key = !T.acted ? 'act' : T.rd && !T.sum ? 'sum' : null; else if (S.screen === 'result') key = 'end';
  if (!key) { if (old) old.remove(); return; }
  const d = TUT[key], c = old || $('aside', 'coach'); clear(c); c.id = 'coach'; c.dataset.p = d[4]; c.setAttribute('role', 'region'); c.setAttribute('aria-label', 'Tutorial'); c.setAttribute('aria-live', 'polite');
  c.append($('small', null, d[0]), $('b', null, d[1]), $('p', null, d[2]));
  const r = $('div', 'cbt'); if (d[5]) { const a = $('button', 'btn', d[5]); a.type = 'button'; a.onclick = () => { if (key === 'end') { tutEnd(false); renderHub(); } else { T.sum = true; tutSync(); } }; r.append(a); }
  if (key !== 'end') { const x = $('button', 'chip', 'Salta il tutorial'); x.type = 'button'; x.id = 'tutskip'; x.onclick = () => tutEnd(true); r.append(x); }
  c.append(r); if (!old) document.body.append(c); const tg = d[3] && document.querySelector(d[3]); if (tg) tg.classList.add('coach-hl');
}

/* ================= SIMULATORE ================= */
function renderSim() {
  S.screen = 'sim'; const w = shell('Simulatore', 'CPU contro CPU · nessun salvataggio · nessun XP');
  const sim = S.sim || (S.sim = { a: (S.db.last && S.db.last.team.filter(known).length === 3 ? S.db.last.team.filter(known) : []), b: [], scn: 'all', la: 'agente', lb: 'agente', n: 50, rounds: 6, res: null, run: false });
  const rnd = C.rng(newSeed()); const randTeam = () => C.randomTeam(S.ids, S.rec, C.BUDGET, rnd);
  if (sim.a.length !== 3) sim.a = randTeam(); if (sim.b.length !== 3) sim.b = randTeam();
  const side = (key, title) => {
    const p = $('div', 'panel'); p.append($('p', 'lbl', title)); const sel = $('div', 'simsel');
    for (let i = 0; i < 3; i++) { const l = $('label', 'psel'); l.append($('span', null, 'Slot ' + (i + 1))); const e = $('select'); e.dataset.k = key + i; e.disabled = sim.run; S.ids.slice().sort((x, y) => S.rec[x].name.localeCompare(S.rec[y].name, 'it')).forEach((id) => { const o = $('option', null, S.rec[id].name + ' · costo ' + C.costOf(S.rec[id])); o.value = id; e.append(o); }); e.value = sim[key][i]; e.addEventListener('change', () => { sim[key][i] = e.value; sim.res = null; renderSim(); }); l.append(e); sel.append(l); }
    const info = C.teamInfo(sim[key], S.rec); const bad = new Set(sim[key]).size < 3 ? 'Combattente ripetuto.' : info.cost > C.BUDGET ? 'Costo ' + info.cost + ' oltre il budget ' + C.BUDGET + '.' : info.dup ? 'Due versioni dello stesso personaggio nella stessa squadra.' : '';
    sim[key + 'ok'] = !bad; p.append(sel, $('p', 'note' + (bad ? ' warn' : ''), bad || 'Costo ' + info.cost + '/' + C.BUDGET + (info.syn.length ? ' · sinergie: ' + info.syn.map((x) => x.n).join(', ') : '') + (info.comp ? ' · Squadra completa' : '')));
    const r = $('button', 'chip', 'Squadra casuale'); r.type = 'button'; r.disabled = sim.run; r.onclick = () => { sim[key] = randTeam(); sim.res = null; renderSim(); }; p.append(r); return p;
  };
  const g = $('div', 'simg'); g.append(side('a', 'Squadra A'), side('b', 'Squadra B')); w.append(g);
  const cf = $('div', 'panel'); cf.append($('p', 'lbl', 'Impostazioni'));
  cf.append($('p', 'sub', 'Scenario'), chipRow([['all', 'Tutti e 4']].concat(Object.keys(C.SCN).map((k) => [k, C.SCN[k].n])), sim.scn, (v) => { sim.scn = v; sim.res = null; renderSim(); }, sim.run));
  cf.append($('p', 'sub', 'Livello CPU di A'), chipRow(Object.keys(LVL).map((k) => [k, LVL[k]]), sim.la, (v) => { sim.la = v; sim.res = null; renderSim(); }, sim.run), $('p', 'sub', 'Livello CPU di B'), chipRow(Object.keys(LVL).map((k) => [k, LVL[k]]), sim.lb, (v) => { sim.lb = v; sim.res = null; renderSim(); }, sim.run));
  cf.append($('p', 'sub', 'Numero di partite'), chipRow([[20, '20'], [50, '50'], [100, '100']], sim.n, (v) => { sim.n = v; sim.res = null; renderSim(); }, sim.run), $('p', 'sub', 'Durata dei duelli'), chipRow([[4, '4 round'], [6, '6 round']], sim.rounds, (v) => { sim.rounds = v; sim.res = null; renderSim(); }, sim.run));
  cf.append($('p', 'note', 'Ogni partita è un incontro completo 3 contro 3 (sostituzione fissa, Energia che si conserva). Le due CPU non conoscono la scelta avversaria. Il livello Recluta è il più rapido; Agente e Stratega calcolano di più e richiedono più tempo.')); w.append(cf);
  const act = $('div', 'chips'); const go = $('button', 'btn', sim.run ? 'Simulazione in corso…' : 'Avvia la simulazione'); go.type = 'button'; go.id = 'simgo'; go.disabled = sim.run || !sim.aok || !sim.bok; go.onclick = () => runSim(sim); act.append(go);
  if (sim.run) { const st = $('button', 'btn sec', 'Interrompi'); st.type = 'button'; st.id = 'simstop'; st.onclick = () => { sim.stop = true; }; act.append(st); } w.append(act);
  const out = $('div', 'panel simout'); out.id = 'simout'; out.setAttribute('aria-live', 'polite'); w.append(out); paintSim(sim, out);
}
function paintSim(sim, out) {
  clear(out); const r = sim.res; if (!r) { out.append($('p', 'note', 'I risultati compaiono qui. Nulla viene salvato: la simulazione serve solo a confrontare due squadre.')); return; }
  const t = r.t, pc = (x) => (t.n ? Math.round(1000 * x / t.n) / 10 : 0) + '%';
  out.append($('p', 'lbl', 'Risultati' + (r.partial ? ' (interrotti)' : '') + ' · ' + t.n + ' partite'));
  const bars = $('div', 'sbar'); [['A', t.a, 'a'], ['Pari', t.d, 'd'], ['B', t.b, 'b']].forEach(([l, v, c]) => { const s = $('span', c); s.style.flex = String(Math.max(v, 0.0001)); s.textContent = l + ' ' + pc(v); bars.append(s); }); bars.setAttribute('role', 'img'); bars.setAttribute('aria-label', 'Vittorie A ' + pc(t.a) + ', pareggi ' + pc(t.d) + ', vittorie B ' + pc(t.b)); out.append(bars);
  if (t.n) out.append($('p', 'note', 'Vittorie A ' + t.a + ' · B ' + t.b + ' · pareggi ' + t.d + ' · danni medi per partita: A ' + Math.round(t.dmgA / t.n) + ', B ' + Math.round(t.dmgB / t.n) + ' · durata della simulazione ' + (r.ms / 1000).toFixed(1) + ' s.'));
  const tw = $('div', 'tblw'), tb = $('table', 'tbl'); const th = $('tr'); ['Combattente', 'Squadra', 'Partite', 'Danni per partita', 'KO per partita'].forEach((h) => th.append($('th', null, h))); tb.append(th);
  Object.keys(t.f).sort((x, y) => t.f[y].dealt / t.f[y].g - t.f[x].dealt / t.f[x].g).forEach((id) => { const f = t.f[id], tr = $('tr', f.s === 0 ? 'me' : 'foe'); [S.rec[id] ? S.rec[id].name : id, f.s === 0 ? 'A' : 'B', f.g, Math.round(f.dealt / f.g), (f.kos / f.g).toFixed(2)].forEach((v) => tr.append($('td', null, String(v)))); tb.append(tr); });
  tw.append(tb); out.append(tw, $('p', 'note', 'Statistiche calcolate dalle sole partite di questa simulazione; nulla viene salvato.'));
}
async function runSim(sim) {
  if (sim.run) return; sim.run = true; sim.stop = false; const t0 = Date.now(), t = RC.tally(), rnd = C.rng(newSeed()), scs = sim.scn === 'all' ? Object.keys(C.SCN) : [sim.scn]; sim.res = { t, ms: 0, partial: false }; renderSim();
  for (let i = 0; i < sim.n && !sim.stop; i++) {
    const r = RC.duel(S.rec, sim.a, sim.b, scs[i % scs.length], sim.la, sim.lb, rnd, { rounds: sim.rounds }); RC.add(t, r);
    if (i % 2 === 1 || i === sim.n - 1) { sim.res.ms = Date.now() - t0; const go = document.getElementById('simgo'); if (go) go.textContent = 'Simulazione ' + t.n + '/' + sim.n + '…'; await new Promise((q) => setTimeout(q, 0)); }
  }
  sim.run = false; sim.res.ms = Date.now() - t0; sim.res.partial = !!sim.stop; sim.stop = false; if (S.screen === 'sim') { renderSim(); sr('Simulazione conclusa: ' + t.n + ' partite.'); }
}


/* ================= CPU: scelta della squadra ================= */
function cpuTeam() {
  /* G1.6.2: scelta a costo LIMITATO (indipendente dal numero di combattenti): vedi C.cpuPickTeam. Solo lo Stratega conosce la tua squadra. */
  const r = C.cpuPickTeam(S.ids, S.rec, S.scn, S.lvl, S.rng, S.lvl === 'stratega' ? { refs: S.team } : {}); S.pickStats = r.stats; return r.ids;
}
function pickCpu() {
  S.seed = newSeed(); S.rng = mkRng(S.seed, 0); S.log = []; S.kinds = []; S.duels = 0; S.M = null; S.R = null; S.recorded = false; S.cupMsg = null; S.cpuOrd = []; S.order = [];
  const w = shell(GMN[S.gm] || 'Scontro tattico', 'La CPU sta scegliendo la squadra…'); w.append($('div', 'panel', 'Analisi dei combattenti disponibili…'));
  setTimeout(() => { S.cpuIds = cpuTeam(); renderOrder(); }, 30);
}

/* ================= ORDINE DI SCHIERAMENTO ================= */
function renderOrder() {
  S.screen = 'order'; S.busy = false;
  const w = shell('Ordine di schieramento', 'Il primo combattente sfida il primo avversario; chi vince resta.');
  const oi = C.teamInfo(S.cpuIds, S.rec); const op = $('div', 'panel'); op.append($('p', 'lbl', 'Squadra avversaria (' + LVL[S.lvl] + ') — l’ordine è segreto'));
  const ot = $('div', 'oppt'); S.cpuIds.forEach((id) => { const u = $('div', 'u'); u.append(miniCard(S.rec[id])); ot.append(u); }); op.append(ot);
  const sy = $('p', 'note', oi.syn.length || oi.comp ? 'Sinergie avversarie: ' + oi.syn.map((x) => x.n).concat(oi.comp ? ['Squadra completa'] : []).join(', ') : 'Nessuna sinergia avversaria.'); op.append(sy);
  const mp = $('div', 'panel'); mp.append($('p', 'lbl', 'Tocca i tuoi combattenti nell’ordine in cui scenderanno in campo'));
  const od = $('div', 'ord'); S.order = [];
  const paint = () => { clear(od); S.team.forEach((id, i) => { const b = $('button', 'o'); b.type = 'button'; b.append(miniCard(S.rec[id])); const p = S.order.indexOf(i); if (p >= 0) b.append($('span', 'n', String(p + 1))); b.onclick = () => { const q = S.order.indexOf(i); if (q >= 0) S.order.splice(q); else S.order.push(i); paint(); go.disabled = S.order.length !== 3; }; od.append(b); }); };
  const go = $('button', 'btn', 'Inizia lo scontro'); go.type = 'button'; go.disabled = true; go.onclick = startMatch;
  const sc = $('p', 'note', C.SCN[S.scn].n + ': ' + C.SCN[S.scn].d);
  paint(); mp.append(od, sc); watchPortraits(od); watchPortraits(ot);
  const g = $('div', 'setup order'); const l = $('div'); l.style.display = 'grid'; l.style.gap = '12px'; l.append(mp); const r = $('div'); r.style.display = 'grid'; r.style.gap = '12px'; r.append(op, go); g.append(l, r); w.append(g);
  snap('order');
}
function startMatch() {
  S.pendingSave = false; S.wd = {};
  const mine = S.order.map((i) => S.team[i]);
  const ord = C.cpuOrder(S.cpuIds, S.team, S.rec, S.scn, S.lvl, S.rng); S.cpuOrd = ord.map((i) => S.cpuIds[i]);
  S.M = C.newMatch(mine, S.cpuOrd, S.rec, S.scn, { free: !!S.opt.free, en: S.opt.en, rounds: S.opt.rounds }); S.duels = 0; S.log = []; S.kinds = []; S.recorded = false; S.cupMsg = null; if (S.gm !== 'draft') remember(); C.advance(S.M); renderBattle();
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
function renderBattle(resumed) {
  const M = S.M, w = shell(GMN[S.gm] || 'Scontro tattico', C.SCN[S.scn].n + ' · CPU ' + LVL[S.lvl]); S.w = w; S.screen = 'battle'; if (!S.log) S.log = [];
  const bt = $('div', 'bt'); bt.append(teamBar(0), centerBar(), teamBar(1));
  const ar = $('div', 'arena scn-' + S.scn); ar.style.setProperty('--bgimg', 'url(' + IMG + SCNBG[S.scn] + '.webp)'); ar.setAttribute('role', 'group'); ar.setAttribute('aria-label', 'Arena: ' + C.SCN[S.scn].n);
  const bg = $('div', 'abg'); const mo = $('div', 'amo'); ar.append(bg, mo, buildSide(0), $('div', 'vs', 'VS'), buildSide(1)); arenaDust(ar);
  const scn = $('div', 'scn'); scn.append($('b', null, C.SCN[S.scn].n + ' — '), document.createTextNode(C.SCN[S.scn].d));
  const lw = $('section', 'logw'); lw.setAttribute('aria-label', 'Registro dello scontro');
  const lh = $('div', 'logh'), lt = $('b', null, 'Cronaca'), lb = $('button', 'link', 'Registro completo ▾'); lb.type = 'button'; lb.setAttribute('aria-expanded', 'false'); lh.append(lt, lb);
  const lg = $('div', 'logb'); lg.setAttribute('role', 'log'); lg.setAttribute('aria-live', 'off'); lw.append(lh, lg);
  lb.onclick = () => { const ex = lw.classList.toggle('open'); lb.setAttribute('aria-expanded', String(ex)); lb.textContent = ex ? 'Riduci ▴' : 'Registro completo ▾'; paintLog(); lg.scrollTop = lg.scrollHeight; };
  const ac = $('div', 'acts'); ac.setAttribute('role', 'group'); ac.setAttribute('aria-label', 'Le tue azioni'); const hint = $('div', 'hint'); const pv = $('div', 'prev'); pv.hidden = true;
  const rs = $('section', 'rsum'); rs.setAttribute('aria-label', 'Cosa è successo nel round'); rs.setAttribute('aria-live', 'polite'); rs.append($('p', 'rs0', resumed ? 'Partita ripresa: scegli la tua azione.' : 'Scegli la tua azione: vedrai costi, effetti e rischi prima di confermare.'));
  scn.tabIndex = 0; scn.setAttribute('role', 'button'); scn.setAttribute('aria-expanded', 'false'); scn.onclick = () => { const x = scn.classList.toggle('open'); scn.setAttribute('aria-expanded', String(x)); };
  w.append(bt, ar, rs, ac, hint, scn, lw); document.body.append(pv);
  S.ui = { bt, ar, lg, lw, ac, hint, scn, pv, rs, rnd: bt.querySelector('.cb') };
  S.disp = [C.cur(M, 0).pv, C.cur(M, 1).pv]; S.cur = [M.teams[0].cur, M.teams[1].cur];
  if (!resumed) logPush({ s: 2, text: 'Duello ' + (S.duels + 1) + ': ' + C.cur(M, 0).name + ' contro ' + C.cur(M, 1).name, hd: 1 }); paintLog(); sync(); if (!resumed || !M.duel.done) buildActions(); else { clear(S.ui.ac); S.ui.hint.textContent = ''; } if (!resumed) snap('duel'); watchPortraits(w); if (!resumed) vsIntro(); sr('Duello ' + (S.duels + 1) + ': ' + C.cur(M, 0).name + ' contro ' + C.cur(M, 1).name);
}
function teamBar(s) {
  const d = $('div', 'tb tb' + s); d.setAttribute('aria-label', s === 0 ? 'La tua squadra' : 'Squadra CPU'); S.tbs = S.tbs || [];
  S.M.teams[s].fs.forEach((f, i) => { const c = $('div', 'tm'); const im = $('img'); im.src = portUrl(f.id); im.alt = ''; im.width = 34; im.height = 34; const b = $('i'), bi = $('u'); b.append(bi); c.append(im, b, $('span', null, f.name.split(' ')[0])); c.dataset.i = i; d.append(c); });
  return d;
}
function centerBar() { const c = $('div', 'cb'); c.setAttribute('aria-label', 'Round'); return c; }
function buildSide(s) {
  const f = C.cur(S.M, s), r = S.rec[f.id], fp = $('div', 'fp'), cw = $('div', 'cardw'); const bt = $('button'); bt.type = 'button'; bt.style.cssText = 'all:unset;display:block;width:100%;cursor:pointer'; bt.setAttribute('aria-label', 'Dossier tattico di ' + r.name); bt.append(miniCard(r)); bt.onclick = () => sheet(f.id, true); cw.append(bt);
  const fx = $('div', 'fxl'); cw.append(fx); fp.append(cw);
  const hp = $('div', 'hpb'), gh = $('div', 'gh'), fl = $('div', 'fl'), sh = $('div', 'sh'); hp.append(gh, fl, sh); hp.setAttribute('role', 'progressbar'); hp.setAttribute('aria-valuemin', '0');
  const hn = $('div', 'hpn'), hv = $('span'), hs = $('span'); hn.append(hv, hs);
  const en = $('div', 'en'), sts = $('div', 'sts'), std = $('div', 'std'), spc = $('div', 'spc');
  sts.tabIndex = 0; sts.setAttribute('role', 'button'); sts.setAttribute('aria-label', 'Stati attivi: tocca per leggerne gli effetti'); sts.onclick = () => fp.classList.toggle('sx');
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
  const rn = S.ui.rnd; clear(rn); rn.append($('b', null, 'Round'), document.createTextNode(' ')); for (let i = 1; i <= C.maxR(S.M); i++) rn.append($('i', i < D.round || D.done && i <= D.round ? 'on' : i === D.round && !D.done ? 'cur' : '')); const MR = C.maxR(M); rn.append($('span', null, ' ' + Math.min(D.round, MR) + '/' + MR));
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
  const lg = S.ui.lg, open = S.ui.lw.classList.contains('open'); clear(lg); const L = open ? S.log : S.log.slice(-3);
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
  S.ui.hint.textContent = 'La CPU sta decidendo…'; if (S.tut) S.tut.acted = true; await sleep(220);
  const b = C.cpuAction(M, 1, S.lvl, S.rng);
  const rn = M.duel.round, spN = C.cur(M, 0).sp.n, r = C.resolve(M, a, b);
  if (r.rejected) { S.ui.hint.textContent = 'Azione non valida: ' + r.error; S.busy = false; buildActions(); return; }
  logPush({ s: 2, hd: 1, text: 'Round ' + rn + ' — tu: ' + C.AN[a] + ' · CPU: ' + C.AN[b] });
  /* G1.9: il round è già risolto nello stato (RNG incluso) → SALVATO PRIMA delle animazioni. Chiudere l'app durante l'animazione non perde il round né lo fa rigiocare. */
  const lines = r.events.map(evLine).filter(Boolean);
  let res = null, endTxt = null;
  if (r.done) { res = { winner: r.res.winner, ko: !!r.res.ko }; endTxt = duelCount(r); lines.push({ s: 2, text: endTxt }); }
  S.endMsg = endTxt; snap(r.done ? 'between' : 'duel', res, lines);
  await animate([a, b], r.events); S.disp = [Math.max(0, C.cur(M, 0).pv), Math.max(0, C.cur(M, 1).pv)]; sync(); paintRound(r, a, b, spN, rn);
  if (r.done) { await endDuel(r); S.busy = false; return; }
  buildActions(); S.busy = false;
}
/* ---- G1.11: riepilogo del round (cause → effetti, lato per lato) ---- */
function paintRound(r, a, b, spN, rn) {
  const rs = S.ui && S.ui.rs; if (!rs) return; clear(rs); const sd = UX.round(r.events), nmA = (x) => C.AN[x] + (x === 'speciale' ? ' · ' + spN : '');
  const h = $('p', 'rs-h'); h.append($('b', null, 'Round ' + rn), document.createTextNode(' · Tu: ' + nmA(a) + ' · CPU: ' + C.AN[b])); rs.append(h);
  const g = $('div', 'rs-g');
  [0, 1].forEach((s) => { const c = $('div', 'rs-c s' + s); c.append($('span', 'rs-w', s === 0 ? 'Tu' : 'CPU')); const ch = $('span', 'rs-ch'); (sd[s].length ? sd[s] : [{ k: 'none', text: 'nessun effetto' }]).forEach((x) => ch.append($('i', 'ef ' + x.k, x.text))); c.append(ch); g.append(c); });
  rs.append(g); if (r.done) rs.append($('p', 'rs-e', S.endMsg || '')); if (S.tut) { S.tut.rd = (S.tut.rd || 0) + 1; tutSync(); }
}
/* ---- effetti ---- */
function rect(el, ref) { const a = el.getBoundingClientRect(), b = ref.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 }; }

/* ---- G1.9: effetti originali per tipo di danno/abilità, presentazione del duello, tabellone ---- */
const FXOK = typeof window.TvaFx === 'object';
function fx(s, tag, kind, big) {
  if (!FXOK || RM || S.fast || !P[s] || !P[s].fx) return; let o; try { o = window.TvaFx.make(tag, kind, big); } catch (e) { return; }
  o.el.style.setProperty('--c', TAGC[tag] || '#ecd2a2'); P[s].fx.append(o.el); setTimeout(() => o.el.remove(), o.ms + 100);
}
function vsIntro() {
  if (RM || S.fast || !S.ui || !S.ui.ar) return; const a = C.cur(S.M, 0), b = C.cur(S.M, 1); const n = $('div', 'vsintro'); const w = $('div'); w.append($('b', null, 'VS'), $('small', null, a.name + ' · ' + b.name)); n.append(w); S.ui.ar.append(n); setTimeout(() => n.remove(), 1200);
}
function arenaDust(ar) { const d = $('div', 'dust'); for (let i = 0; i < 9; i++) { const e = $('i'); e.style.setProperty('--x', (6 + i * 11) + '%'); e.style.setProperty('--dl', (i * 1.1) + 's'); d.append(e); } ar.append(d); }
function duelBanner(res) {
  if (!S.ui || !S.ui.ar) return; S.ui.ar.querySelectorAll('.duelbn').forEach((x) => x.remove());
  const w = res.winner, n = $('div', 'duelbn ' + (w === 0 ? 'win' : w === 1 ? 'lose' : 'draw')); n.append($('b', null, w === 0 ? 'Duello vinto' : w === 1 ? 'Duello perso' : 'Doppio KO'), $('small', null, res.ko ? 'KO' : 'Vittoria ai punti')); S.ui.ar.append(n); setTimeout(() => n.remove(), 2300);
}
/* tabellone della Coppa: stato letto da S.db.cup {n,res,team,scn,lvl,seed}; nessuna scrittura */
function bracket(cup, endWin) {
  const wrap = $('div', 'brk'); wrap.setAttribute('role', 'group'); wrap.setAttribute('aria-label', 'Tabellone della Coppa Battleworld'); const rs = (cup && cup.res) || []; let cur = cup ? Math.min(2, cup.n) : -1;
  const SCNN = (i) => cup ? C.SCN[ST.cupScn({ scn: cup.scn, n: i })].n : '—';
  for (let i = 0; i < 3; i++) {
    const won = i < rs.length && rs[i] === 1; const lost = endWin === 'lost' && i === cur; const isCur = !!cup && i === cur && !lost && !(endWin === 'won' && i >= rs.length);
    const d = $('div', 'rd ' + (won || (endWin === 'won' && i === cur) ? 'won' : lost ? 'lost' : isCur ? 'cur' : 'todo')); d.append($('b', null, 'Incontro ' + (i + 1)), $('span', null, SCNN(i)), $('i', null, won || (endWin === 'won' && i === cur) ? 'Vinto' : lost ? 'Perso' : isCur ? 'In corso' : 'Da giocare'));
    wrap.append(d); if (i < 2) { const l = $('div', 'ln' + (won || (endWin === 'won' && i === cur) ? ' on' : '')); wrap.append(l); }
  }
  const champ = endWin === 'champ' || (cup && rs.length >= 3); const tr = $('div', 'tr' + (champ ? ' on' : '')); const ln = $('div', 'ln' + (champ ? ' on' : '')); wrap.insertBefore(ln, null); const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('viewBox', '0 0 24 24'); sv.setAttribute('aria-hidden', 'true'); const pth = document.createElementNS('http://www.w3.org/2000/svg', 'path'); pth.setAttribute('d', 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 13v4M8 20h8M10 17h4'); sv.append(pth); tr.append(sv, $('small', null, champ ? 'Campione' : 'Trofeo')); wrap.append(tr);
  return wrap;
}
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
function evLine(e) { const s = e.s; if (!e.text || e.t === 'end' || e.t === 'act') return null; return { s: s === 0 || s === 1 ? s : 2, text: (s === 0 ? 'Tu · ' : s === 1 ? 'CPU · ' : '') + e.text + (e.v && e.t !== 'dmg' ? ' (' + e.v + ')' : e.t === 'dmg' ? ' −' + e.v + ' PV' : ''), why: e.why }; }
/* conteggio del duello (una sola volta, PRIMA delle animazioni) e testo di chiusura */
function duelCount(r) {
  const M = S.M, F = [C.cur(M, 0), C.cur(M, 1)]; S.duels++; (S.kinds = S.kinds || []).push(r.res.ko ? 'ko' : 'punti');
  return r.res.winner < 0 ? 'Duello senza vincitori: entrambi fuori.' : (r.res.winner === 0 ? 'Hai vinto il duello! ' : 'Duello perso. ') + F[r.res.winner].name + ' resta in campo' + (r.res.ko ? ' (KO).' : ' (ai punti: più PV in percentuale, non è un KO).') + (r.res.winner >= 0 && !M.over ? ' Recupera il 20% dei PV mancanti.' : '');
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
    if (e.t === 'special' && e.fx === 'cast') { const nm = (e.text || '').replace(/^.* usa /, ''); toast(s, nm); banner(s, nm, col); burst(s, 'fxr', col); await projectile(s, 1 - s, col); fx(1 - s, e.tag, 'cast', true); }
    else if (e.t === 'dmg') { if (e.fx === 'haz') { floatText(s, '−' + e.v, 'sm', '#d9b36a'); } else { burst(s, 'fxf', col); fx(s, e.tag, 'hit', e.fx === 'special' || e.v >= P[s].f.pvMax * 0.25); if (e.fx === 'special') { burst(s, 'fxr', col); burst(s, 'fxa', col); } anim(s, e.v >= P[s].f.pvMax * 0.25 ? 'shkb' : 'shk', 550); floatText(s, '−' + e.v, '', col); } S.disp[s] = Math.max(0, S.disp[s] - e.v); P[s].fl.style.width = (100 * S.disp[s] / P[s].f.pvMax) + '%'; P[s].gh.style.width = P[s].fl.style.width; }
    else if (e.t === 'heal') { floatText(s, '+' + e.v, 'heal', '#ecd2a2'); burst(s, 'fxs'); fx(s, null, 'heal'); anim(s, 'glow', 800); S.disp[s] = Math.min(P[s].f.pvMax, S.disp[s] + e.v); P[s].fl.style.width = (100 * S.disp[s] / P[s].f.pvMax) + '%'; P[s].gh.style.width = P[s].fl.style.width; }
    else if (e.t === 'shield') { burst(s, 'fxs'); fx(s, null, 'shield'); if (e.v) floatText(s, '+' + e.v + ' Scudo', 'sm heal'); }
    else if (e.t === 'absorb') { burst(s, 'fxs'); fx(s, null, 'shield'); floatText(s, 'assorbe ' + e.v, 'sm heal'); }
    else if (e.t === 'miss') { P[s].cw.style.setProperty('--dx', (s === 0 ? -42 : 42) + 'px'); anim(s, 'dodge', 550); toast(s, 'Evitato!'); fx(s, null, 'miss'); }
    else if (e.t === 'status') { toast(s, C.ST[e.st] ? C.ST[e.st].n : 'Stato'); burst(s, 'fxr', '#a8324a'); fx(s, null, 'status'); }
    else if (e.t === 'note') { if (e.fx === 'dodgefail') toast(s, 'Schivata fallita'); else if (e.fx === 'cancel') toast(s, 'Recupero interrotto'); else { const t = (e.text || '').split(':')[1]; toast(s, (t || e.text || '').trim().slice(0, 30)); } }
    else if (e.t === 'en') { floatText(s, (e.v > 0 ? '+' : '') + e.v + ' En', 'sm', '#ddbb82'); }
    { const l = evLine(e); if (l) { logPush(l); paintLog(); } }
    const ms = e.t === 'dmg' || e.t === 'special' ? 520 : e.t === 'note' || e.t === 'status' ? 330 : 220; await sleep(ms);
  }
  ui.ar.querySelectorAll('.badge').forEach((x) => x.remove());
}
async function endDuel(r) {
  [0, 1].forEach((x) => { const c = P[x].cw.querySelector('.tc'); if (r.res.winner === x) c && c.classList.add('win'); else c && c.classList.add('lose'); });
  const msg = S.endMsg || ''; say([{ s: 2, text: msg }]); sr(msg); duelBanner(r.res); showEnd();
}
function showEnd() {
  const M = S.M, ac = S.ui.ac; clear(ac); S.ui.hint.textContent = ''; S.ui.pv.hidden = true;
  const b = $('button', 'btn', M.over ? 'Vedi l’esito' : 'Prossimo duello'); b.type = 'button'; b.style.gridColumn = '1 / -1'; b.onclick = () => { if (M.over) renderResult(); else nextDuel(); }; ac.append(b); b.focus({ preventScroll: true });
}
function nextDuel() {
  const M = S.M, rnd = S.rng; const need0 = C.needsPick(M, 0), need1 = C.needsPick(M, 1);
  const go = (p0) => { const p1 = need1 && M.opt.free ? C.cpuReplace(M, 1, S.lvl, rnd) : null; C.advance(M, p0, p1); S.disp = [0, 0]; clear(S.w); document.querySelectorAll('.prev').forEach((n) => n.remove()); renderBattle(); };
  if (!(need0 && M.opt.free)) { go(null); return; }
  const ac = S.ui.ac; clear(ac); S.ui.hint.textContent = 'Il tuo combattente è fuori: scegli chi entra. La CPU sceglie senza conoscere la tua scelta.';
  const wrap = $('div', 'chg'); wrap.style.gridColumn = '1 / -1'; wrap.append($('p', 'lbl', 'Scegli chi entra in campo'));
  const row = $('div', 'chr'); M.teams[0].fs.forEach((f, i) => { if (f.out || f.pv <= 0) return; const b = $('button', 'chb'); b.type = 'button'; const im = $('img'); im.src = portUrl(f.id); im.alt = ''; im.width = 44; im.height = 44; const t = $('span'); t.append($('b', null, f.name), $('small', null, r0(f.pv) + '/' + f.pvMax + ' PV · Energia ' + f.en + ' · ' + f.sp.n + (f.uses > 0 ? ' (' + f.uses + ')' : ' (esaurito)'))); b.append(im, t); b.onclick = () => go(i); row.append(b); });
  wrap.append(row); ac.append(wrap); const fb = row.querySelector('button'); if (fb) fb.focus({ preventScroll: true });
}
/* ================= ESITO ================= */
function renderResult() {
  document.querySelectorAll('.prev').forEach((n) => n.remove()); S.screen = 'result';
  const M = S.M, w = shell('Esito dello scontro', GMN[S.gm] + ' · ' + C.SCN[S.scn].n + ' · CPU ' + LVL[S.lvl]); const r = $('div', 'res');
  if (S.tut && !S.recorded) { S.recorded = true; S.cupMsg = 'Tutorial: questa partita non è stata registrata nelle statistiche.'; }
  const win = M.winner;
  const wv = win === 0 ? 1 : win === 1 ? -1 : 0, kd = S.kinds || [];
  /* identificativo stabile della partita: seme + conteggio RNG a fine partita + duelli (identico alla ripresa da «tra due duelli») */
  const rid = S.seed + ':' + (S.rng ? S.rng.count() : 0) + ':' + (S.kinds || []).length + ':' + S.gm;
  if (!S.recorded && ST.doneHas(localStorage, rid)) { S.recorded = true; S.cupMsg = 'Questo esito era già stato registrato: statistiche e Coppa non sono stati aggiornati una seconda volta.'; dropMp(); }
  if (!S.recorded) { S.recorded = true; let cupNote = null; 
    S.db = ST.record(S.db, { w: wv, scn: S.scn, lvl: S.lvl, team: S.team.slice(), cpu: S.cpuIds.slice(), duels: kd.length, ko: kd.filter((x) => x === 'ko').length, kind: S.cupOn ? 'cup' : 'match' });
    if (S.cupOn) { const st = ST.cupStep(S.db, wv); S.db = st.o; S.cupOn = !st.done && !!S.db.cup; cupNote = st.done ? (st.champion ? 'Campione della Coppa Battleworld! Tre vittorie consecutive.' : 'Coppa terminata: il percorso si ferma qui.') : 'Coppa: incontro superato. Prossimo scenario: ' + C.SCN[ST.cupScn(S.db.cup)].n + '.'; if (S.cupOn) S.scn = ST.cupScn(S.db.cup); }
    S.cupMsg = cupNote; const saved = persist();
    if (saved) { ST.doneAdd(localStorage, rid); dropMp(); }
    else { S.pendingSave = true; S.cupMsg = (S.cupMsg ? S.cupMsg + ' ' : '') + 'ATTENZIONE: l’esito NON è stato salvato (statistiche e Coppa non aggiornati). La partita resta ripristinabile: usa «Riprova a salvare».'; } }
  { const hero = $('div', 'hero ' + (win === 0 ? 'v' : win === 1 ? 'd' : 'p'));
    if (win === 0 && !RM) for (let i = 0; i < 14; i++) { const k = $('i', 'spark'); k.style.setProperty('--x', (4 + i * 7) + '%'); k.style.setProperty('--dl', ((i % 5) * 0.18) + 's'); k.style.setProperty('--cc', i % 3 === 0 ? '#ecd2a2' : i % 3 === 1 ? '#a8324a' : '#ddbb82'); hero.append(k); }
    hero.append($('div', 'big', win === 0 ? 'Vittoria' : win === 1 ? 'Sconfitta' : 'Pareggio'), $('p', 'sub', win === 0 ? 'La tua squadra ha eliminato tutti gli avversari.' : win === 1 ? 'La CPU ha eliminato tutta la tua squadra.' : 'Le due squadre si sono eliminate a vicenda.'));
    const kk = S.kinds || [], nko = kk.filter((x) => x === 'ko').length; const chips = $('div', 'tots'); chips.append($('span', 'pill', kk.length + (kk.length === 1 ? ' duello' : ' duelli')), $('span', 'pill', nko + ' KO'), $('span', 'pill', C.SCN[S.scn].n), $('span', 'pill', 'CPU ' + LVL[S.lvl])); hero.append(chips); r.append(hero); }
  if (S.gm === 'coppa' && S.db && (S.db.cup || S.cupMsg)) { const cp = S.db.cup; r.append(bracket(cp, cp ? (win === 0 ? 'won' : win === 1 ? 'lost' : null) : (win === 0 ? 'champ' : null))); }
  const sm = C.summary(M), pan = $('div', 'panel sm'); pan.append($('p', 'lbl', 'Rendimento dei combattenti'));
  const tw = $('div', 'tblw'), tb = $('table', 'tbl'); const th = $('tr'); ['Combattente', 'PV finali', 'Danni inflitti', 'Danni subiti', 'Curati', 'Speciali', 'Schivate', 'Guardie', 'KO'].forEach((h) => th.append($('th', null, h))); tb.append(th);
  const best = { d: 0, id: null }; sm.forEach((T) => T.forEach((x) => { if (x.dealt > best.d) best.d = x.dealt, best.id = x.id; }));
  sm.forEach((T, s) => T.forEach((x) => { const tr = $('tr', (s === 0 ? 'me' : 'foe') + (x.out ? ' out' : '')); const c0 = $('td'); const im = $('img'); im.src = portUrl(x.id); im.alt = ''; im.width = 28; im.height = 28; c0.append(im, $('span', null, (s === 0 ? 'Tu · ' : 'CPU · ') + x.name + (x.id === best.id ? ' ★' : ''))); tr.append(c0);
    [x.out ? 'fuori' : r0(x.pv) + '/' + x.pvMax, r0(x.dealt), r0(x.taken), r0(x.heal), x.spec, x.dodge, x.guard, x.kos].forEach((v) => tr.append($('td', null, String(v)))); tb.append(tr); }));
  { const mv = best.id ? sm.flat().find((x) => x.id === best.id) : null; const mside = mv ? (sm[0].includes(mv) ? 0 : 1) : 0;
    if (mv && S.rec[mv.id]) { const m = $('div', 'mvp'); const cw = $('div'); try { cw.append(miniCard(S.rec[mv.id])); } catch (e) { /* ritratto/scheda non disponibile */ } const t = $('div'); t.append($('h4', null, 'Miglior combattente'), $('div', 'nm2', mv.name), $('p', null, (mside === 0 ? 'Della tua squadra' : 'Della CPU') + ' · danni inflitti ' + r0(mv.dealt) + ' · KO ' + mv.kos), $('p', null, 'Speciali ' + mv.spec + ' · schivate ' + mv.dodge + ' · guardie ' + mv.guard)); m.append(cw, t); pan.append(m); }
    const ind = $('div', 'ind'); sm.forEach((T, s) => T.forEach((x) => { const c = $('div', 'ic ' + (s === 0 ? 'me' : 'foe') + (x.out ? ' out' : '')); const im = $('img'); im.src = portUrl(x.id); im.alt = ''; im.width = 44; im.height = 44; const t = $('div'); const bar = $('span', 'bar'), u = $('u'); u.style.width = (x.out ? 0 : Math.max(0, Math.min(100, 100 * x.pv / x.pvMax))) + '%'; bar.append(u); t.append($('b', null, x.name + (x.id === best.id ? ' ★' : '')), $('span', null, x.out ? 'Fuori · KO subiti' : r0(x.pv) + '/' + x.pvMax + ' PV'), $('span', null, 'Inflitti ' + r0(x.dealt) + ' · KO ' + x.kos), bar); c.append(im, t); ind.append(c); })); pan.append($('p', 'lbl', 'Risultati individuali'), ind); }
  tw.append(tb); pan.append(tw, $('p', 'note', '★ = più danni inflitti. Danni e cure sono conteggiati su tutta la partita; PV finali dopo l’eventuale recupero del 20% tra duelli.'));
  const tot = $('div', 'tots'); [0, 1].forEach((s) => { const a = sm[s].reduce((q, x) => q + x.dealt, 0), b = sm[s].reduce((q, x) => q + x.taken, 0); tot.append($('span', 'pill', (s === 0 ? 'Tu' : 'CPU') + ': inflitti ' + r0(a) + ' · subiti ' + r0(b))); }); pan.append(tot);
  { const k = S.kinds || [], nk = k.filter((x) => x === 'ko').length; pan.append($('p', 'note', 'Duelli giocati: ' + k.length + ' · chiusi per KO: ' + nk + ' · chiusi ai punti (più PV in percentuale, non KO): ' + (k.length - nk) + ' · modalità ' + S.mode + ' · ' + S.opt.rounds + ' round.')); }
  r.append(pan); if (S.cupMsg) r.append($('p', 'sub', S.cupMsg));
  const lg = $('details', 'panel fulllog'); lg.append($('summary', null, 'Registro completo dello scontro (' + S.log.length + ' righe)')); const bx = $('div', 'logb open'); S.log.forEach((l) => { const p = $('p', l.hd ? 'hd' : l.s === 0 ? 'me' : l.s === 1 ? 'foe' : 'sys'); p.append($('span', 't', l.text)); if (l.why) p.append(whyEl(l.why)); bx.append(p); }); lg.append(bx); r.append(lg);
  const row = $('div', 'chips'); const a = $('button', 'btn'); a.type = 'button'; a.id = 'again'; a.textContent = S.cupOn ? 'Prossimo incontro della Coppa' : 'Rivincita';
  a.onclick = () => { S.log = []; S.recorded = false; S.cupMsg = null; if (S.cupOn) pickCpu(); else renderOrder(); };
  const b = $('button', 'btn sec'); b.type = 'button'; b.textContent = S.gm === 'draft' ? 'Nuovo reclutamento' : 'Nuova squadra'; b.onclick = () => { S.log = []; S.recorded = false; S.cupMsg = null; if (S.gm === 'draft') { S.team = []; guardMp(startRecruit); } else { if (S.gm !== 'coppa') S.team = []; S.tab = 'cat'; renderSetup(); } };
  const c = $('button', 'btn sec', 'Modalità'); c.type = 'button'; c.onclick = () => { S.log = []; S.recorded = false; renderHub(); };
  if (S.pendingSave) { const rt = $('button', 'btn', 'Riprova a salvare'); rt.type = 'button'; rt.id = 'retry'; rt.onclick = () => { if (persist()) { ST.doneAdd(localStorage, rid); dropMp(); S.pendingSave = false; unwarn(); renderResult(); } }; row.append(rt); }
  row.append(a, b, c); r.append(row); w.append(r); sr('Esito: ' + (win === 0 ? 'vittoria' : win === 1 ? 'sconfitta' : 'pareggio')); tutSync();
}
boot();
})();
