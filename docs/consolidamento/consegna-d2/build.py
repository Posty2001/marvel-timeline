#!/usr/bin/env python3
"""Consegna D rev.2 — generatore anteprime (solo documentazione, nessuna modifica al runtime).
Dati: REALI (atlante2/data) via data_real.py. Immagini: asset già presenti nel repository (assets/images/tva). Nessuna immagine generata/scaricata.
Uso: python3 build.py [--html] [--shots]   (Chromium emulato, non Safari/iPad reali)"""
import os, sys, math, html, json, collections
from data_real import *
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'html'); SH = os.path.join(HERE, 'shots'); os.makedirs(OUT, exist_ok=True); os.makedirs(SH, exist_ok=True)
E = html.escape
def IMG(n): return '../../../../assets/images/tva/' + n + '.webp'  # relativo a docs/consolidamento/consegna-d2/html/
CSS = open(os.path.join(HERE, 'style.css'), encoding='utf-8').read()
CLS_COL = {'Continuità principale': '#f59a23', 'Diramazione / universo alternativo': '#6f93d6', 'Universo autonomo': '#9a7ad8', 'Raggruppamento editoriale': '#c4a46a', 'Luogo narrativo': '#58b8ac', 'Luogo narrativo (non un universo)': '#58b8ac', 'Universo documentato da fonte singola': '#d46a80'}
TC = {'famiglia_genitore': '#e3c79b', 'famiglia_fratelli': '#e3c79b', 'partner': '#f08fb0', 'alleanza': '#6fd08c', 'amicizia': '#7fd0ff', 'rivalita': '#ff6a5c', 'mentorato': '#f5c04a', 'appartenenza': '#b48ae0', 'controparte': '#4fd0ff', 'correlato': '#b9b09a'}
def ukind(u): return 'mcu' if u == 'uni-earth-199999-mcu' else ('alt' if UNI.get(u, {}).get('c', '').startswith('Dirama') else ('aut' if UNI.get(u, {}).get('c') == 'Universo autonomo' else 'ed'))
ICO = {'back': '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>', 'search': '<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>', 'home': '<path d="M4 11l8-6 8 6v8a1 1 0 01-1 1h-4v-6h-6v6H5a1 1 0 01-1-1z" fill="none" stroke="currentColor" stroke-width="1.6"/>', 'star': '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>', 'arr': '<path d="M5 12h14m-5-5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'}
def ic(n, s=20): return '<svg aria-hidden="true" width="%d" height="%d" viewBox="0 0 24 24">%s</svg>' % (s, s, ICO[n])
def bar(title='TVA Atlas', act='Atlante'):
    nav = ''.join('<span class="%s">%s</span>' % ('on' if n == act else '', n) for n in ['Home', 'Timeline', 'Missioni', 'Atlante', 'Arcade', 'Friends'])
    return '<header class="bar"><div class="ic">%s</div><div class="t"><small>TVA Archives</small><b>%s</b></div><div class="nav">%s</div><div class="sp"></div><div class="ic">%s</div><div class="pill">%s App Marvel</div></header>' % (ic('back'), E(title), nav, ic('search'), ic('home', 16))
def vb(v): return '<span class="vb v%d">%s</span>' % (v, VL[v])
def mono(n, u='mcu', d=52, s=20): return '<div class="mono" data-u="%s" style="--md:%dpx;--ms:%dpx">%s</div>' % (u, d, s, E(globals()['mono_'](n)))
def mono_(n):
    from data_real import mono as m; return m(n)
def ticks(cx, cy, r, n=120, major=10, l1=7, l2=14, col='#ddbb82', op=.7, sw=1, num=True, fs=9):
    o = []
    for i in range(n):
        a = 2 * math.pi * i / n - math.pi / 2; L = l2 if i % major == 0 else l1
        o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-opacity="%s" stroke-width="%s"/>' % (cx + r * math.cos(a), cy + r * math.sin(a), cx + (r - L) * math.cos(a), cy + (r - L) * math.sin(a), col, op if i % major == 0 else op * .55, sw))
        if num and i % major == 0:
            o.append('<text x="%.1f" y="%.1f" font-size="%d" fill="%s" fill-opacity=".8" text-anchor="middle" dominant-baseline="middle" font-family="Crimson Text,serif" font-style="italic">%d</text>' % (cx + (r + 13) * math.cos(a), cy + (r + 13) * math.sin(a), fs, col, i))
    return ''.join(o)
def emblem(kind, s=64, col='#ddbb82'):
    g = '<defs><linearGradient id="g%s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c8"/><stop offset=".5" stop-color="%s"/><stop offset="1" stop-color="#8a6a36"/></linearGradient></defs>' % (kind, col)
    st = 'fill="none" stroke="url(#g%s)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"' % kind
    fr = '<circle cx="50" cy="50" r="46" %s/><circle cx="50" cy="50" r="41" %s stroke-opacity=".45" stroke-width=".8"/>' % (st, st)
    ticksm = ''.join('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-opacity=".5" stroke-width=".8"/>' % (50 + 46 * math.cos(math.radians(a)), 50 + 46 * math.sin(math.radians(a)), 50 + 42.5 * math.cos(math.radians(a)), 50 + 42.5 * math.sin(math.radians(a)), col) for a in range(0, 360, 15))
    if kind == 'universe': b = '<circle cx="50" cy="50" r="14" %s/><ellipse cx="50" cy="50" rx="30" ry="11" transform="rotate(-24 50 50)" %s/><ellipse cx="50" cy="50" rx="30" ry="11" transform="rotate(36 50 50)" %s stroke-opacity=".6"/><circle cx="76" cy="39" r="2.6" fill="%s"/>' % (st, st, st, col)
    elif kind == 'artifact': b = '<path d="M50 24 L68 36 L68 58 L50 76 L32 58 L32 36 Z" %s/><path d="M32 36 L50 48 L68 36 M50 48 L50 76" %s stroke-opacity=".7"/><path d="M40 30 L50 24 L60 30" %s stroke-opacity=".5"/>' % (st, st, st)
    elif kind == 'org': b = '<path d="M32 26 H68 V54 Q68 68 50 78 Q32 68 32 54 Z" %s/><path d="M38 44 L50 54 L62 44 M38 34 L50 44 L62 34" %s stroke-opacity=".75"/>' % (st, st)
    elif kind == 'place': b = '<path d="M30 76 V46 Q30 26 50 26 Q70 26 70 46 V76 Z" %s/><path d="M40 76 V52 Q40 40 50 40 Q60 40 60 52 V76" %s stroke-opacity=".7"/><path d="M26 76 H74" %s/>' % (st, st, st)
    elif kind == 'event': b = ''.join('<line x1="50" y1="50" x2="%.1f" y2="%.1f" %s stroke-width="1.3"/>' % (50 + 26 * math.cos(math.radians(a)), 50 + 26 * math.sin(math.radians(a)), st) for a in range(0, 360, 45)) + '<circle cx="50" cy="50" r="8" %s/><circle cx="50" cy="50" r="26" %s stroke-opacity=".4"/>' % (st, st)
    else: b = '<circle cx="50" cy="40" r="11" %s/><path d="M28 74 Q30 54 50 54 Q70 54 72 74" %s/>' % (st, st)
    return '<svg aria-hidden="true" width="%d" height="%d" viewBox="0 0 100 100">%s%s%s%s</svg>' % (s, s, g, fr, ticksm, b)
SEC = {k: v for k, v in [('hub', 'Hub di identità')]}

# ---------- schermate ----------
def card(img, t, p, cls='', badge=''):
    return '<div class="card %s"><div class="im" style="background-image:url(%s)"></div>%s<div class="tx"><h3>%s</h3><p>%s</p></div></div>' % (cls, IMG(img), badge, E(t), E(p))
