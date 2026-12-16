#!/usr/bin/env python3
"""Consegna C - anteprime statiche (dati SINTETICI, nessun runtime). Uso: python3 tools/cc_build_anteprime.py [outdir]"""
import sys, os, json
from playwright.sync_api import sync_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else 'docs/consolidamento/consegna-c'
os.makedirs(OUT, exist_ok=True)
CSS = """
:root{--bg:#f4efe6;--sf:#fffaf0;--sf2:#efe6d6;--ink:#2a1f14;--mut:#6b5a45;--gold:#8a5a12;--gold2:#b8841f;--red:#7a1f2b;--line:#d9c9ab;--ok:#2f6b3a;--lock:#8b8b8b}
[data-t=dark]{--bg:#0f0b0c;--sf:#1a1314;--sf2:#241a1b;--ink:#f1e6d3;--mut:#b4a58c;--gold:#e3c79b;--gold2:#c9a04a;--red:#c4485a;--line:#3a2b2c;--ok:#7bc58a;--lock:#7a7a7a}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.4 system-ui,sans-serif}
h1,h2,h3{font-family:Georgia,serif;margin:0}.wrap{padding:14px;max-width:1280px;margin:auto}
.bar{display:flex;gap:6px;padding:8px;background:var(--sf);border:1px solid var(--line);border-radius:14px;overflow:auto;margin-bottom:12px}
.bar b{padding:8px 12px;border-radius:10px;white-space:nowrap;font-weight:600;color:var(--mut)}.bar b.on{background:var(--gold);color:var(--bg)}
.card{background:linear-gradient(135deg,#3a1218,#16101f);color:#f1e6d3;border:2px solid #c9a04a;border-radius:16px;padding:16px;aspect-ratio:1.586;max-width:460px;position:relative;overflow:hidden}
.card.w2{background:linear-gradient(135deg,#0f2b3a,#2b0f3a)}.card small{letter-spacing:.14em;font-size:10px;color:#e3c79b}
.card h2{font-size:26px;margin-top:20px}.xp{height:5px;background:#ffffff33;border-radius:3px;margin-top:10px}.xp i{display:block;height:100%;width:40%;background:#e3c79b;border-radius:3px}
.grid{display:grid;gap:12px}.g2{grid-template-columns:1fr 1fr}.pan{background:var(--sf);border:1px solid var(--line);border-radius:14px;padding:12px}
.btn{display:inline-block;padding:10px 14px;border-radius:10px;border:1px solid var(--line);background:var(--sf2);font-weight:600;min-height:44px}.btn.p{background:var(--gold);color:var(--bg);border-color:var(--gold)}
.layers{display:flex;flex-direction:column;gap:8px}.ly{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--sf2)}
.ly span{color:var(--mut);font-size:13px}.chip{display:inline-block;padding:3px 9px;border-radius:99px;border:1px solid var(--line);font-size:12px;margin:2px;color:var(--mut)}.chip.on{border-color:var(--gold);color:var(--gold);font-weight:700}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}.tile{border:1px solid var(--line);border-radius:12px;padding:8px;background:var(--sf2);min-height:96px;position:relative}
.tile .sw{height:48px;border-radius:8px;margin-bottom:6px}.tile.lk .sw{filter:grayscale(.7) opacity(.7)}.tile .tag{position:absolute;top:6px;right:6px;font-size:11px;background:var(--bg);border-radius:6px;padding:1px 6px;color:var(--lock)}
.tile.sel{outline:2px solid var(--gold)}.msg{max-width:78%;padding:9px 12px;border-radius:14px;margin:6px 0;background:var(--sf2)}.msg.me{margin-left:auto;background:var(--gold);color:var(--bg)}
.row{display:flex;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid var(--line)}.mut{color:var(--mut);font-size:13px}.ok{color:var(--ok)}
.mini{display:inline-block;width:70px;height:44px;border-radius:7px;background:linear-gradient(135deg,#3a1218,#16101f);border:1px solid #c9a04a;margin-right:8px;vertical-align:middle}
.note{font-size:12px;color:var(--mut);margin-top:8px}
@media(min-width:900px){.split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}}
@media(max-width:600px){.g2{grid-template-columns:1fr}}
"""
def bar(items, on): return '<div class="bar">'+''.join('<b class="%s">%s</b>'%('on' if i==on else '',i) for i in items)+'</div>'
TES = ['Tessera','Carriera','Atelier','Collezione','Identità']; FR = ['Insieme','Chat','Attività','Rankings','Archivio']
def card(ws=False): return '<div class="card %s"><small>TIME VARIANCE AUTHORITY</small><h2>Variante-12</h2><div class="mut" style="color:#e3c79b">Nuova Variante · VAR-000000</div><div style="margin-top:14px;font-weight:700">LV 7 <span style="float:right">1.240 XP</span></div><div class="xp"><i></i></div></div>'%('w2' if ws else '')
def tiles(items):
    h=''
    for n,st,col in items: h+='<div class="tile %s%s"><div class="sw" style="background:%s"></div><b>%s</b><div class="mut">%s</div>%s</div>'%('lk ' if st=='bloccato' else '', 'sel' if st=='attivo' else '', col, n, st, '<span class="tag">🔒</span>' if st=='bloccato' else '')
    return '<div class="tiles">'+h+'</div>'
