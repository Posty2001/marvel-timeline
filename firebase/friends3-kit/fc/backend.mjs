// Backend dei test fc (R-001). Emulatore UFFICIALE di default; RULES_BACKEND=sim = simulatore NON ufficiale.
// Aggiunge `onValue` (ascoltatore): nel simulatore ricalca la semantica del Realtime Database — il permesso di lettura è valutato SOLO all'aggancio e l'ascoltatore
// continua a ricevere i cambi del proprio percorso anche se le regole poi negherebbero la lettura. È esattamente il comportamento che R-001 deve rendere inoffensivo.
import * as B from '../tests/backend.mjs';
export const BACKEND = B.BACKEND;
export const { initializeTestEnvironment, assertFails, assertSucceeds, ref } = B;
const sim = BACKEND === 'simulatore';
let fb = null; if (!sim) fb = await import('firebase/database');
const LS = new Set();
const snapOf = r => { const { db } = r.d; let c = db.h.v; for (const k of r.ps) { if (c === null || typeof c !== 'object' || !(k in c)) { c = null; break; } c = c[k]; } return c === undefined ? null : c; };
const notify = () => { for (const l of LS) { const v = JSON.stringify(snapOf(l.r)); if (v !== l.last) { l.last = v; l.cb({ val: () => JSON.parse(v), exists: () => v !== 'null' }); } } };
const after = fn => async (...a) => { const x = await fn(...a); if (sim) notify(); return x; };
export const set = sim ? after(B.set) : B.set, update = sim ? after(B.update) : B.update, remove = sim ? after(B.remove) : B.remove, get = B.get;
export function onValue(r, cb, errcb) {
  if (!sim) return fb.onValue(r, cb, errcb);
  const { db, auth, admin } = r.d;
  if (!admin && !db.canRead(auth, r.ps)) { if (errcb) errcb(new Error('PERMISSION_DENIED')); return () => {}; }
  const l = { r, cb, last: JSON.stringify(snapOf(r)) }; LS.add(l); cb({ val: () => JSON.parse(l.last), exists: () => l.last !== 'null' }); return () => LS.delete(l);
}