def home():
    top = sorted([v for v in IX['voci'] if v['k'] == 'i'], key=lambda v: -v['a'])[:6]
    feat = ''.join('<div class="fc">%s<b>%s</b><small>%s · %d apparizioni</small></div>' % (mono(v['n'], ukind(v['u']), 64, 24), E(short(v['n'])), E(UNI.get(v['u'], {}).get('n', '').split('—')[0].strip() if v['u'] else ''), v['a']) for v in top)
    cats = [('Identità e varianti', 'personaggi', '1.976'), ('Organizzazioni', 'organizzazioni', '573'), ('Artefatti e armi', 'artefatti', '392'), ('Luoghi', 'luoghi', '395'), ('Eventi e battaglie', 'eventi', '77'), ('Attori', 'attori', '979'), ('Specie e civiltà', 'specie_civilta', '29'), ('Entità cosmiche', 'entita_cosmiche', '22')]
    cat = ''.join('<div class="cat"><div class="im" style="background-image:url(%s)"></div><div><b>%s</b><small>%s voci</small></div></div>' % (IMG(i), E(n), c) for n, i, c in cats)
    stats = '<div><b>2.171</b><small>identità</small></div><div><b>79</b><small>universi</small></div><div><b>6.801</b><small>voci in archivio</small></div>'
    heroA = '''<section class="hero heroA dA-only dA-grid"><div class="htxt"><p class="kick">TVA Archives</p><h1>TVA Atlas</h1><p class="sub">L’Atlante del Multiverso</p><p class="motto">Ogni universo. Ogni identità. Ogni connessione.</p><div class="stats">%s</div><div class="search">%s Cerca personaggi, universi, luoghi…</div><div class="cta"><span class="btn fill">Osservatorio del Multiverso</span><span class="btn">Esplora il catalogo</span></div></div>
<div><div class="medal"><svg class="ring" viewBox="0 0 1000 1000">%s<circle cx="500" cy="500" r="486" fill="none" stroke="#ddbb82" stroke-opacity=".55"/><circle cx="500" cy="500" r="462" fill="none" stroke="#ddbb82" stroke-opacity=".3"/></svg><svg class="ring2" viewBox="0 0 1000 1000">%s</svg><div class="im"><img src="%s" alt=""></div></div><p class="cap">Astrolabio del Multiverso — 79 universi, graduati sul cerchio</p></div></section>''' % (stats, ic('search'), ticks(500, 500, 486, 79, 1, 10, 10, num=False, op=.55) + ticks(500, 500, 462, 158, 2, 5, 9, num=False, op=.4), ticks(500, 500, 430, 240, 10, 6, 16, op=.5, num=True, fs=13), IMG('home_hero'))
    heroB = '''<section class="heroB dB-only"><div class="bg" style="background-image:url(%s)"></div><div class="ray"></div><div class="lb t"></div><div class="lb b"></div><div class="in"><div class="wrap"><p class="kick">TVA Archives</p><h1 style="font-size:clamp(54px,10vw,168px);line-height:.9">TVA Atlas</h1><p class="sub" style="font:italic 400 clamp(20px,2.6vw,38px) var(--serif);color:var(--gold)">L’Atlante del Multiverso</p><p class="motto">Ogni universo. Ogni identità. Ogni connessione.</p><div class="glass">%s</div><div class="search" style="background:rgba(10,9,14,.6)">%s Cerca personaggi, universi, luoghi…</div><div class="cta"><span class="btn fill">Osservatorio del Multiverso</span><span class="btn" style="background:rgba(10,9,14,.6)">Esplora il catalogo</span></div></div></div></section>''' % (IMG('multiverso'), stats, ic('search'))
    portals = '<div class="portals">%s%s%s%s%s</div>' % (card('multiverso', 'Osservatorio del Multiverso', '79 universi in una mappa interattiva', 'big', '<span class="vb v2 badge">Mappa viva</span>'), card('relazioni', 'TVA Nexus', 'La rete delle relazioni documentate', 'sm'), card('cronologie', 'Percorsi', 'Da un’identità all’altra, passo dopo passo', 'sm'), card('reliquiario', 'Preferiti e raccolte', 'Le tue voci salvate', 'sm'), card('classifica_poteri', 'Progressione', 'Esplorazione e distintivi', 'sm'))
    return '''<div class="wrap">%s%s</div>
<div class="wrap"><section class="sec"><div class="sh"><h2>I portali dell’archivio</h2><div class="rule"></div></div>%s</section>
<section class="sec"><div class="sh"><h2>L’archivio per categorie</h2><div class="rule"></div><small>conteggi canonici</small></div><div class="cats">%s</div></section>
<section class="sec"><div class="sh"><h2>Dossier in evidenza</h2><div class="rule"></div><small>le identità con più apparizioni</small></div><div class="feat">%s</div></section></div>''' % (heroA, '', portals, cat, feat) if False else '''%s<div class="wrap">%s<section class="sec"><div class="sh"><h2>I portali dell’archivio</h2><div class="rule"></div></div>%s</section>
<section class="sec"><div class="sh"><h2>L’archivio per categorie</h2><div class="rule"></div><small>conteggi canonici per categoria</small></div><div class="cats">%s</div></section>
<section class="sec"><div class="sh"><h2>Dossier in evidenza</h2><div class="rule"></div><small>le identità con più apparizioni</small></div><div class="feat">%s</div></section></div>''' % (heroB, heroA, portals, cat, feat)
# ---- Osservatorio ----
def obs_svg(sel='uni-earth-199999-mcu', w=1000):
    rings = collections.OrderedDict([('Continuità principale', 0), ('Diramazione / universo alternativo', 150), ('Universo autonomo', 250), ('Raggruppamento editoriale', 340), ('Luogo narrativo', 340), ('Luogo narrativo (non un universo)', 340), ('Universo documentato da fonte singola', 435)])
    grp = collections.defaultdict(list)
    for u in UNI.values(): grp[rings[u['c']]].append(u)
    pos = {}
    for R, arr in grp.items():
        arr.sort(key=lambda u: (u['c'], u['n']))
        for k, u in enumerate(arr):
            a = 2 * math.pi * (k + (.5 if R == 250 else 0)) / max(1, len(arr)) - math.pi / 2 + (R / 700)
            pos[u['id']] = (500 + R * math.cos(a), 500 + R * math.sin(a), a)
    s = ['<svg viewBox="0 0 1000 1000" role="img" aria-label="Osservatorio del Multiverso: 79 universi"><defs><radialGradient id="gl"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="currentColor" stop-opacity=".55"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient><filter id="bl"><feGaussianBlur stdDeviation="5"/></filter></defs>']
    s.append('<g class="dA-only">' + ticks(500, 500, 478, 180, 10, 5, 11, col='#ddbb82', op=.6, fs=10) + '<circle cx="500" cy="500" r="478" fill="none" stroke="#ddbb82" stroke-opacity=".5"/><circle cx="500" cy="500" r="466" fill="none" stroke="#ddbb82" stroke-opacity=".25"/>' + ''.join('<circle cx="500" cy="500" r="%d" fill="none" stroke="#ddbb82" stroke-opacity=".28" stroke-dasharray="2 5"/>' % r for r in (150, 250, 340, 435)) + '<line x1="500" y1="22" x2="500" y2="978" stroke="#ddbb82" stroke-opacity=".12"/><line x1="22" y1="500" x2="978" y2="500" stroke="#ddbb82" stroke-opacity=".12"/></g>')
    s.append('<g class="dB-only">' + ''.join('<ellipse cx="500" cy="500" rx="%d" ry="%d" fill="none" stroke="#c9a15a" stroke-opacity=".22" stroke-width="2"/><ellipse cx="500" cy="500" rx="%d" ry="%d" fill="none" stroke="#f0c878" stroke-opacity=".10" stroke-width="9" filter="url(#bl)"/>' % (r, r, r, r) for r in (150, 250, 340, 435)) + '<circle cx="500" cy="500" r="500" fill="url(#gl)" style="color:#78182c" opacity=".35"/></g>')
    for a, b in CTR:
        ua, ub = BY[a]['u'], BY[b]['u']
        if ua in pos and ub in pos:
            (x1, y1, _), (x2, y2, _) = pos[ua], pos[ub]; mx, my = (x1 + x2) / 2 * .55 + 500 * .45, (y1 + y2) / 2 * .55 + 500 * .45
            s.append('<path d="M%.1f %.1f Q%.1f %.1f %.1f %.1f" fill="none" stroke="#4fd0ff" stroke-opacity=".85" stroke-width="2" stroke-dasharray="7 4"/>' % (x1, y1, mx, my, x2, y2))
    for u in UNI.values():
        x, y, a = pos[u['id']]; c = CLS_COL[u['c']]; n = CNT_IDX[u['id']] + CNT_DB[u['id']] / 8.0; r = (min(13, 5 + 1.3 * math.sqrt(n)) if u['id'] != sel else 26)
        isel = u['id'] == sel
        s.append('<g style="color:%s"><circle class="dB-only" cx="%.1f" cy="%.1f" r="%.1f" fill="url(#gl)"/><circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s" fill-opacity="%s" stroke="#0b0b0f" stroke-width="1.5"/><circle class="dA-only" cx="%.1f" cy="%.1f" r="%.1f" fill="none" stroke="%s" stroke-opacity=".8"/>%s</g>' % (c, x, y, r * 3, x, y, r, c, '1' if isel else '.9', x, y, r + 4, c, ('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="none" stroke="#fff1cf" stroke-width="2.4"/><circle cx="%.1f" cy="%.1f" r="%.1f" fill="none" stroke="#ddbb82" stroke-opacity=".7" stroke-dasharray="3 4"/>' % (x, y, r + 10, x, y, r + 20)) if isel else ''))
        if isel or u['id'] in ('uni-earth-96283-raimi-verse', 'uni-earth-120703-garfield-verse', 'uni-hulk-2003-verse'):
            nm_ = u['n'].split('—')[-1].strip(); ax = 'start' if x >= 500 else 'end'; s.append('<text class="lbl key" x="%.1f" y="%.1f" text-anchor="%s">%s</text>' % (x + (r + 26 if x >= 500 else -(r + 26)) if not isel else x, y - (r + 28) if isel else y + 5, 'middle' if isel else ax, E(nm_)))
        elif u['cur']:
            nm_ = u['n'].split('—')[-1].strip().replace('-verse', '').replace('Earth-', 'T-'); ax = 'start' if x >= 500 else 'end'
            s.append('<text class="lbl lb-all" x="%.1f" y="%.1f" text-anchor="%s">%s</text>' % (x + (r + 8 if x >= 500 else -(r + 8)), y + 4, ax, E(nm_[:30])))
    s.append('</svg>'); return ''.join(s)
