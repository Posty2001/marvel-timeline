#!/usr/bin/env python3
"""Consegna B — generatore delle ANTEPRIME GRAFICHE (Home, Arcade, Rankings) con i token reali di assets/tva-tokens.css.
Dati SINTETICI di esempio. Nessun codice dell'app modificato. Uso: python3 tools/cb_build_anteprime.py"""
import os, textwrap
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = os.path.join(ROOT, 'docs/consolidamento/consegna-b/anteprime')
os.makedirs(OUT, exist_ok=True)

ICONS = {
 'home': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 'timeline': '<path d="M12 3v18M6 7h6M12 12h6M6 17h6"/><circle cx="12" cy="7" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="17" r="1.2"/>',
 'atlas': '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
 'centrale': '<path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="m9 13 2 2 4-4"/>',
 'tessera': '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="11" r="2.2"/><path d="M6 16c.8-1.6 2-2.2 3-2.2s2.2.6 3 2.2M14.5 10h4M14.5 13h3"/>',
 'friends': '<path d="M8.5 8.5a3.5 3.5 0 1 0 0 7c2.5 0 3.5-3.5 7-3.5a3.5 3.5 0 1 1 0 7c-3.5 0-4.5-3.5-7-3.5"/>',
 'arcade': '<rect x="2.5" y="7" width="19" height="10.5" rx="5"/><path d="M7.5 10.5v3.5M5.8 12.2h3.4"/><circle cx="15.5" cy="11" r=".9"/><circle cx="18" cy="13.2" r=".9"/>',
 'rankings': '<path d="M5 20V12M12 20V5M19 20v-9"/><path d="M3 20h18"/>',
 'menu': '<path d="M4 7h16M4 12h10M4 17h16"/>',
 'search': '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
 'plus': '<path d="M12 5v14M5 12h14"/>',
 'back': '<path d="M15 5l-7 7 7 7"/>',
 'bell': '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/>',
 'play': '<path d="M8 5.5v13l10.5-6.5z"/>',
 'trophy': '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1.5A3 3 0 0 0 7 10.5M17 6h3v1.5a3 3 0 0 1-3 3M12 14v4M8.5 20h7"/>',
 'star': '<path d="m12 4 2.4 5 5.4.7-4 3.8 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.8 5.4-.7z"/>',
 'users': '<circle cx="9" cy="9" r="3"/><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5M16 6.2a3 3 0 0 1 0 5.6M17.5 14.7c1.8.5 3 1.9 3.5 4.3"/>',
 'dots': '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
 'film': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M8 5l-2 4M13 5l-2 4M18 5l-2 4"/>',
 'clock': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>',
 'download': '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14"/>',
 'trash': '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
 'image': '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 3.5 3 3-2.5 4.5 4"/>',
 'chart': '<path d="M4 19V5M4 19h16"/><path d="m7 15 4-5 3 3 5-6"/>',
 'shield': '<path d="M12 3.5 19 6v5.5c0 4.2-2.8 7.2-7 9-4.2-1.8-7-4.8-7-9V6z"/>',
 'link': '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
}
def ic(n, s=22, cls=''):
    return f'<svg class="ic {cls}" viewBox="0 0 24 24" width="{s}" height="{s}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[n]}</svg>'

NAV = [('home','Home','home'),('timeline','Timeline','timeline'),('atlas','Atlante','atlas'),('centrale','Centrale TVA','centrale'),('tessera','Tessera','tessera'),('friends','Friends','friends')]

def shell(active, body, css, title, mm=True):
    bar = ''.join(f'<a class="bar-i" href="#" {"aria-current=page" if k==active else ""}>{ic(i,22)}<span>{l}</span></a>' for k,l,i in NAV)
    rail_main = ''.join(f'<a class="rail-i" href="#" {"aria-current=page" if k==active else ""}>{ic(i,22)}<span>{l}</span></a>' for k,l,i in NAV)
    rail_play = (f'<a class="rail-i" href="#" {"aria-current=page" if active=="arcade" else ""}>{ic("arcade",22)}<span>TVA Arcade</span></a>'
                 f'<a class="rail-i" href="#" {"aria-current=page" if active=="rankings" else ""}>{ic("rankings",22)}<span>TVA Rankings</span></a>')
    return f'''<!doctype html>
<html lang="it" data-tva-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Spectral:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../../../assets/tva-tokens.css">
<style>{BASE_CSS}{css}</style></head>
<body class="ds-scope"><div class="sh">
<aside class="rail" aria-label="Navigazione principale"><div class="rail-brand"><b>TVA</b><small>Archivio Centrale</small></div>
<div class="rail-grp"><span class="rail-h">Archivio</span>{rail_main}</div><div class="rail-grp"><span class="rail-h">Gioca</span>{rail_play}</div>
<div class="rail-foot"><span class="rail-agent"><i></i>Variante<small>VAR-761224</small></span></div></aside>
<div class="main">{body}</div>
<nav class="bar" aria-label="Navigazione principale">{bar}</nav>
{'<button class="mm" aria-label="Miss Minutes">'+ic("clock",20)+'</button>' if mm else ''}
</div>
<script>(function(){{var q=new URLSearchParams(location.search).get("t");if(q)document.documentElement.setAttribute("data-tva-theme",q);}})();</script>
</body></html>'''

