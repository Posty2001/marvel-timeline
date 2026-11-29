"""Missioni ed Evolution 2.0 — libreria grafica delle anteprime (SOLO direzione grafica, nessun runtime).
Token: solo quelli del mondo scuro TVA (palette.json). Emblemi, copertine e scene sono originali (SVG generato)."""
import random, math

C = dict(bg="#0b0a08", pan="#17130e", pan2="#1e1912", line="#4a3f2f", gold="#E3C79B", amber="#F59A23", fg="#f1e8d8",
         dim="#a8997f", cy="#4fd0ff", vio="#b48ae0", red="#ff5c5f", ink="#1a1208")

CSS = """
@font-face{font-family:'LoraLocal';src:url('fonts/Lora-Variable.ttf');font-weight:400 700;font-style:normal}
@font-face{font-family:'LoraLocal';src:url('fonts/Lora-Italic-Variable.ttf');font-weight:400 700;font-style:italic}
@font-face{font-family:'PlexLocal';src:url('fonts/IBMPlexMono-Regular.ttf');font-weight:400}
@font-face{font-family:'PlexLocal';src:url('fonts/IBMPlexMono-Bold.ttf');font-weight:700}
:root{--bg:#0b0a08;--pan:#17130e;--pan2:#1e1912;--line:#4a3f2f;--gold:#E3C79B;--amber:#F59A23;--fg:#f1e8d8;--dim:#a8997f;
--cy:#4fd0ff;--vio:#b48ae0;--red:#ff5c5f;--ink:#1a1208;
--serif:'Spectral','LoraLocal',Georgia,serif;--mono:'IBM Plex Mono','PlexLocal',ui-monospace,Menlo,monospace}
*{box-sizing:border-box}html,body{margin:0;background:#050403}
body{font:15px/1.5 var(--serif);color:var(--fg);-webkit-font-smoothing:antialiased}
.dev{position:relative;overflow:hidden;background:
 radial-gradient(120% 60% at 50% -10%,#241a0e 0%,rgba(36,26,14,0) 60%),
 radial-gradient(80% 50% at 100% 30%,rgba(79,208,255,.07),rgba(79,208,255,0) 70%),
 radial-gradient(70% 40% at 0% 75%,rgba(180,138,224,.08),rgba(180,138,224,0) 70%),
 linear-gradient(#0d0b08,#0b0a08)}
.dev:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.35;mix-blend-mode:overlay;
 background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .5 0'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='.5'/></svg>")}
.in{position:relative;padding:calc(env(safe-area-inset-top,0px) + 14px) 16px 28px}
.mono{font-family:var(--mono)}.dim{color:var(--dim)}
h1,h2,h3,h4,p{margin:0}
.top{display:flex;align-items:center;gap:10px;min-height:44px}
.back{width:44px;height:44px;margin-left:-12px;display:grid;place-items:center;color:var(--gold)}
.ttl{font:600 19px/1.2 var(--serif);letter-spacing:.005em}
.kick{font:12px/1.3 var(--mono);color:var(--dim)}
/* tab bar */
.tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:4px;margin:10px 0 16px;border-radius:14px;background:rgba(30,25,18,.85);border:1px solid #2b2418;box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}
.tabs a{min-height:46px;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:var(--dim);font:12px/1 var(--mono);text-decoration:none}
.tabs a svg{width:18px;height:18px}
.tabs a.on{background:linear-gradient(#2c2316,#241c11);color:var(--gold);box-shadow:inset 0 0 0 1px rgba(227,199,155,.45),0 6px 14px rgba(0,0,0,.35)}
.sec{font:12px/1.2 var(--mono);color:var(--dim);margin:20px 2px 10px;display:flex;justify-content:space-between;align-items:baseline}
.sec b{font:600 13px var(--mono);color:var(--gold)}
/* fascicolo = modulo d'ufficio perforato */
.fasc{position:relative;border-radius:10px;padding:14px 14px 14px 30px;margin-bottom:12px;border:1px solid #3a3022;
 background:linear-gradient(180deg,#1d1810 0%,#16120c 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 14px 28px -14px rgba(0,0,0,.8)}
.fasc:before{content:"";position:absolute;left:0;top:0;bottom:0;width:20px;border-right:1px dashed #3a3022;
 background:radial-gradient(circle at 10px 50%,#0b0a08 3.6px,transparent 4.2px) 0 0/20px 24px repeat-y}
.fasc.big{border-color:rgba(227,199,155,.55);background:linear-gradient(180deg,#241c11 0%,#17120b 100%);box-shadow:inset 0 1px 0 rgba(227,199,155,.2),0 0 0 1px rgba(227,199,155,.08),0 22px 40px -18px rgba(0,0,0,.9)}
.fasc .num{position:absolute;right:12px;top:10px;font:11px var(--mono);color:var(--dim)}
.fasc h3{font:600 20px/1.2 var(--serif);margin:2px 0 4px;padding-right:62px}
.fasc p{color:#d9ccb2;font-size:14px;line-height:1.45}
.row{display:flex;align-items:center;gap:10px}.sp{justify-content:space-between}
.foot{display:flex;justify-content:space-between;gap:8px;margin-top:12px;padding-top:9px;border-top:1px dashed #3a3022;font:12px var(--mono);color:var(--dim)}
.foot b{color:var(--amber);font-weight:700}
/* stati */
.st{display:inline-flex;align-items:center;gap:6px;font:12px/1 var(--mono);padding:5px 8px;border-radius:999px;border:1px solid}
.st svg{width:13px;height:13px}
.st.ok{color:var(--gold);border-color:rgba(227,199,155,.55);background:rgba(227,199,155,.08)}
.st.av{color:var(--cy);border-color:rgba(79,208,255,.5);background:rgba(79,208,255,.07)}
.st.pr{color:var(--amber);border-color:rgba(245,154,35,.55);background:rgba(245,154,35,.08)}
.st.lk{color:var(--dim);border-color:#4a3f2f;border-style:dashed}
.st.sg{color:var(--vio);border-color:rgba(180,138,224,.5);background:rgba(180,138,224,.07)}
/* nastro perforato */
.tape{display:flex;gap:7px;align-items:center}
.tape i{width:15px;height:15px;border-radius:50%;border:1.5px solid #5a4d38;display:block}
.tape i.f{background:var(--gold);border-color:var(--gold);box-shadow:0 0 0 2px #17120b,0 0 0 3px rgba(227,199,155,.7)}
.tape i.c{border-color:var(--amber);box-shadow:0 0 0 2px #17120b,0 0 0 3px rgba(245,154,35,.5)}
/* passi */
.step{display:grid;grid-template-columns:26px 1fr auto;gap:10px;align-items:start;padding:10px 0;border-top:1px dashed #3a3022}
.step:first-of-type{border-top:0}
.step .dot{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;border:1.5px solid #5a4d38;font:12px var(--mono);color:var(--dim)}
.step.ok .dot{background:var(--gold);border-color:var(--gold);color:var(--ink)}
.step.pr .dot{border-color:var(--amber);color:var(--amber)}
.step.av .dot{border-color:var(--cy);color:var(--cy)}
.step b{font:600 15px/1.3 var(--serif);display:block}
.step small{display:block;font:12px/1.4 var(--mono);color:var(--dim);margin-top:2px}
.step.ok b{color:#cdbf9f}
.sect{display:inline-block;font:11px/1 var(--mono);padding:3px 6px;border-radius:4px;background:#241d12;border:1px solid #3a3022;color:#d6c7a8;margin-right:5px}
.btn{min-height:44px;padding:0 16px;border-radius:10px;border:1px solid rgba(227,199,155,.6);color:var(--gold);background:rgba(227,199,155,.06);font:600 13px var(--mono);display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none}
.btn.pri{background:linear-gradient(#ecd3a6,#d9b983);color:var(--ink);border-color:#f0dcb4;box-shadow:0 10px 22px -10px rgba(227,199,155,.7)}
.btn.sm{min-height:44px;padding:0 12px;font-size:12px}
.btn.wide{width:100%}
/* timbro */
.stamp{display:inline-block;border:2.5px solid var(--amber);color:var(--amber);font:700 15px var(--mono);letter-spacing:.14em;padding:3px 9px;border-radius:4px;transform:rotate(-7deg);background:rgba(245,154,35,.06);box-shadow:inset 0 0 0 1px rgba(245,154,35,.25)}
.stamp.s{font-size:12px;padding:2px 7px;border-width:2px}
/* copertine campagna */
.hero{position:relative;border-radius:14px;overflow:hidden;border:1px solid #3a3022;background:#0e0c09;box-shadow:0 20px 40px -20px rgba(0,0,0,.9)}
.hero svg.art{display:block;width:100%;height:100%}
.hero .scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,10,8,0) 25%,rgba(11,10,8,.78) 62%,#0d0b08 100%)}
.hero .tx{position:absolute;left:16px;right:16px;bottom:14px}
.hero .tx h3{font:600 26px/1.1 var(--serif);text-shadow:0 2px 14px rgba(0,0,0,.8)}
.hero .tx .kick{margin-bottom:4px;color:#cdbf9f}
.hero .tr{position:absolute;right:12px;top:12px}
.pbar{height:6px;border-radius:3px;background:#251e13;overflow:hidden;margin-top:8px}.pbar b{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,var(--amber),var(--gold))}
.ring{--p:50;--c:var(--gold);width:46px;height:46px;border-radius:50%;background:conic-gradient(var(--c) calc(var(--p)*1%),#2a2216 0);display:grid;place-items:center;flex:none}
.ring:after{content:attr(data-t);width:36px;height:36px;border-radius:50%;background:#14100a;display:grid;place-items:center;font:700 11px var(--mono);color:var(--fg)}
/* capitoli */
.chap{position:relative;display:grid;grid-template-columns:36px 1fr;gap:10px;padding-bottom:14px}
.chap:before{content:"";position:absolute;left:17px;top:34px;bottom:-2px;border-left:2px dotted #4a3f2f}
.chap:last-child:before{display:none}
.chap .n{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font:600 13px var(--mono);border:1.5px solid #5a4d38;background:#14100a;color:var(--dim);position:relative;z-index:1}
.chap.ok .n{background:var(--gold);color:var(--ink);border-color:var(--gold)}
.chap.pr .n{border-color:var(--amber);color:var(--amber);box-shadow:0 0 0 4px rgba(245,154,35,.12)}
.chap.av .n{border-color:var(--cy);color:var(--cy)}
.chap.lk .n{border-style:dashed}
.card{border-radius:12px;border:1px solid #33291c;background:linear-gradient(180deg,#1a150e,#15110b);padding:12px 12px 12px;box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}
.card h4{font:600 16px/1.25 var(--serif);margin-bottom:3px}
.card.lk{border-style:dashed;background:transparent}
.redact{display:inline-block;height:11px;border-radius:2px;background:repeating-linear-gradient(135deg,#3a3022 0 5px,#2a2216 5px 10px);vertical-align:middle}
/* griglie */
.g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.g4{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
/* emblemi / sigilli */
.emb{display:block}.emb.glow{filter:drop-shadow(0 0 10px rgba(227,199,155,.35))}
.seal10{display:grid;grid-template-columns:repeat(5,1fr);gap:9px;margin:12px 0 4px}
.seal10 div{aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font:600 13px var(--mono);border:1.5px dashed #4a3f2f;color:var(--dim)}
.seal10 div.f{border:2px solid var(--gold);color:var(--gold);background:radial-gradient(circle,#2c2112,#17120b);box-shadow:0 0 14px rgba(227,199,155,.22)}
.seal10 div.n{border:2px solid var(--amber);color:var(--amber)}
.spec{display:grid;grid-template-columns:76px 1fr;gap:12px;align-items:center;padding:14px;border-radius:14px;border:1px solid #3a3022;margin-bottom:12px;
 background:radial-gradient(120% 140% at 0% 0%,var(--tint),rgba(0,0,0,0) 55%),linear-gradient(180deg,#1a150e,#14100a);box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 14px 28px -16px rgba(0,0,0,.85)}
.spec h3{font:600 19px/1.15 var(--serif)}
.chain{display:flex;gap:6px;margin:8px 0 6px;flex-wrap:wrap}
.chain span{font:11px/1 var(--mono);padding:5px 7px;border-radius:999px;border:1px solid #4a3f2f;color:var(--dim)}
.chain span.f{color:var(--ink);background:var(--c);border-color:var(--c);font-weight:700}
.chain span.n{color:var(--c);border-color:var(--c)}
.req{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;padding:8px 0;border-top:1px dashed #3a3022;font:14px/1.3 var(--serif)}
.req:first-child{border-top:0}
.req .ck{width:20px;height:20px;border-radius:5px;border:1.5px solid #5a4d38;display:grid;place-items:center;font:700 12px var(--mono);color:var(--ink)}
.req.ok .ck{background:var(--gold);border-color:var(--gold)}
.req .v{font:12px var(--mono);color:var(--dim)}.req.ok .v{color:var(--gold)}
.foil{border:1px solid transparent;background:linear-gradient(#17120b,#17120b) padding-box,linear-gradient(135deg,#f6dc9c,#8a6a35 40%,#f6dc9c 70%,#a67c3a) border-box;border-radius:14px}
.rar{font:11px var(--mono);padding:3px 7px;border-radius:4px;border:1px solid}
.rar.l{color:#f6dc9c;border-color:#f6dc9c}.rar.e{color:#ffb347;border-color:#ffb347}.rar.r{color:#b07bff;border-color:#b07bff}
.xp{font:700 12px var(--mono);color:var(--amber)}
.note{font:12px/1.5 var(--mono);color:var(--dim)}
.scene{border-radius:12px;overflow:hidden;border:1px solid #3a3022;position:relative}
.scene svg{display:block;width:100%;height:100%}
.pd .in{padding:calc(env(safe-area-inset-top,0px) + 22px) 28px 32px}
.pd .tabs{max-width:560px}
.split{display:grid;gap:18px}
.lvbar{display:flex;align-items:center;gap:10px;font:12px var(--mono);color:var(--dim)}
.lvbar .pbar{flex:1;margin-top:0}
.pill{font:700 11px var(--mono);padding:3px 7px;border-radius:999px;background:#2a2216;color:var(--gold)}
"""