def observatory():
    sel = UNI['uni-earth-199999-mcu']; cnt = collections.Counter(u['c'] for u in UNI.values())
    leg = ''.join('<span><i style="background:%s"></i>%s · %d</span>' % (CLS_COL[c], E(c), n) for c, n in [('Continuità principale', 1), ('Diramazione / universo alternativo', cnt['Diramazione / universo alternativo']), ('Universo autonomo', cnt['Universo autonomo']), ('Raggruppamento editoriale', cnt['Raggruppamento editoriale']), ('Luogo narrativo', cnt['Luogo narrativo'] + cnt['Luogo narrativo (non un universo)']), ('Universo documentato da fonte singola', cnt['Universo documentato da fonte singola'])])
    leg += '<span><i style="background:#4fd0ff"></i>arco = controparte multiversale documentata (%d coppie di universi)</span>' % len({tuple(sorted((BY[a]['u'], BY[b]['u']))) for a, b in CTR})
    ut = NX['ut'].get('uni-earth-199999-mcu', [])
    side = '''<aside class="panel"><p class="kick">Universo selezionato</p><h3 style="font-size:28px;margin:6px 0">%s</h3><div class="chips" style="display:flex;gap:8px;flex-wrap:wrap"><span class="chip on">%s</span></div><p style="margin-top:14px;color:var(--dim)">%s</p>
<div class="stat3" style="margin-top:16px"><div><b>%d</b><small>identità</small></div><div><b>%d</b><small>voci nell’archivio esteso</small></div><div><b>%d</b><small>titoli del Nastro</small></div></div>
<div class="acts"><span class="btn fill">Apri il dossier</span><span class="btn">Confronta</span></div>
<p class="note">Le orbite raggruppano gli universi per natura documentata. Le distanze non indicano parentela né gerarchie; la dimensione indica il numero di voci collegate. La TVA non è un universo.</p></aside>''' % (E(sel['n']), E(sel['c']), E(sel['nt']), CNT_IDX['uni-earth-199999-mcu'], CNT_DB['uni-earth-199999-mcu'], len(ut))
    return '<div class="wrap">%s<div class="mapgrid"><div><div class="mapw"><div class="bgm" style="background-image:url(%s)"></div>%s<div class="ctl"><span>+</span><span>−</span><span>◎</span></div></div><div class="leg">%s</div></div>%s</div></div>' % (ph('Osservatorio del Multiverso', '79 universi. Tocca una sfera per aprire la sua scheda.', 'universi'), IMG('multiverso'), obs_svg(), leg, side)
def ph(t, sub, img, small=True):
    return '<div class="dh" style="padding-top:clamp(20px,3vw,44px);padding-bottom:clamp(14px,2vw,24px);margin-bottom:18px"><div class="bgi" style="background-image:url(%s)"></div><p class="kick">TVA Atlas</p><h1 style="font-size:clamp(30px,4.4vw,58px)">%s</h1><p style="color:var(--dim);margin-top:6px;max-width:60ch">%s</p></div>' % (IMG(img), E(t), E(sub))
