/* Who Am I? · G2.0 — persistenza locale (solo localStorage, nessuna rete, nessun XP/PC).
   Chiavi additive: tva-who-v2-stats, tva-who-v2-run-<modalità>. Compatibilità: alla vittoria giornaliera scrive il record
   storico tva-who-daily-v1-<data> (letto da Missioni/Arcade/backup). Mai riscrive né cancella i dati v1. */
(function (root) {
  'use strict';
  var K_STATS = 'tva-who-v2-stats', K_RUN = 'tva-who-v2-run-', K_DAILY = 'tva-who-daily-v1-', K_PROG = 'tva-who-progress-v1-';
  var W = root.TvaWai, err = null;

  function get(k) { try { var v = root.localStorage.getItem(k); return v === null ? null : JSON.parse(v); } catch (e) { return null; } }
  function put(k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); err = null; return true; } catch (e) { err = e; return false; } }
  function del(k) { try { root.localStorage.removeItem(k); } catch (e) { /* nulla */ } }
  function today() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  }

  function stats() { var s = get(K_STATS); return s && W.validateStats(s) ? s : W.emptyStats(); }
  function saveStats(s) { return W.validateStats(s) && put(K_STATS, s); }

  /* una sola partita riprendibile per modalità; ogni lettura è validata contro i dati correnti */
  function loadRun(ix, mode) {
    var r = get(K_RUN + mode);
    if (!r) return null;
    if (!W.validateRun(ix, r) || r.over) { return null; }
    if (mode === 'giornaliera' && r.date !== today()) return null;
    return r;
  }
  function saveRun(run) { return put(K_RUN + run.mode, run); }
  function clearRun(mode) { del(K_RUN + mode); }
  function hasRun(mode) { var r = get(K_RUN + mode); return !!(r && !r.over && r.v === 2); }

  /* giornaliera: record storico compatibile */
  function dailyRecord(date) { var r = get(K_DAILY + (date || today())); return r && typeof r.won === 'boolean' ? r : null; }
  function writeDaily(date, diff, won, points, answerId) {
    if (get(K_DAILY + date)) return true;                       /* mai sovrascrivere un esito già registrato */
    return put(K_DAILY + date, { version: 3, date: date, difficulty: diff, won: !!won, points: Math.max(0, Math.min(1000, points | 0)), answer: String(answerId) });
  }
  /* partita giornaliera v1 già avviata oggi (non conclusa): si riusa lo stesso personaggio, senza riscrivere nulla */
  function legacyDailyAnswer(ix) {
    var p = get(K_PROG + today());
    if (!p || typeof p.answerId !== 'string') return null;
    var id = W.canon(ix, p.answerId);
    return ix.by[id] ? id : (ix.by[p.answerId] ? p.answerId : null);
  }
  /* G2.1: memoria breve dei personaggi già visti nella sessione del browser (sessionStorage, fuori da backup e sincronizzazione) */
  function recent() { try { var v = JSON.parse(root.sessionStorage.getItem('tva-who-v2-recent') || '[]'); return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }).slice(-60) : []; } catch (e) { return []; } }
  function saveRecent(a) { try { root.sessionStorage.setItem('tva-who-v2-recent', JSON.stringify((a || []).slice(-60))); } catch (e) { /* nulla */ } }
  /* tutorial: solo preferenza di interfaccia, mai nelle statistiche né nei record */
  function tutorialDone() { return get('tva-who-v2-tut') !== null; }
  function setTutorial(v) { return put('tva-who-v2-tut', v === 'skip' ? 'skip' : 'done'); }
  function lastError() { return err; }

  root.TvaWaiStore = { today: today, stats: stats, saveStats: saveStats, loadRun: loadRun, saveRun: saveRun, clearRun: clearRun, hasRun: hasRun,
    dailyRecord: dailyRecord, writeDaily: writeDaily, legacyDailyAnswer: legacyDailyAnswer, lastError: lastError, recent: recent, saveRecent: saveRecent, tutorialDone: tutorialDone, setTutorial: setTutorial, KEYS: { stats: K_STATS, run: K_RUN } };
})(typeof self !== 'undefined' ? self : this);
