/* G1.13 — genera arcade/draft/tattico/g112/kits108.js: kit 4.2 dei 108 combattenti non pilota.
 * Fonti REALI (nessun potere inventato): kit 4.1 approvati (tipo d'attacco, resistenze/vulnerabilità, passiva, mossa speciale, contromossa, dossier) + nomi di Assalto/Suprema (tools/g113/nomi108.tsv)
 * + calibrazione di potenza data/g113/pw.json (prodotta da tools/g113/calibrate.js) e costi data/g113/costadj.json. Deterministico. Uso: node tools/g113/gen_kits.js */
const fs = require('fs'), path = require('path');
const T = path.join(__dirname, '../../arcade/draft/tattico/'), D = path.join(__dirname, '../../data/g113/');
const roster = JSON.parse(fs.readFileSync(T + 'roster120.json', 'utf8')), k41 = JSON.parse(fs.readFileSync(T + 'kits120.json', 'utf8'));
const names = {}; fs.readFileSync(path.join(__dirname, 'nomi108.tsv'), 'utf8').trim().split('\n').forEach((l) => { const [i, a, u] = l.split('\t'); names[i] = { a, u }; });
const rd = (f, d) => { try { return JSON.parse(fs.readFileSync(D + f, 'utf8')); } catch (e) { return d; } };
const PW = rd('pw.json', {}), CADJ = rd('costadj.json', {});
const ST = { stordito: 'Stordito', esposto: 'Esposto', rallentato: 'Rallentato', sigillato: 'Sigillato', furia: 'Furia', ardente: 'Ardente', indebolito: 'Indebolito' };
const TAGN = { fisico: 'Fisico', tuono: 'Tuono', magia: 'Magia', tecnologia: 'Tecnologia', magnetismo: 'Magnetismo', cosmico: 'Cosmico', abisso: 'Abisso', energia: 'Energia', psichico: 'Psichico', fuoco: 'Fuoco', elettrico: 'Elettrico', gelo: 'Gelo', veleno: 'Veleno', sonico: 'Sonico' };
const pc = (x) => Math.round(x * 100);
const selfMap = (e) => (e[0] === 'shield' ? ['sh', e[1]] : e);
/* passiva 4.1 → parametri generici del motore 4.2 + descrizione veritiera */
function passive(k) {
  const [pid, pn] = k.p, x = k.pp || {}, g = {}; let d = '';
  switch (pid) {
    case 'g_opener': g.apertura = x.x; d = 'Il primo attacco di ogni duello infligge +' + pc(x.x) + '%.'; break;
    case 'g_hit': g.colpisce = { st: x.st, dur: x.dur }; d = 'La prima volta per duello che un suo Attacco va a segno applica ' + ST[x.st] + ' per ' + x.dur + ' round.'; break;
    case 'g_fortify': g.fortifica = { r: x.r, thr: x.thr }; d = 'Subisce il ' + pc(x.r) + '% di danni in meno finché ha più del ' + pc(x.thr) + '% dei PV.'; break;
    case 'g_leech': g.vampiro = x.p; d = 'Recupera il ' + pc(x.p) + '% del danno inflitto come PV.'; break;
    case 'g_guard': g.guardia = x.gm; d = 'Le sue Difese sono più efficaci: danni residui ×' + String(x.gm).replace('.', ',') + '.'; break;
    case 'g_dodge': g.schiva = x.b; d = 'Le sue schivate valgono +' + x.b + ' di velocità.'; break;
    case 'g_armor': g.corazza = x.sh; d = 'Inizia ogni duello con uno Scudo di ' + x.sh + ' (dura 2 round).'; break;
    case 'g_rage': g.furia = { k: x.k, max: x.max }; d = 'Più PV perde, più colpisce forte: fino a +' + pc(x.max) + '% ai danni.'; break;
    case 'g_battery': g.batteria = x.n; d = 'Inizia ogni duello con +' + x.n + ' Energia.'; break;
    case 'g_chain': g.catena = x.x; d = 'Due Attacchi di fila: il secondo infligge +' + pc(x.x) + '%.'; break;
    case 'g_pierce': g.perfora = x.p; d = 'I suoi attacchi ignorano il ' + pc(x.p) + '% della Difesa nemica.'; break;
    case 'g_hunter': g.caccia = { x: x.x, thr: x.thr }; d = '+' + pc(x.x) + '% ai danni contro chi ha meno del ' + pc(x.thr) + '% dei PV.'; break;
    case 'g_regen': g.regen = x.p; d = 'Recupera il ' + (Math.round(x.p * 1000) / 10).toString().replace('.', ',') + '% dei PV massimi a inizio round (non se Esposto).'; break;
    case 'g_charge': g.ritmo = { every: x.every, n: x.n }; d = 'Ogni ' + x.every + ' round ottiene +' + x.n + ' Energia.'; break;
    case 'g_ender': g.finale = x.x; d = '+' + pc(x.x) + '% ai danni contro chi subisce un effetto negativo.'; break;
    case 'g_stand': g.ultimo = { thr: x.thr, sh: x.sh }; d = 'Sotto il ' + pc(x.thr) + '% dei PV (1× per duello): Scudo ' + x.sh + ' e si libera dagli stati.'; break;
    case 'g_immune': g.immune = x.list.slice(); d = 'Immune a: ' + x.list.map((s) => ST[s]).join(', ') + '.'; break;
    default: throw new Error('passiva sconosciuta ' + pid);
  }
  if (k.c[0] === 'g_survive') { g.tenacia = 1; d += ' Una volta per duello sopravvive a un colpo letale con 1 PV.'; }
  return { id: 'p-' + pid.slice(2), n: pn, d, g };
}
/* Difesa: dalla contromossa 4.1 */
const BASE_RED = { avanguardia: 0.5, difensore: 0.7, ricognitore: 0.4, stratega: 0.55, specialista: 0.5 };
function defence(k, ideal, tag) {
  const [cid, cn] = k.c, x = k.cp || {}, base = BASE_RED[ideal] || 0.5, m = { id: 'd', n: cn, sty: 'D', cost: 0 };
  switch (cid) {
    case 'g_riposte': Object.assign(m, { evade: true, red: 0.4, react: { on: 'A', dmg: +(0.5 + 0.4 * x.x).toFixed(2), tag, n: cn } }); break;
    case 'g_retaliate': case 'g_survive': Object.assign(m, { red: base, react: { on: 'A', dmg: +(0.4 + 0.8 * (x.x || 0.5)).toFixed(2), tag, n: cn } }); break;
    case 'g_parry': Object.assign(m, { red: Math.max(base, 0.65), react: { on: 'A', dmg: +(0.4 + x.x).toFixed(2), tag, n: cn } }); break;
    case 'g_brace': Object.assign(m, { red: Math.max(base, 0.6), react: { on: 'A', dmg: 0.3, tag, n: cn, foe: [['st', 'rallentato', x.dur]] } }); break;
    case 'g_enrage': Object.assign(m, { red: 0.55, react: { on: 'A', dmg: 0.35, tag, n: cn, self: [['st', 'furia', x.dur]] } }); break;
    case 'g_punish': Object.assign(m, { red: 0.45, wardC: true, react: { on: 'AC', dmg: 0.3, tag, n: cn, foe: [['st', x.st, x.dur]], en: x.en } }); break;
    case 'g_aegis': Object.assign(m, { red: 0.45, wardC: true, sh: x.v }); break;
    case 'g_ward': Object.assign(m, { red: 0.5, wardC: true, react: { on: 'AC', dmg: 0.45, tag, n: cn } }); break;
    case 'g_siphon': Object.assign(m, { red: 0.45, wardC: true, heal: x.heal, react: { on: 'AC', dmg: 0.2, tag, n: cn, en: x.en } }); break;
    default: throw new Error('contromossa sconosciuta ' + cid);
  }
  return m;
}
const GEN_C = { stordito: 'Presa', rallentato: 'Ostacolo', esposto: 'Analisi', indebolito: 'Intimidazione', sigillato: 'Interdizione' };
function pickCtl(s) { /* effetto di Controllo generico, scelto dalle statistiche */
  const c = [['stordito', s.power], ['rallentato', s.speed], ['esposto', s.intelligence], ['indebolito', s.versatility]].sort((a, b) => b[1] - a[1])[0][0];
  return { st: c, dur: c === 'stordito' ? 1 : 2 };
}
/* G1.13b — varietà delle Cariche: tre varianti per archetipo (assegnate in modo deterministico da id e tipo d'attacco), tutte con effetti già previsti dal motore (Energia, Scudo, cura, stati). Nomi generici, nessun potere di lore. */
const S_VAR = {
  avanguardia: [{ n: 'Slancio', en: 2, sh: 12, self: [['st', 'furia', 3]] }, { n: 'Ricarica di forza', en: 2, sh: 10, self: [['st', 'furia', 2]] }, { n: 'Impeto', en: 2, sh: 8, foe: [['st', 'indebolito', 2]] }],
  difensore: [{ n: 'Raccolta', en: 1, heal: 0.12 }, { n: 'Tempra', en: 1, sh: 16, self: [['cleanse']] }, { n: 'Respiro', en: 2, heal: 0.08, sh: 6 }],
  ricognitore: [{ n: 'Scatto', en: 2, sh: 10 }, { n: 'Finta', en: 2, sh: 6, foe: [['st', 'rallentato', 1]] }, { n: 'Ritmo', en: 2, sh: 8, cost: 0 }],
  stratega: [{ n: 'Piano', en: 3, sh: 8, cost: 0 }, { n: 'Analisi', en: 2, sh: 8, foe: [['st', 'indebolito', 1]] }, { n: 'Messa a punto', en: 2, heal: 0.06, self: [['cleanse']] }],
  specialista: [{ n: 'Concentrazione', en: 2, sh: 10 }, { n: 'Sintonia', en: 2, heal: 0.1, sh: 6, self: [['cleanse']] }, { n: 'Focus', en: 2, sh: 8, self: [['st', 'furia', 2]] }]
};
const hid = (id) => { let h = 7; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return h; };
const S_BY = { avanguardia: { n: 'Slancio', en: 2, sh: 12, self: [['st', 'furia', 3]] }, difensore: { n: 'Raccolta', en: 1, heal: 0.12 }, ricognitore: { n: 'Scatto', en: 2, sh: 10 }, stratega: { n: 'Piano', en: 3, sh: 8, cost: 0 }, specialista: { n: 'Concentrazione', en: 2, sh: 10 } };
const U_FOE = { magia: [['st', 'sigillato', 2]], psichico: [['st', 'sigillato', 2]], fuoco: [['st', 'ardente', 3]], gelo: [['st', 'rallentato', 2], ['st', 'esposto', 1]], elettrico: [['st', 'stordito', 1]], veleno: [['st', 'indebolito', 2], ['st', 'ardente', 2]], sonico: [['st', 'stordito', 1], ['st', 'rallentato', 1]], cosmico: [['st', 'esposto', 2]], abisso: [['st', 'esposto', 2], ['st', 'sigillato', 1]], tecnologia: [['st', 'esposto', 2]], energia: [['st', 'indebolito', 2]], tuono: [['st', 'stordito', 1]], magnetismo: [['st', 'esposto', 2]], fisico: [['st', 'stordito', 2]] };
const U_BY = { avanguardia: { dmg: 2.5, unavoid: true, pierce: 0.5, foe: [['st', 'stordito', 2]] }, difensore: { dmg: 2.2, self: [['sh', 15]], foe: [['st', 'stordito', 1]] }, ricognitore: { dmg: 2.2, pierce: 0.5, foe: [['st', 'rallentato', 2], ['st', 'esposto', 1]] }, stratega: { dmg: 2.3, unavoid: true, pierce: 0.4, foe: [['st', 'esposto', 2]] }, specialista: { dmg: 2.3, pierce: 0.4 } };
const FL = { A: 'Colpo base: semplice e sempre disponibile.', C: 'Mossa di Controllo: mette il nemico in difficoltà.', D: 'Difesa: cambia il ritmo dello scontro.', S: 'Si prepara alla mossa successiva.', U: 'La mossa più potente: una volta per duello.' };