# ---- Dossier personaggio ----
def dossier_pg():
    cid = 'id-peter-parker-mcu'; d = J('atlante2/data/d/009.json')[cid]; sec = d['sec']
    rel = best_rel(cid); rk = {'n': 0, 'c': 1, 'e': 2}
    rows = sorted(rel.values(), key=lambda r: (rk[r['cl']], -r['v'], nm(r['o'])))
    def rr(r):
        o = BY[r['o']]; arrow = '' if r['t'] in ('controparte', 'amicizia', 'alleanza', 'correlato', 'partner') else ('' if True else '')
        lab = 'Associazione editoriale (non narrativa)' if r['cl'] == 'e' else TL[r['t']] + (' · ' + r['q'] if r['q'] else '')
        return '<div class="rr">%s<div class="n"><b>%s</b><small><span class="ty" style="background:%s"></span>%s</small></div>%s</div>' % (mono(o['n'], ukind(o['u']), 40, 16), E(short(o['n']) + ((' · ' + UNI.get(o['u'], {}).get('n', '').split('—')[-1].strip()) if r['t'] == 'controparte' else '')), TC.get(r['t'], '#b9b09a'), E(lab), vb(r['v']) if r['cl'] != 'e' else '<span class="chip">editoriale</span>')
    rels = ''.join(rr(r) for r in rows[:9])
    hub = d['var'][0]; mem = []
    for m in hub['membri']:
        if m in BY: mem.append('<span class="chip">%s <small>· %s</small></span>' % (E(BY[m]['n']), E(UNI.get(BY[m]['u'], {}).get('n', '').split('—')[-1].strip())))
        else: mem.append('<span class="chip" title="%s">segmento Terra-616 <small style="font-family:ui-monospace,monospace">%s</small></span>' % (E(m), E(m)))
    apps = ''.join('<div class="app1"><b>N°%s</b>%s</div>' % (a, E(t)) for a, t in d['app'])
    poteri = sec['poteri'][0]['t'][0]; storia = sec['storia'][0]['t'][0]
    return '''<div class="wrap"><section class="dh"><div class="bgi" style="background-image:url(%s)"></div><div class="row"><div class="seal"><svg viewBox="0 0 200 200">%s<circle cx="100" cy="100" r="97" fill="none" stroke="#ddbb82" stroke-opacity=".6"/></svg><div class="core">PP</div></div>
<div style="flex:1;min-width:260px"><p class="kick">Identità · Personaggio</p><h1>Peter Parker (MCU)</h1><div class="chips"><span class="chip on">Terra-199999 · MCU</span><span class="chip">Continuità principale</span><span class="chip">Interprete: Tom Holland</span><span class="vb v2">Scheda verificata</span><span class="chip dash">Ritratto privato: non ancora aggiunto</span></div>
<div class="acts"><span class="btn">%s Preferito</span><span class="btn">Raccolte</span><span class="btn fill">TVA Nexus</span><span class="btn">Percorso da qui</span><span class="btn bx">Chiedi a Miss Minutes</span></div></div></div></section>
<div class="tabs"><span class="on">Identità e biografia</span><span>Storia narrativa</span><span>Poteri e capacità</span><span>Apparizioni</span><span>Relazioni</span><span>Varianti e incarnazioni</span><span>Fonti</span></div>
<div class="cols"><div><div class="panel"><h3>Identità e biografia</h3><dl class="kv"><dt>Alias e nomi</dt><dd>%s</dd><dt>Interpreti</dt><dd>Tom Holland</dd><dt>Universo</dt><dd>Earth-199999 — MCU</dd><dt>Prima apparizione MCU</dt><dd>N°067 · Captain America: Civil War</dd></dl></div>
<div class="panel"><h3>Poteri e capacità</h3><p>%s</p></div><div class="panel"><h3>Storia narrativa</h3><p>%s</p></div>
<div class="panel"><h3>Apparizioni nel Nastro <small style="color:var(--dim);font:13px var(--sans)">· %d titoli</small></h3><div class="apps">%s</div></div></div>
<div><div class="panel"><h3>Relazioni</h3><div class="rl">%s</div><p class="note">%d relazioni narrative, %d controparti, %d associazioni editoriali. Le associazioni editoriali e le co-apparizioni non sono relazioni narrative.</p></div>
<div class="panel"><h3>Varianti e incarnazioni</h3><p style="color:var(--dim);font-size:13px;margin-bottom:10px">Hub: %s — continuità distinte, mai unificate.</p><div style="display:flex;gap:8px;flex-wrap:wrap">%s</div></div></div></div></div>''' % (IMG('personaggi'), ticks(100, 100, 97, 60, 5, 4, 8, num=False), ic('star', 16), E(sec['identita'][0]['t'][0]), E(poteri), E(storia), len(d['app']), apps, rels, sum(r['cl'] == 'n' for r in rows), sum(r['cl'] == 'c' for r in rows), sum(r['cl'] == 'e' for r in rows), E(hub['n']), ''.join(mem))
# ---- Dossier universo ----
def dossier_uni():
    u = UNI['uni-earth-199999-mcu']; ut = NX['ut']['uni-earth-199999-mcu']
    top = sorted([v for v in IX['voci'] if v.get('u') == u['id'] and v['k'] == 'i'], key=lambda v: -v['a'])[:12]
    fe = ''.join('<div class="fc">%s<b>%s</b><small>%d apparizioni</small></div>' % (mono(v['n'], 'mcu', 60, 22), E(short(v['n'])), v['a']) for v in top)
    ty = collections.Counter(r[2] for r in STUB['r'] if r[3] == u['id']); nmty = {'a': 'Artefatti e armi', 'o': 'Organizzazioni', 'l': 'Luoghi', 'e': 'Eventi', 'p': 'Identità', 'P': 'Pianeti', 'U': 'Universi', 's': 'Specie'}
    tys = ''.join('<div class="app1"><b>%d</b>%s</div>' % (n, E(nmty.get(k, k))) for k, n in ty.most_common(8))
    ctr = sorted({UNI[BY[b]['u']]['n'] if BY[a]['u'] == u['id'] else UNI[BY[a]['u']]['n'] for a, b in CTR if u['id'] in (BY[a]['u'], BY[b]['u'])})
    return '''<div class="wrap"><section class="dh"><div class="bgi" style="background-image:url(%s)"></div><div class="row"><div class="seal">%s</div><div style="flex:1;min-width:260px"><p class="kick">Dossier universo</p><h1>%s</h1><div class="chips"><span class="chip on">%s</span><span class="vb v2">Linea di riferimento della guida</span></div><p style="margin-top:14px;color:var(--dim);max-width:62ch">%s</p><div class="acts"><span class="btn fill">Apri nell’Osservatorio</span><span class="btn">Confronta con un altro universo</span></div></div></div></section>
<div class="cols"><div><div class="panel"><h3>Identità collegate</h3><div class="feat" style="grid-template-columns:repeat(auto-fill,minmax(140px,1fr))">%s</div></div><div class="panel"><h3>Contenuto dell’archivio esteso</h3><div class="apps">%s</div><p class="note">Voci dell’archivio esteso collegate a questo universo. Le categorie mostrate sono quelle realmente presenti.</p></div></div>
<div><div class="panel"><h3>In cifre</h3><div class="stat3"><div><b>%d</b><small>identità</small></div><div><b>%d</b><small>voci archivio esteso</small></div><div><b>%d</b><small>titoli del Nastro</small></div></div></div>
<div class="panel"><h3>Universi collegati da controparti</h3><div style="display:flex;gap:8px;flex-wrap:wrap">%s</div><p class="note">Solo controparti multiversali documentate (Fonte consultata). Nessun legame tra universi è dedotto dalla vicinanza sulla mappa.</p></div></div></div></div>''' % (IMG('universi'), emblem('universe', 150), E(u['n']), E(u['c']), E(u['nt']), fe, tys, CNT_IDX[u['id']], CNT_DB[u['id']], len(ut), ''.join('<span class="chip on">%s</span>' % E(c) for c in ctr))
# ---- Nexus ----
def nexus_svg():
    cid = 'id-peter-parker-mcu'; rel = best_rel(cid); rk = {'n': 0, 'c': 1, 'e': 2}
    ns = [r for r in rel.values() if r['cl'] == 'n']; cs = [r for r in rel.values() if r['cl'] == 'c']; es = [r for r in rel.values() if r['cl'] == 'e']
    ns.sort(key=lambda r: (-r['v'], r['o'])); items = [(r, 300, 28) for r in ns] + [(r, 300, 28) for r in cs] + [(r, 400, 22) for r in es]
    s = ['<svg viewBox="0 0 1000 860" role="img" aria-label="TVA Nexus di Peter Parker (MCU)"><defs><radialGradient id="gl2"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".4" stop-color="currentColor" stop-opacity=".4"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient></defs>']
    cx, cy = 500, 430
    s.append('<g class="dA-only">' + ticks(cx, cy, 420, 180, 10, 5, 10, op=.35, fs=9, num=False) + '<circle cx="500" cy="430" r="300" fill="none" stroke="#ddbb82" stroke-opacity=".3" stroke-dasharray="2 5"/><circle cx="500" cy="430" r="400" fill="none" stroke="#ddbb82" stroke-opacity=".2" stroke-dasharray="2 5"/></g>')
    N = len(items); pts = []
    for k, (r, R, rad) in enumerate(items):
        a = 2 * math.pi * k / N - math.pi / 2; x, y = cx + R * math.cos(a), cy + R * math.sin(a) * .93; col = TC.get(r['t'], '#b9b09a'); pts.append((r, x, y, rad, col))
        dash = '8 4' if r['cl'] == 'c' else ('2 5' if r['cl'] == 'e' else '0')
        s.append('<line x1="%d" y1="%d" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="%s" stroke-opacity="%s" stroke-dasharray="%s"/>' % (cx, cy, x, y, col, 3 if r['cl'] == 'n' and r['v'] == 2 else 2 if r['cl'] != 'e' else 1.2, .95 if r['cl'] != 'e' else .55, dash))
    for r, x, y, rad, col in pts:
        o = BY[r['o']]; uc = CLS_COL.get(UNI.get(o['u'], {}).get('c', ''), '#c4a46a')
        s.append('<g style="color:%s" opacity="%s"><circle class="dB-only" cx="%.1f" cy="%.1f" r="%d" fill="url(#gl2)"/><circle cx="%.1f" cy="%.1f" r="%d" fill="#15110f" stroke="%s" stroke-width="2.4"/><text x="%.1f" y="%.1f" font-family="Crimson Text,serif" font-weight="700" font-size="%d" fill="#ecd2a2" text-anchor="middle" dominant-baseline="central">%s</text><text class="lbl" x="%.1f" y="%.1f" text-anchor="middle">%s</text></g>' % (col, 1 if r['cl'] != 'e' else .75, x, y, rad * 2.6, x, y, rad, uc, x, y, rad * .8, E(mono_(o['n'])), x, y + rad + 18, E((short(o['n']) + (' · ' + UNI.get(o['u'], {}).get('n', '').split('—')[-1].strip().replace('-Verse','').replace('-verse','')[:10] if o['n'].startswith('Peter Parker (') and o['u'] != 'uni-earth-199999-mcu' else ''))[:24])))
    s.append('<g style="color:#f59a23"><circle class="dB-only" cx="500" cy="430" r="120" fill="url(#gl2)"/><circle cx="500" cy="430" r="50" fill="#1a110d" stroke="#f59a23" stroke-width="3"/><circle cx="500" cy="430" r="60" fill="none" stroke="#ddbb82" stroke-opacity=".6" stroke-dasharray="3 5"/><text x="500" y="430" font-family="Crimson Text,serif" font-weight="700" font-size="38" fill="#ffe7b0" text-anchor="middle" dominant-baseline="central">PP</text><text class="lbl key" x="500" y="505" text-anchor="middle">Peter Parker (MCU)</text></g></svg>')
    return ''.join(s), len(ns), len(cs), len(es)
