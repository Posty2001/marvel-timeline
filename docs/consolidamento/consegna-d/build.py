#!/usr/bin/env python3
"""Consegna D — anteprime statiche (Atlante / Osservatorio del Multiverso). Dati SINTETICI e solo illustrativi; nessun codice runtime. Render: Chromium emulato."""
import math, random, os
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
random.seed(7)
INK, PANEL, GOLD, GOLD2, DIM, LINE, COOL = '#07070b', '#101016', '#d9b873', '#f0d9a8', '#9a927f', 'rgba(217,184,115,.22)', '#7fb7d6'
FONT = "font-family:'Spectral','Crimson Text',Georgia,serif"
SANS = "font-family:'Inter','Instrument Sans',system-ui,sans-serif"
# universi sintetici: (etichetta, raggio, angolo, dimensione, tinta, verificato)
U = [('Terra-616', 0, 0, 34, '#d9b873', 1), ('Terra-199999', 150, 20, 17, '#c9825f', 1), ('Terra-838', 190, 95, 14, '#8a7fd0', 1), ('Terra-96283', 165, 160, 15, '#6fa9c9', 1),
     ('Terra-10005', 230, 215, 12, '#b86a8a', 0), ('Terra-65', 140, 265, 13, '#7fbf9a', 1), ('Terra-1610', 245, 320, 12, '#d0a24f', 1), ('Terra-807128', 300, 55, 10, '#8f9fb0', 0),
     ('Terra-9997', 305, 130, 10, '#c98f5f', 0), ('Terra-12041', 295, 245, 10, '#a37fc9', 0), ('Terra-8096', 335, 190, 9, '#6fb0b0', 0), ('Terra-1218', 340, 300, 9, '#c4b06a', 0)]
