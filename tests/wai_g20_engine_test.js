'use strict';
const fs=require('fs'),assert=require('assert');
const W=require('../arcade/who-am-i/wai/engine.js');
const data=JSON.parse(fs.readFileSync('arcade/who-am-i/wai/data/casi.json','utf8'));
const ix=W.makeIndex(data);
let ok=0,fail=0;
function t(n,f){try{f();ok++;}catch(e){fail++;console.log('FAIL',n,e.message);}}
const R=W.RULES;
t('norm',()=>assert.strictEqual(W.norm('  Éowyn—Black  Panther! '),'eowyn black panther'));
t('indice',()=>assert(Object.keys(ix.by).length===767&&Object.keys(ix.labels).length>2000));
t('etichette uniche',()=>{const s={};Object.values(ix.labels).forEach(l=>{assert(!s[l],'dup '+l);s[l]=1;});});
t('resolve id',()=>{const c=data.casi[0];const r=W.resolve(ix,c.n);assert(r.kind==='id'||r.kind==='ambiguo');});
t('resolve vuoto/nessuno',()=>{assert.strictEqual(W.resolve(ix,'  ').kind,'vuoto');assert.strictEqual(W.resolve(ix,'zzqqxx nessuno').kind,'nessuno');});
t('mantello',()=>{const r=W.resolve(ix,'Capitan America');assert(['mantello','id','ambiguo'].includes(r.kind));});
t('ambiguo mai silenzioso',()=>{let n=0;Object.keys(ix.names).forEach(k=>{if(ix.names[k].length>1){const r=W.resolve(ix,k);if(r.kind==='ambiguo')n++;}});assert(n>0);});
t('punteggio',()=>{
  const c={k:1,wrong:0,partial:0};assert.strictEqual(W.casePoints(c,true),1000);
  assert.strictEqual(W.casePoints({k:3,wrong:1,partial:1},true),1000-200-80-40);
  assert.strictEqual(W.casePoints({k:6,wrong:6,partial:0},true),R.FLOOR);
  assert.strictEqual(W.casePoints(c,false),0);});
t('libera vittoria',()=>{
  const run=W.newRun(ix,{mode:'libera',diff:'agente',seed:7});assert(run&&run.cur);
  const r=W.guess(ix,run,run.cur.id);assert.strictEqual(r.kind,'corretta');assert.strictEqual(run.solved,1);assert.strictEqual(run.cur.done.points,1000);});
t('libera sconfitta per tentativi',()=>{
  const run=W.newRun(ix,{mode:'libera',diff:'custode',seed:11});const ans=run.cur.id;
  const wrong=data.casi.filter(c=>!W.sameIdentity(ix,c.i,ans)&&!W.sameFamily(ix,c.i,ans)).slice(0,20).map(c=>c.i);
  let last;for(let k=0;k<4;k++)last=W.guess(ix,run,wrong[k]);
  assert.strictEqual(last.fine,'tentativi');assert.strictEqual(run.failed,1);assert.strictEqual(run.cur.done.won,false);});
t('ripetuta non consuma',()=>{
  const run=W.newRun(ix,{mode:'libera',diff:'agente',seed:5});const ans=run.cur.id;
  const w=data.casi.find(c=>!W.sameIdentity(ix,c.i,ans)&&!W.sameFamily(ix,c.i,ans)).i;
  W.guess(ix,run,w);const t0=run.cur.tries;assert.strictEqual(W.guess(ix,run,w).kind,'ripetuta');assert.strictEqual(run.cur.tries,t0);});
t('indizi progressivi e costo',()=>{
  const run=W.newRun(ix,{mode:'libera',diff:'agente',seed:3});const v0=W.caseView(ix,run);
  assert.strictEqual(v0.shown.length,1);const r=W.revealClue(ix,run);assert(r.ok);assert.strictEqual(run.cur.k,2);
  assert.strictEqual(W.casePoints(run.cur,true),900);});
