/* TVA Card System G1.6 — componente carta. Solo DOM/SVG creati da codice (nessun innerHTML da dati), compatibile con CSP.
   API: TvaCard.create(f,opt) -> HTMLElement · TvaCard.dossier(f,x) -> HTMLElement
   f = record del roster G1.5 (docs/arcade/g16/data/roster_g15.json): id,name,group,universe,stats,power,tier,cls,clsName,ideal,ab,abDesc,portrait */
(function(W){'use strict';
const NS='http://www.w3.org/2000/svg';
const ROLE={avanguardia:'M5 19 19 5M14 5h5v5M5 14l5 5',stratega:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM15 9l-2 5-5 1 2-5z',ricognitore:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',difensore:'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z',specialista:'m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'};
const RN={avanguardia:'Avanguardia',stratega:'Stratega',ricognitore:'Ricognitore',difensore:'Difensore',specialista:'Specialista'};
const STAT=[['power','Potenza','M13 2 4 14h7l-1 8 9-12h-7z'],['intelligence','Intelletto','M12 3a6 6 0 0 0-3 11.2V17h6v-2.8A6 6 0 0 0 12 3zM9.5 20.5h5'],['speed','Velocità','m5 6 6 6-6 6M12 6l6 6-6 6'],['durability','Resistenza','M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z'],['versatility','Versatilità','m12 3 9 9-9 9-9-9z']];
function svg(tag,a,p){const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);if(p)p.append(e);return e}
function icon(d,cls){const s=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});svg('path',{d},s);if(cls)s.setAttribute('class',cls);return s}
function div(c,t){const e=document.createElement('div');if(c)e.className=c;if(t!=null)e.textContent=t;return e}
/* cornici: viewBox 500x700, colori da variabili CSS della classe (--fr, --fr2) */
function frame(k){const s=svg('svg',{viewBox:'0 0 500 700',class:'frm',preserveAspectRatio:'none','aria-hidden':'true'});
 const F='var(--fr)',G='var(--fr2)';
 svg('rect',{x:5,y:5,width:490,height:690,rx:26,fill:'none',stroke:F,'stroke-width':k>=4?12:10},s);
 svg('rect',{x:18,y:18,width:464,height:664,rx:18,fill:'none',stroke:G,'stroke-width':2,opacity:.8},s);
 const star=(x,y,r,f)=>svg('path',{d:`M${x} ${y-r}L${x+r*.3} ${y-r*.3}L${x+r} ${y}L${x+r*.3} ${y+r*.3}L${x} ${y+r}L${x-r*.3} ${y+r*.3}L${x-r} ${y}L${x-r*.3} ${y-r*.3}Z`,fill:f||G},s);
 const dia=(x,y,r,f)=>svg('path',{d:`M${x} ${y-r}L${x+r} ${y}L${x} ${y+r}L${x-r} ${y}Z`,fill:f||G,stroke:'#0b0c0e','stroke-width':1.2},s);
 if(k===2){for(const [x,y,rx,ry] of [[18,18,1,1],[482,18,-1,1],[18,682,1,-1],[482,682,-1,-1]])svg('path',{d:`M${x} ${y+ry*34}L${x} ${y}L${x+rx*34} ${y}`,fill:'none',stroke:'#a8324a','stroke-width':5,'stroke-linecap':'round'},s)}
 if(k>=3){dia(250,12,9,'#a8324a');dia(250,688,9,'#a8324a');dia(12,350,8,'#a8324a');dia(488,350,8,'#a8324a')}
 if(k>=4){for(const [x,y] of [[30,30],[470,30],[30,670],[470,670]]){dia(x,y,14,'var(--fr)');dia(x,y,6,'#781f32')}
  svg('path',{d:'M110 18H390',stroke:G,'stroke-width':3,opacity:.9},s);svg('path',{d:'M110 682H390',stroke:G,'stroke-width':3,opacity:.9},s)}
 if(k>=5){for(const [x,y,sx,sy] of [[30,30,1,1],[470,30,-1,1],[30,670,1,-1],[470,670,-1,-1]]){svg('path',{d:`M${x} ${y+sy*70}Q${x} ${y} ${x+sx*70} ${y}`,fill:'none',stroke:G,'stroke-width':3},s);svg('path',{d:`M${x} ${y+sy*52}Q${x} ${y} ${x+sx*52} ${y}`,fill:'none',stroke:F,'stroke-width':2},s)}
  star(250,16,16);star(250,684,16);
  for(const y of [220,480])for(const x of [12,488])dia(x,y,7)}
 if(k>=6){svg('path',{d:'M250 8 232 36H268Z',fill:'#fff1cf',opacity:.9},s);svg('path',{d:'M250 692 232 664H268Z',fill:'#fff1cf',opacity:.9},s);
  for(const [x,y] of [[30,30],[470,30],[30,670],[470,670]])star(x,y,15,'#fff1cf');
  for(let i=-3;i<=3;i++)svg('path',{d:`M${250+i*14} 22L${250+i*34} 70`,stroke:G,'stroke-width':1.6,opacity:.55},s)}
 return s}
