#!/usr/bin/env python3
"""Consegna C rev.3 - SOLO le schermate mancanti e i perfezionamenti richiesti (le 9 schermate rev.2 non cambiate NON vengono rigenerate).
Riusa token, helper e render reali delle carte di rev.2 (tools/cc2_build_anteprime.py, fino a 'SCR={'). Dati SINTETICI, Chromium emulato.
Uso: python3 tools/cc3_build_anteprime.py"""
import os
src = open('tools/cc2_build_anteprime.py').read().split('\nSCR={')[0]
exec(src)  # CSS, C, NAV, head, seg, tile, cat, G, NEX, WEB, TES, FR, CATS, S_rk helpers
from playwright.sync_api import sync_playwright
OUT = 'docs/consolidamento/consegna-c3'; HT = OUT + '/html'; os.makedirs(HT, exist_ok=True)
C = lambda n: '../../consegna-c2/cards/%s.png' % n

CSS3 = CSS + """
/* ---- rev.3 ---- */
.stepper{display:flex;gap:6px;margin:4px 0 14px}.stepper i{flex:1;height:5px;border-radius:4px;background:var(--tva-surface-3)}.stepper i.d{background:var(--tva-gold)}
.hero3{position:relative;overflow:hidden;border-radius:20px;padding:20px;border:1px solid var(--tva-line-soft);background:radial-gradient(420px 220px at 85% 0%,rgba(221,187,130,.16),transparent 70%),linear-gradient(160deg,#241d14,#14110d)}
.hero3 h2{font-size:26px;margin:4px 0 6px}.hero3 p{margin:0;color:var(--tva-text-dim);max-width:46ch}
.fld{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;padding:10px 0;border-bottom:1px solid var(--tva-line-soft)}.fld:last-child{border:0}
.sw{width:46px;height:27px;border-radius:99px;background:var(--tva-surface-3);border:1px solid var(--tva-line);position:relative}.sw::after{content:"";position:absolute;top:3px;left:3px;width:19px;height:19px;border-radius:50%;background:var(--tva-text-dim)}
.sw.on{background:var(--tva-gold-deep);border-color:var(--tva-gold)}.sw.on::after{left:22px;background:var(--tva-gold-strong)}
.code{font:600 28px var(--tva-font-mono);letter-spacing:.3em;text-align:center;padding:14px;border:1.5px dashed var(--tva-gold-deep);border-radius:14px;color:var(--tva-gold-strong);background:rgba(221,187,130,.05)}
.badge{display:inline-block;font:600 10px var(--tva-font-mono);letter-spacing:.1em;padding:3px 8px;border-radius:99px;border:1px solid var(--tva-line);color:var(--tva-text-dim)}.badge.g{color:var(--tva-gold-strong);border-color:var(--tva-gold-deep)}.badge.w{color:var(--tva-bordeaux-text);border-color:var(--tva-bordeaux)}
.deck{position:relative;height:330px;margin:6px auto 12px;max-width:300px}
.poster{position:absolute;inset:0;border-radius:18px;border:1px solid var(--tva-gold-deep);display:flex;flex-direction:column;justify-content:flex-end;padding:16px;box-shadow:var(--tva-shadow-2)}
.poster h3{font-size:24px}.poster .mono{color:var(--tva-gold)}
.poster.b2{transform:translateY(10px) scale(.95);opacity:.7}.poster.b3{transform:translateY(20px) scale(.9);opacity:.4}
.acts3{display:flex;justify-content:center;gap:16px}.rb{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;font-size:24px;border:1.5px solid var(--tva-line);background:var(--tva-surface-2)}.rb.y{border-color:var(--tva-gold);color:var(--tva-gold-strong);box-shadow:var(--tva-glow)}.rb.n{color:var(--tva-text-dim)}
.mlist{display:grid;gap:8px}.mrow{display:flex;gap:10px;align-items:center;background:var(--tva-surface-2);border:1px solid var(--tva-line-soft);border-radius:12px;padding:8px}.mrow i{width:34px;height:48px;border-radius:6px;border:1px solid var(--tva-gold-deep);flex:none}
.vote{display:flex;gap:6px;align-items:center}.vote b{padding:6px 10px;border-radius:99px;border:1px solid var(--tva-line);font-size:12px;color:var(--tva-text-dim)}.vote b.on{background:var(--tva-gold);color:var(--tva-on-gold);border-color:var(--tva-gold)}
.board{display:grid;gap:10px}.turn{display:grid;grid-template-columns:44px 1fr auto;gap:10px;align-items:center;background:var(--tva-surface-2);border:1px solid var(--tva-line-soft);border-radius:14px;padding:10px}.turn .n{font:600 12px var(--tva-font-mono);color:var(--tva-gold)}
.score{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;text-align:center}.score .s{font:600 54px var(--tva-font-display);line-height:1}.score .p{display:grid;gap:4px;justify-items:center}
.ring{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;font:600 28px var(--tva-font-mono);background:conic-gradient(var(--tva-gold) 0 62%,var(--tva-surface-3) 62%);position:relative}.ring::after{content:"";position:absolute;inset:7px;border-radius:50%;background:var(--tva-surface-1)}.ring span{position:relative;z-index:1}
.opt{display:flex;gap:10px;align-items:center;padding:12px;border-radius:12px;border:1px solid var(--tva-line);background:var(--tva-surface-2);min-height:48px;margin-bottom:8px}.opt.me{border-color:var(--tva-gold);background:rgba(221,187,130,.09)}.opt.pr{border-color:var(--tva-bordeaux)}
.screen{aspect-ratio:16/9;border-radius:16px;background:radial-gradient(300px 160px at 50% 40%,rgba(120,31,50,.45),transparent 70%),#0b0b0e;border:1px solid var(--tva-line);display:grid;place-items:center;position:relative;overflow:hidden}
.screen .play{width:62px;height:62px;border-radius:50%;border:2px solid var(--tva-gold);display:grid;place-items:center;color:var(--tva-gold-strong);font-size:24px}
.screen .ct{position:absolute;left:10px;bottom:8px;right:10px;display:flex;justify-content:space-between;font:600 11px var(--tva-font-mono);color:var(--tva-text-dim)}
.prog{height:5px;border-radius:4px;background:var(--tva-surface-3);margin:0 10px;position:absolute;left:0;right:0;bottom:28px}.prog i{display:block;height:100%;width:38%;background:var(--tva-gold);border-radius:4px}
.react{display:flex;gap:8px}.react b{width:44px;height:44px;border-radius:12px;background:var(--tva-surface-2);border:1px solid var(--tva-line-soft);display:grid;place-items:center;font-size:20px}
.cgrid{display:grid;gap:12px;grid-template-columns:1fr 1fr}@media(min-width:900px){.cgrid{grid-template-columns:repeat(3,1fr)}}
.coll{border-radius:16px;border:1px solid var(--tva-line-soft);background:var(--tva-surface-1);padding:10px;min-width:0}.coll .mosaic{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-bottom:8px}.coll .mosaic i{aspect-ratio:.72;border-radius:6px;border:1px solid var(--tva-line-soft)}
.inbox .it{display:grid;grid-template-columns:40px 1fr auto;gap:10px;align-items:center;padding:12px;border-bottom:1px solid var(--tva-line-soft)}.inbox .it.un{background:rgba(221,187,130,.06)}
.ico{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--tva-surface-3);color:var(--tva-gold);font-size:18px}
.sysbox{border:1px solid var(--tva-bordeaux);background:rgba(120,31,50,.14);border-radius:14px;padding:12px}
/* atelier perfezionato */
.mini{position:sticky;top:0;z-index:5;display:flex;gap:10px;align-items:center;padding:8px;background:rgba(16,17,20,.94);backdrop-filter:blur(8px);border:1px solid var(--tva-line-soft);border-radius:16px;margin-bottom:10px}
:root[data-tva-theme=light] .mini{background:rgba(247,246,242,.95)}
.mini img{width:132px;border-radius:10px;box-shadow:0 0 0 1px rgba(221,187,130,.3)}.mini .t{min-width:0;flex:1}.mini .t b{display:block;font-family:var(--tva-font-display);font-size:15px}
.mini .exp{width:44px;height:44px;border-radius:12px;border:1px solid var(--tva-line);display:grid;place-items:center;color:var(--tva-gold);flex:none}
.et{display:block;width:100%;aspect-ratio:1.55;border-radius:9px;margin-bottom:7px;border:1px solid var(--tva-line-soft);position:relative;overflow:hidden;background:#15161a}
.et svg{position:absolute;inset:0;width:100%;height:100%}.et .tx{position:absolute;inset:0;display:grid;place-items:center;font:600 12px var(--tva-font-display);color:var(--tva-gold-strong)}
.tile.lk .et{filter:grayscale(.85) brightness(.7)}.tile .pg{height:4px;border-radius:3px;background:var(--tva-surface-3);margin-top:6px}.tile .pg i{display:block;height:100%;background:var(--tva-gold);border-radius:3px}
.tile .et+b{margin-top:2px}
.tile i.et{aspect-ratio:1.55}
.cmb{border:1px solid var(--tva-line-soft);background:var(--tva-surface-2);border-radius:14px;padding:8px;min-width:0}.cmb.act{border-color:var(--tva-gold);box-shadow:var(--tva-glow)}.cmb img{width:100%;border-radius:9px;display:block}.cmb .ly{display:flex;gap:4px;margin:7px 0}.cmb .ly i{width:16px;height:16px;border-radius:5px;border:1px solid var(--tva-line)}
.cmb b{display:block;font-size:13px}.cmb .ac{display:flex;gap:6px;margin-top:6px}.cmb .ac span{flex:1;text-align:center;padding:8px 0;border-radius:9px;font-size:12px;border:1px solid var(--tva-line);color:var(--tva-text-dim);min-height:36px;display:grid;place-items:center}.cmb .ac span.p{background:var(--tva-gold);color:var(--tva-on-gold);border-color:var(--tva-gold)}
.cmbs{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}@media(min-width:640px){.cmbs{grid-template-columns:repeat(4,1fr)}}
.mx{display:grid;grid-template-columns:78px repeat(4,minmax(0,1fr));gap:4px;font-size:12px}.mx .h{font-size:9px!important;letter-spacing:.02em!important;padding:7px 0!important;overflow:hidden}.mx div{padding:7px 4px;text-align:center;border-radius:8px;background:var(--tva-surface-2)}.mx .h{background:none;color:var(--tva-text-dim);font:600 10px var(--tva-font-mono);letter-spacing:.08em}.mx .r{text-align:left;background:none;font-weight:650}
.ok{color:var(--tva-ok)}.rd{color:var(--tva-gold-strong)}.vt{color:var(--tva-bordeaux-text)}
.lg{display:flex;gap:12px;flex-wrap:wrap;margin-top:8px}
.big3{display:grid;gap:14px}@media(min-width:1024px){.big3{grid-template-columns:minmax(260px,3fr) minmax(0,5fr) minmax(220px,3fr);align-items:start}}
@media(min-width:1024px){.big3 .stage{position:sticky;top:12px}}
/* insieme v2 */
.duo{display:grid;grid-template-columns:1fr 1fr;gap:10px;position:relative}.duo .id{background:linear-gradient(var(--tva-sheen)),var(--tva-surface-1);border:1px solid var(--tva-line-soft);border-radius:18px;padding:8px;min-width:0}
.duo .id img{width:100%;border-radius:10px;display:block}.duo .id b{display:block;font:600 15px var(--tva-font-display);margin-top:7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.duo .id span{font-size:11.5px;color:var(--tva-text-dim)}
.duo .nx{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);width:56px;height:56px;border-radius:50%;background:var(--tva-bg);border:1px solid var(--tva-gold-deep);display:grid;place-items:center;box-shadow:0 0 18px rgba(221,187,130,.4)}.duo .nx svg{width:40px;height:40px}
.id .lv{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}
.dash{display:grid;gap:12px}@media(min-width:900px){.dash{grid-template-columns:minmax(0,3fr) minmax(0,2fr)}}@media(min-width:1280px){.dash{grid-template-columns:minmax(0,4fr) minmax(0,3fr) minmax(0,3fr)}}
.feed .srow:last-child{border:0}
"""