ICON = dict(
 oggi='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4"/></svg>',
 camp='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="6.8" r="1.2"/><circle cx="12" cy="17.2" r="1.2"/><circle cx="6.8" cy="12" r="1.2"/><circle cx="17.2" cy="12" r="1.2"/></svg>',
 stag='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H10l2 2.5h5.5A2.5 2.5 0 0 1 20 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z"/><circle cx="12" cy="14" r="2.3"/></svg>',
 evo='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 4v6c0 4-3 6.5-7 8-4-1.5-7-4-7-8V7z"/><path d="M9 12l2.2 2.2L15.5 10"/></svg>',
 chk='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 lock='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
 key='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="4.5"/><path d="M12 13.5V21M9.5 18H14.5"/></svg>',
 dot='<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="5"/></svg>',
 play='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
 back='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 arr='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
)

def tabs(active):
    items = [("oggi", "Oggi"), ("camp", "Campagne"), ("stag", "Stagione"), ("evo", "Evoluzione")]
    return '<nav class="tabs" aria-label="Centrale Operazioni">' + "".join(
        f'<a href="#" class="{"on" if k == active else ""}" {"aria-current=\"page\"" if k == active else ""}>{ICON[k]}<span>{n}</span></a>' for k, n in items) + '</nav>'

def top(title, sub="Centrale Operazioni", back=True):
    return (f'<div class="top">' + (f'<a class="back" href="#" aria-label="Indietro">{ICON["back"]}</a>' if back else '') +
            f'<div><div class="kick">{sub}</div><div class="ttl">{title}</div></div></div>')

