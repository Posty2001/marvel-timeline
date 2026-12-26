'use strict';
/* G1.13b.1 — regressione dei difetti dell'audit indipendente su archivio v42 (store42.js). Nessuna asserzione vacua: ogni controllo confronta il contenuto REALE dello storage.
 * Eseguibile anche contro uno store precedente (STORE42=/percorso/store42.js) per dimostrare che i controlli diventano rossi sul comportamento difettoso. */
const path = require('path');
const C = require('../arcade/draft/tattico/g112/combat12.js');
const S = require(process.env.STORE42 ? path.resolve(process.env.STORE42) : '../arcade/draft/tattico/g112/store42.js');
const R = require('../arcade/draft/tattico/roster120.json');
const REC = Object.fromEntries(R.map((r) => [r.id, r]));
let ok = 0, ko = 0;
const t = (n, c, extra) => { if (c) ok++; else { ko++; console.log('FAIL', n, extra === undefined ? '' : JSON.stringify(extra).slice(0, 300)); } };
/* storage in memoria con guasti iniettabili: failSet(k) lancia, ghost(k) scrive ma poi lancia (chiusura dopo la scrittura), mute(k) ignora la scrittura senza errore */
function mem(opt) {
  const m = new Map(), o = opt || {}, calls = [];
  const st = { calls, has: (k) => m.has(k), keys: () => [...m.keys()], raw: m,
    getItem: (k) => (m.has(k) ? m.get(k) : null), removeItem: (k) => { if (o.noRemove && o.noRemove(k)) throw new Error('rm'); m.delete(k); },
    setItem: (k, v) => { calls.push(k); if (o.fail && o.fail(k, calls.length)) throw new Error('quota'); if (o.mute && o.mute(k)) return; m.set(k, String(v)); if (o.ghost && o.ghost(k, calls.length)) throw new Error('crash dopo la scrittura'); } };
  return st;
}
const known = (i) => !!REC[i];
const T3 = ['iron-man', 'hulk', 'thor'].filter(known), F3 = ['thanos', 'galactus', 'doctor-strange'].filter(known);
const rec = (w, extra) => Object.assign({ w, scn: 'asgard', lvl: 'agente', team: T3, cpu: F3, duels: 3, ko: 2 }, extra || {});
const arch = (st) => JSON.parse(st.getItem(S.KEY));
const pad = (n) => 'x'.repeat(n);