const KIT = {}, ids = Object.keys(k41.kits);
for (const id of ids) {
  const v = k41.kits[id], k = v.kit, r = roster.find((x) => x.id === id), s = r.stats, ideal = r.ideal, tag = k.atk, nm = names[id];
  if (!nm) throw new Error('nomi mancanti ' + id);
  const p = passive(k), sp = k.s, role = v.dossier.role;
  const hasCtl = !!(sp.foe && sp.foe.length) || (sp.dmg || 0) > 0;
  const mA = { id: 'a', n: nm.a, sty: 'A', cost: 0, dmg: { avanguardia: 1.05, difensore: 0.9, ricognitore: 0.95, stratega: 0.9, specialista: 0.95 }[ideal] || 0.95, tag, f: role + ': ' + FL.A };
  let mC, mS;
  const vs = S_VAR[ideal] || S_VAR.specialista, sb = vs[(hid(id) + (['magia', 'psichico', 'abisso', 'cosmico'].indexOf(tag) >= 0 ? 1 : 0)) % vs.length];
  const mkS = (o) => Object.assign({ id: 's', sty: 'S', cost: sb.cost != null ? sb.cost : 1, f: FL.S }, o);
  if (hasCtl) {
    mC = { id: 'c', n: sp.n, sty: 'C', cost: sp.cost, dmg: sp.dmg, tag: sp.tag || tag, f: FL.C };
    if (sp.uses) mC.uses = sp.uses; if (!sp.evit) mC.unavoid = true; if (sp.pierce) mC.pierce = sp.pierce; if (s.speed >= 85) mC.unint = true;
    if (sp.foe && sp.foe.length) mC.foe = sp.foe.map((e) => e.slice()); if (sp.self && sp.self.length) mC.self = sp.self.map(selfMap);
    mS = mkS({ n: sb.n, en: sb.en, sh: sb.sh, heal: sb.heal, self: sb.self, foe: sb.foe });
  } else { /* la speciale 4.1 è solo di supporto: diventa la Carica; il Controllo è generico, scelto dalle statistiche */
    const c = pickCtl(s);
    mC = { id: 'c', n: GEN_C[c.st], sty: 'C', cost: 1, dmg: 0.5, tag, foe: [['st', c.st, c.dur]], f: FL.C };
    const sf = (sp.self || []).map(selfMap), hl = sf.find((e) => e[0] === 'heal'), shd = sf.find((e) => e[0] === 'sh');
    mS = mkS({ n: sp.n, cost: sp.cost, en: 2, sh: shd ? shd[1] : undefined, heal: hl ? hl[1] : undefined, self: sf.filter((e) => e[0] === 'st' || e[0] === 'cleanse') });
  }
  Object.keys(mS).forEach((q) => { if (mS[q] === undefined) delete mS[q]; }); if (mS.self && !mS.self.length) delete mS.self;
  const mD = Object.assign(defence(k, ideal, tag), { f: FL.D });
  const ub = U_BY[ideal] || U_BY.specialista;
  const mU = { id: 'u', n: nm.u, sty: 'A', cost: ['A', 'S', 'S+'].indexOf(r.cls) >= 0 ? 5 : 4, dmg: ub.dmg, tag, f: FL.U };
  if (ub.unavoid) mU.unavoid = true; if (ub.pierce) mU.pierce = ub.pierce; if (ub.self) mU.self = ub.self.map((e) => e.slice());
  mU.foe = (ideal === 'specialista' ? U_FOE[tag] : ub.foe).map((e) => e.slice());
  const res = {}, vul = {}; Object.keys(k.res || {}).forEach((t) => { res[t] = k.res[t]; }); Object.keys(k.vul || {}).forEach((t) => { vul[t] = k.vul[t]; });
  KIT[id] = { pw: PW[id] || 1, atk: tag, res, vul, spd: 0, w: v.dossier.why, p, m: [mA, mC, mD, mS], u: mU };
}
/* sinergie documentate 4.1 → effetti 4.2 (al secondo ingresso in campo, o riduzione di danno per tipo) */
const SYN = [];
for (const sy of k41.syn) {
  if (!sy.ids.every((i) => ids.indexOf(i) >= 0 || k41.pilots[i])) continue;
  const lore = (sy.d.indexOf(': ') > 0 ? sy.d.slice(0, sy.d.lastIndexOf(': ')) : ''), o = { ids: sy.ids.slice(), n: sy.n }; let eff;
  if (sy.en) { o.on = 'enter'; o.en = sy.en; eff = 'il secondo a entrare in campo (quando il compagno è caduto) parte con +' + sy.en + ' Energia.'; }
  else if (sy.shield) { o.on = 'enter'; o.sh = sy.shield; eff = 'il secondo a entrare parte con Scudo ' + sy.shield + '.'; }
  else if (sy.atk) { o.on = 'enter'; o.st = [['furia', 1]]; eff = 'il secondo a entrare parte in Furia per 1 round.'; }
  else if (sy.spd) { o.on = 'enter'; o.spd = sy.spd; eff = 'il secondo a entrare ha +' + sy.spd + ' velocità nel duello.'; }
  else if (sy.m) { o.on = 'mod'; o.m = sy.m; const t = Object.keys(sy.m)[0]; eff = 'entrambi subiscono il ' + pc(1 - sy.m[t]) + '% di danni in meno dal tipo ' + TAGN[t] + '.'; }
  else continue;
  o.d = (lore ? lore + ' — ' : '') + eff; if (sy.doc) o.doc = sy.doc; SYN.push(o);
}
const out = '/* Generato da tools/g113/gen_kits.js (G1.13): kit 4.2 dei 108 combattenti non pilota. Non modificare a mano. */\n(function (root) { var X = ' + JSON.stringify({ KIT, SYN, COSTADJ: CADJ }) + ';\nif (typeof module !== "undefined" && module.exports) module.exports = X; else root.TvaKits108 = X; })(typeof window !== "undefined" ? window : globalThis);\n';
fs.writeFileSync(T + 'g112/kits108.js', out); console.log('kit', Object.keys(KIT).length, 'sinergie', SYN.length, 'byte', out.length);