def st(kind, text):
    ic = dict(ok=ICON["chk"], av=ICON["dot"], pr=ICON["dot"], lk=ICON["lock"], sg=ICON["key"])[kind]
    return f'<span class="st {kind}">{ic}{text}</span>'

def tape(n, tot, cur=None):
    out = ""
    for i in range(tot):
        cls = "f" if i < n else ("c" if cur is not None and i == cur else "")
        out += f'<i class="{cls}"></i>'
    return f'<div class="tape" role="img" aria-label="{n} passi su {tot}">{out}</div>'

def stars(seed, n, w, h, col="#f1e8d8", rmax=1.3):
    rnd = random.Random(seed); s = ""
    for _ in range(n):
        s += f'<circle cx="{rnd.random()*w:.1f}" cy="{rnd.random()*h:.1f}" r="{rnd.random()*rmax+.3:.2f}" fill="{col}" opacity="{rnd.random()*.6+.15:.2f}"/>'
    return s

# ---------------------------------------------------------------- emblemi -------------------------------------------
def _ring(lv, c):
    if lv == 0: return f'<circle cx="40" cy="40" r="35" fill="none" stroke="#4a3f2f" stroke-width="2" stroke-dasharray="3 5"/>'
    if lv == 1: return f'<circle cx="40" cy="40" r="35" fill="none" stroke="{c}" stroke-width="2" stroke-dasharray="1.5 4.5" stroke-linecap="round"/>'
    ticks = "".join(f'<line x1="40" y1="3" x2="40" y2="8" stroke="{c}" stroke-width="2" transform="rotate({a} 40 40)"/>' for a in range(0, 360, 30))
    if lv == 2: return f'<circle cx="40" cy="40" r="35" fill="none" stroke="{c}" stroke-width="2.6"/>' + ticks
    return (f'<circle cx="40" cy="40" r="37" fill="none" stroke="{c}" stroke-width="1.4"/><circle cx="40" cy="40" r="32.5" fill="none" stroke="{c}" stroke-width="3.2"/>' + ticks.replace("y1=\"3\"", "y1=\"1\"") +
            f'<path d="M40 -1 l2.2 4.6 5 .7-3.7 3.5 .9 5-4.4-2.4-4.4 2.4 .9-5-3.7-3.5 5-.7z" fill="{c}" transform="translate(0 0) scale(.5) translate(40 4)"/>')