/* ===== 1) registrazione atomica: esito + RID + avanzamento Coppa in UN solo salvataggio ===== */
{
  const st = mem(); const L = S.load(st);
  const a = S.recordOnce(st, L.data, L.state, 'r1', rec(1));
  t('atomica: esito applicato', a.applied && arch(st).stats.played === 1);
  t('atomica: UNA sola scrittura per registrare (nessuna chiave separata)', st.calls.length === 1 && st.calls[0] === S.KEY, st.calls);
  t('atomica: il RID è nello stesso archivio dell\'esito', (arch(st).done || []).includes('r1'));
  /* il registro in una chiave separata che FALLISCE non deve permettere la doppia registrazione */
  const sd = mem({ fail: (k) => k === S.DONEKEY }); const L2 = S.load(sd);
  const b = S.recordOnce(sd, L2.data, L2.state, 'rX', rec(1));
  const again = S.recordOnce(sd, b.o, 'ok', 'rX', rec(1));
  t('guasto sulla chiave del registro: il tentativo successivo NON registra due volte', b.applied && !again.applied && arch(sd).stats.played === 1 && arch(sd).hist.length === 1, { b: b.applied, again: again.applied, played: arch(sd).stats.played });
  /* anche con memoria dell'app persa (ricaricamento) */
  const L3 = S.load(sd); const again2 = S.recordOnce(sd, L3.data, L3.state, 'rX', rec(1));
  t('ricaricamento dopo il guasto: stesso RID rifiutato, statistiche 1', !again2.applied && arch(sd).stats.played === 1);
}
/* scrittura dell'archivio che fallisce: nulla cambia; il tentativo successivo registra UNA volta */
{
  let broken = true; const st = mem({ fail: (k) => k === S.KEY && broken }); const L = S.load(st);
  const a = S.recordOnce(st, L.data, L.state, 'r1', rec(1));
  t('errore di scrittura: esito NON applicato, nessun dato scritto', !a.applied && a.why === 'salvataggio' && st.getItem(S.KEY) === null);
  broken = false; const b = S.recordOnce(st, a.o, L.state, 'r1', rec(1));
  t('dopo l\'errore: il tentativo successivo registra una sola volta', b.applied && arch(st).stats.played === 1);
  const c = S.recordOnce(st, b.o, 'ok', 'r1', rec(1)); t('…e poi è rifiutato come doppia', !c.applied && c.why === 'doppia' && arch(st).stats.played === 1);
}
/* scrittura ignorata in silenzio (quota/WebView): non applicata */
{ const st = mem({ mute: (k) => k === S.KEY }); const L = S.load(st); const a = S.recordOnce(st, L.data, L.state, 'r1', rec(1)); t('scrittura persa in silenzio: non dichiarata applicata', !a.applied && st.getItem(S.KEY) === null); }
/* chiusura DOPO la scrittura riuscita (ghost): il registro è già nell'archivio → nessuna doppia registrazione, copia in memoria riallineata */
{
  const st = mem({ ghost: (k) => k === S.KEY }); const L = S.load(st);
  const a = S.recordOnce(st, L.data, L.state, 'r1', rec(1));
  t('ghost: scrittura avvenuta ma non confermata → non dichiarata applicata', !a.applied);
  const b = S.recordOnce(st, a.o, L.state, 'r1', rec(1));
  t('ghost: il ritentativo NON registra due volte', !b.applied && b.why === 'doppia' && arch(st).stats.played === 1 && arch(st).hist.length === 1, arch(st).stats);
  t('ghost: la copia in memoria viene riallineata a ciò che è salvato', b.o.stats.played === 1, b.o.stats);
}
/* Coppa: esito, RID e avanzamento nello stesso salvataggio; guasto in ogni punto = nessuna divergenza */
{
  const run = (failAt, mode) => {
    const st = mem({ fail: mode === 'fail' ? (k, n) => n === failAt : null, ghost: mode === 'ghost' ? (k, n) => n === failAt : null });
    let L = S.load(st), o = L.data; o.cup = S.cupNew(T3, 'asgard', 'agente', 7); S.save(st, o, 'new'); L = S.load(st); o = L.data; let state = L.state;
    for (const rid of ['c1', 'c2', 'c3']) {
      for (let tries = 0; tries < 3; tries++) { const r = S.recordOnce(st, o, state, rid, rec(1, { kind: 'cup' })); o = r.o; if (r.applied || r.why === 'doppia') break; }
      const L2 = S.load(st); o = L2.data; state = L2.state;
    }
    return { a: arch(st), o };
  };
  let bad = 0, n = 0;
  for (const mode of ['fail', 'ghost']) for (let failAt = 2; failAt <= 6; failAt++) { n++; const { a } = run(failAt, mode); if (!(a.stats.played === 3 && a.hist.length === 3 && a.stats.champ === 1 && a.stats.cups === 1 && a.cup === null && new Set(a.done).size === 3)) { bad++; console.log('  coppa guasto', mode, failAt, JSON.stringify(a.stats), a.cup); } }
  t('Coppa: guasto in qualunque scrittura (fallita o interrotta dopo) → 3 incontri, 1 titolo, nessun doppione', bad === 0 && n === 10, { bad, n });
  const st = mem(); let L = S.load(st), o = L.data; o.cup = S.cupNew(T3, 'asgard', 'agente', 7); S.save(st, o, 'new'); L = S.load(st); const before = st.calls.length;
  const r = S.recordOnce(st, L.data, L.state, 'c1', rec(1, { kind: 'cup' }));
  t('Coppa: esito + RID + avanzamento in una sola scrittura', r.applied && st.calls.length - before === 1 && arch(st).cup.n === 1 && arch(st).stats.played === 1 && (arch(st).done || []).includes('c1'), arch(st).cup);
  const dup = S.recordOnce(st, r.o, 'ok', 'c1', rec(1, { kind: 'cup' })); t('Coppa: stesso incontro due volte NON avanza di nuovo', !dup.applied && arch(st).cup.n === 1);
}
/* compatibilità: archivio G1.13b senza `done` + chiave `-done` legacy */
{
  const st = mem(); const o = S.empty(); delete o.done; st.setItem(S.KEY, JSON.stringify(o)); st.setItem(S.DONEKEY, JSON.stringify(['vecchio-1']));
  const L = S.load(st); t('legacy: archivio senza `done` valido', L.state === 'ok'); const a = S.recordOnce(st, L.data, L.state, 'vecchio-1', rec(1));
  t('legacy: RID della vecchia chiave rispettato', !a.applied && a.why === 'doppia'); const b = S.recordOnce(st, L.data, L.state, 'nuovo', rec(1)); t('legacy: nuovo RID registrato', b.applied && arch(st).stats.played === 1 && (arch(st).done || []).includes('vecchio-1') && (arch(st).done || []).includes('nuovo'));
  t('legacy: la vecchia chiave non viene più scritta né cancellata', st.getItem(S.DONEKEY) === JSON.stringify(['vecchio-1']));
}

