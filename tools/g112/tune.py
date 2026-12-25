import json,subprocess,re,sys
p='arcade/draft/tattico/g112/combat12.js'
COST={'spider-man-peter-parker':3,'hulk':5,'iron-man':4,'thor':6,'captain-america':2,'doctor-doom':4,'magneto':4,'doctor-strange':5,'thanos':5,'knull':7,'galactus':7,'deadpool':2}
for it in range(int(sys.argv[1])):
    d=json.loads(subprocess.check_output(['node','tools/g112/sim_duels.js','stratega','2']))
    s=open(p).read(); out=[]
    for k,w in d['win'].items():
        tgt=0.5+0.045*(COST[k]-4.4); m=re.search(r"'%s': \{ pw: ([0-9.]+),"%re.escape(k),s); pw=float(m.group(1)); new=round(max(0.7,min(1.6,pw*(1+0.55*(tgt-w)))),3)
        s=s.replace(m.group(0),"'%s': { pw: %s,"%(k,new),1); out.append((k,round(w,2),round(tgt,2),pw,new))
    pws=[float(re.search(r"'%s': \{ pw: ([0-9.]+),"%re.escape(k),s).group(1)) for k in COST]
    import math; g=math.exp(sum(math.log(x) for x in pws)/len(pws))
    for k in COST:
        m=re.search(r"'%s': \{ pw: ([0-9.]+),"%re.escape(k),s); s=s.replace(m.group(0),"'%s': { pw: %s,"%(k,round(float(m.group(1))/g*1.0,3)),1)
    open(p,'w').write(s); print(it,{k:v for k,v in d.items() if k in('koRate','avgRounds','ultPerDuel')}); print(' '.join(f"{o[0][:6]}:{o[1]}" for o in out))