def _glyph(kind, c):
    f = f'fill="{c}" fill-opacity=".14" stroke="{c}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"'
    if kind == "cron":
        return (f'<polygon points="30,24 50,24 41.5,38.5 41.5,41.5 50,56 30,56 38.5,41.5 38.5,38.5" {f}/>'
                f'<polygon points="34,52.5 46,52.5 40,45" fill="{c}"/><line x1="28" y1="22" x2="52" y2="22" stroke="{c}" stroke-width="2.4" stroke-linecap="round"/><line x1="28" y1="58" x2="52" y2="58" stroke="{c}" stroke-width="2.4" stroke-linecap="round"/>')
    if kind == "cart":
        return (f'<polygon points="40,15 44.5,35.5 65,40 44.5,44.5 40,65 35.5,44.5 15,40 35.5,35.5" {f}/>'
                f'<g stroke="{c}" stroke-width="1.6" stroke-linecap="round" opacity=".8"><line x1="24" y1="24" x2="33" y2="33"/><line x1="56" y1="24" x2="47" y2="33"/><line x1="24" y1="56" x2="33" y2="47"/><line x1="56" y1="56" x2="47" y2="47"/></g>'
                f'<circle cx="40" cy="40" r="3.2" fill="{c}"/><circle cx="24" cy="24" r="2.2" fill="{c}"/><circle cx="56" cy="24" r="2.2" fill="{c}"/><circle cx="56" cy="56" r="2.2" fill="{c}"/>')
    if kind == "anal":
        return (f'<polygon points="40,15 61,27.5 61,52.5 40,65 19,52.5 19,27.5" {f}/>'
                f'<g stroke="{c}" stroke-width="1.8" stroke-linejoin="round" fill="none"><polyline points="19,27.5 40,40 61,27.5"/><line x1="40" y1="40" x2="40" y2="65"/></g>'
                f'<path d="M54 17 l1.7 4.3 4.3 1.7-4.3 1.7-1.7 4.3-1.7-4.3-4.3-1.7 4.3-1.7z" fill="{c}"/>')
    if kind == "age":
        return (f'<circle cx="40" cy="40" r="15" {f}/><g stroke="{c}" stroke-width="2.4" stroke-linecap="round"><line x1="40" y1="17" x2="40" y2="29"/><line x1="40" y1="51" x2="40" y2="63"/><line x1="17" y1="40" x2="29" y2="40"/><line x1="51" y1="40" x2="63" y2="40"/></g>'
                f'<g stroke="{c}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M20 28v-8h8M60 28v-8h-8M20 52v8h8M60 52v8h-8"/></g><circle cx="40" cy="40" r="3.4" fill="{c}"/>')
    # variante prima
    arcs = ""
    for i, col in enumerate((C["gold"], C["cy"], C["vio"], C["red"])):
        a0, a1 = math.radians(-90 + i * 90 + 6), math.radians(-90 + (i + 1) * 90 - 6)
        x0, y0, x1, y1 = 40 + 24 * math.cos(a0), 40 + 24 * math.sin(a0), 40 + 24 * math.cos(a1), 40 + 24 * math.sin(a1)
        arcs += f'<path d="M{x0:.1f} {y0:.1f} A24 24 0 0 1 {x1:.1f} {y1:.1f}" fill="none" stroke="{col}" stroke-width="7" stroke-linecap="round"/>'
    return arcs + f'<polygon points="40,28 48,40 40,52 32,40" fill="#f6dc9c" stroke="#fff3d6" stroke-width="1.5" stroke-linejoin="round"/>'