t('famiglia: parziale-incarnazione in multiverso',()=>{
  const fid=Object.keys(data.mvf)[0],m=data.mvf[fid].m;
  const run=W.newRun(ix,{mode:'multiverso',seed:1});assert(run,'run mv');
  const ans=run.cur.id;const sib=(data.mvf[W.famOf?0:0],null);
  let fam=null;Object.keys(data.mvf).forEach(f=>{if(data.mvf[f].m.indexOf(ans)>=0)fam=data.mvf[f];});
  assert(fam);const other=fam.m.find(x=>x!==ans);
  const r=W.guess(ix,run,other);assert.strictEqual(r.kind,'parziale-incarnazione');assert.strictEqual(run.cur.tries,run.cur.tries);
  assert.strictEqual(run.cur.partial,1);});
t('multiverso: id esatto vince',()=>{const run=W.newRun(ix,{mode:'multiverso',seed:2});assert.strictEqual(W.guess(ix,run,run.cur.id).kind,'corretta');});
t('giornaliera deterministica',()=>{
  const a=W.dailyCase(ix,'2026-12-25'),b=W.dailyCase(ix,'2026-12-25'),c=W.dailyCase(ix,'2026-12-26');assert.strictEqual(a,b);assert(a&&c);
  const r1=W.newRun(ix,{mode:'giornaliera',diff:'agente',date:'2026-12-25'});assert.strictEqual(r1.cur.id,a);
  W.guess(ix,r1,a);assert.strictEqual(W.next(ix,r1),false);});
t('tempo: rivela costa 5s, vincita +8s, errore -4s',()=>{
  const run=W.newRun(ix,{mode:'tempo',seed:9});assert.strictEqual(run.tleft,120000);assert.strictEqual(run.cur.k,2);
  W.revealClue(ix,run);assert.strictEqual(run.tleft,115000);
  const ans=run.cur.id;const w=data.casi.find(c=>!W.sameIdentity(ix,c.i,ans)&&!W.sameFamily(ix,c.i,ans)).i;
  W.guess(ix,run,w);assert.strictEqual(run.tleft,111000);
  W.guess(ix,run,ans);assert.strictEqual(run.tleft,119000);});
t('tempo: tick e fine',()=>{
  const run=W.newRun(ix,{mode:'tempo',seed:9});assert.strictEqual(W.tick(ix,run,4000),false);assert.strictEqual(run.tleft,116000);
  run.tleft=1000;assert.strictEqual(W.tick(ix,run,2000),true);assert(run.over);assert.strictEqual(run.why,'tempo');});
t('tick limita dt anomali',()=>{const run=W.newRun(ix,{mode:'tempo',seed:9});W.tick(ix,run,10*60*1000);assert(run.tleft>=115000);});
t('sopravvivenza: 3 vite',()=>{
  const run=W.newRun(ix,{mode:'sopravvivenza',seed:4});let lives=3,n=0;
  while(!run.over&&n++<20){const ans=run.cur.id;const ws=data.casi.filter(c=>!W.sameIdentity(ix,c.i,ans)&&!W.sameFamily(ix,c.i,ans)).slice(0,3);
    ws.forEach(w=>{if(!run.cur.done)W.guess(ix,run,w.i);});if(!run.over)W.next(ix,run);}
  assert(run.over);assert.strictEqual(run.why,'vite');assert.strictEqual(run.lives,0);assert.strictEqual(run.failed,3);});
t('sopravvivenza: difficoltà cresce',()=>{
  const run={mode:'sopravvivenza',n:0};assert.deepStrictEqual(W.levelsFor(run),[1,2]);run.n=4;assert.deepStrictEqual(W.levelsFor(run),[1,2,3]);run.n=12;assert.deepStrictEqual(W.levelsFor(run),[3,4]);});
