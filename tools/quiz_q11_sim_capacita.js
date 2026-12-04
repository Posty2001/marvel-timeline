'use strict';
/* Q1.1 (D) — Simulazione di capacità di `tvaquiz-v2` rispetto agli obiettivi di Quiz Marvel 2.0 (D1): 5.000 concetti giocabili distinti, 10.000 fatti, registro carriera e trofei,
   storico esteso, errori e ripetizione dilazionata, profili divergenti, quota localStorage, recupero da corruzione. SOLO dati sintetici. Nessun catalogo viene copiato nei salvataggi:
   si registrano soltanto gli identificativi che l'utente ha toccato. Uso: `node tools/quiz_q11_sim_capacita.js [--json]`. Importabile: `require(...).run()`. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const Q = require('../quiz2/core.js');
const DAY = 86400000, T0 = Date.UTC(2026, 0, 5, 10), NOW = Date.UTC(2026, 11, 4, 10);
const slug = (p, i, len) => { let s = p + '-' + i.toString(36); const pad = 'abcdefghijklmnopqrstuvwxyz'; while (s.length < len) s += pad[(i + s.length) % 26]; return s.slice(0, len); };
const ms = f => { const a = process.hrtime.bigint(); const r = f(); return { r, ms: Number(process.hrtime.bigint() - a) / 1e6 }; };
function fakeStore(quota) { const m = {}; const used = () => Object.keys(m).reduce((s, k) => s + k.length + m[k].length, 0);
  return { m, used, getItem: k => (Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null), setItem(k, v) { v = String(v); const b = Object.prototype.hasOwnProperty.call(m, k) ? k.length + m[k].length : 0; if (quota && used() - b + k.length + v.length > quota) throw new Error('QuotaExceededError'); m[k] = v; }, removeItem(k) { delete m[k]; } }; }
function loadWith(s) { const src = fs.readFileSync(path.join(__dirname, '../quiz2/core.js'), 'utf8'), w = { localStorage: s }; const ctx = { window: w, Date, JSON, Object, Array, Math, isFinite, Infinity, Number, String, Error }; w.window = w; vm.createContext(ctx); vm.runInContext(src, ctx); return w.tvaQuiz2; }

/* Stato «utente a fine corsa»: ha imparato TUTTO il catalogo obiettivo. `scale` moltiplica concetti e fatti (1 = obiettivi D1). */
function fullState(o) {
  o = Object.assign({ concepts: 5000, facts: 10000, hist: 3000, months: 60, modes: 6, errors: 2000, seed: 1, idLen: 26, layout: 'compatto' }, o || {});
  const compact = o.layout === 'compatto', DAYN = t => Math.floor(t / DAY);
  const st = Q.fresh(); let r = o.seed; const rnd = () => (r = (r * 1664525 + 1013904223) >>> 0) / 4294967296;
  st.mig = { v: 1, at: T0, from: 'v1', n: 30 };
  for (let i = 0; i < o.concepts; i++) { const id = slug('id', i + o.seed * 100000, o.idLen), lv = 1 + Math.floor(rnd() * 4), when = T0 + Math.floor(rnd() * 330) * DAY;
    if (compact) st.led['cn:' + id] = DAYN(when) * 10 + lv;                  /* COMPATTO: concetto appreso = numero impacchettato (giorno*10 + livello); i punti conoscenza si DERIVANO dal livello (dedup per chiave) */
    else { st.led['cn:' + id] = { ts: when, l: lv }; st.led['pc:' + id] = lv; } }   /* CONSERVATIVO: istante+livello e riga punti separata */
  if (!compact) for (let i = 0; i < o.facts; i++) st.led['ft:' + slug('ft', i + o.seed * 100000, 22)] = 1 + Math.floor(rnd() * 3);   /* COMPATTO: nessuna riga per fatto (derivato dal concetto): il catalogo non entra nei salvataggi */
  for (let i = 0; i < 60; i++) st.led['tr:t' + String(i).padStart(2, '0')] = { ts: T0 + i * DAY };
  for (let p = 1; p <= 9; p++) ['sup', 'gold', 'leg'].forEach(k => { st.led['pv:p' + p + k] = { ts: T0 + p * DAY }; });
  for (let i = 1; i <= 90; i++) st.led['lv:w' + Math.ceil(i / 10) + 'l' + i] = { ts: T0 + i * DAY, st: 3 };
  for (let i = 0; i < Math.min(o.concepts, 5000); i++) st.mem['sr:' + slug('id', i + o.seed * 100000, o.idLen)] = [Math.floor(rnd() * 6), 20000 + Math.floor(rnd() * 400), compact ? DAYN(T0) + Math.floor(rnd() * 330) : T0 + Math.floor(rnd() * 330) * DAY];   /* ripetizione dilazionata: scatola, scadenza (giorno), ultimo aggiornamento */
  for (let i = 0; i < o.errors; i++) st.mem['er:' + slug('id', i + o.seed * 100000, o.idLen)] = [1 + Math.floor(rnd() * 5), 0, compact ? DAYN(T0) + Math.floor(rnd() * 330) : T0 + Math.floor(rnd() * 330) * DAY];   /* errori da consolidare */
  const modes = ['misto', 'sfida', 'ruota', 'campagna', 'allenamento', 'rapida'].slice(0, o.modes);
  for (let i = 0; i < o.hist; i++) { const ts = NOW - Math.floor(rnd() * 55) * DAY - i * 1000, gid = 'g' + ts.toString(36) + Math.floor(rnd() * 1e9).toString(36); st.hist[gid] = [10, 6 + Math.floor(rnd() * 5), 80 + Math.floor(rnd() * 200), ts, modes[i % modes.length]]; }
  for (let m = 0; m < o.months; m++) { const d = new Date(Date.UTC(2021, 11 + m, 1)), mo = d.getUTCFullYear() * 100 + d.getUTCMonth() + 1; modes.forEach(md => { const g = 200 + Math.floor(rnd() * 300); st.agg[mo + ':' + md] = [g, g * 10, Math.floor(g * 7.5), g * 150]; }); }
  return st;
}
function measure(layout, extra) {
  const full = fullState(Object.assign({ layout }, extra || {})), json = JSON.stringify(full), val = ms(() => Q.validate(full)), san = ms(() => Q.sane(full)), mg = ms(() => Q.merge(full, fullState(Object.assign({ layout, seed: 2 }, extra || {})))), str = ms(() => JSON.stringify(full)), par = ms(() => JSON.parse(json));
  const parts = ['hist', 'agg', 'led', 'mem'].reduce((a, k) => (a[k] = JSON.stringify(full[k]).length, a), {});
  const s = fakeStore(), Qs = loadWith(s); Qs.save(full); Qs.save(full); let tot = 0; for (let i = 0; i < 5; i++) { const a = process.hrtime.bigint(); const r = Qs.recordGame({ gid: 'gmisura' + i + 'x', ts: NOW + i, mode: 'misto', n: 10, ok: 8, pts: 100 }, NOW + i); tot += Number(process.hrtime.bigint() - a) / 1e6; if (!r.ok) throw new Error('recordGame fallita'); }
  return { full, json, out: { righe: { hist: Object.keys(full.hist).length, agg: Object.keys(full.agg).length, led: Object.keys(full.led).length, mem: Object.keys(full.mem).length }, byte: json.length, perParte: parts, margineSulLimiteIngresso: +(Q.LIM.maxBytes / json.length).toFixed(2), valida: val.r.ok,
    ms: { validate: +val.ms.toFixed(1), sane: +san.ms.toFixed(1), merge: +mg.ms.toFixed(1), stringify: +str.ms.toFixed(1), parse: +par.ms.toFixed(1), recordGameMedio: +(tot / 5).toFixed(1) } } };
}
function run() {
  const out = { limiteIngressoByte: Q.LIM.maxBytes, avvisoByte: Q.LIM.warnBytes, scenari: {} }, S = out.scenari;
  /* S1 — obiettivi D1 al 100 % (utente che ha imparato TUTTO il catalogo) nei due layout */
  const C = measure('compatto'), K = measure('conservativo'); S.obiettivi_compatto = C.out; S.obiettivi_conservativo = K.out;
  const full = C.full, json = C.json;
  /* S2 — capienza: concetti massimi prima del limite d'ingresso (layout compatto, stesso profilo per concetto) */
  const perConcept = (C.out.perParte.led + C.out.perParte.mem) / 5000, base = C.out.perParte.hist + C.out.perParte.agg + 4000, maxConc = Math.floor((Q.LIM.maxBytes - base) / perConcept);
  S.capienza = { byteSuConcettoCompatto: +perConcept.toFixed(1), concettiMassimiStimati: maxConc, volteObiettivo5000: +(maxConc / 5000).toFixed(1) };
  const x3c = fullState({ concepts: 15000, facts: 30000, errors: 6000, seed: 7, layout: 'compatto' }), x3k = fullState({ concepts: 15000, facts: 30000, errors: 6000, seed: 7, layout: 'conservativo' });
  S.stress3x = { compatto: { concetti: 15000, byte: JSON.stringify(x3c).length, valida: Q.validate(x3c).ok }, conservativo: { concetti: 15000, fatti: 30000, byte: JSON.stringify(x3k).length, valida: Q.validate(x3k).ok } };
  /* S3 — profili divergenti (due dispositivi, ~70 % di sovrapposizione) */
  const A = fullState({ seed: 3 }), B = fullState({ seed: 3 }); Object.keys(B.led).forEach((k, i) => { if (i % 10 < 3) delete B.led[k]; }); for (let i = 0; i < 1500; i++) B.led['cn:nuovo-' + i] = 20456 * 10 + 2; Object.keys(B.hist).forEach((k, i) => { if (i % 2) delete B.hist[k]; });
  const mAB = ms(() => Q.merge(A, B)), mBA = Q.merge(B, A), mId = Q.merge(mAB.r, A), mAA = Q.merge(A, A), norm = o => JSON.stringify(Object.fromEntries(Object.keys(o).sort().map(k => [k, typeof o[k] === 'object' && o[k] && !Array.isArray(o[k]) ? Object.fromEntries(Object.keys(o[k]).sort().map(j => [j, o[k][j]])) : o[k]])));
  S.divergenti = { righeA: Object.keys(A.led).length, righeB: Object.keys(B.led).length, righeFuse: Object.keys(mAB.r.led).length, commutativa: norm(mAB.r) === norm(mBA), idempotente: norm(mId) === norm(mAB.r), autoFusione: norm(mAA) === norm(A), nessunaPerdita: Object.keys(A.led).concat(Object.keys(B.led)).every(k => k in mAB.r.led), ms: +mAB.ms.toFixed(1) };
  /* S4 — quota localStorage (≈5 MB per origine, condivisi con tutto il resto dell'app) */
  const QUOTA = 5000000, st4 = [], G = (id, n) => ({ gid: id, ts: NOW + n, mode: 'misto', n: 10, ok: 8, pts: 100 });
  { const s = fakeStore(QUOTA), Qs = loadWith(s); Qs.save(full); Qs.save(full); const r = Qs.recordGame(G('gquota01', 1), NOW + 1); st4.push({ passo: 'spazio per principale + copia', ok: r.ok, saved: r.saved, bakPresente: s.getItem(Qs.BAK) !== null, usatoByte: s.used() }); }
  { const f2 = fullState({ hist: 1000 }), s = fakeStore(QUOTA), Qs = loadWith(s); Qs.save(f2); Qs.save(f2); s.setItem('profilo-altro', 'x'.repeat(QUOTA - s.used() - 15)); const r = Qs.recordGame(G('gquota02', 2), NOW + 2); st4.push({ passo: 'quota stretta: si libera la copia -bak e il principale si salva', ok: r.ok, saved: r.saved, bakLiberata: Qs.status().bakFreed, bakPresente: s.getItem(Qs.BAK) !== null, partitaInArchivio: !!Qs.load().hist.gquota02 }); }
  { const f2 = fullState({ hist: 1000 }), s = fakeStore(QUOTA), Qs = loadWith(s); Qs.save(f2); Qs.save(f2); s.m['profilo-altro'] = 'x'.repeat(QUOTA - 100); s.removeItem(Qs.BAK);   /* lo spazio altrui occupa tutto e non c'è più nulla da liberare */
    const r = Qs.recordGame(G('gquota03', 3), NOW + 3), e = Qs.status(); s.m['profilo-altro'] = 'x'.repeat(10); const r4 = Qs.recordGame(G('gquota04', 4), NOW + 4), fin = Qs.load();
    st4.push({ passo: 'quota esaurita: errore dichiarato, nulla perso al ritorno dello spazio', falsaConferma: r.ok === true || r.saved === true, errore: r.error, statoErrore: e.ok === false && e.dirty === true, dopoLiberato: r4.ok, partiteRecuperate: ['gquota03', 'gquota04'].every(k => !!fin.hist[k]), ledgerIntatto: Object.keys(fin.led).length === Object.keys(f2.led).length }); }
  S.quota = st4;
  /* S5 — recupero da dati corrotti (stato pieno): solo sync, senza nuove partite */
  { const s = fakeStore(), Qs = loadWith(s); Qs.save(full); Qs.save(full); const good = s.m[Qs.KEY], broken = good.slice(0, Math.floor(good.length / 2)); s.m[Qs.KEY] = broken; const t = ms(() => Qs.sync(NOW));
    S.corruzione = { recuperoDa: Qs.status().recovered, originaleConservato: s.m[Qs.COR] === broken, chiavePrincipaleRiparata: s.m[Qs.KEY] === good, righeLedger: Object.keys(Qs.load().led).length, ms: +t.ms.toFixed(1) }; }
  /* S6 — dimensione del backup del profilo (solo la parte quizV2) e costo di compattazione */
  S.backup = { quizV2KB: +(json.length / 1024).toFixed(0), limiteProfiloMB: 5, percentualeDelLimite: +(json.length / (5 * 1048576) * 100).toFixed(1) };
  { const big = Q.fresh(); for (let i = 0; i < 6000; i++) { const ts = NOW - Math.floor((i / 6000) * 400) * DAY - i; big.hist['g' + ts.toString(36) + i.toString(36)] = [10, 7, 100, ts, 'misto']; } const c = ms(() => Q.compact(big, NOW)); S.compattazione = { prima: 6000, dopo: Object.keys(big.hist).length, mesiPiegati: Object.keys(big.agg).length, partite: Q.stats(big).games, ms: +c.ms.toFixed(1) }; }
  return out;
}
if (require.main === module) console.log(JSON.stringify(run(), null, 1));
module.exports = { run, fullState };