def emblem(kind, lv=3, size=72, col=None, glow=True):
    c = col or dict(cron=C["gold"], cart=C["cy"], anal=C["vio"], age=C["red"], var=C["gold"])[kind]
    if lv == 0: c = "#7b6f5b"
    cls = "emb glow" if (lv == 3 and glow) else "emb"
    if lv == 3 and kind != "var": cls += ""
    style = f'style="filter:drop-shadow(0 0 9px {c}66)"' if lv == 3 else ""
    return (f'<svg class="{cls}" {style} width="{size}" height="{size}" viewBox="-2 -4 84 88" role="img" aria-label="Emblema">{_ring(lv, c)}{_glyph(kind, c)}</svg>')

# ---------------------------------------------------------------- copertine campagna -----------------------------------
def hero_art(name, w=400, h=240):
    s = f'<svg class="art" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Copertina {name}">'
    defs = "<defs>"
    if name == "spider":
        defs += '<linearGradient id="sp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a0c10"/><stop offset=".55" stop-color="#0c0f16"/><stop offset="1" stop-color="#08202b"/></linearGradient></defs>'
        s += defs + f'<rect width="{w}" height="{h}" fill="url(#sp)"/>' + stars(1, 40, w, h, "#fff")
        cx, cy = 270, 100
        for k, col in ((0, "#ff5c5f"), (1, "#4fd0ff")):
            off = k * 14
            pts = [(cx + off + 130 * math.cos(math.radians(a)), cy + 130 * math.sin(math.radians(a))) for a in range(0, 360, 45)]
            s += "".join(f'<line x1="{cx+off}" y1="{cy}" x2="{x:.0f}" y2="{y:.0f}" stroke="{col}" stroke-width="1.1" opacity=".55"/>' for x, y in pts)
            for r in (30, 58, 88, 118):
                ring = [(cx + off + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))) for a in range(0, 360, 45)]
                d = "M" + " L".join(f"{x:.0f} {y:.0f}" for x, y in ring) + "Z"
                s += f'<path d="{d}" fill="none" stroke="{col}" stroke-width="1" opacity=".5"/>'
        for i, (x, y, rot) in enumerate(((50, 40, -8), (120, 80, 6), (200, 20, -3))):
            s += f'<rect x="{x}" y="{y}" width="90" height="120" rx="6" fill="none" stroke="#E3C79B" stroke-width="1.2" opacity=".28" transform="rotate({rot} {x+45} {y+60})"/>'
    elif name == "mutante":
        defs += '<linearGradient id="mu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c1030"/><stop offset=".6" stop-color="#0d0a14"/><stop offset="1" stop-color="#241407"/></linearGradient></defs>'
        s += defs + f'<rect width="{w}" height="{h}" fill="url(#mu)"/>' + stars(2, 30, w, h, "#e8d9ff")
        for ph, col in ((0, "#b48ae0"), (math.pi, "#E3C79B")):
            d = "M" + " L".join(f"{x:.0f} {110 + 52*math.sin((x/48)+ph):.0f}" for x in range(-10, w + 20, 8))
            s += f'<path d="{d}" fill="none" stroke="{col}" stroke-width="3" opacity=".9" stroke-linecap="round"/>'
        for x in range(10, w, 24):
            y1, y2 = 110 + 52 * math.sin(x / 48), 110 + 52 * math.sin(x / 48 + math.pi)
            s += f'<line x1="{x}" y1="{y1:.0f}" x2="{x}" y2="{y2:.0f}" stroke="#f1e8d8" stroke-width="1.2" opacity=".35"/>'
        s += '<circle cx="300" cy="70" r="46" fill="#b48ae0" opacity=".12"/><circle cx="300" cy="70" r="22" fill="#E3C79B" opacity=".12"/>'
    elif name == "tempo":
        defs += '<radialGradient id="te" cx=".7" cy=".4" r=".9"><stop offset="0" stop-color="#3a2408"/><stop offset=".5" stop-color="#16100a"/><stop offset="1" stop-color="#090806"/></radialGradient></defs>'
        s += defs + f'<rect width="{w}" height="{h}" fill="url(#te)"/>' + stars(3, 26, w, h, "#ffe2b0")
        cx, cy = 280, 105
        for r, op, sw in ((30, .9, 2), (58, .6, 1.6), (88, .45, 1.2), (118, .3, 1)):
            s += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#F59A23" stroke-width="{sw}" opacity="{op}" stroke-dasharray="{"6 5" if r>60 else "0"}"/>'
        s += "".join(f'<line x1="{cx+112*math.cos(math.radians(a)):.0f}" y1="{cy+112*math.sin(math.radians(a)):.0f}" x2="{cx+122*math.cos(math.radians(a)):.0f}" y2="{cy+122*math.sin(math.radians(a)):.0f}" stroke="#E3C79B" stroke-width="2" opacity=".7"/>' for a in range(0, 360, 30))
        s += f'<line x1="{cx}" y1="{cy}" x2="{cx+48}" y2="{cy-62}" stroke="#E3C79B" stroke-width="3" stroke-linecap="round"/><line x1="{cx}" y1="{cy}" x2="{cx-34}" y2="{cy-18}" stroke="#F59A23" stroke-width="3.5" stroke-linecap="round"/>'
        s += f'<path d="M{cx+84} {cy-30} l14 -10 l6 14 l-12 12z" fill="#E3C79B" opacity=".25"/><path d="M{cx+110} {cy+20} l10 -8 l5 10z" fill="#F59A23" opacity=".3"/>'
    elif name == "infinito":
        defs += '<linearGradient id="in" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E3C79B"/><stop offset=".5" stop-color="#4fd0ff"/><stop offset="1" stop-color="#b48ae0"/></linearGradient><radialGradient id="ib" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="#17140f"/><stop offset="1" stop-color="#07070a"/></radialGradient></defs>'
        s += defs + f'<rect width="{w}" height="{h}" fill="url(#ib)"/>' + stars(4, 50, w, h, "#fff")
        s += f'<path d="M80 105 C80 40 190 40 230 105 S380 170 380 105 S270 40 230 105 S80 170 80 105Z" fill="none" stroke="url(#in)" stroke-width="9" stroke-linecap="round" opacity=".95" transform="translate(-30 0)"/>'
        s += f'<path d="M80 105 C80 40 190 40 230 105 S380 170 380 105 S270 40 230 105 S80 170 80 105Z" fill="none" stroke="#f1e8d8" stroke-width="1.2" opacity=".6" transform="translate(-30 0)"/>'
        for i, (x, y, col) in enumerate(((60, 78, "#E3C79B"), (96, 52, "#F59A23"), (150, 50, "#ff5c5f"), (232, 76, "#b48ae0"), (322, 132, "#4fd0ff"), (350, 100, "#8b93a1"))):
            s += f'<circle cx="{x}" cy="{y}" r="9" fill="{col}" opacity=".9"/><circle cx="{x}" cy="{y}" r="16" fill="{col}" opacity=".16"/>'
    else:  # incursione
        defs += '<linearGradient id="ic" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a0b0e"/><stop offset=".5" stop-color="#0b0a0c"/><stop offset="1" stop-color="#07202a"/></linearGradient></defs>'
        s += defs + f'<rect width="{w}" height="{h}" fill="url(#ic)"/>' + stars(5, 40, w, h, "#fff")
        s += '<circle cx="150" cy="115" r="86" fill="#1b0a0d" stroke="#ff5c5f" stroke-width="2.5"/><circle cx="262" cy="115" r="86" fill="#08161d" stroke="#4fd0ff" stroke-width="2.5"/>'
        s += '<clipPath id="lens"><circle cx="150" cy="115" r="86"/></clipPath><circle cx="262" cy="115" r="86" fill="#E3C79B" opacity=".18" clip-path="url(#lens)"/>'
        s += '<path d="M206 36 L196 70 L214 92 L198 120 L216 150 L204 196" fill="none" stroke="#fff3d6" stroke-width="2.2" stroke-linejoin="round"/>'
        s += '<path d="M206 36 L196 70 L214 92 L198 120 L216 150 L204 196" fill="none" stroke="#F59A23" stroke-width="7" opacity=".25" stroke-linejoin="round"/>'
    return s + "</svg>"