/* ===== 2) copie di sicurezza integrali, originale mai perso ===== */
{
  const raw = '{rotto' + pad(220000 - 6); t('prerequisito: archivio da 220.000 caratteri', raw.length === 220000);
  const st = mem(); st.setItem(S.KEY, raw); const L = S.load(st);
  t('corrotto 220.000: copia IDENTICA e completa (nessun troncamento)', L.state === 'corrupt' && st.getItem(S.KEY + '-corrupt') === raw && st.getItem(S.KEY + '-corrupt').length === 220000, { state: L.state, len: (st.getItem(S.KEY + '-corrupt') || '').length });
  const sf = mem({ fail: (k) => /-corrupt/.test(k) }); sf.setItem(S.KEY, raw); const Lf = S.load(sf);
  t('copia impossibile: stato protetto, originale intatto', Lf.state === 'protected' && sf.getItem(S.KEY) === raw, Lf.state);
  const rr = S.recordOnce(sf, Lf.data, Lf.state, 'q', rec(1)); t('copia impossibile: nessuna scrittura sopra l\'originale (save e recordOnce)', !S.save(sf, S.empty(), Lf.state) && !rr.applied && sf.getItem(S.KEY) === raw);
  const sm = mem({ mute: (k) => /-corrupt/.test(k) }); sm.setItem(S.KEY, raw); t('copia ignorata in silenzio: protetto, originale intatto', S.load(sm).state === 'protected' && sm.getItem(S.KEY) === raw);
  /* due archivi corrotti DIVERSI di seguito: il primo non viene perso */
  const s2 = mem(); s2.setItem(S.KEY, '{uno' + pad(50)); S.load(s2); const second = '{due' + pad(60); s2.setItem(S.KEY, second); const L2 = S.load(s2);
  t('secondo archivio corrotto: il primo originale resta, il secondo ha il suo slot', L2.state === 'corrupt' && s2.getItem(S.KEY + '-corrupt') === '{uno' + pad(50) && s2.getItem(S.KEY + '-corrupt-2') === second);
  const s3 = mem(); s3.setItem(S.KEY, '{a'); S.load(s3); S.load(s3); t('lo stesso originale ricaricato non consuma altri slot', s3.keys().filter((k) => /-corrupt/.test(k)).length === 1);
  /* riparazione (ID non più nel roster): se la copia non si salva, l'archivio non viene riscritto */
  const good = S.empty(); good.cup = S.cupNew(['iron-man', 'hulk', 'thor'], 'asgard', 'agente', 1); const gj = JSON.stringify(good);
  const sr = mem({ fail: (k) => /-corrupt/.test(k) }); sr.setItem(S.KEY, gj); const Lr = S.load(sr, (i) => i !== 'hulk');
  t('riparazione senza copia: protetto, archivio intatto', Lr.state === 'protected' && Lr.fixes.includes('cup') && sr.getItem(S.KEY) === gj);
  const sr2 = mem(); sr2.setItem(S.KEY, gj); const Lr2 = S.load(sr2, (i) => i !== 'hulk'); t('riparazione con copia: ok, copia = originale', Lr2.state === 'ok' && sr2.getItem(S.KEY + '-corrupt') === gj);
}
{ /* partita in corso illeggibile da 220.000 caratteri */
  const raw = '{rotto' + pad(220000 - 6);
  const st = mem(); st.setItem(S.MPKEY, raw); const r = S.mpLoad(st, known);
  t('mp corrotto 220.000: copia completa e originale rimosso solo dopo la copia', r.state === 'corrupt' && r.kept === true && st.getItem(S.MPKEY + '-corrupt') === raw && !st.has(S.MPKEY));
  const sf = mem({ fail: (k) => /-mp-corrupt/.test(k) }); sf.setItem(S.MPKEY, raw); const rf = S.mpLoad(sf, known);
  t('mp: copia impossibile → originale NON cancellato', rf.state === 'corrupt' && rf.kept === false && sf.getItem(S.MPKEY) === raw);
  const base = { gm: 'libero', stage: 'order', cfg: { scn: 'asgard', lvl: 'agente', n: 3, rid: 'r', cupN: 0, fast: false }, rng: { seed: 1, n: 0 }, sel: T3, foe: F3, log: [], t: 'x' };
  t('mp: senza copia nessun salvataggio sopra l\'illeggibile', S.mpSave(sf, JSON.parse(JSON.stringify(base)), known) === false && S.why() === 'protected' && sf.getItem(S.MPKEY) === raw);
  const s1 = mem(); s1.setItem(S.MPKEY, '{primo' + pad(30)); S.mpLoad(s1, known); s1.setItem(S.MPKEY, '{secondo' + pad(30)); S.mpLoad(s1, known);
  t('mp: due corrotti diversi → due copie, nessuna persa', s1.getItem(S.MPKEY + '-corrupt') === '{primo' + pad(30) && s1.getItem(S.MPKEY + '-corrupt-2') === '{secondo' + pad(30));
  const sx = mem(); sx.setItem(S.MPKEY, '{illeggibile'); t('mp: salvataggio sopra un illeggibile conserva prima l\'originale', S.mpSave(sx, JSON.parse(JSON.stringify(base)), known) && sx.getItem(S.MPKEY + '-corrupt') === '{illeggibile');
  const fut = JSON.stringify({ v: 2, rules: '4.2', rev: '9.0.0', pad: pad(220000) });
  const sg = mem(); sg.setItem(S.MPKEY, fut); t('versione futura 220.000: copia integrale prima di eliminare', S.mpForceClear(sg) && sg.getItem(S.MPKEY + '-future-bak') === fut && !sg.has(S.MPKEY));
  const sh = mem({ fail: (k) => /future-bak/.test(k) }); sh.setItem(S.MPKEY, fut); t('versione futura: copia impossibile → NON eliminata', S.mpForceClear(sh) === false && sh.getItem(S.MPKEY) === fut);
}