BASE_CSS = '''
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--tva-bg);color:var(--tva-text);font:400 var(--tva-fs-md)/var(--tva-lh-base) var(--tva-font-ui);min-height:100dvh}
h1,h2,h3,p{margin:0}a{color:inherit;text-decoration:none}button{font:inherit;color:inherit}
.ic{flex:0 0 auto}
:focus-visible{outline:2px solid var(--tva-focus);outline-offset:2px;border-radius:8px}
.mono{font-family:var(--tva-font-mono)}
.eyebrow{font:500 .66rem/1.2 var(--tva-font-mono);letter-spacing:.16em;text-transform:uppercase;color:var(--tva-text-dim)}
.sh{min-height:100dvh;display:block}
.main{min-width:0;padding:0 var(--tva-gutter) calc(96px + var(--tva-safe-b)) var(--tva-gutter-r)}
.rail{display:none}
/* barra inferiore (iPhone / iPad verticale) */
.bar{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;justify-content:space-around;gap:2px;padding:8px max(10px,var(--tva-safe-l)) calc(8px + var(--tva-safe-b)) max(10px,var(--tva-safe-r));background:color-mix(in srgb,var(--tva-surface-1) 92%,transparent);backdrop-filter:blur(14px);border-top:1px solid var(--tva-line-soft)}
.bar-i{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;min-height:48px;padding:4px 2px;color:var(--tva-text-dim);font:500 .58rem/1.1 var(--tva-font-mono);letter-spacing:.05em;text-transform:uppercase;text-align:center;border-radius:12px}
.bar-i[aria-current=page]{color:var(--tva-gold)}
.bar-i[aria-current=page]::after{content:"";width:18px;height:2px;border-radius:2px;background:var(--tva-gold);margin-top:1px}
.mm{position:fixed;right:max(12px,var(--tva-safe-r));bottom:calc(84px + var(--tva-safe-b));z-index:41;width:44px;height:44px;display:grid;place-items:center;border-radius:14px;border:1px solid var(--tva-gold-deep);background:var(--tva-surface-2);color:var(--tva-gold);box-shadow:var(--tva-shadow-2)}
@media(min-width:640px){.bar{left:50%;right:auto;transform:translateX(-50%);bottom:14px;width:min(640px,calc(100% - 48px));border:1px solid var(--tva-line);border-radius:22px;box-shadow:var(--tva-shadow-2)}.bar-i{font-size:.62rem;min-height:54px}.mm{bottom:92px}.main{padding-inline:32px;padding-bottom:120px}}
/* rail laterale (iPad orizzontale / desktop) */
@media(min-width:1024px){
 .sh{display:grid;grid-template-columns:96px minmax(0,1fr)}
 .bar{display:none}
 .rail{display:flex;flex-direction:column;gap:18px;position:sticky;top:0;height:100dvh;padding:20px 10px;background:var(--tva-surface-1);border-right:1px solid var(--tva-line-soft)}
 .rail-brand{display:flex;flex-direction:column;align-items:center;gap:2px;font:600 1.05rem/1 var(--tva-font-display);color:var(--tva-gold);letter-spacing:.2em}.rail-brand small{display:none;font:500 .58rem/1 var(--tva-font-mono);letter-spacing:.16em;text-transform:uppercase;color:var(--tva-text-dim)}
 .rail-grp{display:flex;flex-direction:column;gap:4px}.rail-h{display:none;padding:0 12px 6px;font:500 .6rem/1 var(--tva-font-mono);letter-spacing:.18em;text-transform:uppercase;color:var(--tva-text-faint)}
 .rail-i{display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 4px;border-radius:14px;color:var(--tva-text-dim);font:500 .58rem/1.1 var(--tva-font-mono);letter-spacing:.05em;text-transform:uppercase;text-align:center;border:1px solid transparent}
 .rail-i:hover{background:var(--tva-surface-2);color:var(--tva-text)}
 .rail-i[aria-current=page]{background:var(--tva-surface-2);color:var(--tva-gold);border-color:var(--tva-line)}
 .rail-foot{margin-top:auto;display:none}
 .main{padding:0 36px 48px;max-width:none}.mm{bottom:24px;right:20px}
}
@media(min-width:1280px){
 .sh{grid-template-columns:248px minmax(0,1fr)}
 .rail{padding:26px 16px;gap:22px}.rail-brand{align-items:flex-start;padding:0 8px;font-size:1.35rem}.rail-brand small{display:block;margin-top:6px}
 .rail-h{display:block}.rail-i{flex-direction:row;gap:12px;padding:11px 12px;font-size:.7rem;text-align:left}
 .rail-foot{display:flex;padding:10px 8px;border-top:1px solid var(--tva-line-soft)}.rail-agent{display:flex;align-items:center;gap:10px;font-weight:600;font-size:.9rem}.rail-agent i{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--tva-gold),var(--tva-bordeaux))}.rail-agent small{display:block;font:500 .6rem/1.2 var(--tva-font-mono);color:var(--tva-text-dim);letter-spacing:.1em}
 .main{padding:0 56px 56px}
}
/* tipografia condivisa */
.disp{font-family:var(--tva-font-display);font-weight:600;letter-spacing:.01em;line-height:1.08;color:var(--tva-text)}
.gold{color:var(--tva-gold)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 20px;border-radius:12px;border:1px solid var(--tva-line);background:var(--tva-surface-3);font:600 .88rem/1 var(--tva-font-ui);cursor:pointer}
.btn.pri{background:var(--tva-gold);color:var(--tva-on-gold);border-color:var(--tva-gold-strong)}
.btn.ghost{background:transparent}
.chip{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border-radius:999px;border:1px solid var(--tva-line);background:var(--tva-surface-1);color:var(--tva-text-dim);font:500 .8rem/1 var(--tva-font-ui)}
.chip[aria-pressed=true]{color:var(--tva-on-gold);background:var(--tva-gold);border-color:var(--tva-gold-strong)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
'''

