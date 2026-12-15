"""Helper Consegna B: apre Rankings con classifiche rappresentative (create via API del motore, nessun dato inventato oltre ai titoli/personaggi del catalogo reale)."""
import sys; sys.path.insert(0, 'tests')
from t2_common import URL
SEED = """async()=>{const RK=window.tvaRankings;const cats=['item','char'];
 async function mk(kind,title,cat,n){const r=await RK.create({kind:kind,title:title,description:'Classifica di prova creata dal motore reale'});
   const res=RK.catalog.search(cat,'',n+5)||[];let rev=r.rev;let cur=r;
   for(const e of res.slice(0,n)){try{const x=await RK.addItem(r.id,{cat:cat,ref:e.ref||e.id,name:e.name||e.title});cur=x&&x.ranking||cur}catch(er){}}
   return r.id}
 const a=await mk('top','I miei Marvel preferiti','item',10);const b=await mk('top','Eroi imprescindibili','char',8);const c=await mk('tier','Tier List dei villain','char',12);
 return [a,b,c]}"""
def open_rk(p):
    p.goto(URL); p.wait_for_timeout(600); p.click('#journeyStartBtn'); p.wait_for_timeout(500)
    t = p.query_selector('text=Inizia la timeline')
    if t: t.click()
    p.wait_for_timeout(1500)
    p.wait_for_function("window.tvaRankings&&window.tvaRankings.catalog")
    ids = p.evaluate(SEED); p.wait_for_timeout(500)
    p.click('#hhPlayRank'); p.wait_for_timeout(1500)
    return ids
