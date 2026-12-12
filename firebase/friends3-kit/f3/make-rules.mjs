// Genera database.rules.f3.json = regole F2 collaudate (f2/database.rules.f2.json, NON modificate) + estensioni F3.
// Nessuna regola esistente viene allentata se non per i soli rami indicati qui, sempre AGGIUNGENDO una clausola `||` strettamente più stretta:
//  A) F2-01 annullamento/ritiro: meta (cancellazione del solo creatore, solo se attivo e SENZA partner), members/$uid (il creatore toglie sé stesso, solo senza partner),
//     join/$uid (l'invitato ritira la propria richiesta finché non è membro; il creatore rifiuta/rimuove le richieste finché non c'è partner).
//     Nessun percorso permette di cancellare un Nexus con due membri, né di cancellare chat/consensi/blocchi/archivio.
//  B) Attività condivise F3 sotto pairs/$pid: pm (Match Film, lettura reciproca solo se ENTRAMBI «Sì»), ev (Serate), duel (Duelli, punteggio scritto una volta, visibile solo dopo il proprio),
//     rk (Rankings condivisi), lr (Live Room a due), col (raccolte condivise). Tutte: solo membri verificati, Nexus attivo e nessun blocco.
// Uso: node f3/make-rules.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const here = p => new URL(p, import.meta.url);
const r = JSON.parse(readFileSync(here('../f2/database.rules.f2.json'), 'utf8'));
const root = r.rules, pair = root.pairs.$pid;
const AUTH = "auth!=null&&auth.token.email_verified===true";
const PIDN = p => "root.child('pairs/'+$pid+'/" + p + "')";
const memOnly = AUTH + "&&root.child('pairs/'+$pid+'/members/'+auth.uid).val()===true";
const MEM = memOnly + "&&" + PIDN("meta/state") + ".val()===" + "'active'&&!" + PIDN("block") + ".exists()";
function fail(m) { console.error('PUNTO DI MODIFICA NON TROVATO:', m); process.exit(1); }
function or(obj, key, clause, prefix) { const s = obj[key]; if (typeof s !== 'string' || !s.startsWith(prefix)) fail(key); obj[key] = prefix + "&&((" + s.slice(prefix.length + 2) + ")||(" + clause + "))"; }
// A1) meta: cancellazione del Nexus senza partner, solo dal creatore
// A02: la cancellazione è accettata SOLO se la stessa scrittura atomica toglie anche l'ultimo membro e l'indice userPairs del creatore e non lascia richieste `join` orfane
//      (il creatore deve rimuovere quelle che conosce; una richiesta arrivata nel frattempo fa fallire l'annullamento, che il client riprova con l'elenco aggiornato).
or(pair.meta, '.write', "data.exists()&&!newData.exists()&&auth.uid===data.child('createdBy').val()&&data.child('state').val()==='active'&&!data.child('partner').exists()"
  + "&&!newData.parent().child('members').hasChildren()&&!newData.parent().child('join').hasChildren()&&!newData.parent().parent().parent().child('userPairs/'+auth.uid+'/'+$pid).exists()", AUTH);
// A2) members/$uid: il creatore toglie sé stesso solo senza partner e solo insieme alla cancellazione del Nexus (verificato dalla regola su meta nella stessa scrittura atomica)
or(pair.members.$uid, '.write', "auth.uid===$uid&&data.exists()&&!newData.exists()&&" + PIDN("meta/createdBy") + ".val()===auth.uid&&!" + PIDN("meta/partner") + ".exists()&&!newData.parent().parent().child('meta').exists()", AUTH);
// A3) join/$uid: ritiro dell'invitato (finché non è membro) o rifiuto/rimozione da parte del creatore (finché non c'è partner)
or(pair.join.$uid, '.write', "data.exists()&&!newData.exists()&&((auth.uid===$uid&&!" + "root.child('pairs/'+$pid+'/members/'+$uid)" + ".exists())||(" + PIDN("meta/createdBy") + ".val()===auth.uid&&!" + PIDN("meta/partner") + ".exists()))", AUTH);
// A2b) userPairs/$uid/$pid: l'indice si può togliere soltanto nella stessa scrittura che cancella meta (nessun indice orfano / Nexus senza indice)
{ const up = root.userPairs.$uid.$pid; if (typeof up['.write'] !== 'string') fail('userPairs');
  up['.write'] = "(" + up['.write'] + ")&&(newData.exists()||!newData.parent().parent().parent().child('pairs/'+$pid+'/meta').exists())"; }