# ---------- arte originale (SVG) ----------
def rift(c1='var(--tva-gold)', c2='var(--tva-bordeaux-bright)', uid='a'):
    return f'''<svg class="art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
<radialGradient id="g{uid}" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="{c1}" stop-opacity=".55"/><stop offset=".45" stop-color="{c2}" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
<rect width="400" height="300" fill="url(#g{uid})"/>
<g fill="none" stroke="{c1}" stroke-opacity=".45" stroke-width="1"><ellipse cx="200" cy="165" rx="150" ry="52" transform="rotate(-14 200 165)"/><ellipse cx="200" cy="165" rx="112" ry="38" transform="rotate(-14 200 165)"/><ellipse cx="200" cy="165" rx="170" ry="70" transform="rotate(18 200 165)" stroke-opacity=".25"/></g>
<path d="M196 -10 L206 60 L190 110 L210 175 L196 240 L204 310" stroke="{c1}" stroke-width="2.2" fill="none" stroke-opacity=".9"/>
<path d="M196 -10 L206 60 L190 110 L210 175 L196 240 L204 310" stroke="{c1}" stroke-width="9" fill="none" stroke-opacity=".12"/>
<circle cx="200" cy="165" r="5" fill="{c1}"/><circle cx="92" cy="92" r="2" fill="{c1}" fill-opacity=".7"/><circle cx="318" cy="70" r="1.6" fill="{c1}" fill-opacity=".7"/><circle cx="330" cy="215" r="2.4" fill="{c2}"/></svg>'''

def web_bg():
    # sfondo "Rete di Ragnatele" (interpretazione da confermare): rete sottile, statica, solo decorativa
    rings = ''.join(f'<circle cx="200" cy="200" r="{r}"/>' for r in (40,80,120,160,200))
    rays = ''.join(f'<line x1="200" y1="200" x2="{200+210*__import__("math").cos(a*3.14159/6):.0f}" y2="{200+210*__import__("math").sin(a*3.14159/6):.0f}"/>' for a in range(12))
    return f'<svg class="web" viewBox="0 0 400 400" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".6">{rings}{rays}</g></svg>'