POS = ['linear-gradient(160deg,#4a1a1e,#14090c)', 'linear-gradient(160deg,#1c2e4a,#0a0f18)', 'linear-gradient(160deg,#3a2c12,#14100a)']
# ---------- miniature specifiche per elemento ----------
def et_bg(k):
    g = {'cos': 'radial-gradient(circle at 30% 30%,#5b46a8,#1a1236 60%,#0a0a14)', 'mis': 'radial-gradient(circle at 70% 30%,#2f8f7a,#0d2a26 65%,#07120f)',
         'tec': 'linear-gradient(135deg,#0d2238,#0a1018)', 'rea': 'linear-gradient(135deg,#5a1a2c,#23100f 60%,#3a2a10)', 'cla': 'linear-gradient(135deg,#2a2112,#0e0c08)'}[k]
    grid = '<svg viewBox="0 0 100 64" preserveAspectRatio="none"><g stroke="#4aa3d8" stroke-opacity=".35" stroke-width=".5">' + ''.join('<path d="M%d 0V64"/>' % x for x in range(0, 101, 12)) + ''.join('<path d="M0 %dH100"/>' % y for y in range(0, 65, 12)) + '</g></svg>' if k == 'tec' else ''
    return '<i class="et" style="background:%s">%s</i>' % (g, grid)
