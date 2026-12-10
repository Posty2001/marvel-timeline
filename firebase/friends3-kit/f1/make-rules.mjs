// Genera database.rules.f1.json = baseline collaudata (database.rules.json, NON modificata) + DUE aggiunte motivate:
//  1) pairs/$pid/join/.read per i membri: senza, il creatore non può elencare chi ha chiesto di entrare (il kit F0 conosceva già l'uid).
//  2) pairs/$pid/card/$uid: proiezione dell'identità (DT7), solo il proprietario scrive, solo i membri leggono, whitelist dei campi.
// Uso: node f1/make-rules.mjs [--check]   (--check: fallisce se il file generato non coincide)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const here = p => new URL(p, import.meta.url);
const base = JSON.parse(readFileSync(here('../database.rules.json'), 'utf8'));
const r = JSON.parse(JSON.stringify(base));
const pair = r.rules.pairs.$pid;
const MEM = "auth!=null&&auth.token.email_verified===true&&root.child('pairs/'+$pid+'/members/'+auth.uid).val()===true";
const ACT = "root.child('pairs/'+$pid+'/meta/state').val()==='active'&&!root.child('pairs/'+$pid+'/block').exists()";
// 1) elenco delle richieste: solo membri (il creatore). Il ".read" per singolo uid esistente resta.
pair.join = { '.read': MEM, ...pair.join };
// 2) card (identità condivisa). Chiavi compatte; tutte facoltative tranne n (nome) e av (avatar) = identità minima del legame.
const s = n => ({ '.validate': `newData.isString()&&newData.val().length<=${n}` });
const num = (a, b) => ({ '.validate': `newData.isNumber()&&newData.val()>=${a}&&newData.val()<=${b}` });
pair.card = {
  '.read': `${MEM}&&${ACT}`,
  $uid: {
    '.write': `${MEM}&&auth.uid===$uid&&${ACT}`,
    '.validate': "newData.hasChildren(['n','av','rev'])",
    n: { '.validate': 'newData.isString()&&newData.val().length>=1&&newData.val().length<=20' },
    av: s(60), rev: num(1, 1e9),
    tid: { '.validate': "newData.isString()&&newData.val().matches(/^VAR-[0-9]{6}$/)" },
    mo: s(80), ti: s(60), em: s(120), rk: s(40), se: s(160), ve: s(300), bd: s(300), pe: s(200), or: s(120), pf: s(200),
    lv: num(0, 999), xp: num(0, 1e9),
    $o: { '.validate': false }
  }
};
const out = JSON.stringify(r, null, 1) + '\n';
const file = here('./database.rules.f1.json');
if (process.argv.includes('--check')) { if (readFileSync(file, 'utf8') !== out) { console.error('database.rules.f1.json non coincide con il generatore'); process.exit(1); } console.log('F1 rules: coerenti col generatore'); }
else { writeFileSync(file, out); console.log('scritto', fileURLToPath(file)); }