def nexus():
    svg, n, c, e = nexus_svg(); used = [('mentorato', 'Mentorato'), ('amicizia', 'Amicizia'), ('alleanza', 'Alleanza'), ('rivalita', 'Rivalità'), ('partner', 'Relazione sentimentale'), ('controparte', 'Controparte multiversale')]
    leg = ''.join('<span><i style="background:%s"></i>%s</span>' % (TC[k], v) for k, v in used) + '<span><i style="background:repeating-linear-gradient(90deg,#b9b09a 0 3px,transparent 3px 8px)"></i>associazione editoriale (non narrativa)</span>'
    rows = best_rel('id-peter-parker-mcu'); iron = [r for r in rows.values() if r['o'] == 'id-iron-man'][0]
    side = '''<aside class="panel"><p class="kick">Relazione selezionata</p><div style="display:flex;gap:14px;align-items:center;margin:10px 0">%s<span style="font:italic 24px var(--serif);color:var(--gold)">→</span>%s</div><h3 style="font-size:24px">Peter Parker → Tony Stark/Iron Man</h3><p style="margin:8px 0"><span class="ty" style="background:%s"></span>%s</p>%s<p class="note">Relazione narrativa documentata, con fonte consultata. Le associazioni editoriali (Bucky Barnes, James Rhodes, Stephen Strange, Capitan America) restano separate e di default nascoste.</p><div class="acts"><span class="btn fill">Apri il dossier</span><span class="btn">Percorso da qui</span></div>
<div class="stat3" style="margin-top:16px"><div><b>%d</b><small>narrative</small></div><div><b>%d</b><small>controparti</small></div><div><b>%d</b><small>editoriali</small></div></div></aside>''' % (mono('Peter Parker', 'mcu', 56, 22), mono('Iron Man', 'mcu', 56, 22), TC['mentorato'], TL['mentorato'], vb(iron['v']), n, c, e)
    return '<div class="wrap">%s<div class="mapgrid"><div><div class="mapw"><div class="bgm" style="background-image:url(%s)"></div>%s<div class="ctl"><span>+</span><span>−</span><span>◎</span></div></div><div class="leg">%s</div></div>%s</div></div>' % (ph('TVA Nexus', 'La rete delle relazioni narrative documentate di un’identità.', 'relazioni'), IMG('relazioni'), svg, leg, side)
# ---- Percorsi ----
def percorsi():
    p = bfs('id-peter-parker-mcu', 'id-thor'); nodes = [p[0][0]] + [x[1] for x in p]
    hops = ''
    for k, nid in enumerate(nodes):
        o = BY[nid]; ed = ''
        if k < len(p): ed = '<div class="ed"><span class="ty" style="background:%s"></span>%s %s <span style="color:var(--gold)">↓</span></div>' % (TC.get(p[k][2], '#ccc'), TL[p[k][2]], vb(p[k][3]))
        hops += '<div class="hop">%s<div class="box"><b>%s</b><div style="color:var(--dim);font-size:13px">%s</div>%s</div></div>' % (mono(o['n'], ukind(o['u']), 62, 24), E(o['n']), E(UNI.get(o['u'], {}).get('n', '')), ed)
    hz = '<div class="hz"><svg viewBox="0 0 1000 220"><line x1="90" y1="95" x2="910" y2="95" stroke="#ddbb82" stroke-opacity=".6" stroke-width="2"/>' + ''.join('<g><circle cx="%d" cy="95" r="44" fill="#15110f" stroke="#ddbb82" stroke-width="2.5"/><text x="%d" y="95" text-anchor="middle" dominant-baseline="central" font-family="Crimson Text,serif" font-weight="700" font-size="30" fill="#ecd2a2">%s</text><text class="lbl key" x="%d" y="175" text-anchor="middle">%s</text>%s</g>' % (90 + k * 820 / (len(nodes) - 1), 90 + k * 820 / (len(nodes) - 1), E(mono_(BY[n]['n'])), 90 + k * 820 / (len(nodes) - 1), E(short(BY[n]['n'])), ('<text class="lbl" x="%d" y="60" text-anchor="middle">%s</text>' % (90 + (k + .5) * 820 / (len(nodes) - 1), TL[p[k][2]])) if k < len(p) else '') for k, n in enumerate(nodes)) + '</svg></div>'
    return '<div class="wrap">%s<div class="cols"><div><div class="panel"><h3>Da Peter Parker (MCU) a Thor</h3><p style="color:var(--dim);margin-bottom:14px">Percorso più breve sulle sole relazioni narrative con almeno guida classica (%d passi).</p>%s<div class="pathv"><div class="path">%s</div></div><div class="path pathh" style="display:none"></div></div></div><div><div class="panel"><h3>Imposta il percorso</h3><div style="display:flex;flex-direction:column;gap:10px"><div class="search" style="margin:0">%s Peter Parker (MCU)</div><div class="search" style="margin:0">%s Thor</div></div><div class="fil" style="margin-top:12px"><span class="chip on">Solo narrative</span><span class="chip">Includi editoriali</span></div><div class="acts"><span class="btn fill">Trova il percorso</span><span class="btn">Inverti</span><span class="btn">Apri nel Nexus</span></div><p class="note">Ogni passo mostra il tipo di relazione e lo stato di verifica. Nessun passo è dedotto da co-apparizioni.</p></div></div></div></div>' % (ph('Percorsi', 'Da un’identità all’altra, solo lungo relazioni documentate.', 'cronologie'), len(p), hz, hops, ic('search'), ic('search'))
# ---- Confronto ----
def confronto():
    A, B = UNI['uni-earth-199999-mcu'], UNI['uni-earth-96283-raimi-verse']; ua, ub = NX['ut']['uni-earth-199999-mcu'], NX['ut']['uni-earth-96283-raimi-verse']
    d = J('atlante2/data/d/009.json')['id-peter-parker-raimi']; tit = ' · '.join('N°%s %s' % (a, t) for a, t in d['app'] if a != '099')
    def uc(u, img): return '<div class="ucard"><div class="im" style="background-image:url(%s)"></div><div class="tx"><p class="kick">%s</p><h3>%s</h3></div></div>' % (IMG(img), E(u['c']), E(u['n']))
    tb = ''.join('<tr><th>%s</th><td>%s</td><td>%s</td></tr>' % r for r in [('Classificazione', E(A['c']), E(B['c'])), ('Nota della guida', E(A['nt']), E(B['nt'])), ('Identità collegate', CNT_IDX[A['id']], CNT_IDX[B['id']]), ('Voci archivio esteso', CNT_DB[A['id']], CNT_DB[B['id']]), ('Titoli del Nastro', len(ua), len(ub)), ('Titoli (Raimi)', '—', E(tit))])
    return '<div class="wrap">%s<div class="vs">%s<div class="mid">vs</div>%s</div><div class="cols"><div class="panel"><h3>Confronto dei dati</h3><table class="cmp"><tr><th></th><th>%s</th><th>%s</th></tr>%s</table></div><div class="panel"><h3>Controparti documentate</h3><div class="rr">%s<div class="n"><b>Peter Parker (MCU) ↔ Peter Parker (Raimi-Verse)</b><small><span class="ty" style="background:%s"></span>Controparte multiversale</small></div>%s</div><p class="note">Solo le coppie con relazione documentata. Nessuna somiglianza è dedotta; l’assenza di una coppia non significa assenza di legami.</p><div class="acts"><span class="btn fill">Apri il confronto dettagliato</span></div></div></div></div>' % (ph('Confronto tra universi', 'Due universi affiancati, con soli dati documentati.', 'universi'), uc(A, 'multiverso'), uc(B, 'personaggi'), E(A['n'].split('—')[-1].strip()), E(B['n'].split('—')[-1].strip()), tb, mono('Peter Parker', 'aut', 44, 18), TC['controparte'], vb(2))
# ---- Catalogo ----
def catalogo():
    qs = [v for v in IX['voci'] if 'spider' in v['q'] and v['t'] in 'ph']; qs.sort(key=lambda v: (-v['a'], v['n']))
    kn = {'i': 'Identità', 'v': 'Variante', 'h': 'Hub', 'c': 'Identità'}
    res = ''.join('<div class="rs">%s<div style="flex:1;min-width:0"><b>%s</b><small>%s · %s</small></div><span class="chip">%d app.</span></div>' % (mono(v['n'], ukind(v['u']), 46, 18), E(v['n']), kn.get(v['k'], ''), E(UNI.get(v['u'], {}).get('n', 'Hub multi-continuità').split('—')[-1].strip()), v['a']) for v in qs[:15])
    fil = ''.join('<span class="chip%s">%s</span>' % (' on' if k == 0 else '', t) for k, t in enumerate(['Tutto', 'Identità', 'Organizzazioni', 'Artefatti', 'Luoghi', 'Eventi', 'Attori', 'Universi']))
    return '<div class="wrap">%s<div class="search" style="max-width:none;margin-top:0">%s spider<span style="margin-left:auto;color:var(--faint)">%d risultati</span></div><div class="fil" style="margin:14px 0">%s</div><div class="fil" style="margin-bottom:18px"><span class="chip on">Più apparizioni</span><span class="chip">A–Z</span><span class="chip">Solo verificate</span><span class="chip">Con ritratto</span></div><div class="res">%s</div><p class="note" style="margin-top:20px">Risultati dell’indice principale (%d voci curate): le voci dell’archivio esteso compaiono nella ricerca completa con l’etichetta della loro fonte.</p></div>' % (ph('Catalogo e ricerca', 'Cerca identità, universi, organizzazioni, artefatti, luoghi.', 'personaggi'), ic('search'), len(qs), fil, res, len(IX['voci']))