function create(f,o){o=o||{};const mode=o.mode||'full',k=f.tier,c=div('tc k'+k+(mode==='mini'?' mini':'')+(o.sel?' sel':'')+(o.lock?' lock':'')+(o.state?' '+o.state:''));
 c.setAttribute('role','img');c.setAttribute('aria-label',f.name+', classe '+f.cls+' '+f.clsName+', valore '+f.power+', ruolo ideale '+RN[f.ideal]);c.dataset.id=f.id;
 const art=div('art'),im=document.createElement('img');im.alt='';im.decoding='async';im.loading='lazy';im.src=(o.base||'')+f.portrait;art.append(im);
 const coin=div('coin',String(f.power)),cl=div('clsb',f.cls),role=div('role');role.title=RN[f.ideal];role.append(icon(ROLE[f.ideal]));
 const info=div('info');info.append(div('nm',f.name),div('fac',f.group+' · '+f.universe));
 const low=div('low'),ab=div('ab');const b=document.createElement('b');b.textContent=f.ab;const sp=document.createElement('span');sp.textContent=f.abDesc;ab.append(b,sp);
 const mx=Math.max(...STAT.map(s=>f.stats[s[0]])),sts=div('sts');
 for(const [key,label,d] of STAT){const v=f.stats[key],s=div('st'+(v===mx?' pk':''));s.title=label+' '+v;s.append(icon(d));const i=document.createElement('i'),u=document.createElement('u');u.style.width=v+'%';i.append(u);s.append(i,div('',String(v)));sts.append(s)}
 low.append(ab,sts);
 const mf=div('mfoot');const e=document.createElement('em');e.textContent=f.ab;mf.append(div('',RN[f.ideal]),e);
 c.append(art,frame(k),coin,cl,div('rib',f.clsName),role,info,low,mf,div('shine'));
 if(o.tag){c.append(div('tag',o.tag))}
 const w=div('tcw');w.append(c);return w}
function bars(f){const w=div('');const mx=Math.max(...STAT.map(s=>f.stats[s[0]]));for(const [key,label] of STAT){const r=div('bar'+(f.stats[key]===mx?' pk':''));const i=document.createElement('i'),u=document.createElement('u');u.style.width=f.stats[key]+'%';i.append(u);const bb=document.createElement('b');bb.textContent=f.stats[key];r.append(div('',label),i,bb);w.append(r)}return w}
function pills(arr,cls){const w=div('');for(const t of arr){const p=document.createElement('span');p.className='pill '+(cls||'');p.textContent=t;w.append(p)}return w}
function dossier(f,x){x=x||{};const d=div('dsr');const h=document.createElement('h3');h.textContent=f.name;d.append(h,div('sub',f.cls+' · '+f.clsName+' · valore '+f.power+' · ruolo ideale '+RN[f.ideal]+' · '+f.group+' · '+f.universe));
 const s1=div('');const h4=document.createElement('h4');h4.textContent='Statistiche';s1.append(h4,bars(f));d.append(s1);
 const cols=div('cols');
 const blk=(t,node)=>{const w=div('');const h=document.createElement('h4');h.textContent=t;w.append(h,node);return w};
 const para=t=>{const p=document.createElement('p');p.textContent=t;return p};
 cols.append(blk('Passiva',para((x.passiva&&x.passiva.nome||f.ab)+' — '+(x.passiva&&x.passiva.desc||f.abDesc))));
 if(x.attiva)cols.append(blk('Speciale attivabile',para(x.attiva.nome+' — '+x.attiva.desc)));
 if(x.forte)cols.append(blk('Resistenze',pills(x.forte,'g')));
 if(x.debole)cols.append(blk('Vulnerabilità',pills(x.debole,'r')));
 if(x.sinergie)cols.append(blk('Sinergie',pills(x.sinergie)));
 if(x.contro)cols.append(blk('Contromosse note',pills(x.contro)));
 d.append(cols);return d}
W.TvaCard={create,dossier,ROLE_NAMES:RN};
})(window);