# ================= HOME =================
HOME_CSS = '''
.hm{max-width:1240px;margin:0 auto;position:relative;overflow-x:clip}
.web{position:absolute;right:-120px;top:-60px;width:560px;height:560px;color:var(--tva-gold);opacity:.07;pointer-events:none}
.hm-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:calc(16px + var(--tva-safe-t)) 0 8px;position:relative}
.hm-hello{display:flex;flex-direction:column;gap:6px}
.hm-hello .disp{font-size:clamp(1.6rem,4.5vw,2.5rem)}
.hm-id{display:inline-flex;align-items:center;gap:8px;font:500 .68rem/1 var(--tva-font-mono);letter-spacing:.14em;color:var(--tva-text-dim);text-transform:uppercase}
.hm-id i{width:7px;height:7px;border-radius:50%;background:var(--tva-ok);box-shadow:0 0 0 3px color-mix(in srgb,var(--tva-ok) 22%,transparent)}
.hm-ring{display:flex;align-items:center;gap:14px}
.ring{--p:0;position:relative;width:64px;height:64px;border-radius:50%;background:conic-gradient(var(--tva-gold) calc(var(--p)*1%),var(--tva-surface-3) 0);display:grid;place-items:center}
.ring::before{content:"";position:absolute;inset:6px;border-radius:50%;background:var(--tva-bg)}
.ring b{position:relative;font:600 .95rem/1 var(--tva-font-mono)}
.hm-ring small{display:block;max-width:12ch;font:500 .66rem/1.3 var(--tva-font-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--tva-text-dim)}
.hm-grid{display:grid;gap:14px;margin-top:10px;position:relative}
/* HERO prossimo titolo */
.hero{position:relative;overflow:hidden;border-radius:22px;border:1px solid var(--tva-line);background:var(--tva-surface-1);min-height:260px;display:grid;isolation:isolate}
.hero .art{position:absolute;inset:0;width:100%;height:100%;z-index:-1;opacity:.95}
.hero::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,transparent 18%,color-mix(in srgb,var(--tva-bg) 70%,transparent) 62%,var(--tva-bg) 130%)}
.hero-in{display:flex;flex-direction:column;justify-content:flex-end;gap:12px;padding:20px;height:100%}
.poster{display:none;aspect-ratio:2/3;border-radius:12px;border:1px solid var(--tva-gold-deep);background:linear-gradient(160deg,var(--tva-surface-3),var(--tva-surface-1));place-items:center;color:var(--tva-gold-deep)}
.hero h2{font-size:clamp(1.9rem,6.5vw,3rem)}
.meta{display:flex;flex-wrap:wrap;gap:8px 14px;font:500 .72rem/1 var(--tva-font-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--tva-text-dim)}
.tag{padding:4px 8px;border:1px solid var(--tva-line);border-radius:6px;color:var(--tva-gold)}
.hero-cta{display:flex;gap:10px;flex-wrap:wrap}
/* pannelli */
.pn{border:1px solid var(--tva-line-soft);background:var(--tva-surface-1);border-radius:18px;padding:16px}
.pn-h{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px}
.mis h3{font:600 1.25rem/1.2 var(--tva-font-display);margin:6px 0 12px}
.bar2{height:6px;border-radius:6px;background:var(--tva-surface-3);overflow:hidden}.bar2 i{display:block;height:100%;width:var(--w,0%);background:linear-gradient(90deg,var(--tva-gold-deep),var(--tva-gold));border-radius:inherit}
.mis-row a{display:inline-flex;align-items:center;min-height:44px;padding:0 4px}.mis-row{display:flex;justify-content:space-between;align-items:center;margin-top:12px;font:500 .78rem/1 var(--tva-font-mono);color:var(--tva-text-dim)}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:0}
.stat{padding:2px 12px;border-left:1px solid var(--tva-line-soft)}.stat:first-child{border:0;padding-left:0}
.stat b{display:block;font:600 1.5rem/1.1 var(--tva-font-display);color:var(--tva-text)}.stat span{font:500 .6rem/1.3 var(--tva-font-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--tva-text-dim)}
/* Road to Doomsday */
.rtd-top{display:flex;justify-content:space-between;align-items:baseline}
.rtd h3{font:600 1.1rem/1.2 var(--tva-font-display);margin-top:4px}
.rtd-track{display:flex;gap:4px;margin:14px 0 8px}.rtd-track i{flex:1;height:26px;border-radius:5px;background:var(--tva-surface-3);border:1px solid var(--tva-line-soft)}
.rtd-track i.on{background:linear-gradient(180deg,var(--tva-gold),var(--tva-gold-deep));border-color:var(--tva-gold-strong)}
.rtd-track i.now{outline:2px solid var(--tva-amber);outline-offset:1px}
.rtd small{font:500 .7rem/1.4 var(--tva-font-mono);color:var(--tva-text-dim);letter-spacing:.06em}
/* accessi rapidi */
.qa{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.qa a{position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;gap:18px;min-height:112px;padding:14px;border-radius:16px;border:1px solid var(--tva-line-soft);background:var(--tva-surface-2)}
.qa a:hover{border-color:var(--tva-gold-deep)}
.qa .t{font:600 1rem/1.15 var(--tva-font-ui)}.qa .s{display:block;margin-top:3px;font:400 .76rem/1.3 var(--tva-font-ui);color:var(--tva-text-dim)}
.qa .i{display:grid;place-items:center;width:38px;height:38px;border-radius:11px;background:var(--tva-surface-3);color:var(--tva-gold)}
.qa .ar{background:linear-gradient(150deg,color-mix(in srgb,var(--tva-bordeaux) 55%,var(--tva-surface-2)),var(--tva-surface-2) 70%)}
.qa .rk{background:linear-gradient(150deg,color-mix(in srgb,var(--tva-amber) 22%,var(--tva-surface-2)),var(--tva-surface-2) 70%)}
.bul{display:flex;gap:12px;align-items:flex-start}.bul p{font:400 .86rem/1.5 var(--tva-font-ui);color:var(--tva-text-dim)}.bul b{color:var(--tva-gold);font:600 .64rem/1 var(--tva-font-mono);letter-spacing:.16em;text-transform:uppercase;display:block;margin-bottom:6px}
/* —— iPhone (<640): colonna unica, gerarchia verticale —— */
.hm-grid{grid-template-columns:1fr}.hero{min-height:300px}
.hm-ring{display:none}.hm-top .ring{width:52px;height:52px}
.hm-top .m-ring{display:block}
@media(min-width:640px){
 .hm-ring{display:flex}.m-ring{display:none!important}
 .hm-grid{grid-template-columns:repeat(2,1fr)}
 .hero{grid-column:1/-1;min-height:320px;grid-template-columns:200px 1fr}.poster{display:grid;margin:20px 0 20px 20px;align-self:center}
 .hero-in{padding:24px}
 .qa{grid-column:2}.mis{grid-column:1}.stats-pn{grid-column:2}.rtd{grid-column:1/-1}.bul-pn{grid-column:1/-1}
}
/* —— iPad orizzontale (≥1024): 12 colonne, hero + colonna laterale —— */
@media(min-width:1024px){
 .hm-grid{grid-template-columns:repeat(12,1fr);gap:16px}
 .hero{grid-column:1/9;grid-row:1/3;min-height:440px;grid-template-columns:230px 1fr}
 .mis{grid-column:9/13;grid-row:1}.stats-pn{grid-column:9/13;grid-row:2}
 .rtd{grid-column:1/8;grid-row:3}.qa{grid-column:8/13;grid-row:3;grid-template-columns:1fr 1fr}
 .bul-pn{grid-column:1/-1;grid-row:4}
}
/* —— Desktop (≥1280): rail estesa, hero cinematica larga, accessi in fila —— */
@media(min-width:1280px){
 .hm-grid{gap:20px}
 .hero{grid-column:1/9;min-height:480px;grid-template-columns:260px 1fr}.hero h2{font-size:3.4rem}
 .qa{grid-column:1/-1;grid-row:4;grid-template-columns:repeat(4,1fr)}.rtd{grid-column:1/9;grid-row:3}
 .mis{grid-column:9/13;grid-row:1}.stats-pn{grid-column:9/13;grid-row:2}
 .bul-pn{grid-column:9/13;grid-row:3}
}
'''
def home():
    done = 'on'
    track = ''.join(f'<i class="{"on" if i<5 else ""}{" now" if i==5 else ""}"></i>' for i in range(16))
    qa = (f'<a class="ar" href="#"><span class="i">{ic("arcade",20)}</span><span><span class="t">TVA Arcade</span><span class="s">Quiz, Who Am I?, Secret Wars Draft</span></span></a>'
          f'<a class="rk" href="#"><span class="i">{ic("rankings",20)}</span><span><span class="t">TVA Rankings</span><span class="s">Top e Tier List</span></span></a>'
          f'<a href="#"><span class="i">{ic("atlas",20)}</span><span><span class="t">TVA Atlas</span><span class="s">Dossier, Multiverso, Nexus</span></span></a>'
          f'<a href="#"><span class="i">{ic("tessera",20)}</span><span><span class="t">La mia Tessera</span><span class="s">Carriera, Atelier, Passaporto</span></span></a>')
    body = f'''<div class="hm">{web_bg()}
<header class="hm-top"><div class="hm-hello"><span class="hm-id"><i></i>Variante · VAR-761224</span><h1 class="disp">Bentornato, Variante</h1></div>
<div class="hm-ring m-ring"><div class="ring" style="--p:38"><b>38%</b></div></div>
<div class="hm-ring"><div class="ring" style="--p:38"><b>38%</b></div><small>del Multiverso completato</small></div></header>
<div class="hm-grid">
<section class="hero" aria-label="Prossimo titolo">{rift(uid="h")}<div class="poster" aria-hidden="true">{ic("film",44)}</div>
<div class="hero-in"><span class="eyebrow gold">Prossimo titolo</span><h2 class="disp">Spider-Man</h2>
<div class="meta"><span>2002</span><span class="tag">Legacy</span><span>121 min</span></div>
<div class="hero-cta"><button class="btn pri">{ic("play",18)} Inizia</button><button class="btn ghost">Scheda titolo</button></div></div></section>
<section class="pn mis" aria-label="Missione attiva"><div class="pn-h"><span class="eyebrow">Missione attiva</span><span class="mono" style="font-size:.74rem;color:var(--tva-text-dim)">3 giorni</span></div>
<h3>Completa 3 titoli questa settimana</h3><div class="bar2" style="--w:33%"><i></i></div><div class="mis-row"><span>1/3</span><a class="gold" href="#">Centrale TVA →</a></div></section>
<section class="pn stats-pn" aria-label="Statistiche"><div class="stats"><div class="stat"><b>52<small style="font-size:.9rem;color:var(--tva-text-dim)">/138</small></b><span>Titoli</span></div><div class="stat"><b>96h</b><span>Ore viste</span></div><div class="stat"><b>8,2</b><span>Voto medio</span></div></div></section>
<section class="pn rtd" aria-label="Road to Doomsday"><div class="rtd-top"><span class="eyebrow">Road to Doomsday</span><small>5/16 opere</small></div><h3>Prossima tappa: Deadpool &amp; Wolverine</h3><div class="rtd-track">{track}</div><small>Essenziale · Consigliato · Facoltativo: il percorso resta invariato</small></section>
<nav class="qa" aria-label="Accessi rapidi">{qa}</nav>
<section class="pn bul-pn" aria-label="Bollettino TVA"><div class="bul"><span class="gold">{ic("bell",20)}</span><div><b>Bollettino TVA · Curiosità</b><p>Una nota al giorno dall'archivio: appare qui, nel flusso, e non più come riquadro fluttuante sopra i contenuti.</p></div></div></section>
</div></div>'''
    return shell('home', body, HOME_CSS, 'TVA — Anteprima Home')

