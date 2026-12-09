"""Verifica indipendente: le affinità mostrate nel prototipo Friends 3.0 (F0) coincidono con le formule DT6 ricalcolate in Python."""
import json,sys
from playwright.sync_api import sync_playwright
P='file:///home/claude/marvel-timeline/docs/friends3/prototipo/index.html'
RK={'film':('top',['endgame','bp','iron','rag','guard','iw','nwh','strange'],['bp','endgame','iron','iw','ws','rag','cw','guard']),
'serie':('tier',{'S':['loki','wanda'],'A':['hawk','msm'],'B':['falcon'],'C':['moon']},{'S':['loki'],'A':['wanda','moon'],'B':['hawk','msm'],'C':[]})}
def flat(t):return [x for k in 'SABC' for x in t[k]]
def tier(t,x):return next(k for k in 'SABC' if x in t[k])
def aff(kind,A,B):
    fa,fb=(flat(A),flat(B)) if kind=='tier' else (A,B)
    C=[x for x in fa if x in fb];u=len(fa)+len(fb)-len(C);ov=len(C)/u
    a=C;b=[x for x in fb if x in C];n=len(C)
    s=sum((i-b.index(x))**2 for i,x in enumerate(a));rho=1-6*s/(n*(n*n-1));pos=(rho+1)/2
    comp={'ov':(.4,ov),'pos':(.4,pos)}
    if kind=='tier':
        ix={'S':0,'A':1,'B':2,'C':3};comp['tier']=(.2,sum(1 if tier(A,x)==tier(B,x) else .5 if abs(ix[tier(A,x)]-ix[tier(B,x)])==1 else 0 for x in C)/n)
    w=sum(v[0] for v in comp.values());return sum(v[0]*v[1] for v in comp.values())/w
exp={k:aff(*v) for k,v in RK.items()};avg=sum(exp.values())/len(exp)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();pg.goto(P+'#rankings');pg.wait_for_timeout(200)
    got={k:int(pg.inner_text(f'.aside [data-aff="{k}"]').rstrip('%')) for k in exp}
    ring=int(pg.inner_text('main .ring b').rstrip('%'))
    b.close()
ok=True
for k in exp:
    e=round(exp[k]*100);print(k,'atteso',e,'mostrato',got[k]);ok&=(e==got[k])
print('media attesa',round(avg*100),'mostrata',ring);ok&=(round(avg*100)==ring)
print('OK' if ok else 'FALLITO');sys.exit(0 if ok else 1)