S={}
S['01_tessera']=lambda: bar(TES,'Tessera')+'<div class="split"><div>'+card()+'<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><span class="btn">Gira</span><span class="btn">3D</span><span class="btn p">Personalizza</span></div></div><div class="pan"><h3>Vetrina</h3><div class="mut">3 / 6 slot</div><div style="margin-top:8px"><span class="chip on">Distintivo Atlas</span><span class="chip on">Campagna Spider</span><span class="chip on">Sigillo 3</span></div></div></div>'
LAY=[('Sfondo','Rete di Ragnatele · esclusivo Campagna','sblocca'),('Cornice','Doppia · oro','libero'),('Colori','Principale #2a1519 · Secondario #e3c79b','libero'),('Titolo','Ufficiale: Variante Prima','ufficiale'),('Emblema','Emblema Variante','libero'),('Effetti','Aurora · 55%','libero'),('Animazioni','Auto','libero'),('Vetrina','3/6','libero')]
def layers(): return '<div class="layers">'+''.join('<div class="ly"><div><b>%s</b><br><span>%s</span></div><span class="chip %s">%s</span></div>'%(a,b,'on' if c=='libero' else '',c) for a,b,c in LAY)+'</div>'
S['02_atelier']=lambda: bar(TES,'Atelier')+'<div class="split"><div>'+card(True)+'<div class="note">Anteprima in tempo reale: modifiche in bozza, nulla viene salvato finché non premi Applica.</div><div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><span class="btn p">Applica</span><span class="btn">Annulla</span><span class="btn">Ripristina</span></div></div><div class="pan"><h3 style="margin-bottom:8px">Livelli indipendenti</h3>'+layers()+'<div class="note">Cambiare un livello non modifica gli altri. Ogni livello ha una sola fonte dati.</div></div></div>'
S['03_elementi']=lambda: bar(TES,'Atelier')+'<div class="pan"><h3>Sfondo</h3><div class="mut" style="margin:4px 0 10px">Filtri: Tutti · Liberi · Sbloccati · Bloccati</div>'+tiles([('Archivio Classico','attivo','linear-gradient(135deg,#2a1519,#5a3a2a)'),('Cosmico','libero','linear-gradient(135deg,#1b1f3b,#4b3b8b)'),('Mistico','libero','linear-gradient(135deg,#3b1b4b,#8b3b6b)'),('Rete di Ragnatele','bloccato','repeating-linear-gradient(45deg,#7a1f2b,#7a1f2b 3px,#1a1314 3px,#1a1314 8px)'),('Orologio Spezzato','bloccato','linear-gradient(135deg,#2a2a2a,#8b7a3b)'),('Variante Prima','bloccato','linear-gradient(135deg,#0f2b3a,#c9a04a)')])+'<div class="note">«Rete di Ragnatele» è la ricompensa esclusiva della Campagna Spider-Verse: se bloccata mostra un\'anteprima temporanea attenuata, con la condizione di sblocco; non viene mai equipaggiata né salvata finché non è ottenuta.</div></div>'
S['04_combinazioni']=lambda: bar(TES,'Atelier')+'<div class="pan"><h3>Combinazioni salvate</h3>'+''.join('<div class="row"><div><span class="mini"></span><b>%s</b><div class="mut" style="margin-left:78px">%s</div></div><span class="btn">%s</span></div>'%(n,m,b) for n,m,b in [('Archivio dorato','Tutti i livelli disponibili','Applica'),('Multiverso','1 livello bloccato: Rete di Ragnatele (usato il suo ripiego)','Applica'),('Minimal','Solo cornice e colori','Applica')])+'<div style="margin-top:10px"><span class="btn p">Salva combinazione attuale</span></div><div class="note">Una combinazione ricorda per ogni livello la scelta; se un elemento non è sbloccato, viene mostrato il ripiego e la scelta resta in memoria.</div></div>'
S['05_friends_insieme']=lambda: bar(FR,'Insieme')+'<div class="split"><div class="pan"><h3>Con Variante-07</h3><div class="mut">Nexus attivo da 41 giorni</div><div class="row"><span>Affinità</span><b>76%</b></div><div class="row"><span>Prossima serata</span><b>Ven 21:00</b></div><div class="row"><span>Match Film</span><b>3 in comune</b></div></div><div>'+card(True)+'<div class="note">Tessera dell\'altra persona, secondo i consensi concessi.</div></div></div>'
S['06_chat']=lambda: bar(FR,'Chat')+'<div class="pan" style="max-width:640px"><div class="msg">Hai visto Loki S2?</div><div class="msg me">Sto finendo la 4. Serata venerdì?</div><div class="msg">Sì, porto il Match Film.</div><div class="mut" style="text-align:center">Modificato · Letto 21:04</div><div class="row" style="border:0"><span class="btn" style="flex:1">Scrivi un messaggio…</span><span class="btn p">Invia</span></div></div>'
S['07_attivita']=lambda: bar(FR,'Attività')+'<div class="grid g2">'+''.join('<div class="pan"><h3>%s</h3><div class="mut">%s</div></div>'%(a,b) for a,b in [('Match Film','Solo i «Sì» condivisi'),('Serate Marvel','Prossima: venerdì'),('Duelli asincroni','1 in attesa'),('Duelli realtime','Disponibile'),('Live Room','Sala per due'),('Raccolte','2 condivise')])+'</div>'
S['08_tessere_condivise']=lambda: bar(FR,'Insieme')+'<div class="grid g2"><div>'+card()+'<div class="note">La tua Tessera (come la vede l\'altra persona)</div></div><div>'+card(True)+'<div class="note">Tessera di Variante-07: stessi livelli, stessi consensi</div></div></div><div class="pan" style="margin-top:12px"><b>Visibilità</b> <span class="chip on">Nome</span><span class="chip on">Titolo</span><span class="chip on">Sfondo</span><span class="chip">XP</span><span class="chip">Vetrina</span></div>'
S['09_rankings_affinita']=lambda: bar(FR,'Rankings')+'<div class="split"><div class="pan"><h3>Confronto</h3>'+''.join('<div class="row"><span>%s</span><b>%s</b></div>'%r for r in [('XP totale','1.240 · 980'),('Titoli completati','88 · 71'),('Quiz','Gr. 5 · Gr. 4'),('Sigilli','6 · 4')])+'</div><div class="pan"><h3>Affinità 76%</h3><div class="row"><span>Preferenze in comune (40%)</span><b>31</b></div><div class="row"><span>Visti in comune (40%)</span><b>29</b></div><div class="row"><span>Attività insieme (20%)</span><b>16</b></div><div class="note">Formula trasparente: 40/40/20.</div></div></div>'
S['10_archivio']=lambda: bar(FR,'Archivio')+'<div class="pan"><h3>Archivio condiviso</h3>'+''.join('<div class="row"><div><b>%s</b><div class="mut">%s</div></div><span class="mut">%s</span></div>'%r for r in [('Serata del 12 dic','Loki S2 · 5 voti','Verificato'),('Raccolta «Multiverso»','14 titoli','Condivisa'),('Archivio messaggi','18.420 / 20.000','Impronta SHA-256')])+'</div>'
VP=[('iphone',390,844),('ipad-v',820,1180),('ipad-o',1180,820),('desktop',1440,900)]
with sync_playwright() as pw:
    b=pw.chromium.launch(); n=0
    for k,f in S.items():
        for th in ('dark','light'):
            html='<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>%s</style><body data-t="%s"><div class=wrap>%s</div>'%(CSS,th,f())
            for vn,w,h in VP:
                p=b.new_page(viewport={'width':w,'height':h}); p.set_content(html); p.screenshot(path='%s/%s_%s_%s.png'%(OUT,k,vn,th)); p.close(); n+=1
    b.close()
print('anteprime', n)
