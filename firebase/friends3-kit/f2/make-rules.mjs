// Genera database.rules.f2.json = regole F1 collaudate (f1/database.rules.f1.json, NON modificate) + DUE restrizioni motivate sull'archiviazione della chat.
// Nessuna regola viene allentata: ogni modifica AGGIUNGE una condizione.
//  1) archive/pending/removed: l'incremento del contatore è ammesso SOLO insieme alla cancellazione effettiva del messaggio indicato da cnt/last
//     (prima poteva essere incrementato da solo → contatore scollegato dalle cancellazioni).
//  2) chat/$mid, ramo di modifica/eliminazione logica: bloccato per i messaggi compresi nell'intervallo (ts <= upTo) di una proposta di archiviazione in corso
//     (prima un messaggio poteva essere modificato DOPO l'impronta e poi cancellato con il contenuto vecchio → perdita della modifica).
// Uso: node f2/make-rules.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const here = p => new URL(p, import.meta.url);
const r = JSON.parse(readFileSync(here('../f1/database.rules.f1.json'), 'utf8'));
const pair = r.rules.pairs.$pid;
function rep(obj, key, from, to) { const s = obj[key]; if (typeof s !== 'string' || s.split(from).length !== 2) { console.error('PUNTO DI MODIFICA NON TROVATO (o non unico):', key, from.slice(0, 60)); process.exit(2); } obj[key] = s.replace(from, to); }
// 1) removed accoppiato alla cancellazione
const P3 = "newData.parent().parent().parent()";
rep(pair.archive.pending.removed, '.write', "&&newData.val()<=root.child('pairs/'+$pid+'/archive/pending/n').val()",
  "&&newData.val()<=root.child('pairs/'+$pid+'/archive/pending/n').val()&&root.child('pairs/'+$pid+'/chat/'+" + P3 + ".child('cnt/last').val()).exists()&&!" + P3 + ".child('chat/'+" + P3 + ".child('cnt/last').val()).exists()");
// 2) congelamento delle modifiche nell'intervallo in archiviazione
rep(pair.chat.$mid, '.write', "(data.exists()&&!newData.child('rx').exists()&&!data.child('del').exists()&&",
  "(data.exists()&&(!root.child('pairs/'+$pid+'/archive/pending').exists()||data.child('ts').val()>root.child('pairs/'+$pid+'/archive/pending/upTo').val())&&!newData.child('rx').exists()&&!data.child('del').exists()&&");
const out = JSON.stringify(r, null, 1) + '\n', file = here('./database.rules.f2.json');
if (process.argv.includes('--check')) { if (readFileSync(file, 'utf8') !== out) { console.error('database.rules.f2.json non coincide con il generatore'); process.exit(1); } console.log('F2 rules: coerenti col generatore'); }
else { writeFileSync(file, out); console.log('scritto', fileURLToPath(file)); }