# ================= ARCADE =================
ARC_CSS = '''
body{background:radial-gradient(1200px 700px at 50% -10%,color-mix(in srgb,var(--tva-bordeaux) 30%,transparent),transparent 60%),var(--tva-bg)}
.ac{max-width:1280px;margin:0 auto}
.ac-top{display:flex;align-items:center;gap:12px;padding:calc(14px + var(--tva-safe-t)) 0 10px}
.ac-back{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;border:1px solid var(--tva-line);background:var(--tva-surface-2)}
.ac-logo{font:600 .78rem/1 var(--tva-font-mono);letter-spacing:.32em;color:var(--tva-amber);text-transform:uppercase}
.ac-title{font:700 clamp(1.7rem,6vw,3rem)/1.02 var(--tva-font-display);letter-spacing:.01em;margin:6px 0 2px}
.ac-sub{color:var(--tva-text-dim);max-width:46ch}
/* HUD giocatore */
.hud{display:grid;gap:10px;margin:14px 0 18px;padding:14px;border-radius:14px;background:var(--tva-surface-1);border:1px solid var(--tva-line);position:relative}
.hud::before,.hud::after{content:"";position:absolute;width:16px;height:16px;border:2px solid var(--tva-amber);opacity:.9}
.hud::before{left:-1px;top:-1px;border-right:0;border-bottom:0;border-radius:14px 0 0 0}.hud::after{right:-1px;bottom:-1px;border-left:0;border-top:0;border-radius:0 0 14px 0}
.hud-r{display:flex;justify-content:space-between;gap:12px;align-items:center}
.hud b{font:600 .95rem/1.1 var(--tva-font-ui)}.hud small{display:block;font:500 .62rem/1.3 var(--tva-font-mono);letter-spacing:.14em;color:var(--tva-text-dim);text-transform:uppercase}
.pips{display:flex;gap:6px}.pips i{width:26px;height:10px;transform:skewX(-20deg);background:var(--tva-surface-3);border:1px solid var(--tva-line)}.pips i.on{background:var(--tva-amber);border-color:var(--tva-amber);box-shadow:0 0 12px color-mix(in srgb,var(--tva-amber) 60%,transparent)}
/* poster giochi */
.games{display:grid;gap:14px}
.gm{--ac:var(--tva-gold);position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;min-height:230px;border-radius:20px;border:1px solid color-mix(in srgb,var(--ac) 55%,var(--tva-line));background:linear-gradient(180deg,var(--tva-surface-2),var(--tva-bg));isolation:isolate;box-shadow:0 0 0 1px color-mix(in srgb,var(--ac) 12%,transparent),0 18px 40px -18px color-mix(in srgb,var(--ac) 55%,transparent)}
.gm .art{position:absolute;inset:0;width:100%;height:100%;z-index:-2}
.gm::before{content:"";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px)}
.gm::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,transparent 30%,color-mix(in srgb,var(--tva-bg) 88%,transparent) 78%)}
.gm-in{padding:18px;display:flex;flex-direction:column;gap:8px}
.gm-n{font:600 .66rem/1 var(--tva-font-mono);letter-spacing:.24em;color:var(--ac)}
.gm h2{font:700 1.7rem/1.05 var(--tva-font-display);color:var(--tva-text)}
.gm p{font-size:.86rem;color:var(--tva-text-dim)}
.gm-ft{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:6px}
.gm-st{font:500 .66rem/1.3 var(--tva-font-mono);letter-spacing:.1em;color:var(--tva-text-dim);text-transform:uppercase}
.go{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:12px;background:var(--ac);color:#101114;font:700 .84rem/1 var(--tva-font-ui);letter-spacing:.04em;text-transform:uppercase;border:0}
.gm.q{--ac:var(--tva-gold)}.gm.w{--ac:var(--tva-bordeaux-text)}.gm.d{--ac:var(--tva-amber)}
.gm .emb{position:absolute;right:14px;top:14px;width:72px;height:72px;color:var(--ac);opacity:.9}
.gm.feat{min-height:330px}.gm.feat h2{font-size:2.1rem}
.drawers{display:grid;gap:10px;margin-top:18px}
.dr{display:flex;justify-content:space-between;align-items:center;min-height:56px;padding:0 16px;border-radius:14px;border:1px solid var(--tva-line-soft);background:var(--tva-surface-1);font-weight:600}
.dr span{color:var(--tva-gold)}
.foot{margin-top:18px;color:var(--tva-text-faint);font:500 .72rem/1.5 var(--tva-font-mono);letter-spacing:.04em}
@media(min-width:640px){.games{grid-template-columns:1fr 1fr}.gm.feat{grid-column:1/-1;min-height:360px}.hud-r{justify-content:flex-start;gap:28px}.drawers{grid-template-columns:1fr 1fr}}
@media(min-width:1024px){.games{grid-template-columns:1.25fr 1fr 1fr}.gm,.gm.feat{grid-column:auto;min-height:520px}.gm h2,.gm.feat h2{font-size:2rem}.gm .emb{width:96px;height:96px}.gm-in{padding:22px}}
@media(min-width:1280px){.ac-wrap{display:grid;grid-template-columns:300px 1fr;gap:28px;align-items:start}.hud{margin-top:0;position:sticky;top:24px;grid-template-columns:1fr}.hud-r{flex-direction:column;align-items:flex-start;gap:12px}.drawers{grid-template-columns:1fr}.gm,.gm.feat{min-height:600px}}
'''
def emblem(kind):
    if kind=='q':
        segs=''.join(f'<path d="M36 36 L{36+30*__import__("math").cos(a*3.14159/4):.1f} {36+30*__import__("math").sin(a*3.14159/4):.1f}"/>' for a in range(8))
        return f'<svg class="emb" viewBox="0 0 72 72" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="36" cy="36" r="30"/><circle cx="36" cy="36" r="8"/>{segs}</svg>'
    if kind=='w':
        return '<svg class="emb" viewBox="0 0 72 72" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M36 10c-12 0-18 8-18 18 0 8 4 12 4 18h28c0-6 4-10 4-18 0-10-6-18-18-18z"/><path d="M30 28c0-4 3-6 6-6s6 2 6 6c0 4-6 4-6 9"/><circle cx="36" cy="44" r="1.2" fill="currentColor"/><path d="M26 58h20"/></svg>'
    return '<svg class="emb" viewBox="0 0 72 72" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="12" y="20" width="26" height="38" rx="3" transform="rotate(-14 25 39)"/><rect x="24" y="16" width="26" height="38" rx="3"/><rect x="36" y="20" width="26" height="38" rx="3" transform="rotate(14 49 39)"/><path d="M37 30l2.5 5 5.5.8-4 3.8 1 5.4-5-2.7-5 2.7 1-5.4-4-3.8 5.5-.8z"/></svg>'