def et_frame(k):
    s = {'sot': '<rect x="8" y="8" width="84" height="48" rx="6" fill="none" stroke="#ddbb82" stroke-width="1"/>', 'dop': '<rect x="6" y="6" width="88" height="52" rx="7" fill="none" stroke="#ddbb82" stroke-width="1.6"/><rect x="11" y="11" width="78" height="42" rx="4" fill="none" stroke="#ddbb82" stroke-opacity=".5" stroke-width=".8"/>',
         'ang': '<g stroke="#ddbb82" stroke-width="1.8" fill="none"><path d="M6 20V6H20M80 6H94V20M94 44V58H80M20 58H6V44"/></g>', 'tec': '<path d="M6 14L14 6H86L94 14V50L86 58H14L6 50Z" fill="none" stroke="#4aa3d8" stroke-width="1.4"/>'}[k]
    return '<i class="et"><svg viewBox="0 0 100 64">%s</svg></i>' % s
def et_col(a, b, c): return '<i class="et" style="display:grid;grid-template-columns:2fr 1fr 1fr"><u style="background:%s"></u><u style="background:%s"></u><u style="background:%s"></u></i>' % (a, b, c)
def et_title(t): return '<i class="et"><span class="tx">%s</span></i>' % t
def et_emb(k):
    s = {'var': '<circle cx="50" cy="32" r="18" fill="none" stroke="#ddbb82" stroke-width="2"/><path d="M50 14V50M32 32H68" stroke="#ddbb82" stroke-opacity=".6"/><circle cx="50" cy="32" r="5" fill="#ddbb82"/>',
         'nex': '<circle cx="38" cy="32" r="9" fill="#ddbb82"/><circle cx="62" cy="32" r="9" fill="#a8324a"/><path d="M44 32H56" stroke="#ecd2a2" stroke-width="2"/>', 'tva': '<path d="M50 12L72 52H28Z" fill="none" stroke="#ddbb82" stroke-width="2"/><circle cx="50" cy="38" r="6" fill="#ddbb82"/>'}[k]
    return '<i class="et"><svg viewBox="0 0 100 64">%s</svg></i>' % s
def et_fx(k):
    s = {'aur': '<defs><linearGradient id="a"><stop offset="0" stop-color="#4be0b0" stop-opacity=".0"/><stop offset=".5" stop-color="#4be0b0" stop-opacity=".7"/><stop offset="1" stop-color="#8a6cf0" stop-opacity="0"/></linearGradient></defs><path d="M0 40C25 10 50 50 100 14V34C60 60 30 20 0 58Z" fill="url(#a)"/>',
         'sca': ''.join('<path d="M%d %d l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ecd2a2" opacity=".%d"/>' % (x, y, o) for x, y, o in [(18, 14, 9), (62, 10, 7), (44, 36, 9), (78, 40, 6), (24, 44, 6)]),
         'bag': '<circle cx="50" cy="32" r="26" fill="#ddbb82" fill-opacity=".18"/><circle cx="50" cy="32" r="14" fill="#ddbb82" fill-opacity=".3"/>'}[k]
    return '<i class="et"><svg viewBox="0 0 100 64">%s</svg></i>' % s
def et_anim(k):
    s = {'aut': '<circle cx="50" cy="32" r="14" fill="none" stroke="#ddbb82" stroke-width="2" stroke-dasharray="6 5"/><path d="M50 12v-5M50 57v-5" stroke="#ddbb82"/>', 'rid': '<rect x="38" y="20" width="8" height="24" fill="#ddbb82"/><rect x="54" y="20" width="8" height="24" fill="#ddbb82"/>', 'sta': '<circle cx="50" cy="32" r="14" fill="none" stroke="#9aa0ab" stroke-width="2"/>'}[k]
    return '<i class="et"><svg viewBox="0 0 100 64">%s</svg></i>' % s
def et_vet(n): return '<i class="et" style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:8px">' + ''.join('<u style="border-radius:5px;border:1px %s var(--tva-gold-deep);background:%s"></u>' % (('solid', 'rgba(221,187,130,.16)') if j < n else ('dashed', 'transparent')) for j in range(6)) + '</i>'