def scene_art(kind, w=360, h=200):
    """Sfondi esclusivi (anteprima): scene originali a piu' livelli (fondale, profondita', luce, particelle), livello di finitura Tessera 3.0."""
    cx, cy = w / 2, h / 2
    G = '<filter id="gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2"/></filter>'
    s = f'<svg viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Anteprima sfondo"><defs>{G}'
    if kind == "orologio":     # Ora zero: quadrante spezzato, frammenti di tempo e luce calda
        s += '<radialGradient id="o1" cx=".5" cy=".52" r=".75"><stop offset="0" stop-color="#6a3d0a"/><stop offset=".45" stop-color="#2a1707"/><stop offset="1" stop-color="#0c0804"/></radialGradient>'
        s += '<linearGradient id="o2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe2b0"/><stop offset="1" stop-color="#F59A23"/></linearGradient></defs>'
        s += f'<rect width="{w}" height="{h}" fill="url(#o1)"/>'
        for r, o in ((96, .35), (74, .5), (52, .7)):
            s += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#F59A23" stroke-width="1.2" opacity="{o}" stroke-dasharray="{"2 7" if r==96 else "10 5" if r==74 else "1 0"}"/>'
        for i in range(12):                 # tacche delle ore, una rimossa (il tempo spezzato)
            if i == 4: continue
            a = math.radians(i * 30 - 90); s += f'<line x1="{cx+62*math.cos(a):.1f}" y1="{cy+62*math.sin(a):.1f}" x2="{cx+70*math.cos(a):.1f}" y2="{cy+70*math.sin(a):.1f}" stroke="#E3C79B" stroke-width="2" stroke-linecap="round"/>'
        s += f'<path d="M{cx} {cy} L{cx+8} {cy-52}" stroke="#ffe2b0" stroke-width="7" opacity=".4" filter="url(#gl)" stroke-linecap="round"/><path d="M{cx} {cy} L{cx+8} {cy-52}" stroke="url(#o2)" stroke-width="3" stroke-linecap="round"/>'
        s += f'<path d="M{cx} {cy} L{cx-34} {cy+16}" stroke="#E3C79B" stroke-width="2.4" stroke-linecap="round"/><circle cx="{cx}" cy="{cy}" r="4.5" fill="#ffe2b0"/>'
        for k in range(9): s += f'<path d="M{cx+84+k*5} {cy-30+k*9} l8 -3 l-3 8z" fill="#F59A23" opacity="{.8-k*.07:.2f}"/>'     # frammenti
    elif kind == "rete":       # Rete Sacra: due ragnatele sovrapposte, rosso/azzurro, con nodi luminosi
        s += '<radialGradient id="r1" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="#18202c"/><stop offset="1" stop-color="#05070b"/></radialGradient></defs>'
        s += f'<rect width="{w}" height="{h}" fill="url(#r1)"/>'
        for k, col, sx in ((-14, "#ff5c5f", 0), (14, "#4fd0ff", 0)):
            for a in range(0, 360, 30): s += f'<line x1="{cx+k}" y1="{cy}" x2="{cx+k+190*math.cos(math.radians(a)):.0f}" y2="{cy+190*math.sin(math.radians(a)):.0f}" stroke="{col}" stroke-width=".9" opacity=".42"/>'
            for r in (22, 44, 68, 96):
                pts = " ".join(f"{cx+k+r*(1-.07*(i%2))*math.cos(math.radians(i*30)):.1f},{cy+r*(1-.07*(i%2))*math.sin(math.radians(i*30)):.1f}" for i in range(12))
                s += f'<polygon points="{pts}" fill="none" stroke="{col}" stroke-width="1" opacity="{.5-r/320:.2f}"/>'
        s += f'<circle cx="{cx}" cy="{cy}" r="26" fill="#fff3d6" opacity=".35" filter="url(#gl)"/><circle cx="{cx}" cy="{cy}" r="4" fill="#fff3d6"/>'
        for i, (x, y) in enumerate(((cx-60, cy-30), (cx+66, cy+22), (cx+30, cy-58), (cx-40, cy+50))): s += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="3" fill="{"#ff5c5f" if i%2==0 else "#4fd0ff"}"/><circle cx="{x:.0f}" cy="{y:.0f}" r="9" fill="{"#ff5c5f" if i%2==0 else "#4fd0ff"}" opacity=".25"/>'
    elif kind == "elica":      # Doppia elica: due filamenti con traverse in profondita' e bagliore
        s += '<linearGradient id="e1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b1030"/><stop offset="1" stop-color="#07050d"/></linearGradient></defs>'
        s += f'<rect width="{w}" height="{h}" fill="url(#e1)"/>' + stars(8, 24, w, h, "#e8d9ff")
        A = 40
        for x in range(10, w, 14):            # traverse dietro ai filamenti
            y1 = cy + A * math.sin(x / 38); y2 = cy + A * math.sin(x / 38 + math.pi)
            s += f'<line x1="{x}" y1="{y1:.1f}" x2="{x}" y2="{y2:.1f}" stroke="#E3C79B" stroke-width="1" opacity="{.2+.25*abs(math.cos(x/38)):.2f}"/>'
        for ph, col in ((0, "#b48ae0"), (math.pi, "#E3C79B")):
            d = "M" + " L".join(f"{x} {cy+A*math.sin(x/38+ph):.1f}" for x in range(-4, w + 8, 6))
            s += f'<path d="{d}" fill="none" stroke="{col}" stroke-width="9" opacity=".25" filter="url(#gl)"/><path d="{d}" fill="none" stroke="{col}" stroke-width="2.6" stroke-linecap="round"/>'
        for x in range(10, w, 56): s += f'<circle cx="{x}" cy="{cy+A*math.sin(x/38):.1f}" r="3.4" fill="#f4eaff"/>'
    else:                      # Linea infinita: nastro di Mobius luminoso su cielo stellato con velo
        s += '<radialGradient id="i1" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#17141f"/><stop offset="1" stop-color="#050507"/></radialGradient>'
        s += '<linearGradient id="i2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b48ae0"/><stop offset=".5" stop-color="#ffe2b0"/><stop offset="1" stop-color="#4fd0ff"/></linearGradient></defs>'
        s += f'<rect width="{w}" height="{h}" fill="url(#i1)"/>' + stars(7, 40, w, h, "#fff")
        d = f"M{cx} {cy} C{cx-30} {cy-62} {cx-118} {cy-62} {cx-118} {cy} S{cx-30} {cy+62} {cx} {cy} S{cx+118} {cy-62} {cx+118} {cy} S{cx+30} {cy+62} {cx} {cy}Z"
        s += f'<path d="{d}" fill="none" stroke="url(#i2)" stroke-width="12" opacity=".3" filter="url(#gl)"/><path d="{d}" fill="none" stroke="url(#i2)" stroke-width="3.2" stroke-linejoin="round"/>'
        s += f'<path d="{d}" fill="none" stroke="#fff" stroke-width=".8" opacity=".6" transform="translate(0 -5)"/><circle cx="{cx}" cy="{cy}" r="5" fill="#fff3d6"/>'
    return s + "</svg>"

def page(body, w, h, cls="ph"):
    return (f'<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
            f'<title>Missioni ed Evolution 2.0 — anteprima</title>'
            f'<style>{CSS}</style></head><body><div class="dev {cls}" id="dev" style="width:{w}px;min-height:{h}px"><div class="in">{body}</div></div></body></html>')