def arcade():
    def g(cls,n,t,sub,st,art,feat=False):
        return f'''<article class="gm {cls}{" feat" if feat else ""}">{art}{emblem(cls)}<div class="gm-in"><span class="gm-n">{n}</span><h2>{t}</h2><p>{sub}</p><div class="gm-ft"><span class="gm-st">{st}</span><a class="go" href="#">{ic("play",16)} Gioca</a></div></div></article>'''
    games = (g('q','01','Quiz Marvel 2.0','La conoscenza del multiverso','Ruota · Campagna · Prove Supreme', rift('var(--tva-gold)','var(--tva-bordeaux-bright)','q'), True)
            +g('w','02','Who Am I?','Scopri l\'identità nascosta','Indizi · Silhouette', rift('var(--tva-bordeaux-text)','var(--tva-bordeaux)','w'))
            +g('d','03','Secret Wars Draft','Costruisci la squadra definitiva','Draft · Carte', rift('var(--tva-amber)','var(--tva-bordeaux)','d')))
    body = f'''<div class="ac"><header class="ac-top"><a class="ac-back" href="#" aria-label="Torna a TVA Archives">{ic("back",20)}</a><span class="ac-logo">TVA / Arcade</span></header>
<h1 class="ac-title">Ogni universo.<br>Una nuova sfida.</h1><p class="ac-sub">Tre esperienze Marvel in un solo punto di accesso. Scegli un archivio per iniziare.</p>
<div class="ac-wrap"><aside class="hud" aria-label="Giocatore"><div class="hud-r"><div><small>Giocatore</small><b>Variante</b></div><div><small>Agente sul Campo</small><b>2 di 3 giochi</b></div></div><div class="pips" aria-label="2 giochi diversi su 3"><i class="on"></i><i class="on"></i><i></i></div>
<div class="hud-r"><small>Dati di esempio · i progressi restano su questo dispositivo</small></div></aside>
<div><div class="games">{games}</div>
<div class="drawers"><a class="dr" href="#">I miei progressi <span>+</span></a><a class="dr" href="#">Backup locale <span>+</span></a></div>
<p class="foot">TVA ARCADE · funziona anche offline. I progressi dei giochi non modificano XP, missioni o rank di TVA Archives.</p></div></div></div>'''
    return shell('arcade', body, ARC_CSS, 'TVA — Anteprima Arcade')

