// Simulatore MINIMO del Realtime Database + regole (sottoinsieme usato da database.rules.json).
// NON è l'emulatore ufficiale. Ipotesi incorporate (da confermare con l'emulatore):
//  (1) in un aggiornamento multi-percorso newData.parent()/child() riflette l'INTERO risultato atomico;
//  (2) i .validate degli antenati del percorso scritto sono valutati; i .validate non sono valutati su valori null;
//  (3) .write si propaga ai discendenti (basta un antenato che conceda).
// Il simulatore NON implementa numChildren(): metodo inesistente nel compilatore ufficiale (vedi rules-lint.mjs).
// Differenza nota: in JS null<=N è true, nelle regole il confronto con null è falso (il simulatore è più permissivo lì).
import { readFileSync } from 'node:fs';
String.prototype.matches = function (re) { return re.test(String(this)); };
const clone = v => (v === undefined || v === null) ? null : JSON.parse(JSON.stringify(v));
const parts = p => String(p || '').split('/').filter(Boolean);
function getP(o, ps) { let c = o; for (const k of ps) { if (c === null || typeof c !== 'object' || !(k in c)) return null; c = c[k]; } return c === undefined ? null : c; }
function setP(root, ps, val) {
  if (!ps.length) return clone(val);
  root = (root !== null && typeof root === 'object') ? root : {};
  const c = setP(root[ps[0]] === undefined ? null : root[ps[0]], ps.slice(1), val);
  if (c === null) delete root[ps[0]]; else root[ps[0]] = c;
  return Object.keys(root).length ? root : null;
}
class Snap {
  constructor(h, ps) { this.h = h; this.ps = ps; }
  get v() { return getP(this.h.v, this.ps); }
  exists() { return this.v !== null; }
  val() { const v = this.v; return (v !== null && typeof v === 'object') ? clone(v) : v; }
  child(p) { return new Snap(this.h, this.ps.concat(parts(p))); }
  parent() { return new Snap(this.h, this.ps.slice(0, -1)); }
  hasChild(p) { return this.child(p).exists(); }
  hasChildren(a) { const v = this.v; if (v === null || typeof v !== 'object') return false; return a ? a.every(k => k in v) : Object.keys(v).length > 0; }
  isString() { return typeof this.v === 'string'; }
  isNumber() { return typeof this.v === 'number'; }
  isBoolean() { return typeof this.v === 'boolean'; }
}
const cache = new Map();
function ev(expr, c, vars) {
  if (typeof expr === 'boolean') return expr;
  const names = Object.keys(vars); const key = names.join(',') + '|' + expr;
  let fn = cache.get(key);
  if (!fn) { fn = new Function('auth', 'data', 'newData', 'root', 'now', ...names, 'return (' + expr + ');'); cache.set(key, fn); }
  try { return fn(c.auth, c.data, c.newData, c.root, c.now, ...names.map(n => vars[n])) === true; } catch { return false; }
}
// risolve il nodo-regola per una chiave (letterale oppure $wildcard)
function step(node, k, vars) {
  if (node[k] && typeof node[k] === 'object' && !k.startsWith('.')) return [node[k], vars];
  const w = Object.keys(node).find(x => x.startsWith('$') && typeof node[x] === 'object');
  return w ? [node[w], { ...vars, [w]: k }] : [null, vars];
}
class DB {
  constructor(rules) { this.rules = rules; this.h = { v: null }; }
  ctxFor(auth, oldH, newH, ps) { return { auth, now: Date.now(), root: new Snap(oldH, []), data: new Snap(oldH, ps), newData: new Snap(newH, ps) }; }
  canRead(auth, ps) {
    let node = this.rules.rules, vars = {};
    const oldH = this.h;
    for (let i = 0; i <= ps.length; i++) {
      if (node['.read'] !== undefined && ev(node['.read'], { auth, now: Date.now(), root: new Snap(oldH, []), data: new Snap(oldH, ps.slice(0, i)), newData: new Snap(oldH, ps.slice(0, i)) }, vars)) return true;
      if (i === ps.length) break;
      [node, vars] = step(node, ps[i], vars); if (!node) return false;
    }
    return false;
  }
  canWrite(auth, ps, oldH, newH) {
    let node = this.rules.rules, vars = {};
    for (let i = 0; i <= ps.length; i++) {
      if (node['.write'] !== undefined && ev(node['.write'], this.ctxFor(auth, oldH, newH, ps.slice(0, i)), vars)) return true;
      if (i === ps.length) break;
      [node, vars] = step(node, ps[i], vars); if (!node) return false;
    }
    return false;
  }
  validateAt(auth, ps, oldH, newH) { // ancestor chain + sottoalbero scritto
    let node = this.rules.rules, vars = {};
    const chain = [];
    for (let i = 0; i <= ps.length; i++) {
      chain.push([node, vars, ps.slice(0, i)]);
      if (i === ps.length) break;
      [node, vars] = step(node, ps[i], vars); if (!node) { break; }
    }
    for (const [n, v, p] of chain) if (n['.validate'] !== undefined && new Snap(newH, p).exists() && !ev(n['.validate'], this.ctxFor(auth, oldH, newH, p), v)) return false;
    const walk = (n, v, p) => {
      const val = getP(newH.v, p); if (val === null) return true;
      if (p.length > ps.length && n['.validate'] !== undefined && !ev(n['.validate'], this.ctxFor(auth, oldH, newH, p), v)) return false;
      if (typeof val === 'object') for (const k of Object.keys(val)) {
        const [cn, cv] = step(n, k, v);
        if (!cn) { if (Object.keys(n).some(x => x.startsWith('$') && x !== '$o')) continue; return true; }
        if (!walk(cn, cv, p.concat(k))) return false;
      }
      return true;
    };
    if (chain.length < ps.length + 1) return true;
    const [tn, tv] = chain[chain.length - 1];
    return walk(tn, tv, ps);
  }
  apply(auth, ops) {
    const oldH = this.h; const newH = { v: clone(oldH.v) };
    for (const o of ops) newH.v = setP(newH.v, o.ps, o.value);
    for (const o of ops) {
      if (!this.canWrite(auth, o.ps, oldH, newH)) throw new Error('PERMISSION_DENIED (write) ' + o.ps.join('/'));
      if (!this.validateAt(auth, o.ps, oldH, newH)) throw new Error('PERMISSION_DENIED (validate) ' + o.ps.join('/'));
    }
    this.h = newH;
  }
}
let current = null;
export async function initializeTestEnvironment(cfg) {
  const rules = JSON.parse(cfg.database.rules); current = new DB(rules);
  return {
    authenticatedContext: (uid, tok = {}) => ({ database: () => ({ db: current, auth: { uid, token: { email_verified: false, ...tok } } }) }),
    withSecurityRulesDisabled: async fn => { await fn({ database: () => ({ db: current, admin: true }) }); }, // contratto reale: Promise<void>
    clearDatabase: async () => { current.h = { v: null }; }, cleanup: async () => {}
  };
}
export const ref = (d, p = '') => ({ d, ps: parts(p) });
export async function set(r, value) { return write(r, [{ ps: r.ps, value: clone(value) }]); }
export async function remove(r) { return write(r, [{ ps: r.ps, value: null }]); }
export async function update(r, map) { return write(r, Object.entries(map).map(([k, v]) => ({ ps: r.ps.concat(parts(k)), value: clone(v) }))); }
// RTDB reale: oggetti vuoti = nodo inesistente (null); si scartano ricorsivamente prima di applicare la scrittura.
function prune(v) { if (v && typeof v === 'object') { for (const k of Object.keys(v)) { v[k] = prune(v[k]); if (v[k] === null) delete v[k]; } return Object.keys(v).length ? v : null; } return v; }
function write(r, ops) {
  ops = ops.map(o => ({ ...o, value: prune(o.value) }));
  const { db, auth, admin } = r.d;
  if (admin) { const nh = { v: clone(db.h.v) }; for (const o of ops) nh.v = setP(nh.v, o.ps, o.value); db.h = nh; return Promise.resolve(); }
  try { db.apply(auth, ops); return Promise.resolve(); } catch (e) { return Promise.reject(e); }
}
export async function get(r) {
  const { db, auth, admin } = r.d;
  if (!admin && !db.canRead(auth, r.ps)) throw new Error('PERMISSION_DENIED (read) ' + r.ps.join('/'));
  const s = new Snap(db.h, r.ps); return { val: () => s.val(), exists: () => s.exists() };
}
export async function assertFails(p) { try { await p; } catch { return; } throw new Error('atteso FALLIMENTO ma riuscito'); }
export async function assertSucceeds(p) { return p; }