# ---- Preferiti ----
def preferiti():
    fav = ['id-peter-parker-mcu', 'id-iron-man', 'id-stephen-strange', 'id-nick-fury']
    fv = ''.join('<div class="fc">%s<b>%s</b><small>%s</small></div>' % (mono(BY[i]['n'], ukind(BY[i]['u']), 60, 22), E(short(BY[i]['n'])), E(UNI[BY[i]['u']]['n'].split('—')[-1].strip())) for i in fav)
    col = lambda t, ids, note: '<div class="panel"><h3>%s</h3><div style="display:flex;flex-wrap:wrap;gap:8px">%s</div><p class="note">%s</p></div>' % (t, ''.join('<span class="chip on">%s</span>' % E(BY[i]['n']) for i in ids if i in BY), note)
    return '<div class="wrap">%s<p><span class="demo">Anteprima dimostrativa</span> <span style="color:var(--dim);font-size:13px">Selezione di esempio con voci reali del catalogo: nessun dato personale.</span></p><section class="sec" style="padding-top:18px"><div class="sh"><h2>Preferiti</h2><div class="rule"></div></div><div class="feat">%s</div></section><section class="sec"><div class="sh"><h2>Raccolte</h2><div class="rule"></div></div><div class="cols" style="margin-top:0">%s%s</div></section></div>' % (ph('Preferiti e raccolte', 'Le voci che hai salvato e le raccolte che stai costruendo.', 'reliquiario'), fv, col('Spider-Verse', ['id-peter-parker-mcu', 'id-peter-parker-raimi', 'id-peter-parker-garfield', 'id-peter-parker-ynfsm', 'id-peter-b-parker'], 'Raccolta di 5 identità. Le raccolte sono personali e non modificano le schede.'), col('Gemme dell’Infinito', ['art-gemma-del-tempo', 'art-gemma-del-potere', 'art-gemma-dell-anima'], 'Raccolta di artefatti. Una raccolta completata vale +5 XP una sola volta.'))
# ---- Progressione ----
def progressione():
    rw = [('+2', 'dossier esplorato'), ('+15', 'hub completato'), ('+25', 'universo completato'), ('+5', 'primo confronto'), ('+5', 'raccolta'), ('+40', 'distintivo')]
    bd = [('Esploratore', '25 dossier esplorati', 'portrait', 12, 25), ('Archivista', '100 dossier esplorati', 'portrait', 12, 100), ('Cartografo', '10 universi completati', 'universe', 2, 10), ('Cacciatore di varianti', '3 hub completati', 'portrait', 1, 3), ('Custode degli artefatti', '25 artefatti esplorati', 'artifact', 4, 25), ('Storico del Multiverso', '25 eventi esplorati', 'event', 3, 25), ('Maestro del Nexus', '100 relazioni narrative distinte', 'org', 18, 100), ('Custode del Multiverso', '500 dossier esplorati', 'place', 12, 500)]
    b = ''.join('<div class="bdg %s">%s<div style="flex:1"><b>%s</b><small>%s</small><div class="meter"><i style="width:%d%%"></i></div><small>%d / %d</small></div></div>' % ('' if h / n > .1 else 'lock', emblem(k, 54), E(t), E(r), min(100, 100 * h / n), h, n) for t, r, k, h, n in bd)
    return '<div class="wrap">%s<p><span class="demo">Anteprima dimostrativa</span> <span style="color:var(--dim);font-size:13px">Valori di avanzamento di esempio; regole e ricompense reali, invariate.</span></p><div class="cols"><div><div class="panel"><h3>Oggi</h3><div style="display:flex;align-items:baseline;gap:12px"><b style="font:700 54px var(--serif);color:var(--gold2)">12</b><span style="color:var(--dim)">/ 30 XP giornalieri</span></div><div class="meter"><i style="width:40%%"></i></div><p class="note">Il tetto giornaliero è 30 XP: oltre il tetto nulla va perso, l’accredito è differito.</p></div></div><div class="panel"><h3>Ricompense</h3><div class="rw">%s</div><p class="note">Ogni ricompensa vale una sola volta. Relazione Nexus +1 XP, massimo 10 al giorno.</p></div></div><section class="sec"><div class="sh"><h2>Distintivi</h2><div class="rule"></div><small>8 distintivi</small></div><div class="bg8">%s</div></section></div>' % (ph('Progressione', 'Il tuo cammino nell’archivio: esplorazione, ricompense, distintivi.', 'classifica_poteri'), ''.join('<div><b>%s</b><small>%s</small></div>' % x for x in rw), b)
# ---- Sistema asset ----
PILOT = [('portrait', 'Peter Parker (MCU)', 'id-peter-parker-mcu'), ('portrait', 'Tony Stark/Iron Man', 'id-iron-man'), ('portrait', 'Peter Parker (Raimi-Verse)', 'id-peter-parker-raimi'), ('portrait', 'Stephen Strange/Doctor Strange', 'id-stephen-strange'), ('universe', 'Earth-199999 — MCU', 'uni-earth-199999-mcu'), ('universe', 'Earth-96283 — Raimi-Verse', 'uni-earth-96283-raimi-verse'), ('artifact', 'Gemma del Tempo', 'art-gemma-del-tempo'), ('artifact', 'Darkhold', 'art-darkhold'), ('artifact', 'Dieci Anelli', 'art-dieci-anelli'), ('org', 'Avengers', 'org-avengers'), ('org', 'HYDRA', 'org-hydra'), ('place', 'Kamar-Taj', 'luo-kamar-taj'), ('place', 'Avengers Tower', 'luo-avengers-tower'), ('event', 'Il Blip', 'evt-il-blip')]
def asset_system():
    sl = ''.join('<div class="slot">%s<b>%s</b><small>%s</small></div>' % (emblem(k, 78), n, s) for k, n, s in [('portrait', 'Identità', 'ritratto tondo, sigillo'), ('universe', 'Universo', 'lastra + sfera'), ('artifact', 'Artefatto', 'reliquia, gemma'), ('org', 'Organizzazione', 'stendardo'), ('place', 'Luogo', 'arco, soglia'), ('event', 'Evento', 'stella, cronologia')])
    lad = ''.join('<div class="lad">%s<b>%s</b><small>%s</small></div>' % x for x in [('<div class="mono" style="--md:64px;--ms:24px">PP</div>', '1 · Monogramma', 'Oggi, sempre disponibile. Mai bloccante.'), (emblem('universe', 64), '2 · Emblema originale', 'Per universi, artefatti, organizzazioni, luoghi, eventi: segno originale generato dal codice, 0 €.'), ('<div style="width:64px;height:64px;border-radius:50%;border:2px dashed var(--warn);display:grid;place-items:center;color:var(--warn);font:11px var(--sans);text-align:center">candidato</div>', '3 · Candidato', 'Proposta di immagine come soli metadati: non è mai mostrata come definitiva.'), ('<div style="width:64px;height:64px;border-radius:50%%;background:url(%s) center/cover;box-shadow:0 0 0 2px var(--gold)"></div>' % IMG('personaggi'), '4 · Approvata dall’utente', 'Immagine privata scelta dall’utente: IndexedDB, mai nel repository o nel deploy.')])
    pl = ''.join('<div class="pl">%s<div><b>%s</b><br><code>%s</code></div></div>' % (emblem(k, 40), E(n), i) for k, n, i in PILOT)
    return '<div class="wrap">%s<section class="sec" style="padding-top:8px"><div class="sh"><h2>Sei famiglie di segni</h2><div class="rule"></div></div><div class="slots">%s</div></section><section class="sec"><div class="sh"><h2>Scala degli stati</h2><div class="rule"></div></div><div class="ladder">%s</div><p class="note">Ogni scheda mostra il livello più alto disponibile e ripiega sul precedente: nessuna scheda resta senza immagine e nessuna immagine è mostrata come definitiva senza approvazione.</p></section><section class="sec"><div class="sh"><h2>Catalogo pilota</h2><div class="rule"></div><small>14 voci reali · solo metadati</small></div><div class="pilot">%s</div></section></div>' % (ph('Sistema visivo degli asset', 'Come ritratti, universi, artefatti, organizzazioni e luoghi entrano nell’archivio senza produzione massiva.', 'reliquiario'), sl, lad, pl)
