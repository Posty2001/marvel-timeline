// Strumenti condivisi dei test fc (R-001): ascoltatori con registro (fermati SEMPRE a fine test), attese con timeout, ambienti isolati con cleanup garantito.
// c2.2 (collaudo ufficiale del 17/12/2026): un test che fallisce non deve MAI lasciare aperti ambienti o ascoltatori né compromettere i test successivi.
import { onValue, ref, initializeTestEnvironment } from './backend.mjs';
export const T_EVT = 8000, QUIET_MS = 1500, T_ENV = 60000, T_CLEAN = 20000;
const LIVE = new Set(); const ENVS = new Set();
export const withTimeout = (p, ms, what) => { let t; return Promise.race([Promise.resolve(p), new Promise((_, rej) => { t = setTimeout(() => rej(new Error('TIMEOUT ' + ms + ' ms: ' + what)), ms); })]).finally(() => clearTimeout(t)); };
export const watch = (db, path, label) => { const w = { label, init: false, events: [], errors: [], cancelled: false, vals: [] };
  w.un = onValue(ref(db, path), s => { const v = s.val(); if (!w.init) { w.init = true; w.initial = v; } else { w.events.push(Date.now()); w.vals.push(v); } }, e => w.errors.push(String(e && e.code || e && e.message || e)));
  w.stop = () => { if (!w.cancelled) { w.cancelled = true; try { w.un(); } catch (e) { /* già cancellato dal server */ } LIVE.delete(w); } }; LIVE.add(w); return w; };
export const stopAllWatchers = () => { for (const w of [...LIVE]) w.stop(); };
export const until = async (cond, ms, what) => { const t0 = Date.now(); while (!cond()) { if (Date.now() - t0 > ms) return { timeout: true, what }; await new Promise(r => setTimeout(r, 25)); } return { timeout: false }; };
export const quiet = ms => new Promise(r => setTimeout(r, ms));
export const has = (w, id) => w.vals.some(v => v && Object.prototype.hasOwnProperty.call(v, id));
export const mkEnv = async (rules, projectId = 'demo-tva-friends3') => { const e = await withTimeout(initializeTestEnvironment({ projectId, database: { rules, host: '127.0.0.1', port: 9000 } }), T_ENV, 'initializeTestEnvironment ' + projectId); ENVS.add(e); return e; };
export const cleanEnv = async e => { if (!e) return; ENVS.delete(e); try { if (typeof e.cleanup === 'function') await withTimeout(e.cleanup(), T_CLEAN, 'env.cleanup'); } catch (err) { console.log('  [cleanup] ' + String(err && err.message || err)); } };
/* Ambiente ISOLATO: creato e ripulito dentro la funzione, anche se l'asserzione fallisce. Non tocca mai l'ambiente della suite principale. */
export const withEnv = async (rules, projectId, fn) => { const e = await mkEnv(rules, projectId); try { return await fn(e); } finally { stopAllWatchers(); await cleanEnv(e); } };
export const cleanupAll = async () => { stopAllWatchers(); for (const e of [...ENVS]) await cleanEnv(e); };
