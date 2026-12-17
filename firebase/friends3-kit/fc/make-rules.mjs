// Genera database.rules.fc.json = regole F3 collaudate (f3/database.rules.f3.json, NON modificate) + modello a EPOCHE DEL CANALE (R-001, Consegna C).
// Idea: i contenuti condivisi vivono sotto pairs/$pid/c/$e/<nodo> dove $e = meta/ep (stringa casuale). Un ascoltatore agganciato a un'epoca NON riceve nulla di ciò che viene
// scritto in un'altra epoca. L'epoca ruota IN MODO ATOMICO (imposto dalle regole) a: revoca (active→closed), riattivazione (closed→active) e primo blocco.
// 1) rotazione atomica imposta dalle regole · 2) nessun cambio di stato/blocco senza rotazione · 3) nessuna lettura da percorsi genitori (pairs/$pid e c/ hanno .read false; si legge solo per percorso esatto c/$e/<nodo>)
// 4) nessuna scrittura su epoche non correnti (né sul vecchio percorso «legacy» dopo la prima rotazione) · 5) storico conservato (le vecchie epoche non si cancellano)
// 6) recupero dello storico solo con doppio consenso hist/$e/$uid · 7) mai con un blocco attivo · 8–10) lato client / sospensione sicura (database.rules.suspend.json).
// Uso: node fc/make-rules.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { structureProblems, indexOnMap } from './rules-structure.mjs';
const here = p => new URL(p, import.meta.url);
const r = JSON.parse(readFileSync(here('../f3/database.rules.f3.json'), 'utf8'));
const root = r.rules, pair = root.pairs.$pid;
const AUTH = "auth!=null&&auth.token.email_verified===true";
const PIDN = p => "root.child('pairs/'+$pid+'/" + p + "')";
const memOnly = AUTH + "&&root.child('pairs/'+$pid+'/members/'+auth.uid).val()===true";
const MEM = memOnly + "&&" + PIDN("meta/state") + ".val()===" + "'active'&&!" + PIDN("block") + ".exists()";
const CONT = ['chat', 'rx', 'read', 'cnt', 'archive', 'card', 'pm', 'pmi', 'ev', 'duel', 'rt', 'dsc', 'rk', 'lr', 'col'];
const HISTN = ['chat', 'rx', 'read', 'cnt', 'archive', 'ev', 'duel', 'rk', 'col'];     // nodi con lettura «semplice» (membri): recuperabili con doppio consenso. Gli altri non vengono mai riletti da un'epoca passata.
const EPV = PIDN('meta/ep');
const EPW = EPV + ".val()===$e";
const histOK = E => ['createdBy', 'partner'].map(k => "root.child('pairs/'+$pid+'/hist/'+" + E + "+'/'+" + PIDN('meta/' + k) + ".val()).val()===true").join('&&');
function fail(m) { console.error('PUNTO DI MODIFICA NON TROVATO:', m); process.exit(1); }
const clone = o => JSON.parse(JSON.stringify(o));
// F3-R3: pulizia delle sessioni rt concluse/annullate (solo il creatore, solo se st = d|x). Nessun'altra scrittura/cancellazione viene allentata.
{ const w = pair.rt.$did['.write']; if (typeof w !== 'string') fail('rt.write');
  pair.rt.$did['.write'] = "(" + w + ")||(" + MEM + "&&data.exists()&&!newData.exists()&&data.child('by').val()===auth.uid&&(data.child('st').val()==='d'||data.child('st').val()==='x'))"; }
const ABS = new RegExp("'pairs/'\\+\\$pid\\+'/(" + CONT.join('|') + ")([/'])", 'g');
function xform(node, name, mode) {   // mode 'ep' = copia annidata sotto c/$e ; 'legacy' = nodo storico (epoca 0)
  const out = {};
  for (const [k, v] of Object.entries(node)) {
    if (typeof v === 'string') {
      let s = mode === 'ep' ? v.replace(ABS, "'pairs/'+$pid+'/c/'+$e+'/$1$2") : v;
      if (k === '.write') s = mode === 'ep' ? "(" + s + ")&&" + EPW : "(" + s + ")&&!" + EPV + ".exists()";
      else if (k === '.read') {
        const plain = v === MEM && HISTN.includes(name);
        const cur = mode === 'ep' ? "(" + s + ")&&" + EPW : "(" + s + ")&&!" + EPV + ".exists()";
        const E = mode === 'ep' ? "$e" : "'0'", notCur = mode === 'ep' ? "!(" + EPW + ")" : EPV + ".exists()";
        s = plain ? "(" + cur + ")||(" + memOnly + "&&!" + PIDN('block') + ".exists()&&" + notCur + "&&" + histOK(E) + ")" : cur;
      }
      out[k] = s;
    } else if (typeof v === 'boolean') out[k] = v;
    // CAUSA RADICE del collaudo ufficiale negativo (Invalid indexOn expression, 108:18): un array è typeof 'object' e, passando dal ramo ricorsivo,
    // Object.entries lo trasformava in {"0":"ts"}. Gli array (solo .indexOn) si copiano come array; qualunque altro tipo è un errore esplicito.
    else if (Array.isArray(v)) { if (k !== '.indexOn') fail('array inatteso in ' + name + '/' + k); out[k] = v.slice(); }
    else if (v && typeof v === 'object') out[k] = xform(v, name, mode);
    else fail('valore non gestito in ' + name + '/' + k);
  }
  return out;
}
const nested = {};
for (const n of CONT) { if (!pair[n]) fail(n); nested[n] = xform(clone(pair[n]), n, 'ep'); pair[n] = xform(clone(pair[n]), n, 'legacy'); }
pair.c = { '.read': false, $e: Object.assign({ '.validate': "$e.matches(/^[A-Za-z0-9]{8,24}$/)" }, nested) };
pair.hist = { '.read': false, $e: { '.validate': "$e==='0'||$e.matches(/^[A-Za-z0-9]{8,24}$/)",
  $uid: { '.read': memOnly, '.write': memOnly + "&&auth.uid===$uid&&!" + PIDN('block') + ".exists()", '.validate': "newData.val()===true", } } };