# ======== rev.2b: arricchimento (sovrascrive le funzioni precedenti) ========
def ph(t, sub, img, small=True):
    return '<div class="dh ph"><div class="bgi" style="background-image:url(%s)"></div><div class="lbx t"></div><div class="lbx b"></div><div class="wrapph"><p class="kick">TVA Atlas</p><h1>%s</h1><p class="phs">%s</p></div></div>' % (IMG(img), E(t), E(sub))
def constellation(cid, hub_members):
    pts = []; cx, cy = 200, 125
    mem = [m for m in hub_members if m in BY and m != cid]
    s = ['<svg viewBox="0 0 400 250" role="img" aria-label="Costellazione delle varianti di Peter Parker"><defs><radialGradient id="gc"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".4" stop-color="currentColor" stop-opacity=".4"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient></defs><ellipse cx="200" cy="125" rx="150" ry="90" fill="none" stroke="#ddbb82" stroke-opacity=".25" stroke-dasharray="2 5"/>']
    for k, m in enumerate(mem):
        a = 2 * math.pi * k / len(mem) - math.pi / 2 + .3; x, y = cx + 150 * math.cos(a), cy + 90 * math.sin(a)
        s.append('<line x1="200" y1="125" x2="%.1f" y2="%.1f" stroke="#4fd0ff" stroke-opacity=".6" stroke-dasharray="5 4"/>' % (x, y))
        uc = CLS_COL.get(UNI.get(BY[m]['u'], {}).get('c', ''), '#c4a46a'); un = UNI.get(BY[m]['u'], {}).get('n', '').split('—')[-1].strip().replace('Your Friendly Neighborhood Spider-Man-verse', 'YFNSM').replace(' (animato)', '')
        s.append('<g style="color:%s"><circle class="dB-only" cx="%.1f" cy="%.1f" r="30" fill="url(#gc)"/><circle cx="%.1f" cy="%.1f" r="17" fill="#15110f" stroke="%s" stroke-width="2"/><text x="%.1f" y="%.1f" font-family="Crimson Text,serif" font-weight="700" font-size="15" fill="#ecd2a2" text-anchor="middle" dominant-baseline="central">%s</text><text class="lbl" x="%.1f" y="%.1f" text-anchor="middle" style="font-size:11px">%s</text></g>' % (uc, x, y, x, y, uc, x, y, E(mono_(BY[m]['n'])), x, y + 31, E(un[:20])))
    s.append('<g style="color:#f59a23"><circle class="dB-only" cx="200" cy="125" r="44" fill="url(#gc)"/><circle cx="200" cy="125" r="24" fill="#1a110d" stroke="#f59a23" stroke-width="2.6"/><text x="200" y="125" font-family="Crimson Text,serif" font-weight="700" font-size="20" fill="#ffe7b0" text-anchor="middle" dominant-baseline="central">PP</text><text class="lbl key" x="200" y="164" text-anchor="middle" style="font-size:12px">MCU</text></g></svg>')
    return ''.join(s)
_dp_old = dossier_pg
def dossier_pg():
    h = _dp_old(); d = J('atlante2/data/d/009.json')['id-peter-parker-mcu']
    cst = '<div class="panel"><h3>Costellazione delle varianti</h3>%s<p class="note">Le sole controparti dell’hub «%s». Linee tratteggiate = controparte multiversale documentata; nessun legame è dedotto.</p></div>' % (constellation('id-peter-parker-mcu', d['var'][0]['membri']), E(d['var'][0]['n']))
    return h.replace('<div class="panel"><h3>Varianti e incarnazioni</h3>', cst + '<div class="panel"><h3>Elenco delle varianti</h3>')
_ob_old = observatory
_uni_old = dossier_uni
def dossier_uni():
    return _uni_old().replace('>O</div>', '>Opere</div>').replace('<b>10</b>O<', '<b>10</b>Opere<')
def nexus_labels_fix(s): return s
def percorsi():
    p = bfs('id-peter-parker-mcu', 'id-thor'); nodes = [p[0][0]] + [x[1] for x in p]; n = len(nodes)
    sv = ['<svg viewBox="0 0 1200 330" role="img" aria-label="Percorso da Peter Parker (MCU) a Thor"><defs><radialGradient id="gp"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".4" stop-color="currentColor" stop-opacity=".45"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient></defs>']
    xs = [110 + k * (980 / (n - 1)) for k in range(n)]
    sv.append('<g class="dA-only">' + ticks(600, 165, 150, 90, 5, 4, 8, op=.2, num=False) + '</g>')
    for k in range(n - 1):
        col = TC.get(p[k][2], '#ddbb82'); ya = 165 + (22 if k % 2 else -22)
        sv.append('<path d="M%.1f 165 Q%.1f %d %.1f 165" fill="none" stroke="%s" stroke-width="3.4" stroke-opacity=".95"/><path class="dB-only" d="M%.1f 165 Q%.1f %d %.1f 165" fill="none" stroke="%s" stroke-width="12" stroke-opacity=".18"/><text class="lbl key" x="%.1f" y="%d" text-anchor="middle" style="font-size:16px">%s</text>' % (xs[k] + 62, (xs[k] + xs[k + 1]) / 2, 165 - 55, xs[k + 1] - 62, col, xs[k] + 62, (xs[k] + xs[k + 1]) / 2, 165 - 55, xs[k + 1] - 62, col, (xs[k] + xs[k + 1]) / 2, 165 - 78, TL[p[k][2]]))
    for k, nid in enumerate(nodes):
        o = BY[nid]; uc = CLS_COL.get(UNI.get(o['u'], {}).get('c', ''), '#c4a46a')
        sv.append('<g style="color:%s"><circle class="dB-only" cx="%.1f" cy="165" r="110" fill="url(#gp)"/><circle cx="%.1f" cy="165" r="62" fill="#17110e" stroke="%s" stroke-width="3"/><circle cx="%.1f" cy="165" r="71" fill="none" stroke="#ddbb82" stroke-opacity=".5" stroke-dasharray="3 5"/><text x="%.1f" y="165" font-family="Crimson Text,serif" font-weight="700" font-size="44" fill="#ecd2a2" text-anchor="middle" dominant-baseline="central">%s</text><text class="lbl key" x="%.1f" y="278" text-anchor="middle" style="font-size:19px">%s</text><text class="lbl" x="%.1f" y="302" text-anchor="middle" style="font-size:14px">%s</text></g>' % (uc, xs[k], xs[k], uc, xs[k], xs[k], E(mono_(o['n'])), xs[k], E(short(o['n'])), xs[k], E(UNI.get(o['u'], {}).get('n', '').split('—')[-1].strip()[:24])))
    sv.append('</svg>')
    hops = ''.join('<div class="panel hopc"><div style="display:flex;gap:12px;align-items:center">%s<span style="font:italic 22px var(--serif);color:var(--gold)">→</span>%s</div><h3 style="margin-top:10px;font-size:18px">%s → %s</h3><p style="margin:6px 0"><span class="ty" style="background:%s"></span>%s</p>%s</div>' % (mono(BY[a]['n'], ukind(BY[a]['u']), 46, 18), mono(BY[b]['n'], ukind(BY[b]['u']), 46, 18), E(short(BY[a]['n'])), E(short(BY[b]['n'])), TC.get(t, '#ccc'), TL[t], vb(v)) for a, b, t, v in p)
    return '<div class="wrap">%s<div class="mapw" style="margin-bottom:18px"><div class="bgm" style="background-image:url(%s)"></div>%s</div><div class="hopg">%s</div><div class="cols"><div class="panel"><h3>Imposta il percorso</h3><div style="display:grid;gap:10px;grid-template-columns:1fr 1fr"><div class="search" style="margin:0">%s Peter Parker (MCU)</div><div class="search" style="margin:0">%s Thor</div></div><div class="fil" style="margin-top:12px"><span class="chip on">Solo relazioni narrative</span><span class="chip">Includi editoriali</span><span class="chip">Solo fonte consultata</span></div><div class="acts"><span class="btn fill">Trova il percorso</span><span class="btn">Inverti</span><span class="btn">Apri nel Nexus</span></div></div><div class="panel"><h3>Come si legge</h3><p style="color:var(--dim)">Percorso più breve sulle sole relazioni narrative con almeno guida classica: %d passi. Ogni passo mostra tipo di relazione e stato di verifica; nessun passo è dedotto da co-apparizioni.</p></div></div></div>' % (ph('Percorsi', 'Da un’identità all’altra, solo lungo relazioni documentate.', 'cronologie'), IMG('cronologie'), ''.join(sv), hops, ic('search'), ic('search'), len(p))