# ================= RANKINGS =================
RK_CSS = '''
.side{display:none;position:sticky;top:20px}.side .pn{border:1px solid var(--tva-line-soft);background:var(--tva-surface-1);border-radius:18px;padding:16px;margin-bottom:12px}
body{background:linear-gradient(180deg,color-mix(in srgb,var(--tva-surface-1) 70%,var(--tva-bg)),var(--tva-bg) 420px)}
.rk{max-width:1280px;margin:0 auto}
.rk-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:calc(14px + var(--tva-safe-t)) 0 8px}
.rk-brand{display:flex;align-items:center;gap:12px}.rk-brand .ic{color:var(--tva-gold)}
.rk-brand h1{font:700 1.4rem/1 var(--tva-font-display)}.rk-brand small{display:block;margin-top:3px;font:500 .6rem/1 var(--tva-font-mono);letter-spacing:.2em;color:var(--tva-text-dim);text-transform:uppercase}
.ib{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;border:1px solid var(--tva-line);background:var(--tva-surface-2)}
.tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:8px 0;border-bottom:1px solid var(--tva-line-soft)}.tabs::-webkit-scrollbar{display:none}
.tab{flex:0 0 auto;display:flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border-radius:12px;color:var(--tva-text-dim);font:600 .78rem/1 var(--tva-font-ui);letter-spacing:.02em}
.tab[aria-selected=true]{color:var(--tva-gold);background:var(--tva-surface-2);box-shadow:inset 0 -2px 0 var(--tva-gold)}
.tools{display:flex;gap:10px;margin:14px 0 10px;flex-wrap:wrap}
.srch{flex:1 1 220px;display:flex;align-items:center;gap:10px;min-height:46px;padding:0 14px;border-radius:12px;background:var(--tva-surface-1);border:1px solid var(--tva-line);color:var(--tva-text-faint)}
.chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:4px}.chips::-webkit-scrollbar{display:none}
/* Podio in evidenza */
.feat{position:relative;margin:16px 0;border-radius:22px;border:1px solid var(--tva-line);background:linear-gradient(180deg,var(--tva-surface-2),var(--tva-surface-1));padding:18px;overflow:hidden}
.feat::before{content:"";position:absolute;inset:0;background:radial-gradient(500px 220px at 50% 0%,color-mix(in srgb,var(--tva-gold) 14%,transparent),transparent 70%);pointer-events:none}
.feat-h{position:relative;display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.feat h2{font:700 1.45rem/1.1 var(--tva-font-display)}
.pod{position:relative;display:grid;grid-template-columns:1fr 1.15fr 1fr;align-items:end;gap:8px;margin-top:18px}
.pl{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px}
.pl .cv{width:100%;aspect-ratio:3/4;border-radius:10px;border:1px solid var(--tva-line);background:linear-gradient(150deg,var(--tva-surface-3),var(--tva-surface-1));display:grid;place-items:center;color:var(--tva-gold-deep);position:relative}
.pl.p1 .cv{border-color:var(--tva-gold);box-shadow:var(--tva-glow)}
.pl b{font:600 .8rem/1.2 var(--tva-font-ui)}
.step{width:100%;display:grid;place-items:center;border-radius:10px 10px 0 0;font:700 2.2rem/1 var(--tva-font-display);color:var(--tva-bg)}
.p1 .step{height:74px;background:linear-gradient(180deg,var(--tva-gold-strong),var(--tva-gold-deep))}
.p2 .step{height:54px;background:linear-gradient(180deg,#c9ccd2,#8c9098)}
.p3 .step{height:40px;background:linear-gradient(180deg,#c28a5a,#8d5f38)}
.fr{position:relative;display:flex;align-items:center;gap:12px;margin-top:16px;padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--tva-bordeaux) 28%,var(--tva-surface-1));border:1px solid color-mix(in srgb,var(--tva-bordeaux-bright) 50%,var(--tva-line))}
.fr .pc{font:700 1.4rem/1 var(--tva-font-display);color:var(--tva-text)}.fr small{display:block;font:500 .62rem/1.3 var(--tva-font-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--tva-text-dim)}.fr .btn{margin-left:auto;min-height:40px;padding:0 14px}
/* archivio */
.sec-h{display:flex;justify-content:space-between;align-items:baseline;margin:22px 0 10px}.sec-h h3{font:700 1.15rem/1 var(--tva-font-display)}
.cards{display:grid;gap:12px}
.rc{display:grid;grid-template-columns:84px 1fr;gap:14px;padding:12px;border-radius:16px;border:1px solid var(--tva-line-soft);background:var(--tva-surface-2)}
.rc:hover{border-color:var(--tva-gold-deep)}
.col{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:2px;border-radius:10px;overflow:hidden;aspect-ratio:1;border:1px solid var(--tva-line)}
.col i{background:linear-gradient(135deg,var(--tva-surface-3),var(--tva-surface-1))}.col i:nth-child(2){background:linear-gradient(135deg,color-mix(in srgb,var(--tva-gold) 22%,var(--tva-surface-3)),var(--tva-surface-1))}.col i:nth-child(3){background:linear-gradient(135deg,color-mix(in srgb,var(--tva-bordeaux) 40%,var(--tva-surface-3)),var(--tva-surface-1))}
.rc h4{margin:0 0 4px;font:600 1rem/1.25 var(--tva-font-ui)}.rc p{font:400 .76rem/1.4 var(--tva-font-ui);color:var(--tva-text-dim)}
.badge{display:inline-block;padding:3px 8px;border-radius:6px;border:1px solid currentColor;font:600 .6rem/1.2 var(--tva-font-mono);letter-spacing:.14em;text-transform:uppercase}
.b-top{color:var(--tva-gold)}.b-tier{color:var(--tva-amber)}
/* editor tier */
.ed{display:grid;gap:14px;margin-top:14px}
.tbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.tiers{display:flex;flex-direction:column;gap:6px}
.tr{display:grid;grid-template-columns:58px 1fr;min-height:68px;border-radius:12px;overflow:hidden;border:1px solid var(--tva-line-soft);background:var(--tva-surface-1)}
.tr>b{display:grid;place-items:center;font:700 1.7rem/1 var(--tva-font-display);color:#101114}
.tr .it{display:flex;flex-wrap:wrap;gap:6px;padding:8px;align-content:center}
.tk{width:46px;height:60px;border-radius:7px;border:1px solid var(--tva-line);background:linear-gradient(160deg,var(--tva-surface-3),var(--tva-surface-1))}
.t-s>b{background:#e9c46a}.t-a>b{background:var(--tva-gold)}.t-b>b{background:#b8a98a}.t-c>b{background:#9aa0a8}.t-d>b{background:#c46a7a}
.pool{border:1px dashed var(--tva-line);border-radius:14px;padding:12px;background:var(--tva-surface-1)}.pool .it{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.menu2{display:flex;gap:10px;flex-wrap:wrap}
.stt{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.sx{padding:12px;border-radius:14px;background:var(--tva-surface-2);border:1px solid var(--tva-line-soft)}.sx b{display:block;font:700 1.5rem/1 var(--tva-font-display)}.sx span{font:500 .6rem/1.3 var(--tva-font-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--tva-text-dim)}
@media(min-width:640px){.cards{grid-template-columns:1fr 1fr}.pod{max-width:560px;margin-inline:auto}.rc{grid-template-columns:96px 1fr}}
@media(min-width:1024px){
 .arch{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:22px;align-items:start}.feat{margin-top:6px}.cards{grid-template-columns:1fr}
 .ed{grid-template-columns:minmax(0,1fr) 300px;align-items:start}.pool{position:sticky;top:20px}
}
@media(min-width:1280px){
 .arch{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr) 300px}.cards{grid-template-columns:1fr}
 .side{display:block}
 .ed{grid-template-columns:minmax(0,1fr) 340px}
}
'''
def tabs(active):
    t=[('Archivio','rankings'),('Modelli','film'),('Immagini','image'),('Statistiche','chart'),('Cestino','trash'),('Backup','download')]
    return '<div class="tabs" role="tablist">'+''.join(f'<a class="tab" role="tab" href="#" aria-selected="{"true" if n==active else "false"}">{ic(i,18)}{n}</a>' for n,i in t)+'</div>'