// A4) card/$uid: il creatore può togliere la propria card insieme alla cancellazione del Nexus (già consentito dalla regola F2 finché attivo: nessuna modifica)
// B) attività condivise
const num = (path, lo, hi) => `${path}.isNumber()&&${path}.val()>=${lo}&&${path}.val()<=${hi}`;
const str = (path, max) => `${path}.isString()&&${path}.val().length<=${max}`;
// pm/pmi (Match Film): `pm/$fid/$uid` = il mio «Sì» (letto dal partner solo se ha detto «Sì» sullo stesso film); `pmi/$uid/$fid` = indice PRIVATO dei miei «Sì» (solo io lo leggo) per riallineare
// più dispositivi dello stesso account. I due nodi nascono e muoiono SEMPRE nella stessa scrittura. Il ritiro (cancellazione) del proprio «Sì» resta possibile anche a Nexus chiuso/bloccato.
const PMC = "newData.parent().parent().parent().child('pmi/'+auth.uid+'/'+$fid).exists()";
pair.pm = { '.read': false, $fid: { '.validate': "$fid.matches(/^[0-9]{3}$/)", $uid: {
  '.read': MEM + "&&(auth.uid===$uid||root.child('pairs/'+$pid+'/pm/'+$fid+'/'+auth.uid+'/v').val()==='s')",
  '.write': "auth.uid===$uid&&((" + MEM + "&&newData.exists()===" + PMC + ")||(" + memOnly + "&&data.exists()&&!newData.exists()&&!" + PMC + "))", '.validate': "newData.hasChildren(['v','ts'])",
  v: { '.validate': "newData.val()==='s'" }, ts: { '.validate': num('newData', 1, '9e15') + "&&newData.val()<=now+300000" }, $o: { '.validate': false } } } };
const PIC = "newData.parent().parent().parent().child('pm/'+$fid+'/'+auth.uid).exists()";
pair.pmi = { '.read': false, $uid: { '.read': MEM + "&&auth.uid===$uid", $fid: {
  '.write': "auth.uid===$uid&&((" + MEM + "&&newData.exists()===" + PIC + ")||(" + memOnly + "&&data.exists()&&!newData.exists()&&!" + PIC + "))",
  '.validate': "$fid.matches(/^[0-9]{3}$/)&&newData.val()===true" } } };
const EVF = (k, extra) => ({ '.write': MEM + "&&data.parent().child('by').val()===auth.uid&&data.parent().child('st').val()==='p'&&data.exists()", '.validate': extra });
pair.ev = { '.read': MEM, $eid: {
  '.validate': "$eid.matches(/^[A-Za-z0-9_-]{4,24}$/)&&newData.hasChildren(['by','t','d','st','ts'])",
  '.write': MEM + "&&((!data.exists()&&newData.child('by').val()===auth.uid&&newData.child('st').val()==='p')||(data.exists()&&!newData.exists()&&data.child('by').val()===auth.uid&&data.child('st').val()!=='f'))",
  t: { '.write': MEM + "&&data.exists()&&data.parent().child('by').val()===auth.uid&&data.parent().child('st').val()==='p'", '.validate': "newData.isString()&&newData.val().length>=1&&newData.val().length<=60" },
  d: { '.write': MEM + "&&data.exists()&&data.parent().child('by').val()===auth.uid&&data.parent().child('st').val()==='p'", '.validate': num('newData', 1, '9e15') },
  fid: { '.write': MEM + "&&data.parent().child('by').val()===auth.uid&&data.parent().child('st').val()==='p'", '.validate': "newData.isString()&&newData.val().matches(/^[0-9]{3}$/)" },
  pl: { '.write': MEM + "&&data.parent().child('by').val()===auth.uid&&data.parent().child('st').val()==='p'", '.validate': str('newData', 60) },
  nt: { '.write': MEM + "&&data.parent().child('by').val()===auth.uid&&data.parent().child('st').val()==='p'", '.validate': str('newData', 200) },
  st: { '.write': MEM + "&&data.exists()&&(data.val()==='p'||data.val()==='c')&&(newData.val()==='x'||newData.val()==='f'||newData.val()==='c'||(newData.val()==='p'&&data.val()==='c'&&data.parent().child('by').val()===auth.uid))", '.validate': "newData.val()==='p'||newData.val()==='c'||newData.val()==='x'||newData.val()==='f'" },
  ts: { '.validate': "newData.isNumber()" },
  ok: { $uid: { '.write': MEM + "&&auth.uid===$uid", '.validate': "newData.isNumber()" } },
  $o: { '.validate': false } } };