def tl(n, sub, et, st='', cond='', prog=None):
    extra = ('<span class="cond" style="display:block">%s</span>' % cond) if cond else ''
    if prog is not None: extra += '<div class="pg"><i style="width:%d%%"></i></div>' % prog
    return '<div class="tile %s">%s<b>%s</b><span>%s</span>%s</div>' % (st, et, n, sub, extra)
def catp(n, sym, on=False):
    return '<div class="cat %s"><i style="background:var(--tva-surface-3);display:grid;place-items:center;color:var(--tva-gold)">%s</i>%s</div>' % ('on' if on else '', sym, n)

CATS3 = [('Sfondo', '▦'), ('Cornice', '▢'), ('Colori', '◐'), ('Titolo', 'Aa'), ('Emblema', '◈'), ('Effetti', '✦'), ('Animazioni', '◌'), ('Vetrina', '▣')]

def S_atelier3():
    cats = ''.join(catp(n, s, n == 'Sfondo') for n, s in CATS3)
    tiles = ''.join([tl('Archivio Classico', 'Libero', et_bg('cla'), 'eq'), tl('Cosmico', 'Libero', et_bg('cos')), tl('Mistico', 'Libero', et_bg('mis')), tl('Tecnologico', 'Libero', et_bg('tec')), tl('Reale', 'Libero', et_bg('rea')),
                     tl('Rete di Ragnatele', 'Ricompensa esclusiva', '<i class="et" style="background:linear-gradient(135deg,#2a0f1a,#0d0d12)">' + WEB.replace('class="web"', 'style="position:absolute;inset:0;width:100%;height:100%"') + '</i>', 'lk', 'Campagna Spider-Verse · 3/6 capitoli', 50)])
    others = ''.join([tl('Cornice sottile', 'Libero', et_frame('sot'), 'eq'), tl('Doppia', 'Libero', et_frame('dop')), tl('Angoli', 'Libero', et_frame('ang')), tl('Tecnica', 'Libero', et_frame('tec'))])
    fx = ''.join([tl('Aurora', 'Intensità 55%', et_fx('aur'), 'eq'), tl('Scintille', 'Libero', et_fx('sca')), tl('Alone', 'Libero', et_fx('bag')), tl('Emblema Variante', 'Libero', et_emb('var'))])
    cm = ''.join('<div class="cmb %s"><img src="%s"><b>%s</b><div class="ly"><i style="background:%s"></i><i style="background:%s"></i><i style="background:%s"></i><i style="background:%s"></i></div><span class="sm dim">%s</span><div class="ac"><span class="p">%s</span><span>Rinomina</span></div></div>' % (a, C(i), n, c1, c2, c3, c4, s, 'Attiva' if a else 'Applica')
                 for a, i, n, c1, c2, c3, c4, s in [('act', 'classico', 'Archivio dorato', '#2a2112', '#ddbb82', '#ecd2a2', '#781f32', 'Attiva · salvata 9 dic'), ('', 'cosmic', 'Cosmico', '#1a1236', '#8a6cf0', '#c9c4ff', '#4be0b0', '8 livelli · 2 dic'), ('', 'tech', 'Tecnica', '#0d2238', '#4aa3d8', '#9fd6f2', '#ddbb82', '8 livelli · 28 nov')])
    cm += '<div class="cmb" style="display:grid;place-items:center;border:1.5px dashed var(--tva-line);color:var(--tva-gold);font-weight:650;text-align:center;min-height:130px">+ Salva combinazione<br><span class="sm dim">3 di 12 usate</span></div>'
    mat = '<div class="mx"><div class="h"></div><div class="h">COSMICO</div><div class="h">RAGNAT.</div><div class="h">C.TEC.</div><div class="h">TECNOL.</div>' + ''.join('<div class="r">%s</div>%s' % (r, ''.join('<div class="%s">%s</div>' % ((c, {'ok': '✓', 'rd': '◐', 'vt': '✕'}[c])) for c in cs)) for r, cs in [('Aurora', ['ok', 'rd', 'ok', 'ok']), ('Scintille', ['ok', 'ok', 'rd', 'ok']), ('Anim. Auto', ['ok', 'rd', 'ok', 'ok']), ('Alone forte', ['rd', 'vt', 'ok', 'rd'])]) + '</div><div class="lg sm dim"><span><b class="ok">✓</b> compatibile</span><span><b class="rd">◐</b> ridotto per leggibilità (indicato, mai applicato di nascosto)</span><span><b class="vt">✕</b> non combinabile (motivo mostrato)</span></div><p class="note">Coppie dimostrative: la matrice definitiva si misura in C1 sul render reale.</p>'
    return (head('TVA Atelier') + seg(TES, 'Atelier') + '<div class="mini"><img src="%s"><div class="t"><span class="mono">Anteprima dal vivo</span><b>Archivio dorato</b><span class="sm dim">Bozza non salvata · 2 livelli cambiati</span></div><span class="exp">⤢</span></div>' % C('cosmic') +
            '<div class="cats" style="margin-bottom:10px">' + cats + '</div>' +
            '<div class="pan"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3>Sfondo</h3><span class="mono">2 di 6 sbloccati</span></div><div class="flt"><b class="on">Tutti</b><b>Disponibili</b><b>Equipaggiati</b><b>Bloccati</b></div><div class="tiles">' + tiles + '</div></div>' +
            '<div class="pan" style="margin-top:12px"><h3>Cornice</h3><div class="tiles">' + others + '</div></div>' +
            '<div class="pan" style="margin-top:12px"><h3>Effetti ed emblemi</h3><div class="tiles">' + fx + '</div></div>' +
            '<div class="pan" style="margin-top:12px"><h3>Combinazioni personali</h3><div class="cmbs">' + cm + '</div></div>' +
            '<div class="pan" style="margin-top:12px"><h3>Compatibilità</h3>' + mat + '</div>' +
            '<div class="bar"><span class="btn g">Annulla</span><span class="btn g">Ripristina</span><span class="btn p">Applica</span></div>')