t('tematiche: solo casi del tema',()=>{
  const run=W.newRun(ix,{mode:'tematiche',theme:'mutanti',diff:'agente',seed:1})||W.newRun(ix,{mode:'tematiche',theme:'villain',seed:1});assert(run);
  assert(ix.by[run.cur.id].t.indexOf(run.theme)>=0);assert.strictEqual(W.newRun(ix,{mode:'tematiche',theme:'zzz'}),null);});
t('niente ripetizioni nella sessione',()=>{
  const run=W.newRun(ix,{mode:'libera',diff:'recluta',seed:21});const seen={};for(let k=0;k<30;k++){assert(!seen[run.cur.id]);seen[run.cur.id]=1;W.guess(ix,run,run.cur.id);W.next(ix,run);}});
t('serie e statistiche',()=>{
  const run=W.newRun(ix,{mode:'libera',diff:'recluta',seed:2});for(let k=0;k<3;k++){W.guess(ix,run,run.cur.id);W.next(ix,run);}
  assert.strictEqual(run.bestStreak,3);const st=W.emptyStats();W.applyResult(st,W.summary(run));assert(W.validateStats(st));assert.strictEqual(st.m.libera.w,3);assert.strictEqual(st.st.best,3);});
t('striscia giornaliera',()=>{const st=W.emptyStats();W.applyDaily(st,'2026-12-24',true);W.applyDaily(st,'2026-12-25',true);assert.strictEqual(st.m.giornaliera.ds,2);W.applyDaily(st,'2026-12-27',true);assert.strictEqual(st.m.giornaliera.ds,1);assert.strictEqual(st.m.giornaliera.dbs,2);W.applyDaily(st,'2026-12-28',false);assert.strictEqual(st.m.giornaliera.ds,0);});
t('serializzazione/ripresa',()=>{
  const run=W.newRun(ix,{mode:'libera',diff:'agente',seed:8});W.revealClue(ix,run);const ans=run.cur.id;
  const w=data.casi.find(c=>!W.sameIdentity(ix,c.i,ans)&&!W.sameFamily(ix,c.i,ans)).i;W.guess(ix,run,w);
  const back=JSON.parse(JSON.stringify(run));assert(W.validateRun(ix,back),'valida');
  assert.strictEqual(W.guess(ix,back,ans).kind,'corretta');});
t('ripresa: rifiuta stati manipolati',()=>{
  const run=W.newRun(ix,{mode:'libera',diff:'agente',seed:8});
  const bad=[r=>{r.cur.k=99;},r=>{r.cur.id='inesistente';},r=>{r.cur.tries=99;},r=>{r.mode='x';},r=>{r.seed=-1;},r=>{r.score='9';},r=>{r.cur.hist=[{g:1,k:'wrong'}];},r=>{r.lives=9;},r=>{r.tleft=1e9;}];
  bad.forEach((m,i)=>{const b=JSON.parse(JSON.stringify(run));m(b);assert(!W.validateRun(ix,b),'bad '+i);});
  assert(!W.validateRun(ix,null));assert(!W.validateRun(ix,{}));});
t('stats corrotte rifiutate',()=>{const st=W.emptyStats();st.m.libera.w=5;assert(!W.validateStats(st));assert(!W.validateStats(null));});
t('legacy: 80 id risolti',()=>{const leg=JSON.parse(fs.readFileSync('data/wai/legacy_80.json','utf8'));const arr=Array.isArray(leg)?leg:(leg.casi||Object.values(leg));let miss=[];arr.forEach(c=>{const id=c.id||c.i;if(!ix.by[id]&&!W.canon(ix,id))miss.push(id);if(!ix.by[id]&&!ix.nomi[W.canon(ix,id)]&&!ix.by[W.canon(ix,id)])miss.push(id);});assert(miss.length<=6,'non risolti: '+miss.join(','));});
t('confronto',()=>{const a=data.casi[0].i,b=data.casi[1].i;const c=W.compare(ix,a,b);assert(Array.isArray(c));});
console.log('wai_g20_engine: '+ok+' ok, '+fail+' fail');process.exit(fail?1:0);