def pod():
    def p(cl,n,t): return f'<div class="pl {cl}"><div class="cv">{ic("film",26)}</div><b>{t}</b><div class="step">{n}</div></div>'
    return f'<div class="pod">{p("p2",2,"Iron Man")}{p("p1",1,"Avengers: Endgame")}{p("p3",3,"Black Panther")}</div>'
def rc(t,tp,desc): 
    cls='b-top' if tp=='Top' else 'b-tier'
    return f'<a class="rc" href="#"><div class="col"><i></i><i></i><i></i><i></i></div><div><span class="badge {cls}">{tp}</span><h4>{t}</h4><p>{desc}</p></div></a>'
def rankings_arch():
    body=f'''<div class="rk"><header class="rk-top"><div class="rk-brand">{ic("rankings",28)}<div><h1>TVA Rankings</h1><small>Hall of Fame · Multiverse Archives</small></div></div><a class="ib" href="#" aria-label="Chiudi">{ic("back",20)}</a></header>
{tabs("Archivio")}
<div class="tools"><label class="srch">{ic("search",18)}<span>Cerca classifiche</span></label><button class="btn pri">{ic("plus",18)} Nuova</button></div>
<div class="chips"><span class="chip" aria-pressed="true">Tutte</span><span class="chip">Top</span><span class="chip">Tier List</span><span class="chip">Preferite</span><span class="chip">Condivise con Friends</span></div>
<div class="arch"><section class="feat" aria-label="Classifica in evidenza"><div class="feat-h"><div><span class="eyebrow">In evidenza · Top 10</span><h2>I miei film Marvel</h2></div><span class="badge b-top">Top</span></div>{pod()}
<div class="fr">{ic("users",22,"gold")}<div><small>Affinità con il tuo Nexus</small><span class="pc">76%</span></div><button class="btn ghost">Confronta</button></div></section>
<div><div class="sec-h"><h3>Le tue classifiche</h3><span class="eyebrow">4 di 12</span></div><div class="cards">{rc("Villain preferiti","Tier List","Dal più temibile al meno memorabile · 24 elementi")}{rc("Spider-Man, tutte le versioni","Top","10 posizioni · aggiornata ieri")}{rc("Colonne sonore","Top","8 posizioni · con immagini personali")}{rc("Serie Disney+","Tier List","18 elementi · condivisa")}</div></div>
<aside class="side"><div class="pn"><span class="eyebrow">Statistiche</span><div class="stt" style="margin-top:10px;grid-template-columns:1fr 1fr"><div class="sx"><b>12</b><span>Classifiche</span></div><div class="sx"><b>87</b><span>Elementi</span></div></div></div><div class="pn"><span class="eyebrow">Modelli rapidi</span><p style="margin-top:8px;color:var(--tva-text-dim);font-size:.86rem">Top 10 · Tier S–D · Scontro a due</p></div></aside></div></div>'''
    return shell('rankings', body, RK_CSS, 'TVA — Anteprima Rankings · Archivio')
def rankings_editor():
    tiers=''.join(f'<div class="tr t-{k.lower()}"><b>{k}</b><div class="it">{"".join("<i class=tk></i>" for _ in range(n))}</div></div>' for k,n in (('S',3),('A',5),('B',4),('C',2),('D',1)))
    pool=''.join('<i class="tk"></i>' for _ in range(14))
    body=f'''<div class="rk"><header class="rk-top"><div class="rk-brand">{ic("rankings",28)}<div><h1>Villain preferiti</h1><small>Editor · Tier List · salvato</small></div></div><a class="ib" href="#" aria-label="Indietro">{ic("back",20)}</a></header>
{tabs("Archivio")}
<div class="tbar" style="margin-top:12px"><button class="btn">Modello: Tier S–D</button><button class="btn ghost">{ic("image",18)} Immagini</button><button class="btn ghost">Colori</button><button class="btn ghost">{ic("download",18)} Esporta</button><button class="btn pri" style="margin-left:auto">Salva</button></div>
<div class="ed"><div class="tiers" aria-label="Livelli">{tiers}</div>
<aside class="pool"><div style="display:flex;justify-content:space-between;align-items:center"><span class="eyebrow">Da classificare · 14</span><span class="chip">Cerca</span></div><div class="it">{pool}</div><p style="margin-top:12px;font-size:.78rem;color:var(--tva-text-dim)">Trascina un elemento in un livello. Tocco lungo per le azioni rapide.</p></aside></div>
<div class="sec-h"><h3>Anteprima podio</h3><span class="eyebrow">Condivisibile</span></div>{pod()}</div>'''
    return shell('rankings', body, RK_CSS, 'TVA — Anteprima Rankings · Editor')

PAGES={'home':home,'arcade':arcade,'rankings-archivio':rankings_arch,'rankings-editor':rankings_editor}
for k,f in PAGES.items():
    open(os.path.join(OUT,k+'.html'),'w',encoding='utf-8').write(f())
print('ok', list(PAGES))