def S_atelier3_wide():
    """iPad/desktop: 3 colonne - carta+livelli | catalogo | combinazioni+compatibilità."""
    cats = ''.join(catp(n, s, n == 'Sfondo') for n, s in CATS3)
    tiles = ''.join([tl('Archivio Classico', 'Libero', et_bg('cla'), 'eq'), tl('Cosmico', 'Libero', et_bg('cos')), tl('Mistico', 'Libero', et_bg('mis')), tl('Tecnologico', 'Libero', et_bg('tec')), tl('Reale', 'Libero', et_bg('rea')),
                     tl('Rete di Ragnatele', 'Ricompensa esclusiva', '<i class="et" style="background:linear-gradient(135deg,#2a0f1a,#0d0d12)">' + WEB.replace('class="web"', 'style="position:absolute;inset:0;width:100%;height:100%"') + '</i>', 'lk', 'Campagna Spider-Verse · 3/6 capitoli', 50)])
    cm = ''.join('<div class="cmb %s"><img src="%s"><b>%s</b><div class="ly"><i style="background:%s"></i><i style="background:%s"></i><i style="background:%s"></i></div><div class="ac"><span class="p">%s</span><span>⋯</span></div></div>' % (a, C(i), n, c1, c2, c3, 'Attiva' if a else 'Applica')
                 for a, i, n, c1, c2, c3 in [('act', 'classico', 'Archivio dorato', '#2a2112', '#ddbb82', '#781f32'), ('', 'cosmic', 'Cosmico', '#1a1236', '#8a6cf0', '#4be0b0'), ('', 'tech', 'Tecnica', '#0d2238', '#4aa3d8', '#ddbb82')])
    mat = '<div class="mx" style="grid-template-columns:96px repeat(3,1fr)"><div class="h"></div><div class="h">COSMICO</div><div class="h">RETE RAGN.</div><div class="h">TECNICA</div>' + ''.join('<div class="r">%s</div>%s' % (r, ''.join('<div class="%s">%s</div>' % ((c, {'ok': '✓', 'rd': '◐', 'vt': '✕'}[c])) for c in cs)) for r, cs in [('Aurora', ['ok', 'rd', 'ok']), ('Scintille', ['ok', 'ok', 'rd']), ('Alone forte', ['rd', 'vt', 'ok'])]) + '</div>'
    lv = ''.join('<div class="fld"><span>%s</span><span class="badge %s">%s</span></div>' % (a, 'g' if c else '', b) for a, b, c in [('Sfondo', 'Cosmico', 1), ('Cornice', 'Sottile', 1), ('Colori', 'Indaco/Argento', 1), ('Titolo', 'Ufficiale', 0), ('Emblema', 'Variante', 1), ('Effetti', 'Aurora 55%', 1), ('Animazioni', 'Auto', 0), ('Vetrina', '3 / 6', 0)])
    return (head('TVA Atelier') + seg(TES, 'Atelier') + '<div class="big3"><div class="stage"><img class="card" src="%s"><span class="live">ANTEPRIMA DAL VIVO</span><div class="pan" style="margin-top:12px"><h3>Livelli attivi</h3>%s</div></div>' % (C('cosmic'), lv) +
            '<div style="display:grid;gap:12px"><div class="cats" style="grid-template-columns:repeat(4,1fr)">' + cats + '</div><div class="pan"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3>Sfondo</h3><span class="mono">2 di 6 sbloccati · 1 bloccato</span></div><div class="flt"><b class="on">Tutti</b><b>Disponibili</b><b>Equipaggiati</b><b>Bloccati</b></div><div class="tiles">' + tiles + '</div></div></div>' +
            '<div style="display:grid;gap:12px"><div class="pan"><div style="display:flex;justify-content:space-between"><h3>Combinazioni</h3><span class="mono">3 / 12</span></div><div style="display:grid;gap:10px">' + cm + '</div></div><div class="pan"><h3>Compatibilità</h3>' + mat + '<p class="note">Coppie dimostrative.</p></div></div></div>' +
            '<div class="bar"><span class="btn g">Annulla</span><span class="btn g">Ripristina</span><span class="btn p">Applica</span></div>')

def S_atelier_resp():
    return '<div class="only-narrow">' + S_atelier3() + '</div><div class="only-wide">' + S_atelier3_wide() + '</div>'