/* ===== 3) integrità dell'INTERO registro della partita ===== */
function realLog(seed, stopAfter) {
  const M = C.newMatch(T3, F3, REC, 'wakanda'); const rA = C.mkRng(seed, 0), rB = C.mkRng(seed + 100, 0); const log = []; let g = 0;
  while (!M.over && g++ < 40 && log.length < stopAfter) {
    if (!M.duel || M.duel.done) { const nx = [0, 1].map((s) => { const T = M.teams[s]; const al = T.fs.map((f, i) => (f.pv > 0 && !f.out ? i : -1)).filter((i) => i >= 0); return al.includes(T.cur) ? T.cur : al[0]; }); C.advance(M, nx[0], nx[1]); }
    let r = 0; while (M.duel && !M.duel.done && r++ < 12 && log.length < stopAfter) { const fa = C.cur(M, 0), fb = C.cur(M, 1), rn = M.duel.round, res = C.resolve(M, C.pick(M, 0, 'agente', rA), C.pick(M, 1, 'stratega', rB)); if (res.rejected) break; log.push({ dn: M.n, rn, a: 'x', b: 'y', mm: ['Colpo', 'Parata'], names: [fa.name, fb.name], ev: res.events, scn: M.scn }); }
    const al = (T) => T.fs.some((f) => f.pv > 0 && !f.out); if (!al(M.teams[0]) || !al(M.teams[1])) { M.over = true; M.winner = al(M.teams[0]) ? 0 : al(M.teams[1]) ? 1 : -1; }
  }
  return { M, log };
}
{
  const mk = (seed, k) => { const { M, log } = realLog(seed, k); return { gm: 'libero', stage: 'duel', cfg: { scn: 'wakanda', lvl: 'agente', n: 3, rid: 'r' + seed, cupN: 0, fast: false }, rng: { seed, n: 9 }, sel: T3, foe: F3, M, log, t: 'x' }; };
  const saved = (o) => { const st = mem(); const ok1 = S.mpSave(st, o, known); return { st, ok1 }; };
  const base = saved(mk(4, 6)); t('registro: partita reale a metà salvata e riletta', base.ok1 && S.mpLoad(base.st, known).state === 'ok' && JSON.parse(base.st.getItem(S.MPKEY)).log.length === 6);
  const tamper = (why, fn, resign) => { const st = mem(); S.mpSave(st, mk(4, 6), known); const o = JSON.parse(st.getItem(S.MPKEY)); fn(o); if (resign) o.ck = S.ck(o); st.setItem(S.MPKEY, JSON.stringify(o)); const r = S.mpLoad(st, known); t('registro manomesso (' + why + ') → scartato con copia', r.state === 'corrupt' && !st.has(S.MPKEY) && st.getItem(S.MPKEY + '-corrupt') != null, r.state); };
  /* stessa lunghezza, contenuto diverso: il vecchio controllo (solo numero di eventi) non li vede */
  tamper('valore di un evento cambiato, stesso numero di eventi', (o) => { const e = o.log[2].ev.find((x) => typeof x.v === 'number' || typeof x.dmg === 'number' || typeof x.n === 'number'); const k = Object.keys(e).find((q) => typeof e[q] === 'number'); e[k] += 1; });
  tamper('nome cambiato', (o) => { o.log[1].names[0] = 'Altro'; });
  tamper('mossa cambiata', (o) => { o.log[0].mm[1] = 'Inventata'; });
  tamper('due round scambiati di posto', (o) => { const x = o.log[0]; o.log[0] = o.log[1]; o.log[1] = x; });
  tamper('un round sostituito da un altro', (o) => { o.log[3] = JSON.parse(JSON.stringify(o.log[2])); });
  tamper('checksum assente', (o) => { delete o.ck; });
  /* chi ricalcola anche la firma deve comunque essere fermato dalle regole strutturali */
  tamper('ordine non crescente (firma ricalcolata)', (o) => { const x = o.log[0]; o.log[0] = o.log[1]; o.log[1] = x; }, true);
  tamper('round oltre i duelli giocati (firma ricalcolata)', (o) => { o.log[o.log.length - 1].dn = 40; }, true);
  tamper('evento non oggetto (firma ricalcolata)', (o) => { o.log[1].ev[0] = 'x'; }, true);
  tamper('evento senza tipo (firma ricalcolata)', (o) => { delete o.log[1].ev[0].t; }, true);
  tamper('nomi non a coppia (firma ricalcolata)', (o) => { o.log[1].names = ['solo']; }, true);
  tamper('scenario inventato nel registro (firma ricalcolata)', (o) => { o.log[1].scn = 'marte'; }, true);
  /* compatibilità: firma della G1.13b (solo numero di eventi) ancora accettata per una partita integra */
  const fnv = (j) => { let h = 2166136261; for (let i = 0; i < j.length; i++) { h ^= j.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16); };
  const stl = mem(); S.mpSave(stl, mk(4, 6), known); const ol = JSON.parse(stl.getItem(S.MPKEY)); ol.ck = fnv(JSON.stringify([ol.gm, ol.cfg, ol.rng, ol.stage, ol.sel, ol.foe, ol.M || null, ol.rec || null, ol.log.length])); stl.setItem(S.MPKEY, JSON.stringify(ol));
  t('compatibilità: salvataggio G1.13b integro ancora ripreso', S.mpLoad(stl, known).state === 'ok');
  /* più partite reali a metà, tutte integre */
  let bad = 0; for (let seed = 1; seed <= 25; seed++) { const o = mk(seed, 2 + (seed % 9)); const s = mem(); if (!S.mpSave(s, o, known) || S.mpLoad(s, known).state !== 'ok') bad++; }
  t('25 partite reali a metà: tutte salvate e riprese', bad === 0, bad);
}