// `by` deve essere il creatore dell'evento: la regola di creazione lo vincola già a auth.uid; qui si impedisce solo di cambiarlo
pair.ev.$eid.by = { '.validate': "newData.isString()&&(!data.exists()||data.val()===newData.val())" };
pair.duel = { '.read': MEM, $did: {
  '.validate': "$did.matches(/^[A-Za-z0-9_-]{4,24}$/)&&newData.hasChildren(['by','seed','n','qh','st','ts'])",
  '.write': MEM + "&&!data.exists()&&newData.child('by').val()===auth.uid&&newData.child('st').val()==='o'",
  m: { '.validate': "newData.val()==='r'" },
  by: { '.validate': "newData.isString()" }, seed: { '.validate': num('newData', 1, 4294967295) }, n: { '.validate': num('newData', 3, 30) },
  qh: { '.validate': "newData.isString()&&newData.val().length<=40||newData.isNumber()" }, ts: { '.validate': "newData.isNumber()" },
  st: { '.write': MEM + "&&data.exists()&&data.val()==='o'&&newData.val()==='a'", '.validate': "newData.val()==='o'||newData.val()==='a'" },
  $o: { '.validate': false } } };
// rt (Duelli in TEMPO REALE, D4): sessione condivisa `rt/$did` collegata a `duel/$did` (m:'r'). Stati st: l=sala d'attesa, g=partita avviata (t0 = istante comune), d=conclusa, x=annullata/abbandonata.
// p/$uid = presenza (heartbeat ts) e «pronto» (rd); pg/$uid = avanzamento dal vivo (domande risposte i, punti s, fin). L'avvio lo scrive SOLO il creatore e SOLO con entrambi pronti.
// Il risultato finale resta in `dsc/` (write-once, stessa regola dei duelli asincroni): nessun punteggio, XP o PC nuovo.
const DUEL = "newData.parent().parent().child('duel').child($did)";
const BOTHRD = ["createdBy", "partner"].map(k => "root.child('pairs/'+$pid+'/rt/'+$did+'/p/'+root.child('pairs/'+$pid+'/meta/" + k + "').val()+'/rd').val()===true").join("&&");
pair.rt = { '.read': MEM, $did: {
  '.validate': "$did.matches(/^[A-Za-z0-9_-]{4,24}$/)&&newData.hasChildren(['by','seed','n','qh','st','ts'])",
  '.write': MEM + "&&!data.exists()&&newData.child('by').val()===auth.uid&&newData.child('st').val()==='l'&&" + DUEL + ".child('m').val()==='r'&&" + DUEL + ".child('seed').val()===newData.child('seed').val()&&" + DUEL + ".child('n').val()===newData.child('n').val()",
  by: { '.validate': "newData.isString()" }, seed: { '.validate': num('newData', 1, 4294967295) }, n: { '.validate': num('newData', 3, 30) },
  qh: { '.validate': "newData.isString()&&newData.val().length<=40||newData.isNumber()" }, ts: { '.validate': "newData.isNumber()" },
  st: { '.write': MEM + "&&data.exists()&&((data.val()==='l'&&newData.val()==='g'&&data.parent().child('by').val()===auth.uid&&" + BOTHRD + ")||((data.val()==='l'||data.val()==='g')&&newData.val()==='x')||(data.val()==='g'&&newData.val()==='d'))",
    '.validate': "newData.val()==='l'||newData.val()==='g'||newData.val()==='d'||newData.val()==='x'" },
  t0: { '.write': MEM + "&&!data.exists()&&data.parent().child('by').val()===auth.uid&&newData.parent().child('st').val()==='g'", '.validate': num('newData', 1, '9e15') + "&&newData.val()<=now+120000&&newData.val()>=now-120000" },
  p: { $uid: { '.write': MEM + "&&auth.uid===$uid&&root.child('pairs/'+$pid+'/rt/'+$did+'/st').val()!=='x'", '.validate': "newData.hasChildren(['ts'])", ts: { '.validate': "newData.isNumber()&&newData.val()<=now+300000" }, rd: { '.validate': "newData.isBoolean()" }, $o: { '.validate': false } } },
  pg: { $uid: { '.write': MEM + "&&auth.uid===$uid&&root.child('pairs/'+$pid+'/rt/'+$did+'/st').val()==='g'", '.validate': "newData.hasChildren(['i','s'])&&newData.child('s').val()<=newData.child('i').val()",
    i: { '.validate': num('newData', 0, 30) }, s: { '.validate': num('newData', 0, 30) }, fin: { '.validate': "newData.isBoolean()" }, $o: { '.validate': false } } },
  $o: { '.validate': false } } };