def S_insieme3():
    nx = '<div class="nx">%s</div>' % NEX
    duo = '<div class="duo"><div class="id"><img src="%s"><b>Variante-12</b><span>Tu · Livello 7</span><div class="lv"><span class="badge g">Sentinella</span></div></div>%s<div class="id"><img src="%s"><b>Variante-07</b><span>Partner · Livello 9</span><div class="lv"><span class="badge g">Custode</span></div></div></div>' % (C('classico'), nx, C('cosmic'))
    aff = '<div class="pan"><div style="display:flex;justify-content:space-between;align-items:center"><h3>Affinità</h3><span class="big" style="font-size:36px">80%</span></div><div class="chips" style="margin-top:6px"><span class="chip on">Comuni 71%</span><span class="chip on">Posizioni 90%</span><span class="chip on">Tier 80%</span></div><p class="sm dim" style="margin:8px 0 0">Nexus attivo da 41 giorni · 128 messaggi · 9 attività</p></div>'
    nxt = '<div class="pan feed"><h3>Prossimo insieme</h3><div class="srow"><div class="av">21</div><div><b>Serata Marvel · Ven 21:00</b><div class="sm dim">Loki S2 · 5 voti</div></div></div><div class="srow"><div class="av">⚔</div><div><b>Duello asincrono</b><div class="sm dim">Tocca a te · scade tra 2 giorni</div></div></div></div>'
    feed = '<div class="pan feed"><h3>Ultime attività</h3>' + ''.join('<div class="srow"><div class="av" style="width:32px;height:32px;font-size:13px">%s</div><div><b>%s</b><div class="sm dim">%s</div></div></div>' % x for x in [('♥', 'Match: Spider-Man NWH', 'oggi'), ('☰', 'Raccolta «Multiverso» +2', 'ieri'), ('▶', 'Live Room 1h 52m', 'ven')]) + '</div>'
    return (head('Friends') + seg(FR, 'Insieme') + '<div class="dash"><div style="display:grid;gap:12px">' + duo + '<div style="display:flex;gap:8px"><span class="btn g" style="flex:1">Apri la tua Tessera</span><span class="btn p" style="flex:1.3">Apri la sua Tessera</span></div>' + aff + '</div><div style="display:grid;gap:12px;align-content:start">' + nxt + '</div><div style="display:grid;gap:12px;align-content:start">' + feed + '<div class="pan"><h3>Campi condivisi</h3><div class="chips"><span class="chip on">Nome</span><span class="chip on">Titolo</span><span class="chip on">Sfondo</span><span class="chip">Vetrina</span><span class="chip">XP</span></div></div></div></div>' + '<div class="only-wide2 dash" style="margin-top:12px"><div class="pan"><h3>Ultima conversazione</h3><div class="m" style="max-width:100%">Perfetto, ci vediamo alle 21 nella Live Room.</div><div class="m me" style="margin:6px 0 0 auto;max-width:80%">Porto io il Match Film<small>21:04 ✓✓</small></div><span class="btn g" style="margin-top:10px;width:100%">Apri la chat</span></div><div class="pan"><h3>Match in attesa</h3><div class="mlist">' + ''.join('<div class="mrow"><i style="background:%s"></i><div style="flex:1"><b>%s</b><div class="sm dim">%s</div></div></div>' % x for x in [(POS[1], 'Loki S2', 'Doppio «Sì»'), (POS[0], 'Spider-Man: NWH', 'Doppio «Sì»')]) + '</div></div><div class="pan"><h3>Raccolte condivise</h3><div class="cgrid" style="grid-template-columns:1fr 1fr">' + ''.join('<div class="coll"><div class="mosaic">%s</div><b>%s</b></div>' % (''.join('<i style="background:%s"></i>' % POS[(i + j) % 3] for j in range(3)), n) for i, n in [(0, 'Multiverso'), (1, 'Da guardare')]) + '</div></div></div>' + NAV)

def S_onboarding():
    steps = '<div class="stepper"><i class="d"></i><i class="d"></i><i></i><i></i></div>'
    flds = ''.join('<div class="fld"><span>%s</span><span class="sw %s"></span></div>' % (a, 'on' if o else '') for a, o in [('Nome agente e VAR-ID', 1), ('Titolo ed emblema', 1), ('Sfondo e cornice', 1), ('Livello e rango', 1), ('Vetrina e badge', 0), ('XP totali', 0), ('Universo e luogo di origine', 0), ('Personaggio e universo preferiti', 0)])
    return (head('Nexus') + seg(['Crea', 'Invita', 'Consensi', 'Attiva'], 'Consensi') + steps +
            '<div class="split two"><div class="hero3"><span class="mono">Passo 3 di 4</span><h2>Cosa vede il tuo partner</h2><p>Il Nexus è uno spazio privato per due. Scegli i campi della tua Tessera da condividere: puoi cambiarli o ritirarli quando vuoi.</p><div style="margin-top:14px"><img class="card" style="max-width:280px" src="%s"></div></div><div class="pan"><h3>Campi visibili</h3>%s<p class="sm dim" style="margin:10px 0 0">Il ritiro di un consenso toglie il dato dal cloud. Nessuna foto locale viene mai inviata.</p><div style="display:flex;gap:8px;margin-top:12px"><span class="btn g" style="flex:1">Indietro</span><span class="btn p" style="flex:1.4">Continua</span></div></div></div>' % (C('classico'), flds) + NAV)

def S_inviti():
    return (head('Nexus') + seg(['Inviti', 'Riattivazione'], 'Inviti') +
            '<div class="split two"><div class="pan"><h3>Invito in attesa</h3><p class="sm dim">Condividi questo codice con una sola persona. Vale 7 giorni e si usa una volta.</p><div class="code">TVA-7K4Q</div><div class="chips" style="margin:12px 0"><span class="badge g">In attesa</span><span class="badge">Scade tra 6 giorni</span></div><div style="display:flex;gap:8px"><span class="btn g" style="flex:1">Copia codice</span><span class="btn g" style="flex:1">Annulla invito</span></div><p class="note">L\'annullamento è atomico: il codice smette di funzionare subito.</p></div>' +
            '<div class="pan"><h3>Hai ricevuto un invito</h3><div class="srow"><div class="av">V7</div><div style="flex:1"><b>Variante-07</b><div class="sm dim">vuole attivare un Nexus con te</div></div></div><div class="sm dim" style="margin:8px 0">Accettando potrai scegliere cosa condividere. Un Nexus ha sempre solo due membri.</div><div style="display:flex;gap:8px"><span class="btn g" style="flex:1">Rifiuta</span><span class="btn p" style="flex:1.4">Accetta e scegli i consensi</span></div></div></div>' +
            '<div class="sysbox" style="margin-top:14px"><b>Nexus sospeso</b> · revocato da te il 2 dic<div class="sm dim" style="margin:6px 0 10px">Lo storico è conservato. Per riattivare servono entrambi: ognuno conferma, e si apre un nuovo canale privato. Con un blocco attivo non è possibile.</div><div class="chips"><span class="badge g">La tua conferma ✓</span><span class="badge w">In attesa di Variante-07</span></div><div style="display:flex;gap:8px;margin-top:12px"><span class="btn g" style="flex:1">Ritira la conferma</span><span class="btn p" style="flex:1.4" >Recupera lo storico (doppio consenso)</span></div><p class="note">Le operazioni in coda scartate durante la sospensione non vengono ripristinate automaticamente.</p></div>' + NAV)