/* ===== 7) mpClear: mai eliminare un salvataggio illeggibile/non valido se la copia integrale non esiste (audit G1.13b.1, caso residuo) ===== */
{
  const bigBad = '{rotto' + pad(220000 - 6);
  /* A) copia impossibile (quota): mpClear NON rimuove, why = protected, originale byte per byte */
  const sa = mem({ fail: (k) => /-mp-corrupt/.test(k) }); sa.setItem(S.MPKEY, bigBad);
  const ra = S.mpClear(sa, known);
  t('mpClear: copia fallita → ritorna false e NON rimuove', ra === false && sa.getItem(S.MPKEY) === bigBad && S.why() === 'protected', { ra, why: S.why() });
  /* B) copia ignorata in silenzio (nessun errore ma contenuto non scritto) */
  const sb = mem({ mute: (k) => /-mp-corrupt/.test(k) }); sb.setItem(S.MPKEY, bigBad);
  t('mpClear: copia ignorata in silenzio → originale intatto', S.mpClear(sb, known) === false && sb.getItem(S.MPKEY) === bigBad);
  /* C) copia riuscita: rimozione solo dopo la copia, copia integrale */
  const sc = mem(); sc.setItem(S.MPKEY, bigBad);
  t('mpClear: copia riuscita → originale rimosso e copia integrale', S.mpClear(sc, known) === true && !sc.has(S.MPKEY) && sc.getItem(S.MPKEY + '-corrupt') === bigBad);
  /* D) contenuto strutturalmente valido ma con ID di roster ignoto: non è «valido» → copia prima */
  const sd = mem({ fail: (k) => /-mp-corrupt/.test(k) });
  const okMp = JSON.parse(JSON.stringify({ gm: 'libero', stage: 'order', cfg: { scn: 'asgard', lvl: 'agente', n: 3, rid: 'r', cupN: 0, fast: false }, rng: { seed: 1, n: 0 }, sel: T3, foe: F3, log: [], t: 'x' }));
  const tmp = mem(); const saved = S.mpSave(tmp, okMp, known); const valid = tmp.getItem(S.MPKEY);
  t('premessa: salvataggio valido costruito', saved && !!valid);
  sd.setItem(S.MPKEY, valid);
  t('mpClear: salvataggio VALIDO si rimuove anche senza spazio per copie (scelta/esito)', S.mpClear(sd, known) === true && !sd.has(S.MPKEY));
  const se = mem({ fail: (k) => /-mp-corrupt/.test(k) }); se.setItem(S.MPKEY, valid);
  t('mpClear: stesso salvataggio con roster che non lo riconosce → protetto, intatto', S.mpClear(se, (i) => i === 'nessuno') === false && se.getItem(S.MPKEY) === valid);
  /* E) rimozione che fallisce: ritorna false, non finge */
  const sf = mem({ noRemove: (k) => k === S.MPKEY }); sf.setItem(S.MPKEY, valid);
  t('mpClear: removeItem che lancia → false', S.mpClear(sf, known) === false && sf.getItem(S.MPKEY) === valid);
  /* F) assente: ok; futuro: mai toccato */
  t('mpClear: nulla da rimuovere → true', S.mpClear(mem(), known) === true);
  const fut = JSON.stringify({ v: 2, rules: '4.2', rev: '9.0.0', pad: 'p' }); const sg = mem(); sg.setItem(S.MPKEY, fut);
  t('mpClear: versione futura → false e intatto', S.mpClear(sg, known) === false && sg.getItem(S.MPKEY) === fut && S.why() === 'future');
  /* G) percorso recordResult: esito registrato con un mp illeggibile e senza spazio per la copia → statistiche registrate, mp NON eliminato */
  const sh = mem({ fail: (k) => /-mp-corrupt/.test(k) }); const Lh = S.load(sh); sh.setItem(S.MPKEY, bigBad);
  const rr = S.recordOnce(sh, Lh.data, Lh.state, 'rz', rec(1)); const cl = S.mpClear(sh, known);
  t('esito registrato ma salvataggio illeggibile senza copia: statistiche 1, originale intatto', rr.applied && JSON.parse(sh.getItem(S.KEY)).stats.played === 1 && cl === false && sh.getItem(S.MPKEY) === bigBad);
}
console.log(`OK ${ok} FAIL ${ko}`); process.exit(ko ? 1 : 0);