pair.dsc = { $did: { $uid: {
  '.read': MEM + "&&(auth.uid===$uid||root.child('pairs/'+$pid+'/dsc/'+$did+'/'+auth.uid).exists())",
  '.write': MEM + "&&auth.uid===$uid&&!data.exists()&&newData.exists()&&root.child('pairs/'+$pid+'/duel/'+$did+'/st').val()==='o'",
  '.validate': "newData.hasChildren(['s','tot','ms','ts'])&&newData.child('tot').val()===root.child('pairs/'+$pid+'/duel/'+$did+'/n').val()&&newData.child('s').val()<=newData.child('tot').val()",
  s: { '.validate': num('newData', 0, 30) }, tot: { '.validate': num('newData', 3, 30) }, ms: { '.validate': num('newData', 0, 36000000) }, ts: { '.validate': "newData.isNumber()" }, $o: { '.validate': false } } } };
pair.rk = { '.read': MEM, $uid: { $rid: { '.write': "auth.uid===$uid&&((" + MEM + ")||(" + memOnly + "&&data.exists()&&!newData.exists()))", '.validate': "$rid.matches(/^[A-Za-z0-9_-]{4,40}$/)&&newData.hasChildren(['t','k','it','ts'])",
  t: { '.validate': "newData.isString()&&newData.val().length>=1&&newData.val().length<=60" }, k: { '.validate': "newData.val()==='top'||newData.val()==='tier'" }, p: { '.validate': str('newData', 30) },
  it: { '.validate': str('newData', 2400) }, ts: { '.validate': "newData.isNumber()" }, $o: { '.validate': false } } } };
pair.lr = { '.read': MEM, fid: { '.write': MEM, '.validate': "newData.isString()&&newData.val().matches(/^[0-9]{3}$/)" },
  st: { '.write': MEM, '.validate': "newData.val()==='on'||newData.val()==='off'" }, by: { '.write': MEM + "&&newData.val()===auth.uid", '.validate': "newData.isString()" },
  ts: { '.write': MEM, '.validate': "newData.isNumber()" },
  p: { $uid: { '.write': MEM + "&&auth.uid===$uid", '.validate': "newData.hasChildren(['ts'])||newData.val()===null", ts: { '.validate': "newData.isNumber()" }, e: { '.validate': str('newData', 8) }, $o: { '.validate': false } } },
  $o: { '.validate': false } };
pair.col = { '.read': MEM, $cid: {
  '.validate': "$cid.matches(/^[A-Za-z0-9_-]{4,24}$/)&&newData.hasChildren(['n','by','ts'])",
  '.write': MEM + "&&((!data.exists()&&newData.child('by').val()===auth.uid)||(data.exists()&&!newData.exists()&&data.child('by').val()===auth.uid))",
  n: { '.write': MEM + "&&data.exists()", '.validate': "newData.isString()&&newData.val().length>=1&&newData.val().length<=40" }, by: { '.validate': "newData.isString()&&(!data.exists()||data.val()===newData.val())" }, ts: { '.validate': "newData.isNumber()" },
  it: { $fid: { '.write': MEM + "&&data.parent().parent().exists()", '.validate': "$fid.matches(/^[0-9]{3}$/)&&newData.val()===true" } }, $o: { '.validate': false } } };
const out = JSON.stringify(r, null, 1) + '\n', file = here('./database.rules.f3.json');
if (process.argv.includes('--check')) { if (readFileSync(file, 'utf8') !== out) { console.error('database.rules.f3.json non coincide con il generatore'); process.exit(1); } console.log('F3 rules: coerenti con il generatore'); }
else { writeFileSync(file, out); console.log('scritto', fileURLToPath(file)); }
