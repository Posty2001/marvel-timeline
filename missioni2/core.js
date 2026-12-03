/* Missioni ed Evolution 2.0 — M0: nucleo puro del livello dati (testabile in Node, nessun DOM, nessuna rete, NESSUN XP assegnato qui).
   Contenuto: (1) registro `missioni-v2` senza limite, idempotente; (2) migrazione TECNICA dal registro classico, separata da qualsiasi credito retroattivo;
   (3) orologio robusto; (4) tetti (Rapporti 15/giorno, 300 XP/settimana) che non rendono inutili le missioni completate; (5) validatori rigorosi per le chiavi che entrano
   nel profilo (backup/sync): `missioni-v2`, `tva-atlante-v2`, `tessera-v2`, progressi Quiz; (6) strategia di unione: registri solo-crescita, dati modificabili a 3 vie con
   rispetto di modifiche e rimozioni intenzionali. Chiavi esistenti MAI rinominate. */
(function (root) {
  'use strict';
  var KEY = 'marvel-ultimate-timeline-missioni-v2', BAK = KEY + '-bak';
  var KEYS = { missioni: KEY, atlante: 'tva-atlante-v2', tessera: 'marvel-ultimate-timeline-tessera-v2', quiz: 'tvaquiz-lab-v1', bank: 'marvel-ultimate-timeline-missioni-xp-bonus' };
  var LIM = { rapDay: 15, weekXp: 300, tzSlackMs: 36 * 3600e3, regressMaxMs: 7 * 86400e3, futureMaxMs: 400 * 86400e3, maxEntries: 60000, maxBytes: 3 * 1024 * 1024 };
  var RE_DAY = /^\d{4}-\d{2}-\d{2}$/, RE_WEEK = /^\d{4}-W\d{2}$/, RE_KEY = /^[^\u0000-\u001f\u007f<>]{1,200}$/;

  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function eq(a, b) { return stable(a) === stable(b); }
  function stable(o) { if (o === null || typeof o !== 'object') return JSON.stringify(o); if (Array.isArray(o)) return '[' + o.map(stable).join(',') + ']'; return '{' + Object.keys(o).sort().map(function (k) { return JSON.stringify(k) + ':' + stable(o[k]); }).join(',') + '}'; }

  /* ================= orologio ================= */
  /* Giorno di calendario dall'istante UTC e dallo scarto fuso (minuti est di UTC). Senza scarto: fuso del dispositivo. */
  function dayKey(ms, tzMin) {
    var off = typeof tzMin === 'number' ? tzMin : -new Date(ms).getTimezoneOffset();
    var d = new Date(ms + off * 60000); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function isoWeek(day) {
    var p = day.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])), dow = (d.getUTCDay() + 6) % 7;
    d.setUTCDate(d.getUTCDate() - dow + 3); var y = d.getUTCFullYear(), f = new Date(Date.UTC(y, 0, 4));
    var w = 1 + Math.round(((d - f) / 86400000 - 3 + ((f.getUTCDay() + 6) % 7)) / 7); return y + '-W' + pad(w);
  }
  /* Istante effettivo per tetti e date dei crediti. Politica (nessun blocco indefinito, nessun doppio credito):
     - orologio in avanti: si accetta e si registra l'ultimo istante visto (`last`);
     - piccola regressione (≤ 36 h: fuso, deriva): si usa l'istante reale, `last` non scende;
     - regressione grande (orologio spostato avanti e poi corretto): si usa `last` finché l'orologio lo raggiunge, al massimo 7 giorni; oltre, la correzione è accettata (riancoraggio);
     - `last` oltre 400 giorni nel futuro = valore corrotto: riancoraggio.
     Le chiavi del registro sono idempotenti e i tetti sono per data di calendario: nessuna data già usata si riusa, nessun credito si duplica. */
  function effectiveNow(st, now) {
    var c = st.clock, last = c.last || 0, flag = null, eff = now;
    if (last && last - now > LIM.futureMaxMs) { c.last = now; flag = 'riancorato-corrotto'; }
    else if (now >= last) { c.last = now; }
    else if (last - now <= LIM.tzSlackMs) { flag = 'deriva'; }
    else if (last - now <= LIM.regressMaxMs) { eff = last; flag = 'regressione'; }
    else { c.last = now; flag = 'riancorato'; }
    c.tz = -new Date(eff).getTimezoneOffset();
    return { now: eff, flag: flag };
  }

  /* ================= stato ================= */
  function empty() { return { v: 1, ric: {}, days: {}, weeks: {}, cons: {}, clock: { last: 0, tz: 0 }, mig: null }; }
  function sane(o) {
    var s = empty(); if (!isObj(o)) return s;
    if (isObj(o.ric)) Object.keys(o.ric).forEach(function (k) {
      if (!RE_KEY.test(k) || !isObj(o.ric[k])) return; var r = o.ric[k], e = {};
      e.xp = num(r.xp) && r.xp >= 0 && r.xp <= 100000 ? r.xp : null; e.d = typeof r.d === 'string' && RE_DAY.test(r.d) ? r.d : null; e.ts = num(r.ts) && r.ts >= 0 ? Math.floor(r.ts) : 0;
      e.src = r.src === 'classic' || r.src === 'derived' ? r.src : 'v2'; if (r.cap === true) e.cap = true; s.ric[k] = e;
    });
    if (isObj(o.days)) Object.keys(o.days).forEach(function (d) { var r = o.days[d]; if (RE_DAY.test(d) && isObj(r)) s.days[d] = { rap: num(r.rap) && r.rap >= 0 ? Math.floor(r.rap) : 0, xp: num(r.xp) && r.xp >= 0 ? r.xp : 0 }; });
    if (isObj(o.weeks)) Object.keys(o.weeks).forEach(function (w) { var r = o.weeks[w]; if (RE_WEEK.test(w) && isObj(r)) s.weeks[w] = { xp: num(r.xp) && r.xp >= 0 ? r.xp : 0 }; });
    if (isObj(o.cons)) Object.keys(o.cons).forEach(function (k) { if (RE_KEY.test(k) && typeof o.cons[k] === 'string' && RE_DAY.test(o.cons[k])) s.cons[k] = o.cons[k]; });
    if (isObj(o.clock)) { s.clock.last = num(o.clock.last) && o.clock.last >= 0 ? Math.floor(o.clock.last) : 0; s.clock.tz = num(o.clock.tz) && Math.abs(o.clock.tz) <= 900 ? Math.round(o.clock.tz) : 0; }
    if (isObj(o.ob)) { var ob0 = obSane(o.ob); if (Object.keys(ob0).length) s.ob = ob0; }
    if (isObj(o.mig) && typeof o.mig.from === 'string') s.mig = { from: o.mig.from.slice(0, 20), n: num(o.mig.n) ? Math.floor(o.mig.n) : 0, at: num(o.mig.at) ? Math.floor(o.mig.at) : 0, tot0: num(o.mig.tot0) ? o.mig.tot0 : 0, ver: 1 };
    return s;
  }

  /* ================= M5.1 · Obiettivi personali (campo opzionale `ob` del registro; NESSUN XP, nessun effetto su ricompense o progressi) =================
     id -> { t: tipo, p: parametri, b: base (solo quantitativi), c: creato, ts: ultima modifica, x: 1 = eliminato (tombstone), d: giorno di completamento (legato alla versione `ts`) }.
     Unione: vince la versione con `ts` maggiore (a parità, ordine stabile); il completamento si conserva solo se appartiene alla versione vincente (stesso `ts`), il più antico. */
  var OB_TIPI = { saga: 1, titoli: 1, episodi: 1, dossier: 1, universi: 1, campagna: 1, sigillo: 1 }, OB_MAX_TOMB = 60, OB_TOMB_MS = 180 * 86400e3, OB_MAX = 80;
  function obParam(t, p) {
    if (!isObj(p)) return null;
    if (t === 'saga') return typeof p.h === 'string' && /^[a-z0-9]{1,16}$/.test(p.h) ? { h: p.h } : null;
    if (t === 'campagna') return typeof p.id === 'string' && /^[a-z0-9-]{1,30}$/.test(p.id) ? { id: p.id } : null;
    if (t === 'sigillo') return typeof p.s === 'string' && /^[a-z0-9-]{1,30}$/.test(p.s) && num(p.i) && p.i >= 1 && p.i <= 3 && Math.floor(p.i) === p.i ? { s: p.s, i: p.i } : null;
    return num(p.n) && p.n >= 1 && p.n <= 500 && Math.floor(p.n) === p.n ? { n: p.n } : null;
  }
  function obSaneOne(g) {
    if (!isObj(g) || !OB_TIPI[g.t]) return null;
    var p = obParam(g.t, g.p), o = { t: g.t }; if (!p) return null; o.p = p;
    if (g.t === 'titoli' || g.t === 'episodi' || g.t === 'dossier' || g.t === 'universi') { if (!(num(g.b) && g.b >= 0 && g.b <= 100000)) return null; o.b = Math.floor(g.b); }
    o.c = num(g.c) && g.c >= 0 ? Math.floor(g.c) : 0; o.ts = num(g.ts) && g.ts >= 0 ? Math.floor(g.ts) : o.c;
    if (g.x === 1) o.x = 1; else if (typeof g.d === 'string' && RE_DAY.test(g.d)) o.d = g.d;
    return o;
  }
  function obSane(ob) {
    var o = {}, n = 0; if (!isObj(ob)) return o;
    Object.keys(ob).forEach(function (id) { if (n >= OB_MAX * 2 || !/^[a-z0-9]{4,20}$/.test(id)) return; var g = obSaneOne(ob[id]); if (g) { o[id] = g; n++; } });
    return o;
  }
  function obMerge(a, b) {
    var A = obSane(a), B = obSane(b), o = {};
    Object.keys(A).concat(Object.keys(B)).forEach(function (id) {
      if (own(o, id)) return; var x = A[id], y = B[id], w;
      if (!x || !y) { o[id] = clone(x || y); return; }
      w = x.ts > y.ts ? x : y.ts > x.ts ? y : (stable(x) >= stable(y) ? x : y); var l = w === x ? y : x, out = clone(w);
      if (!out.x) { var dd = [w.d, l.ts === w.ts && !l.x ? l.d : null].filter(Boolean).sort(); if (dd.length) out.d = dd[0]; else delete out.d; }
      o[id] = out;
    });
    var tomb = Object.keys(o).filter(function (id) { return o[id].x === 1; }).sort(function (i, j) { return o[j].ts - o[i].ts || (i < j ? -1 : 1); });
    tomb.forEach(function (id, k) { if (k >= OB_MAX_TOMB || (o[id].ts && o[id].ts < Date.now() - OB_TOMB_MS && k >= 5)) delete o[id]; });
    return o;
  }
  function has(st, key) { return own(st.ric, key); }

  /* Registra una ricompensa UNA sola volta (chiave idempotente). Il completamento si registra SEMPRE (conta per progressi, sigilli, Stagioni, capitoli);
     i crediti XP rispettano i tetti: oltre il tetto la voce resta completata con 0 XP e `cap:true` (visibile, mai inutile).
     opts: { pool: 'rap'|'ordine'|'sost' (soggetti al tetto settimanale 300) | null, dayCap: 15 per i Rapporti, src } */
  function grant(st, key, xp, nowMs, opts) {
    opts = opts || {}; if (!RE_KEY.test(String(key))) return { granted: false, xp: 0, reason: 'chiave-non-valida' };
    if (has(st, key)) return { granted: false, xp: 0, reason: 'gia-registrata' };
    var t = effectiveNow(st, nowMs), day = dayKey(t.now, st.clock.tz), wk = isoWeek(day), want = Math.max(0, Number(xp) || 0), give = want, capped = false;
    var D = st.days[day] || (st.days[day] = { rap: 0, xp: 0 });
    if (opts.pool === 'rap') { if (D.rap >= LIM.rapDay / 5 && want > 0) { give = 0; capped = true; } else D.rap++; }
    if (opts.pool && give > 0) { var W = st.weeks[wk] || (st.weeks[wk] = { xp: 0 }), room = Math.max(0, LIM.weekXp - W.xp); if (give > room) { give = room; capped = true; } W.xp += give; }
    D.xp += give;
    var e = { xp: give, d: day, ts: Math.floor(t.now), src: opts.src === 'classic' || opts.src === 'derived' ? opts.src : 'v2' }; if (capped) e.cap = true;
    st.ric[key] = e; return { granted: true, xp: give, capped: capped, day: day, week: wk, clock: t.flag };
  }
  /* Segnale di azione consumato UNA volta (es. 'titolo:047', 'dossier:id-x'): evita doppi crediti da differenze di contatori e da riaperture. */
  function consume(st, kind, id, nowMs) {
    var k = kind + ':' + id; if (!RE_KEY.test(k)) return false; if (own(st.cons, k)) return false;
    var t = effectiveNow(st, nowMs); st.cons[k] = dayKey(t.now, st.clock.tz); return true;
  }
  function weekStatus(st, nowMs) {   /* per mostrare chiaramente il tetto (usata dall'interfaccia in M1; qui solo calcolo) */
    var t = effectiveNow(st, nowMs), day = dayKey(t.now, st.clock.tz), wk = isoWeek(day), W = st.weeks[wk] || { xp: 0 }, D = st.days[day] || { rap: 0, xp: 0 };
    return { week: wk, weekXp: W.xp, weekCap: LIM.weekXp, weekLeft: Math.max(0, LIM.weekXp - W.xp), dayRap: D.rap, dayRapMax: LIM.rapDay / 5, dayXp: D.xp };
  }
  function totalXp(st) { var t = 0; Object.keys(st.ric).forEach(function (k) { var x = st.ric[k].xp; if (num(x) && st.ric[k].src === 'v2') t += x; }); return t; }   /* i crediti 'classic' restano nel registro classico: nessun doppio conteggio */

  /* ================= migrazione TECNICA dal registro classico ================= */
  /* Solo copia di chiavi: NESSUN XP, NESSUN credito retroattivo (xp:null, src:'classic'). I crediti retroattivi, se approvati, sono un passo separato e verificabile (M1+).
     Chiavi permanenti non ricorrenti per settimana (es. Road to Doomsday) si marcano 'derived' anche se uscite dal registro classico con tetto 200 (anti-riaccredito). */
  var PERM_KEYS = ['road-to-doomsday-v1'];
  function migrateFromClassic(st, bank, ctx) {
    ctx = ctx || {}; var list = bank && Array.isArray(bank.ricompensate) ? bank.ricompensate : [], added = 0, n = 0;
    list.forEach(function (k) { if (typeof k !== 'string' || !RE_KEY.test(k)) return; n++; if (!has(st, k)) { st.ric[k] = { xp: null, d: null, ts: 0, src: 'classic' }; added++; } });
    if (ctx.rtdCompleta && !has(st, PERM_KEYS[0])) { st.ric[PERM_KEYS[0]] = { xp: null, d: null, ts: 0, src: 'derived' }; added++; }
    if (!st.mig) st.mig = { from: 'classic', n: 0, at: Math.floor(ctx.now || 0), tot0: num(bank && bank.totale) ? bank.totale : 0, ver: 1 };
    st.mig.n = Math.max(st.mig.n, n); if (bank && num(bank.totale)) st.mig.tot0 = Math.max(st.mig.tot0, bank.totale);
    return { added: added, total: n };
  }
  /* Verifica: nessuna chiave classica persa, nessun XP creato, totale classico invariato. */
  function verifyMigration(bank, st, ctx) {
    ctx = ctx || {}; var miss = [], list = bank && Array.isArray(bank.ricompensate) ? bank.ricompensate : [];
    list.forEach(function (k) { if (typeof k === 'string' && RE_KEY.test(k) && !has(st, k)) miss.push(k); });
    if (ctx.rtdCompleta && !has(st, PERM_KEYS[0])) miss.push(PERM_KEYS[0]);
    var xpCreato = Object.keys(st.ric).some(function (k) { return st.ric[k].src !== 'v2' && st.ric[k].xp !== null; });
    return { ok: miss.length === 0 && !xpCreato, missing: miss, xpCreato: xpCreato };
  }
  /* XP storico per chiave del registro classico (sola lettura, serve a non far scendere il totale quando si uniscono registri). */
  function classicXpOfKey(k) {
    if (k === 'road-to-doomsday-v1') return 300;
    if (/-settimanale$/.test(k)) return 250; if (/-tematica-/.test(k)) return 150; if (/-saga-/.test(k)) return 300; if (/-segreta-/.test(k)) return 500; return null;
  }
  function mergeBank(local, incoming) {   /* registro classico: unione delle chiavi, totale mai inferiore (nessuna ricompensa revocata, nessun riaccredito) */
    var a = isObj(local) ? local : { totale: 0, ricompensate: [] }, b = isObj(incoming) ? incoming : { totale: 0, ricompensate: [] }, seen = {}, out = [], sum = 0, known = true;
    (Array.isArray(a.ricompensate) ? a.ricompensate : []).concat(Array.isArray(b.ricompensate) ? b.ricompensate : []).forEach(function (k) {
      if (typeof k !== 'string' || seen[k]) return; seen[k] = 1; out.push(k); var x = classicXpOfKey(k); if (x === null) known = false; else sum += x; });
    var tot = Math.max(num(a.totale) ? a.totale : 0, num(b.totale) ? b.totale : 0, known ? sum : 0);
    return { totale: tot, ricompensate: out };
  }

  /* ================= unione (sync / dispositivi) ================= */
  var RANK = { v2: 3, derived: 2, classic: 1 };
  function mergeEntry(a, b) {   /* simmetrica (commutativa): un credito reale prevale sulla copia tecnica; tra crediti reali: istante più antico noto, XP massimo */
    if (RANK[a.src] !== RANK[b.src]) return clone(RANK[a.src] > RANK[b.src] ? a : b);
    var ta = a.ts || Infinity, tb = b.ts || Infinity, first = ta < tb ? a : tb < ta ? b : (String(a.d) <= String(b.d) ? a : b), out = clone(first);
    var xa = num(a.xp) ? a.xp : -1, xb = num(b.xp) ? b.xp : -1, x = Math.max(xa, xb); out.xp = x < 0 ? null : x;
    if ((a.cap && xa === x) || (b.cap && xb === x)) out.cap = true; else delete out.cap;
    if (!out.d) out.d = a.d || b.d || null; return out;
  }
  function mergeLedger(a, b) {   /* registro missioni-v2: solo-crescita, deterministico, commutativo */
    var x = sane(a), y = sane(b), o = empty();
    [x, y].forEach(function (s) {
      Object.keys(s.ric).forEach(function (k) { o.ric[k] = o.ric[k] ? mergeEntry(o.ric[k], s.ric[k]) : clone(s.ric[k]); });
      Object.keys(s.days).forEach(function (d) { var c = o.days[d] || (o.days[d] = { rap: 0, xp: 0 }); c.rap = Math.max(c.rap, s.days[d].rap); c.xp = Math.max(c.xp, s.days[d].xp); });
      Object.keys(s.weeks).forEach(function (w) { var c = o.weeks[w] || (o.weeks[w] = { xp: 0 }); c.xp = Math.max(c.xp, s.weeks[w].xp); });
      Object.keys(s.cons).forEach(function (k) { if (!o.cons[k] || s.cons[k] < o.cons[k]) o.cons[k] = s.cons[k]; });
      o.clock.last = Math.max(o.clock.last, s.clock.last); if (s.clock.last >= o.clock.last) o.clock.tz = s.clock.tz;
      if (s.mig && (!o.mig || s.mig.n > o.mig.n)) o.mig = clone(s.mig);
    });
    if (x.ob || y.ob) { var om = obMerge(x.ob, y.ob); if (Object.keys(om).length) o.ob = om; }
    return o;
  }
  /* Mappa modificabile (preferiti, collezioni, voci Quiz da rivedere…): fusione a 3 vie. `base` = ultimo stato condiviso noto.
     Rimozione intenzionale rispettata (una parte rimuove, l'altra non ha toccato → rimosso); modifica vince su rimozione; conflitto → vince il locale
     (o l'oggetto con `ts` più recente). Senza base: unione, nessuna rimozione si propaga (scelta prudente). */
  function merge3(base, local, remote, pick) {
    var B = isObj(base) ? base : null, L = isObj(local) ? local : {}, R = isObj(remote) ? remote : {}, out = {}, keys = {};
    Object.keys(L).forEach(function (k) { keys[k] = 1; }); Object.keys(R).forEach(function (k) { keys[k] = 1; });
    Object.keys(keys).forEach(function (k) {
      var inL = own(L, k), inR = own(R, k), inB = !!B && own(B, k);
      if (inL && inR) {
        if (eq(L[k], R[k])) { out[k] = L[k]; return; }
        if (inB && eq(L[k], B[k])) { out[k] = R[k]; return; }
        if (inB && eq(R[k], B[k])) { out[k] = L[k]; return; }
        out[k] = pick ? pick(L[k], R[k]) : L[k]; return;
      }
      if (inL) { if (inB && eq(L[k], B[k])) return; out[k] = L[k]; return; }   /* rimosso dall'altra parte e non modificato qui → rimozione intenzionale */
      if (inB && eq(R[k], B[k])) return; out[k] = R[k];
    });
    return out;
  }
  function newer(a, b) { var ta = isObj(a) && num(a.ts) ? a.ts : 0, tb = isObj(b) && num(b.ts) ? b.ts : 0; return tb > ta ? b : a; }
  function unionMax(a, b, deep) { var o = {}; [a, b].forEach(function (s) { if (!isObj(s)) return; Object.keys(s).forEach(function (k) { var v = s[k]; if (!own(o, k)) o[k] = v; else if (num(v) && num(o[k])) o[k] = Math.max(o[k], v); else if (deep && isObj(v) && isObj(o[k])) o[k] = unionMax(o[k], v, deep); else if (isObj(v) && isObj(o[k]) && num(v.ts) && num(o[k].ts) && v.ts < o[k].ts) o[k] = v; }); }); return o; }

  /* Progressione Atlas: registri (esp, ric, badge, hub, uni, rel) solo-crescita; xp per giorno = massimo; preferiti e collezioni modificabili a 3 vie. */
  function mergeAtlante(base, local, remote) {
    var L = isObj(local) ? local : {}, R = isObj(remote) ? remote : {}, B = isObj(base) ? base : null, o = { v: 1 };
    ['esp', 'ric', 'badge', 'hub', 'uni', 'rel'].forEach(function (k) { o[k] = unionMax(L[k], R[k], false); });
    o.xp = unionMax(L.xp, R.xp, false);
    o.fav = merge3(B && B.fav, L.fav, R.fav); o.col = merge3(B && B.col, L.col, R.col, newer); return o;
  }
  /* Tessera 3.0: a livello di campo. Un campo cambiato solo da una parte (rispetto alla base) vince, anche se è una rimozione/svuotamento; se cambiato da entrambe vince
     l'oggetto con `ts` più recente. `sbloccati` (sblocchi permanenti) solo-crescita. */
  function mergeTessera(base, local, remote) {
    var L = isObj(local) ? local : {}, R = isObj(remote) ? remote : {}, B = isObj(base) ? base : null, o = {}, keys = {}, winner = newer(L, R) === R && R !== L ? 'R' : 'L';
    Object.keys(L).forEach(function (k) { keys[k] = 1; }); Object.keys(R).forEach(function (k) { keys[k] = 1; });
    Object.keys(keys).forEach(function (k) {
      if (k === 'sbloccati') { o.sbloccati = unionMax(L.sbloccati, R.sbloccati, false); return; }
      if (k === 'ts') { o.ts = Math.max(L.ts || 0, R.ts || 0); return; }
      var lc = !B || !eq(L[k], B[k]), rc = !B || !eq(R[k], B[k]);
      if (eq(L[k], R[k])) { if (own(L, k)) o[k] = L[k]; return; }
      var take = lc && !rc ? 'L' : rc && !lc ? 'R' : winner; var src = take === 'L' ? L : R; if (own(src, k)) o[k] = src[k];
    });
    return o;
  }
  /* Quiz: progressi solo-crescita (sbloccati, richieste, sfide, giornaliero, segnalazioni; stelle e migliori punteggi = massimo; statistiche numeriche = massimo);
     mappe modificabili (da rivedere, errori, preferenze) a 3 vie; impostazioni per `ts`/locale; la partita in corso (`game`) non si unisce mai. */
  function mergeQuiz(base, local, remote) {
    var L = isObj(local) ? local : {}, R = isObj(remote) ? remote : {}, B = isObj(base) ? base : null, o = { v: 1 };
    ['unlocked', 'claims', 'duels', 'daily', 'reports', 'counted'].forEach(function (k) { o[k] = unionMax(L[k], R[k], true); });
    ['seen', 'wrong', 'flagged', 'skill'].forEach(function (k) { o[k] = merge3(B && B[k], L[k], R[k], function (a, b) { return newer(a, b); }); });
    o.stats = unionMax(L.stats, R.stats, true);
    var cl = unionMax(L.campaign && L.campaign.levels, R.campaign && R.campaign.levels, true), cb = unionMax(L.campaign && L.campaign.bosses, R.campaign && R.campaign.bosses, true);
    o.campaign = { levels: cl, bosses: cb };
    o.missions = { wins: Math.max(L.missions && L.missions.wins || 0, R.missions && R.missions.wins || 0) };
    o.equipped = isObj(L.equipped) ? L.equipped : (isObj(R.equipped) ? R.equipped : { title: null });
    o.settings = isObj(L.settings) ? L.settings : (isObj(R.settings) ? R.settings : {});
    o.created = Math.min(num(L.created) ? L.created : Infinity, num(R.created) ? R.created : Infinity); if (!isFinite(o.created)) delete o.created;
    return o;
  }

  /* ================= validatori (profilo: backup/sync). Rifiutano, non «riparano». ================= */
  function ko(m) { return { ok: false, motivo: m }; }
  function okv(o) { return { ok: true, value: JSON.stringify(o) }; }
  function boundedJson(v, depth, st) {   /* profondità/quantità/lunghezze limitate, niente chiavi pericolose */
    if (depth > 7) return false;
    if (v === null || typeof v === 'boolean') return true;
    if (typeof v === 'number') return isFinite(v);
    if (typeof v === 'string') return v.length <= 2000 && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v);
    if (Array.isArray(v)) { if (v.length > 5000) return false; st.n += v.length; if (st.n > LIM.maxEntries) return false; return v.every(function (x) { return boundedJson(x, depth + 1, st); }); }
    if (isObj(v)) { var ks = Object.keys(v); if (ks.length > LIM.maxEntries) return false; st.n += ks.length; if (st.n > LIM.maxEntries) return false;
      return ks.every(function (k) { return k !== '__proto__' && k !== 'constructor' && k !== 'prototype' && k.length <= 200 && !/[\u0000-\u001f]/.test(k) && boundedJson(v[k], depth + 1, st); }); }
    return false;
  }
  function validateMissioni(o) {
    if (!isObj(o)) return ko('“missioni” non è un oggetto.'); if (o.v !== 1) return ko('“missioni” ha una versione non supportata.');
    var allowed = { v: 1, ric: 1, days: 1, weeks: 1, cons: 1, clock: 1, mig: 1, ob: 1 }, bad = Object.keys(o).filter(function (k) { return !allowed[k]; }); if (bad.length) return ko('“missioni” contiene un campo non ammesso (' + bad[0].slice(0, 20) + ').');
    var n = 0;
    for (var k in o.ric || {}) { n++; var r = o.ric[k]; if (!RE_KEY.test(k) || !isObj(r)) return ko('“missioni.ric” contiene una voce non valida.');
      if (r.xp !== null && r.xp !== undefined && !(num(r.xp) && r.xp >= 0 && r.xp <= 100000)) return ko('“missioni.ric” ha un XP non valido.');
      if (r.d !== null && r.d !== undefined && !(typeof r.d === 'string' && RE_DAY.test(r.d))) return ko('“missioni.ric” ha una data non valida.');
      if (r.ts !== undefined && !(num(r.ts) && r.ts >= 0)) return ko('“missioni.ric” ha un istante non valido.'); if (r.src !== undefined && ['v2', 'classic', 'derived'].indexOf(r.src) < 0) return ko('“missioni.ric” ha una sorgente non valida.'); }
    for (var d in o.days || {}) { n++; if (!RE_DAY.test(d) || !isObj(o.days[d]) || !num(o.days[d].rap) || !num(o.days[d].xp) || o.days[d].rap < 0 || o.days[d].xp < 0) return ko('“missioni.days” non è valido.'); }
    for (var w in o.weeks || {}) { n++; if (!RE_WEEK.test(w) || !isObj(o.weeks[w]) || !num(o.weeks[w].xp) || o.weeks[w].xp < 0) return ko('“missioni.weeks” non è valido.'); }
    for (var c in o.cons || {}) { n++; if (!RE_KEY.test(c) || typeof o.cons[c] !== 'string' || !RE_DAY.test(o.cons[c])) return ko('“missioni.cons” non è valido.'); }
    if (o.ob !== undefined) { if (!isObj(o.ob)) return ko('“missioni.ob” non è valido.'); for (var oi in o.ob) { n++; if (!/^[a-z0-9]{4,20}$/.test(oi) || !obSaneOne(o.ob[oi])) return ko('“missioni.ob” contiene un obiettivo non valido.'); } }
    if (n > LIM.maxEntries) return ko('“missioni” è troppo grande.');
    if (o.clock !== undefined && !(isObj(o.clock) && num(o.clock.last) && o.clock.last >= 0 && num(o.clock.tz) && Math.abs(o.clock.tz) <= 900)) return ko('“missioni.clock” non è valido.');
    return okv(sane(o));
  }
  function validateAtlante(o) {
    if (!isObj(o)) return ko('“atlante” non è un oggetto.'); if (o.v !== 1) return ko('“atlante” ha una versione non supportata.');
    var F = ['fav', 'col', 'esp', 'ric', 'xp', 'badge', 'hub', 'uni', 'rel'], bad = Object.keys(o).filter(function (k) { return k !== 'v' && F.indexOf(k) < 0; }); if (bad.length) return ko('“atlante” contiene un campo non ammesso.');
    var out = { v: 1 }, st = { n: 0 };
    for (var i = 0; i < F.length; i++) { var k = F[i], m = o[k] === undefined ? {} : o[k]; if (!isObj(m)) return ko('“atlante.' + k + '” non è un oggetto.');
      if (!boundedJson(m, 0, st)) return ko('“atlante.' + k + '” non è valido o è troppo grande.');
      for (var id in m) { if (!RE_KEY.test(id)) return ko('“atlante.' + k + '” contiene una chiave non valida.'); }
      if (k === 'xp') for (var d in m) { if (!RE_DAY.test(d) || !num(m[d]) || m[d] < 0 || m[d] > 100000) return ko('“atlante.xp” non è valido.'); }
      if (k === 'ric') for (var rk in m) { var r = m[rk]; if (!isObj(r) || (r.xp !== undefined && !(num(r.xp) && r.xp >= 0 && r.xp <= 100000)) || (r.d !== undefined && !(typeof r.d === 'string' && RE_DAY.test(r.d))) || (r.ts !== undefined && !num(r.ts))) return ko('“atlante.ric” ha una voce non valida.'); }
      if (k === 'col') for (var cid in m) { var cc = m[cid]; if (!isObj(cc) || typeof cc.n !== 'string' || cc.n.length > 80 || !Array.isArray(cc.ids) || cc.ids.length > 2000 || !cc.ids.every(function (x) { return typeof x === 'string' && RE_KEY.test(x); })) return ko('“atlante.col” ha una collezione non valida.'); }
      out[k] = m; }
    return okv(out);
  }
  var T_ID = /^[a-z0-9][a-z0-9-]{0,47}$/;
  function validateTessera(o) {
    if (!isObj(o)) return ko('“tessera” non è un oggetto.'); if (o.v !== 1) return ko('“tessera” ha una versione non supportata.');
    var A = { v: 1, vetrina: 1, sfondoAnim: 1, anim: 1, titolo: 1, origine: 1, pref: 1, privacy: 1, sbloccati: 1, classica: 1, ts: 1 }, bad = Object.keys(o).filter(function (k) { return !A[k]; }); if (bad.length) return ko('“tessera” contiene un campo non ammesso (' + bad[0].slice(0, 20) + ').');
    var txt = function (s, m) { return typeof s === 'string' && s.length <= m && !/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]/.test(s); };
    if (o.vetrina !== null && o.vetrina !== undefined) { if (!Array.isArray(o.vetrina) || o.vetrina.length > 6) return ko('“tessera.vetrina” non è valida.');
      for (var i = 0; i < o.vetrina.length; i++) { var it = o.vetrina[i]; if (it === null) continue; if (!isObj(it) || ['badge', 'ricompensa', 'emblema'].indexOf(it.t) < 0 || typeof it.id !== 'string' || (it.t === 'emblema' ? !/^e\d{1,2}$/.test(it.id) : !T_ID.test(it.id))) return ko('“tessera.vetrina” ha un elemento non valido.'); } }
    if (o.sfondoAnim !== null && o.sfondoAnim !== undefined && !(typeof o.sfondoAnim === 'string' && T_ID.test(o.sfondoAnim))) return ko('“tessera.sfondoAnim” non è valido.');
    if (o.anim !== undefined && ['auto', 'statico', 'off'].indexOf(o.anim) < 0) return ko('“tessera.anim” non è valido.');
    if (o.titolo !== undefined && !(isObj(o.titolo) && ['ufficiale', 'personale'].indexOf(o.titolo.modo) >= 0 && txt(o.titolo.testo || '', 120))) return ko('“tessera.titolo” non è valido.');
    if (o.origine !== undefined) { if (!isObj(o.origine)) return ko('“tessera.origine” non è valida.'); for (var ok in o.origine) { if (['univ', 'uid', 'luogo', 'lid'].indexOf(ok) < 0 || !txt(o.origine[ok], 80)) return ko('“tessera.origine” non è valida.'); } }
    if (o.pref !== undefined) { if (!isObj(o.pref)) return ko('“tessera.pref” non è valida.'); for (var pk in o.pref) { if (['univ', 'ch'].indexOf(pk) < 0 || !txt(o.pref[pk], 80)) return ko('“tessera.pref” non è valida.'); } }
    if (o.privacy !== undefined) { if (!isObj(o.privacy)) return ko('“tessera.privacy” non è valida.'); for (var vk in o.privacy) { if (['carta', 'identita', 'rango', 'titolo', 'preferiti', 'statistiche', 'emblemi', 'vetrina'].indexOf(vk) < 0 || ['p', 'a'].indexOf(o.privacy[vk]) < 0) return ko('“tessera.privacy” non è valida.'); } }
    if (o.sbloccati !== undefined) { if (!isObj(o.sbloccati)) return ko('“tessera.sbloccati” non è valido.'); for (var sk in o.sbloccati) { if (!T_ID.test(sk) || typeof o.sbloccati[sk] !== 'string' || !RE_DAY.test(o.sbloccati[sk])) return ko('“tessera.sbloccati” non è valido.'); } }
    if (o.classica !== undefined && typeof o.classica !== 'boolean') return ko('“tessera.classica” non è valida.');
    if (o.ts !== undefined && !(num(o.ts) && o.ts >= 0)) return ko('“tessera.ts” non è valido.');
    return okv(o);
  }
  function validateQuiz(o) {
    if (!isObj(o)) return ko('“quiz” non è un oggetto.'); if (o.v !== 1) return ko('“quiz” ha una versione non supportata.');
    var A = ['v', 'seen', 'wrong', 'flagged', 'skill', 'counted', 'unlocked', 'claims', 'duels', 'daily', 'stats', 'campaign', 'missions', 'equipped', 'settings', 'reports', 'created'], bad = Object.keys(o).filter(function (k) { return k !== 'game' && A.indexOf(k) < 0; });
    if (bad.length) return ko('“quiz” contiene un campo non ammesso (' + bad[0].slice(0, 20) + ').');
    var out = {}, st = { n: 0 }; Object.keys(o).forEach(function (k) { if (k !== 'game') out[k] = o[k]; });   /* la partita in corso non entra nel backup */
    if (!boundedJson(out, 0, st)) return ko('“quiz” non è valido o è troppo grande.');
    if (JSON.stringify(out).length > LIM.maxBytes) return ko('“quiz” è troppo grande.');
    ['seen', 'wrong', 'flagged', 'skill', 'counted', 'unlocked', 'claims', 'duels', 'daily', 'stats', 'reports'].forEach(function (k) { if (out[k] !== undefined && !isObj(out[k])) bad.push(k); });
    if (bad.length) return ko('“quiz.' + bad[0] + '” non è valido.');
    return okv(out);
  }

  /* ================= protezione in SOSTITUZIONE del profilo (importa / ripristina / sync) =================
     Principio: i dati MODIFICABILI seguono il profilo in ingresso (anche rimozioni intenzionali); i REGISTRI di ricompense e progressi non scendono mai
     (nessuna ricompensa revocata, nessun riaccredito). Restituisce l'oggetto da scrivere, oppure null se resta vuoto. */
  function nonEmpty(o) { return isObj(o) && Object.keys(o).length > 0; }
  function protect(kind, local, incoming) {
    var L = isObj(local) ? local : null, I = isObj(incoming) ? incoming : null;
    if (kind === 'missioni') { if (!L && !I) return null; return mergeLedger(L || {}, I || {}); }
    if (kind === 'atlante') {
      if (!L && !I) return null; L = L || {}; I = I || {}; var o = { v: 1, fav: isObj(I.fav) ? I.fav : {}, col: isObj(I.col) ? I.col : {} };
      ['esp', 'ric', 'badge', 'hub', 'uni', 'rel', 'xp'].forEach(function (k) { o[k] = unionMax(L[k], I[k], false); }); return o;
    }
    if (kind === 'tessera') {
      if (!L && !I) return null; var sb = unionMax(L && L.sbloccati, I && I.sbloccati, false), o2 = I ? clone(I) : { v: 1 };
      if (nonEmpty(sb)) o2.sbloccati = sb; else delete o2.sbloccati; return nonEmpty(o2) && !(Object.keys(o2).length === 1 && o2.v === 1) ? o2 : null;
    }
    if (kind === 'quiz') {
      if (!L && !I) return null; if (!L) { var c = clone(I); delete c.game; return c; }
      var m = mergeQuiz(null, L, I || {}); if (I) { ['seen', 'wrong', 'flagged', 'skill'].forEach(function (k) { m[k] = isObj(I[k]) ? I[k] : {}; }); if (isObj(I.equipped)) m.equipped = I.equipped; if (isObj(I.settings)) m.settings = I.settings; } return m;
    }
    return I;
  }
  var VALIDATORS = { missioni: validateMissioni, atlante: validateAtlante, tessera: validateTessera, quiz: validateQuiz };
  var MERGERS = { missioni: function (b, l, r) { return mergeLedger(l, r); }, atlante: mergeAtlante, tessera: mergeTessera, quiz: mergeQuiz };

  var api = {
    KEY: KEY, BAK: BAK, KEYS: KEYS, LIM: LIM, VALIDATORS: VALIDATORS, MERGERS: MERGERS,
    empty: empty, sane: sane, has: has, grant: grant, consume: consume, weekStatus: weekStatus, totalXp: totalXp,
    dayKey: dayKey, isoWeek: isoWeek, effectiveNow: effectiveNow,
    migrateFromClassic: migrateFromClassic, verifyMigration: verifyMigration, classicXpOfKey: classicXpOfKey, mergeBank: mergeBank,
    obSane: obSane, obMerge: obMerge, OB_TIPI: OB_TIPI, mergeLedger: mergeLedger, protect: protect, merge3: merge3, mergeAtlante: mergeAtlante, mergeTessera: mergeTessera, mergeQuiz: mergeQuiz,
    validateMissioni: validateMissioni, validateAtlante: validateAtlante, validateTessera: validateTessera, validateQuiz: validateQuiz,
    /* persistenza (browser): lettura difensiva, scrittura con copia `-bak` e riletture; mai lancia */
    load: function () { try { var raw = root.localStorage.getItem(KEY); if (raw) return sane(JSON.parse(raw)); } catch (e) { try { var b = root.localStorage.getItem(BAK); if (b) return sane(JSON.parse(b)); } catch (e2) {} } return empty(); },
    save: function (st) { try { var s = root.localStorage, prev = s.getItem(KEY), json = JSON.stringify(sane(st)); s.setItem(KEY, json); if (s.getItem(KEY) !== json) return false; if (prev) { var ok = false; try { sane(JSON.parse(prev)); ok = true; } catch (e0) {} if (ok) { try { s.setItem(BAK, prev); } catch (e) {} } } return true; } catch (e) { return false; } }
  };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.tvaM0 = api;
})(typeof window !== 'undefined' ? window : globalThis);