def bars(rows):
    o = ''
    for lab, a, b in rows:
        m = max(a, b, 1); o += '<div class="brw"><span>%s</span><div class="bc"><i style="width:%.0f%%;background:var(--amb)"></i><b>%s</b></div><div class="bc"><i style="width:%.0f%%;background:var(--cv)"></i><b>%s</b></div></div>' % (lab, 100 * a / m, a, 100 * b / m, b)
    return o
_cf_old = confronto
def confronto():
    h = _cf_old(); A, B = 'uni-earth-199999-mcu', 'uni-earth-96283-raimi-verse'
    bs = '<div class="panel"><h3>A colpo d’occhio</h3><div class="brh"><span></span><b style="color:var(--amb)">MCU</b><b style="color:var(--cv)">Raimi-Verse</b></div>%s<p class="note">Barre in scala sul valore maggiore di ogni riga. Sono conteggi di voci, non misure di importanza.</p></div>' % bars([('Identità collegate', CNT_IDX[A], CNT_IDX[B]), ('Voci archivio esteso', CNT_DB[A], CNT_DB[B]), ('Titoli del Nastro', len(NX['ut'][A]), len(NX['ut'][B]))])
    return h.replace('<div class="cols"><div class="panel"><h3>Confronto dei dati</h3>', '<div class="cols" style="grid-template-columns:1fr">%s</div><div class="cols"><div class="panel"><h3>Confronto dei dati</h3>' % bs, 1)
_cat_old = catalogo
def catalogo():
    h = _cat_old(); cats = [('Identità', 'personaggi', '1.976'), ('Organizzazioni', 'organizzazioni', '573'), ('Artefatti', 'artefatti', '392'), ('Luoghi', 'luoghi', '395'), ('Eventi', 'eventi', '77'), ('Attori', 'attori', '979'), ('Specie', 'specie_civilta', '29'), ('Cosmici', 'entita_cosmiche', '22')]
    cs = '<div class="cats" style="margin-bottom:22px">%s</div>' % ''.join('<div class="cat" style="aspect-ratio:4/5"><div class="im" style="background-image:url(%s)"></div><div><b>%s</b><small>%s voci</small></div></div>' % (IMG(i), n, c) for n, i, c in cats)
    return h.replace('<div class="search" style="max-width:none;margin-top:0">', cs + '<div class="search" style="max-width:none;margin-top:0">', 1)
_pf_old = preferiti
def preferiti():
    h = _pf_old()
    def cc(t, img, ids, note):
        stack = ''.join('<div style="margin-left:-14px">%s</div>' % mono(BY[i]['n'], ukind(BY[i]['u']), 54, 20) for i in ids if i in BY)
        return '<div class="card colc" style="min-height:230px"><div class="im" style="background-image:url(%s)"></div><div class="tx" style="width:100%%"><div style="display:flex;padding-left:14px;margin-bottom:12px">%s</div><h3>%s</h3><p>%s</p></div></div>' % (IMG(img), stack, t, note)
    cols = '<div class="portals" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">%s%s%s</div>' % (cc('Spider-Verse', 'personaggi', ['id-peter-parker-mcu', 'id-peter-parker-raimi', 'id-peter-parker-garfield', 'id-peter-parker-ynfsm', 'id-peter-b-parker'], '5 identità · raccolta personale'), cc('Gemme dell’Infinito', 'reliquiario', [], '3 artefatti · +5 XP al completamento'), cc('Da leggere', 'cronologie', ['id-nick-fury', 'id-stephen-strange'], '2 identità · raccolta personale'))
    return h.replace('<div class="cols" style="margin-top:0">', '<div class="cols" style="margin-top:0;display:none">', 1).replace('</section></div>', cols + '</section></div>', 1) if False else h.replace('<section class="sec"><div class="sh"><h2>Raccolte</h2><div class="rule"></div></div><div class="cols" style="margin-top:0">', '<section class="sec"><div class="sh"><h2>Raccolte</h2><div class="rule"></div></div>' + cols + '<div class="cols" style="margin-top:18px;display:none">', 1)
_pr_old = progressione
def progressione():
    h = _pr_old()
    nxt = '<div class="card big" style="min-height:260px;margin-bottom:18px"><div class="im" style="background-image:url(%s)"></div><div class="tx" style="max-width:640px"><p class="kick">Prossimo traguardo</p><h3 style="font-size:clamp(26px,3vw,40px)">Esploratore</h3><p style="font-size:15px">25 dossier esplorati · 12 / 25</p><div class="meter" style="background:rgba(255,255,255,.18)"><i style="width:48%%"></i></div></div></div>' % IMG('classifica_poteri')
    return h.replace('<div class="cols"><div><div class="panel"><h3>Oggi</h3>', nxt + '<div class="cols"><div><div class="panel"><h3>Oggi</h3>', 1)

SCREENS = [('01_home', 'Home Atlante', home), ('02_osservatorio', 'Osservatorio con universo selezionato', observatory), ('03_dossier_personaggio', 'Dossier personaggio (Peter Parker)', dossier_pg), ('04_dossier_universo', 'Dossier universo', dossier_uni), ('05_nexus', 'TVA Nexus', nexus), ('06_percorsi', 'Percorsi', percorsi), ('07_confronto', 'Confronto', confronto), ('08_catalogo', 'Catalogo e ricerca', catalogo), ('09_preferiti', 'Preferiti e raccolte', preferiti), ('10_progressione', 'Progressione', progressione), ('11_sistema_asset', 'Sistema asset e catalogo pilota', asset_system)]
PV = """<div class="pv"><span style="color:#aaa;padding:6px">Direzione</span><button data-k="dir" data-v="A">A · Archivio celeste</button><button data-k="dir" data-v="B">B · Osservatorio cinematografico</button><span style="color:#aaa;padding:6px">Tema</span><button data-k="theme" data-v="dark">scuro</button><button data-k="theme" data-v="light">chiaro</button><span style="color:#aaa;padding:6px">Animazioni</span><button data-k="anim" data-v="on">sì</button><button data-k="anim" data-v="off">no</button></div><script>(function(){var h=document.documentElement;function s(k,v){h.setAttribute('data-'+k,v);document.querySelectorAll('.pv [data-k='+k+']').forEach(function(b){b.classList.toggle('on',b.dataset.v===v)});}document.querySelectorAll('.pv button').forEach(function(b){b.onclick=function(){s(b.dataset.k,b.dataset.v)}});s('dir',h.dataset.dir||'A');s('theme',h.dataset.theme||'dark');s('anim',h.dataset.anim||'on');})()</script>"""
def page(name, title, fn):
    body = fn()
    return '<!doctype html><html lang="it" data-dir="A" data-theme="dark" data-anim="on"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%s — Consegna D rev.2</title><style>%s</style></head><body><div class="app">%s%s<div class="wrap foot">Anteprima Consegna D rev.2 · dati reali del catalogo · asset grafici già presenti nel repository · non è l’app</div></div>%s</body></html>' % (E(title), CSS, bar('TVA Atlas'), body, PV)
if __name__ == '__main__':
    for n, t, f in SCREENS:
        open(os.path.join(OUT, n + '.html'), 'w', encoding='utf-8').write(page(n, t, f))
    li = ''.join('<li><a href="%s.html">%s</a></li>' % (n, E(t)) for n, t, f in SCREENS)
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write('<!doctype html><meta charset=utf-8><title>Consegna D rev.2 - anteprime</title><body style="font:16px system-ui;background:#0b0b0f;color:#eceae5;padding:30px"><h1>Consegna D rev.2 — anteprime interattive</h1><p>Ogni pagina ha i comandi in basso a destra: direzione A/B, tema, animazioni. Dati reali, asset già nel repository, nessun runtime modificato.</p><ol>%s</ol></body>' % li)
    print('html', len(SCREENS))