def S_match():
    return (head('Match Film') + seg(FR, 'Attività') + '<div class="split two"><div><div class="deck"><div class="poster b3" style="background:%s"></div><div class="poster b2" style="background:%s"></div><div class="poster" style="background:%s"><span class="mono">Film · 2021</span><h3>Spider-Man: No Way Home</h3><div class="sm dim">Piace a 4 000 titoli simili ai tuoi</div></div></div><div class="acts3"><span class="rb n">✕</span><span class="rb">↷</span><span class="rb y">♥</span></div><p class="note" style="text-align:center">Nel cloud finiscono solo i tuoi «Sì». Un match nasce al doppio «Sì».</p></div>' % (POS[2], POS[1], POS[0]) +
            '<div class="pan"><div style="display:flex;justify-content:space-between"><h3>Match</h3><span class="badge g">3 nuovi</span></div><div class="mlist" style="margin-top:8px">' + ''.join('<div class="mrow"><i style="background:%s"></i><div style="flex:1"><b>%s</b><div class="sm dim">%s</div></div><span class="btn g" style="min-height:36px;padding:0 10px;font-size:12px">Alla serata</span></div>' % x for x in [(POS[1], 'Loki S2', 'Doppio «Sì» · oggi'), (POS[0], 'Spider-Man: NWH', 'Doppio «Sì» · 9 dic'), (POS[2], 'Doctor Strange', 'Promemoria tra 60 giorni')]) + '</div></div></div>' + NAV)

def S_serate():
    return (head('Serata Marvel') + seg(FR, 'Attività') + '<div class="split two"><div class="hero3"><span class="mono">Venerdì 18 dicembre · 21:00</span><h2>Loki — Stagione 2</h2><p>Episodi 3 e 4 con Variante-07. Si apre la Live Room 10 minuti prima.</p><div style="display:flex;gap:8px;margin-top:14px"><span class="btn p">Apri Live Room</span><span class="btn g">Aggiungi al calendario</span></div></div><div style="display:grid;gap:12px"><div class="pan"><h3>Voti dei titoli</h3>' +
            ''.join('<div class="fld"><div><b>%s</b><div class="sm dim">%s</div></div><div class="vote"><b class="%s">Tu ✓</b><b class="%s">V7 ✓</b></div></div>' % x for x in [('Loki S2 · 3-4', 'Scelto', 'on', 'on'), ('Hawkeye · 1-2', 'In votazione', 'on', ''), ('Doctor Strange', 'In votazione', '', 'on')]) + '</div><div class="pan"><h3>Prima della serata</h3><div class="fld"><span>Titolo scelto</span><span class="ok">✓</span></div><div class="fld"><span>Conferma di entrambi</span><span class="ok">✓</span></div><div class="fld"><span>Promemoria in-app</span><span class="badge">Venerdì 20:50</span></div></div></div></div>' + NAV)

def S_duello_a():
    return (head('Duelli asincroni') + seg(FR, 'Attività') + '<div class="split two"><div class="pan"><div class="score"><div class="p"><div class="av">V12</div><span class="sm dim">Tu</span><div class="s">6</div></div><span class="mono">VS<br>turno 4/5</span><div class="p"><div class="av">V7</div><span class="sm dim">Variante-07</span><div class="s">5</div></div></div><div class="chips" style="justify-content:center;margin-top:12px"><span class="badge g">Tocca a te</span><span class="badge">Scade tra 2 giorni</span></div><div style="margin-top:14px" class="opt me"><b>Quale film introduce Nick Fury?</b></div><div class="opt">Iron Man</div><div class="opt">Thor</div><div class="opt">Captain America</div><div class="opt">The Avengers</div></div>' +
            '<div class="board"><div class="pan"><h3>Turni</h3><div class="board">' + ''.join('<div class="turn"><span class="n">T%d</span><div><b>%s</b><div class="sm dim">%s</div></div><span class="badge %s">%s</span></div>' % x for x in [(1, 'Cast e ruoli', 'Tu 2 · V7 1', 'g', 'Tuo'), (2, 'MCU Fase 2', 'Tu 1 · V7 2', 'w', 'V7'), (3, 'Multiverso', 'Tu 2 · V7 1', 'g', 'Tuo'), (4, 'In corso', 'Attesa tua risposta', '', '…')]) + '</div></div><div class="pan"><h3>Storico sfide</h3><div class="kpi"><div><b>4</b><span class="sm dim">Vinti</span></div><div><b>3</b><span class="sm dim">Persi</span></div><div><b>1</b><span class="sm dim">Pari</span></div></div><p class="note">Nessun XP/PC: i duelli non toccano la progressione.</p></div></div></div>' + NAV)

def S_duello_r():
    return (head('Duello realtime') + seg(FR, 'Attività') + '<div class="split two"><div class="pan"><div class="score"><div class="p"><div class="av">V12</div><div class="s">8</div></div><div class="ring"><span>12</span></div><div class="p"><div class="av">V7</div><div class="s">6</div></div></div><div class="chips" style="justify-content:center;margin:10px 0"><span class="badge g">● In diretta</span><span class="badge">Domanda 14 / 20</span></div><div class="opt me"><b>Chi è il Sovrano dei Ragazzi nel Vuoto?</b></div><div class="opt">Kang</div><div class="opt me">Hela</div><div class="opt pr">Mobius <span class="sm dim" style="margin-left:auto">V7 sta rispondendo…</span></div><div class="opt">Loki</div></div>' +
            '<div class="pan"><h3>Sala del duello</h3><div class="srow"><div class="av">V12</div><div style="flex:1"><b>Tu</b><div class="sm dim">connesso · 42 ms</div></div><span class="ok">●</span></div><div class="srow"><div class="av">V7</div><div style="flex:1"><b>Variante-07</b><div class="sm dim">connesso · 61 ms</div></div><span class="ok">●</span></div><div class="sysbox" style="margin-top:10px"><b>Se la connessione cade</b><div class="sm dim">Hai 30 secondi per rientrare; poi il duello si ferma senza penalità.</div></div></div></div>' + NAV)