// registro permanente e immutabile delle epoche (FC-A01)
pair.eps = { '.read': false, $e: { '.write': AUTH + "&&newData.parent().parent().child('members/'+auth.uid).val()===true&&!data.exists()&&newData.val()===true&&newData.parent().parent().child('meta/ep').val()===$e", '.validate': "$e.matches(/^[A-Za-z0-9]{8,24}$/)&&newData.val()===true" } };
// meta: campo ep + rotazione atomica
pair.meta.ep = { '.validate': "newData.isString()&&newData.val().matches(/^[A-Za-z0-9]{8,24}$/)" };
{ const w = pair.meta['.write']; if (!w.startsWith(AUTH + "&&")) fail('meta.write');
  const G = AUTH + "&&data.exists()&&newData.exists()&&root.child('pairs/'+$pid+'/members/'+auth.uid).val()===true&&data.child('state').val()===newData.child('state').val()&&newData.child('rev').val()===data.child('rev').val()+1&&newData.child('partner').val()===data.child('partner').val()&&newData.child('createdBy').val()===data.child('createdBy').val()&&newData.parent().child('block').hasChildren()&&!data.parent().child('block').exists()";
  // FC-A01: UNICITÀ PERMANENTE. Ogni epoca che diventa corrente deve essere registrata in pairs/$pid/eps/$ep (scrivibile una sola volta, mai cancellabile, solo se coincide con meta/ep dopo la scrittura)
  // e NON deve già esistere nel registro PRIMA della scrittura: un'epoca usata non può tornare corrente (E1→E2→E1, E1→E2→E3→E1), nemmeno da un client alterato. Vale anche alla creazione del Nexus.
  const FRESH = "!root.child('pairs/'+$pid+'/eps/'+newData.child('ep').val()).exists()&&newData.parent().child('eps/'+newData.child('ep').val()).val()===true";
  const ROT = "newData.child('ep').isString()&&newData.child('ep').val()!==data.child('ep').val()&&" + FRESH + "&&(data.child('state').val()!==newData.child('state').val()||(newData.parent().child('block').hasChildren()&&!data.parent().child('block').exists()))";
  const EPOK = "((!data.exists()&&(!newData.child('ep').exists()||(" + FRESH + ")))||!newData.exists()||(newData.child('ep').val()===data.child('ep').val()&&data.child('state').val()===newData.child('state').val())||(" + ROT + "))";
  pair.meta['.write'] = "((" + w + ")||(" + G + "))&&" + EPOK; }
// block: il PRIMO blocco richiede la rotazione dell'epoca nella stessa scrittura atomica (condizione 2)
{ const b = pair.block.$uid; if (typeof b['.write'] !== 'string') fail('block');
  b['.write'] = "(" + b['.write'] + ")&&(" + PIDN('block') + ".exists()||!newData.exists()||newData.parent().parent().child('meta/ep').val()!==" + EPV + ".val())"; }
// Autocontrollo prima di scrivere: forma delle regole (ricorsiva, anche nei canali a epoche) e fedeltà di ogni .indexOn della base F3 (legacy + c/$e).
{ const probl = structureProblems(r); if (probl.length) { console.error('REGOLE FC NON VALIDE NELLA FORMA:\n - ' + probl.join('\n - ')); process.exit(1); }
  const base = indexOnMap(JSON.parse(readFileSync(here('../f3/database.rules.f3.json'), 'utf8'))), got = indexOnMap(r);
  for (const [p, v] of base) {
    const leg = p, ep = p.replace('/pairs/$pid/', '/pairs/$pid/c/$e/');
    if (got.get(leg) !== v) { console.error('.indexOn legacy alterato o mancante: ' + leg); process.exit(1); }
    if (got.get(ep) !== v) { console.error('.indexOn del canale a epoche alterato o mancante: ' + ep); process.exit(1); }
  }
  if (got.size !== base.size * 2) { console.error('numero di .indexOn inatteso: base ' + base.size + ' (attesi ' + base.size * 2 + '), generate ' + got.size); process.exit(1); } }
const out = JSON.stringify(r, null, 1) + '\n', file = here('./database.rules.fc.json');
const susp = JSON.stringify({ rules: { '.read': false, '.write': false } }, null, 1) + '\n', sfile = here('./database.rules.suspend.json');
if (process.argv.includes('--check')) { if (readFileSync(file, 'utf8') !== out || readFileSync(sfile, 'utf8') !== susp) { console.error('regole fc non coincidono con il generatore'); process.exit(1); } console.log('fc rules: coerenti con il generatore'); }
else { writeFileSync(file, out); writeFileSync(sfile, susp); console.log('scritto', fileURLToPath(file)); }
