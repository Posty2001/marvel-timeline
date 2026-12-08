/* TVA Quiz 2.0 · Q6 — collegamento di «Carriera» al registro v2 e al motore. Nessun DOM. Scrive SOLO tramite le API del nucleo (`award`); mai XP TVA, mai segnali a Missioni/Tessera.
   install(E, deps) → host {snapshot, state, refresh, onEnd, onAnswer}; imposta E.CFG.q6end / q6retro / q6after. deps: {C: tvaCarriera, Q2: tvaQuiz2, camp, now(), emit(name, detail)} */
(function (root) {
  'use strict';
  function install(E, deps) {
    var C = deps.C, Q2 = deps.Q2, camp = deps.camp, now = deps.now || Date.now, emit = deps.emit || function () { };
    var catMap = null, catLen = -1;
    function conceptCat() {   /* chiave concetto (ckey del tag) → categoria della Ruota; ricostruita se il catalogo cresce */
      var pool = E.pool ? E.pool() : []; if (catMap && catLen === pool.length) return catMap; var m = {}, i, q;
      for (i = 0; i < pool.length; i++) { q = pool[i]; if (q && C.WNAME[q.cat]) m[C.ckey(q.tag || q.id)] = q.cat; }
      catMap = m; catLen = pool.length; return m;
    }
    function snapshot(pending) {
      var st = Q2.load() || {}, core = { led: st.led || {}, mem: st.mem || {}, hist: st.hist || {} };
      var d = C.collect({ ST: E.state ? E.state() : {}, core: core, camp: camp, conceptCat: conceptCat(), now: now(), pending: pending || null });
      var pcs = C.derive(core, { levelIds: d.levelIds, bossIds: d.bossIds }), on = C.onnisciente(d, pcs.total);
      return { core: core, d: d, pc: pcs, onn: on, grade: C.gradeOf(pcs.total, on.ok, C.recordedGrade(core)) };
    }
    function write(items) { if (!items.length) return null; return Q2.award(items, now()); }
    function awardNow(retro) {
      var s = snapshot(), items = C.awardPlan(s.d, s.core, s.pc.total, now(), retro), r = write(items);
      if (r && r.ok && r.granted.length) emit('tva:quiz-carriera', { trophies: r.granted.filter(function (k) { return k.indexOf('tr:') === 0; }), grades: r.granted.filter(function (k) { return k.indexOf('tg:') === 0; }), retro: !!retro });
      return r;
    }
    /* riconciliazione (avvio e dopo i marcatori): avvio Q6, semi dimostrabili dallo storico, trofei/gradi già maturi = «ricostruiti» (ts 0, rt 1) */
    function retroItems() {
      var s = snapshot(), items = C.seedPlan(s.core, E.state ? E.state() : {}, now());
      var avvio = s.core.led[C.K_AVVIO] || items.some(function (x) { return x.key === C.K_AVVIO; });
      return avvio ? items : [];
    }
    function refresh() { try { var r = write(retroItems()); return awardNow(true) || r; } catch (e) { return null; } }
    function onEnd(g) {
      var qs = (g.qs || []).map(function (q) { return { t: q && q.t, diff: q && q.diff }; }), ans = (g.answers || []).map(function (a) { return a ? { ok: !!a.ok } : null; });
      var plan = C.endPlan({ mode: g.mode, gid: g.gid, bestCombo: g.bestCombo | 0, qs: qs, answers: ans, lives: g.lives != null ? g.lives : null, cpuWin: !!(g.result && g.result.vsCpu === 'win'), cpuLevel: g.cpu ? g.cpu.level | 0 : 0 }, { led: (Q2.load() || {}).led || {} }, now(),
        !!(Q2.eligible && Q2.eligible(g.mode, g.n, { review: !!g.review })));
      write(plan); if (tm && typeof clearTimeout === 'function') { clearTimeout(tm); tm = null; } awardNow(false);
    }
    /* durante la partita il controllo dei trofei è RINVIATO e accorpato (costo: ~60 ms a registro pieno); a fine partita parte subito. deps.sync = esecuzione immediata (test). */
    var tm = null;
    function onAnswer() { if (deps.sync || typeof setTimeout !== 'function') { try { awardNow(false); } catch (e) { } return; } if (tm) return; tm = setTimeout(function () { tm = null; try { awardNow(false); } catch (e) { } }, 1500); }
    E.CFG.q6end = function (g) { try { onEnd(g); } catch (e) { } };
    E.CFG.q6after = function () { onAnswer(); };
    E.CFG.q6retro = function () { try { return retroItems(); } catch (e) { return []; } };
    return { snapshot: snapshot, state: function () { var s = snapshot(); return { pc: s.pc, grade: s.grade, onn: s.onn, trophies: C.evalTrophies(s.d), d: s.d, led: s.core.led }; }, refresh: refresh, onEnd: onEnd, onAnswer: onAnswer, conceptCat: conceptCat };
  }
  var api = { install: install };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.tvaCarrieraHost = api;
})(typeof window !== 'undefined' ? window : this);