def S_live():
    return (head('Live Room') + seg(FR, 'Attività') + '<div class="split two"><div><div class="screen"><span class="play">▶</span><div class="prog"><i></i></div><div class="ct"><span>00:42:10</span><span>Loki S2 · Ep. 3</span></div></div><div style="display:flex;gap:8px;margin-top:10px;align-items:center"><div class="react"><b>🔥</b><b>😮</b><b>😂</b><b>♥</b></div><span class="sm dim" style="margin-left:auto">Sincronizzati · ±0,4 s</span></div><div class="note">Il video resta sul tuo servizio: la sala sincronizza solo posizione e pausa.</div></div><div style="display:grid;gap:12px"><div class="pan"><h3>In sala</h3><div class="srow"><div class="av">V12</div><div style="flex:1"><b>Tu</b><div class="sm dim">host</div></div><span class="badge g">● live</span></div><div class="srow"><div class="av">V7</div><div style="flex:1"><b>Variante-07</b><div class="sm dim">ha reagito 🔥 · 00:41:58</div></div><span class="badge g">● live</span></div></div><div class="pan"><h3>Chat della sala</h3><div class="m" style="max-width:100%">Quel twist!</div><div class="m me" style="margin:6px 0 0 auto;max-width:80%">Zitto, non spoilerare 😂</div></div></div></div>' + NAV)

def S_raccolte():
    def col(n, s, i): return '<div class="coll"><div class="mosaic">%s</div><b>%s</b><div class="sm dim">%s</div></div>' % (''.join('<i style="background:%s"></i>' % POS[(i + j) % 3] for j in range(3)), n, s)
    return (head('Raccolte') + seg(FR, 'Attività') + '<div class="cgrid">' + col('Multiverso', '14 titoli · condivisa', 0) + col('Serate da ricordare', '9 titoli · condivisa', 1) + col('Da guardare', '22 titoli · condivisa', 2) + col('Personaggi', '6 identità · condivisa', 1) + col('Universi', '5 universi · condivisa', 2) + '<div class="coll" style="display:grid;place-items:center;border:1.5px dashed var(--tva-line);color:var(--tva-gold);font-weight:650;min-height:130px">+ Nuova raccolta</div></div><p class="note">Ogni voce deve esistere nell\'Atlas; nessun dato inventato.</p>' + NAV)

def S_comunicazioni():
    it = [('✉', 'Variante-07 ha accettato l\'invito', 'Il Nexus è attivo', 'ora', 1), ('♥', 'Nuovo Match: Loki S2', 'Doppio «Sì»', '12 min', 1), ('⚔', 'Tocca a te nel duello', 'Scade tra 2 giorni', '3 h', 1), ('▶', 'Serata venerdì 21:00', 'Promemoria · Live Room apre alle 20:50', 'ieri', 0), ('☰', 'Raccolta «Multiverso» aggiornata', 'V7 ha aggiunto 2 titoli', 'ieri', 0), ('⚠', 'Impronta archivio verificata', 'Archivio messaggi · 18.420 / 20.000', '3 g', 0)]
    return (head('Comunicazioni') + seg(['Tutte', 'Da leggere', 'Sistema'], 'Tutte') + '<div class="split two"><div class="pan inbox" style="padding:0;overflow:hidden">' + ''.join('<div class="it %s"><div class="ico">%s</div><div><b>%s</b><div class="sm dim">%s</div></div><span class="sm dim">%s</span></div>' % ('un' if u else '', a, b, c, d) for a, b, c, d, u in it) + '</div><div style="display:grid;gap:12px;align-content:start"><div class="pan"><h3>Preferenze</h3>' + ''.join('<div class="fld"><span>%s</span><span class="sw %s"></span></div>' % x for x in [('Messaggi', 'on'), ('Match e serate', 'on'), ('Duelli', 'on'), ('Sistema e sicurezza', 'on')]) + '<p class="sm dim" style="margin:8px 0 0">Solo in-app: nessuna notifica push né e-mail.</p></div></div></div>' + NAV)

SCR3 = {'10_onboarding_nexus': S_onboarding, '11_inviti_riattivazione': S_inviti, '12_match_film': S_match, '13_serate': S_serate, '14_duelli_asincroni': S_duello_a, '15_duelli_realtime': S_duello_r, '16_live_room': S_live, '17_raccolte': S_raccolte, '18_comunicazioni': S_comunicazioni,
        '19_atelier_perfezionato': S_atelier_resp, '20_insieme_v2': S_insieme3}
EXTRA = '.only-wide2{display:none}@media(min-width:900px){.only-wide2{display:grid}}.only-wide{display:none}@media(min-width:1024px){.only-narrow{display:none}.only-wide{display:block}}'
LIGHT3 = {'19_atelier_perfezionato', '20_insieme_v2'}
VP = [('iphone', 390, 844), ('ipad-v', 820, 1180), ('ipad-o', 1180, 820), ('desktop', 1440, 900)]
with sync_playwright() as pw:
    b = pw.chromium.launch(); n = 0
    for k, f in SCR3.items():
        for th in ('dark', 'light'):
            if th == 'light' and k not in LIGHT3: continue
            path = '%s/%s_%s.html' % (HT, k, th)
            open(path, 'w').write('<!doctype html><html data-tva-theme="%s"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>%s</title><style>%s%s</style><body><div class=app>%s</div></html>' % (th, k, CSS3, EXTRA, f()))
            for vn, w, h in VP:
                if th == 'light' and vn not in ('iphone', 'desktop'): continue
                p = b.new_page(viewport={'width': w, 'height': h}); p.goto('file://' + os.path.abspath(path)); p.wait_for_timeout(250)
                ov = p.evaluate('document.documentElement.scrollWidth>innerWidth+1')
                if ov: print('OVERFLOW', k, vn, th)
                p.screenshot(path='%s/%s_%s_%s.png' % (OUT, k, vn, th)); p.close(); n += 1
    b.close()
print('anteprime rev.3', n)