def pos(r, a, cx, cy): return cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))
def constellation(w, h, cx, cy, scale=1.0, labels=True):
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">',
         '<defs><radialGradient id="g"><stop offset="0" stop-color="#d9b873" stop-opacity=".35"/><stop offset="1" stop-color="#d9b873" stop-opacity="0"/></radialGradient></defs>']
    for r in (110, 190, 270, 350):
        o.append(f'<circle cx="{cx}" cy="{cy}" r="{r*scale:.1f}" fill="none" stroke="{GOLD}" stroke-opacity=".10" stroke-width="1"/>')
    for a in range(0, 360, 30):
        x, y = pos(360 * scale, a, cx, cy); o.append(f'<line x1="{cx}" y1="{cy}" x2="{x:.1f}" y2="{y:.1f}" stroke="{GOLD}" stroke-opacity=".05"/>')
    pts = [(pos(r * scale, a, cx, cy), s * scale, t, v, n) for n, r, a, s, t, v in U]
    for (p, s, t, v, n) in pts[1:]:
        o.append(f'<line x1="{cx}" y1="{cy}" x2="{p[0]:.1f}" y2="{p[1]:.1f}" stroke="{GOLD}" stroke-opacity="{.38 if v else .16}" stroke-width="{1.1 if v else .8}" {"" if v else "stroke-dasharray=\"3 5\""}/>')
    for i in range(1, len(pts)):
        j = (i % (len(pts) - 1)) + 1
        if i % 3 == 0 and j != i: o.append(f'<line x1="{pts[i][0][0]:.1f}" y1="{pts[i][0][1]:.1f}" x2="{pts[j][0][0]:.1f}" y2="{pts[j][0][1]:.1f}" stroke="{COOL}" stroke-opacity=".18" stroke-width=".8"/>')
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{70*scale:.0f}" fill="url(#g)"/>')
    for (p, s, t, v, n) in pts:
        o.append(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="{s*1.9:.1f}" fill="{t}" fill-opacity=".10"/><circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="{s:.1f}" fill="#0b0b10" stroke="{t}" stroke-width="1.6"/>')
        o.append(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="{s*.42:.1f}" fill="{t}" fill-opacity=".85"/>')
        if v: o.append(f'<circle cx="{p[0]+s*.8:.1f}" cy="{p[1]-s*.8:.1f}" r="2.6" fill="{COOL}"/>')
        if labels and s * 1.0 >= 9 * scale * 0.9:
            o.append(f'<text x="{p[0]:.1f}" y="{p[1]+s+16*scale:.1f}" text-anchor="middle" fill="{DIM}" style="{SANS};font-size:{10.5*scale:.1f}px;letter-spacing:.04em">{n}</text>')
    for i in range(160):
        x, y = random.random() * w, random.random() * h; o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{random.choice([.5,.7,.9])}" fill="{GOLD2}" fill-opacity="{random.choice([.12,.2,.3])}"/>')
    o.append('</svg>'); return ''.join(o)
def chip(t, on=False): return f'<span class="chip{" on" if on else ""}">{t}</span>'
CSS = f"""*{{box-sizing:border-box;margin:0}}body{{background:{INK};color:#ece6d6;{SANS};-webkit-font-smoothing:antialiased}}
.serif{{{FONT}}}.chip{{display:inline-flex;align-items:center;height:30px;padding:0 13px;border:1px solid {LINE};border-radius:99px;font-size:12px;color:{DIM}}}.chip.on{{background:{GOLD};color:#1a1408;border-color:transparent;font-weight:600}}
.panel{{background:{PANEL};border:1px solid {LINE};border-radius:18px}}.k{{font-size:11px;color:{DIM};letter-spacing:.03em}}h1{{{FONT};font-weight:500;color:{GOLD2}}}
.dot{{display:inline-block;width:8px;height:8px;border-radius:50%;background:{COOL};margin-right:6px}}"""
def desktop():
    stage = constellation(900, 760, 450, 390, 1.0)
    return f"""<!doctype html><meta charset=utf-8><style>{CSS}
body{{width:1440px;height:900px;overflow:hidden;position:relative}}.top{{position:absolute;left:36px;top:26px;right:36px;display:flex;align-items:center;gap:18px}}
.top h1{{font-size:28px}}.stage{{position:absolute;left:30px;top:84px;width:900px;height:760px}}
.side{{position:absolute;right:36px;top:84px;width:440px;bottom:36px;padding:22px 24px;display:flex;flex-direction:column;gap:16px}}
.side h2{{{FONT};font-weight:500;font-size:26px;color:{GOLD2}}}.row{{display:flex;justify-content:space-between;padding:9px 0;border-top:1px solid {LINE};font-size:13px}}
.leg{{position:absolute;left:36px;bottom:30px;display:flex;gap:22px;font-size:12px;color:{DIM}}}</style>
<div class=top><h1>Osservatorio del Multiverso</h1>{chip('Tutti',1)}{chip('Verificati')}{chip('Documentati')}{chip('Con relazioni')}<span style="flex:1"></span><span class=k>12 universi · 298 identità</span></div>
<div class=stage>{stage}</div>
<aside class="side panel"><div class=k>UNIVERSO SELEZIONATO</div><h2>Terra-199999</h2><div class=k style="margin-top:-8px"><span class=dot></span>Verificato · continuità cinematografica</div>
<div class=row><span>Identità</span><b>41</b></div><div class=row><span>Relazioni narrative</span><b>126</b></div><div class=row><span>Collegato a</span><b>Terra-616, Terra-838</b></div>
<div style="display:flex;gap:10px;margin-top:auto"><span class="chip on" style="height:44px;padding:0 20px">Apri il dossier</span><span class=chip style="height:44px;padding:0 20px">Nel Nexus</span><span class=chip style="height:44px;padding:0 20px">Confronta</span></div></aside>
<div class=leg><span><span class=dot></span>verificato</span><span>— relazione verificata</span><span>┄ documentata</span></div>"""
def phone():
    stage = constellation(390, 520, 195, 270, 0.52)
    return f"""<!doctype html><meta charset=utf-8><style>{CSS}body{{width:390px;height:844px;overflow:hidden;position:relative}}
.top{{padding:22px 18px 8px}}.top h1{{font-size:24px}}.f{{display:flex;gap:8px;padding:6px 18px;overflow:hidden}}.stage{{position:absolute;left:0;top:100px}}
.sheet{{position:absolute;left:12px;right:12px;bottom:84px;padding:16px 18px}}.sheet h2{{{FONT};font-weight:500;font-size:22px;color:{GOLD2}}}
.nav{{position:absolute;left:0;right:0;bottom:0;height:70px;background:#0b0b10;border-top:1px solid {LINE};display:flex;justify-content:space-around;align-items:center;font-size:10px;color:{DIM}}}.nav b{{color:{GOLD}}}</style>
<div class=top><h1>Osservatorio</h1><div class=k>12 universi · 298 identità</div></div><div class=f>{chip('Tutti',1)}{chip('Verificati')}{chip('Con relazioni')}</div>
<div class=stage>{stage}</div>
<div class="sheet panel"><h2>Terra-199999</h2><div class=k style="margin:2px 0 12px"><span class=dot></span>Verificato · 41 identità · 126 relazioni</div><div style="display:flex;gap:8px"><span class="chip on" style="height:44px;flex:1;justify-content:center">Apri il dossier</span><span class=chip style="height:44px;justify-content:center;padding:0 16px">Nexus</span></div></div>
<div class=nav><span>Home</span><span>Timeline</span><span><b>Atlante</b></span><span>Tessera</span><span>Friends</span></div>"""
def atlas_home():
    return f"""<!doctype html><meta charset=utf-8><style>{CSS}body{{width:1440px;height:900px;overflow:hidden;position:relative}}
.hero{{position:absolute;left:36px;top:30px;width:560px}}.hero h1{{font-size:46px;line-height:1.05}}.hero p{{{FONT};font-style:italic;color:{DIM};margin-top:12px;font-size:17px}}
.search{{margin-top:26px;height:50px;border:1px solid {LINE};border-radius:99px;display:flex;align-items:center;padding:0 22px;color:{DIM};font-size:14px;background:{PANEL}}}
.gates{{position:absolute;left:36px;right:36px;top:290px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px}}.gate{{height:250px;padding:22px;position:relative;overflow:hidden}}
.gate h3{{{FONT};font-weight:500;font-size:24px;color:{GOLD2}}}.gate .k{{margin-top:6px}}.gate svg{{position:absolute;right:-10px;bottom:-10px}}
.cat{{position:absolute;left:36px;right:36px;top:590px;display:grid;grid-template-columns:repeat(6,1fr);gap:14px}}.cat div{{height:96px;padding:16px;font-size:13px}}.cat b{{display:block;{FONT};font-size:26px;color:{GOLD2};font-weight:500}}
.orb{{position:absolute;right:36px;top:24px}}</style>
<div class=orb>{constellation(640, 260, 330, 140, .34, False)}</div>
<div class=hero><div class=k>TVA ATLAS</div><h1>L'Atlante del Multiverso</h1><p>Ogni universo. Ogni identità. Ogni connessione.</p><div class=search>Cerca un personaggio, un universo, un artefatto…</div></div>
<div class=gates><div class="gate panel"><h3>Osservatorio</h3><div class=k>La mappa dei 12 universi</div><svg width=260 height=170 viewBox="0 0 260 170"><circle cx=170 cy=95 r=60 fill=none stroke="{GOLD}" stroke-opacity=.3 /><circle cx=170 cy=95 r=30 fill=none stroke="{GOLD}" stroke-opacity=.3 /><circle cx=170 cy=95 r=9 fill="{GOLD}"/><circle cx=215 cy=60 r=6 fill="#c9825f"/><circle cx=120 cy=130 r=5 fill="#6fa9c9"/></svg></div>
<div class="gate panel"><h3>Nexus</h3><div class=k>Le relazioni narrative verificate</div><svg width=260 height=170 viewBox="0 0 260 170"><g stroke="{COOL}" stroke-opacity=.5><line x1=120 y1=40 x2=200 y2=90 /><line x1=200 y1=90 x2=150 y2=140 /><line x1=120 y1=40 x2=150 y2=140 /></g><g fill="#0b0b10" stroke="{GOLD}" stroke-width=1.6><circle cx=120 cy=40 r=11 /><circle cx=200 cy=90 r=11 /><circle cx=150 cy=140 r=11 /></g></svg></div>
<div class="gate panel"><h3>Percorsi</h3><div class=k>Itinerari guidati tra gli universi</div><svg width=260 height=170 viewBox="0 0 260 170"><path d="M30 140 C80 60 130 150 180 80 S240 30 250 40" fill=none stroke="{GOLD}" stroke-width=1.6 /><circle cx=30 cy=140 r=5 fill="{GOLD}"/><circle cx=180 cy=80 r=5 fill="{GOLD}"/></svg></div></div>
<div class=cat><div class=panel><b>298</b>Identità</div><div class=panel><b>12</b>Universi</div><div class=panel><b>392</b>Artefatti</div><div class=panel><b>993</b>Relazioni verificate</div><div class=panel><b>8.372</b>Documentate</div><div class=panel><b>5.803</b>Schede archivio</div></div>"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, html, vp in [('osservatorio_desktop', desktop(), (1440, 900)), ('osservatorio_iphone', phone(), (390, 844)), ('atlante_home_desktop', atlas_home(), (1440, 900))]:
        pg = b.new_page(viewport={'width': vp[0], 'height': vp[1]}); pg.set_content(html); pg.wait_for_timeout(500); pg.screenshot(path=os.path.join(HERE, name + '.png')); pg.close()
    b.close()
