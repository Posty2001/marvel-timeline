#!/usr/bin/env python3
"""Consegna D rev.3 — revisione grafica mirata (identità ibrida A+B). Solo documentazione: nessuna modifica al runtime.
Dati reali (atlante2/data), asset già nel repository. Riusa gli helper di consegna-d2."""
import os, sys, math, html, collections
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'consegna-d2'))
import build as B
from data_real import *
E = html.escape; IMG = B.IMG; mono = B.mono; ic = B.ic; ticks = B.ticks; emblem = B.emblem; vb = B.vb
OUT = os.path.join(HERE, 'html'); os.makedirs(OUT, exist_ok=True); os.makedirs(os.path.join(HERE, 'shots'), exist_ok=True)
CSS = B.CSS + open(os.path.join(HERE, 'style3.css'), encoding='utf-8').read()
CLS_COL = B.CLS_COL; TC = B.TC
def unm(u): return UNI.get(u, {}).get('n', '').split('—')[-1].strip()

# ---------------- 1. HOME ibrida ----------------
def home():
    h = B.home(); cut = h.index('<section class="sec">'); head = h[:cut]
    c = lambda *a, **k: B.card(*a, **k)
    portals = '<div class="portals cine">%s%s%s%s%s</div>' % (
        c('multiverso', 'Osservatorio del Multiverso', '79 nodi in un planetario interattivo: universi, luoghi e raggruppamenti', 'big', '<span class="vb v2 badge">Planetario vivo</span>'),
        c('relazioni', 'TVA Nexus', 'Relazioni narrative documentate', 'sm'), c('cronologie', 'Percorsi', 'Da un’identità all’altra', 'sm'),
        c('reliquiario', 'Preferiti e raccolte', 'Le tue voci salvate', 'sm'), c('classifica_poteri', 'Progressione', 'Esplorazione e distintivi', 'sm'))
    cats = [('Identità e varianti', 'personaggi', '1.976', 'portrait'), ('Organizzazioni', 'organizzazioni', '573', 'org'), ('Artefatti e armi', 'artefatti', '392', 'artifact'), ('Luoghi', 'luoghi', '395', 'place'), ('Eventi e battaglie', 'eventi', '77', 'event'), ('Attori', 'attori', '979', 'portrait'), ('Specie e civiltà', 'specie_civilta', '29', 'universe'), ('Entità cosmiche', 'entita_cosmiche', '22', 'universe')]
    arch = ''.join('<div class="cat arch"><div class="im" style="background-image:url(%s)"></div><span class="ey">%s</span><div><b>%s</b><small>%s voci</small></div></div>' % (IMG(i), emblem(k, 34), E(n), cnt) for n, i, cnt, k in cats)
    top = sorted([v for v in IX['voci'] if v['k'] == 'i'], key=lambda v: -v['a'])[:6]
    feat = ''.join('<div class="fc">%s<b>%s</b><small>%s · %d apparizioni</small></div>' % (mono(v['n'], B.ukind(v['u']), 64, 24), E(short(v['n'])), E(unm(v['u'])), v['a']) for v in top)
    return head + '''<section class="sec"><div class="sh"><h2>I portali dell’archivio</h2><div class="rule"></div></div>%s</section>
<section class="sec"><div class="sh"><h2>L’archivio per categorie</h2><div class="rule"></div><small>conteggi canonici per categoria</small></div><div class="cats arch">%s</div></section>
<section class="sec"><div class="sh"><h2>Dossier in evidenza</h2><div class="rule"></div><small>le identità con più apparizioni</small></div><div class="feat">%s</div></section></div>''' % (portals, arch, feat)

# ---------------- 2. OSSERVATORIO planetario ----------------
RINGS = {'Continuità principale': 0, 'Diramazione / universo alternativo': 150, 'Universo autonomo': 250, 'Raggruppamento editoriale': 340, 'Luogo narrativo': 340, 'Luogo narrativo (non un universo)': 340, 'Universo documentato da fonte singola': 435}
def positions():
    grp = collections.defaultdict(list)
    for u in UNI.values(): grp[RINGS[u['c']]].append(u)
    pos = {}
    for R, arr in grp.items():
        arr.sort(key=lambda u: (u['c'], u['n']))
        for k, u in enumerate(arr):
            a = 2 * math.pi * (k + (.5 if R == 250 else 0)) / max(1, len(arr)) - math.pi / 2 + R / 700
            pos[u['id']] = (500 + R * math.cos(a), 500 + R * math.sin(a))
    return pos
def shade(c, f):
    c = c.lstrip('#'); r, g, b = (int(c[i:i + 2], 16) for i in (0, 2, 4)); return '#%02x%02x%02x' % tuple(max(0, min(255, int(x * f))) for x in (r, g, b))
def planet(sel, focus_labels=(), vb_='0 0 1000 1000'):
    pos = positions()
    s = ['<svg viewBox="%s" role="img" aria-label="Planetario del Multiverso: 79 nodi"><defs><filter id="bl"><feGaussianBlur stdDeviation="6"/></filter><radialGradient id="plate"><stop offset="0" stop-color="#15121a"/><stop offset="1" stop-color="#05050a"/></radialGradient>' % vb_]
    for k, col in set(CLS_COL.items()):
        gid = 'sp' + str(abs(hash(col)) % 9999)
        s.append('<radialGradient id="%s" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="%s"/><stop offset=".5" stop-color="%s"/><stop offset="1" stop-color="%s"/></radialGradient>' % (gid, shade(col, 1.45), col, shade(col, .32)))
    s.append('</defs><circle cx="500" cy="500" r="486" fill="url(#plate)"/>')
    s.append(ticks(500, 500, 478, 180, 10, 5, 11, op=.5, fs=10) + '<circle cx="500" cy="500" r="478" fill="none" stroke="#ddbb82" stroke-opacity=".5"/>')
    for r in (150, 250, 340, 435):
        s.append('<ellipse cx="500" cy="500" rx="%d" ry="%d" fill="none" stroke="#c9a15a" stroke-opacity=".26" stroke-width="1.5"/><ellipse cx="500" cy="500" rx="%d" ry="%d" fill="none" stroke="#f0c878" stroke-opacity=".07" stroke-width="10" filter="url(#bl)"/>' % (r, r, r, r))
    for a, b in CTR:
        ua, ub = BY[a]['u'], BY[b]['u']
        if ua in pos and ub in pos and ua != ub:
            (x1, y1), (x2, y2) = pos[ua], pos[ub]; mx, my = (x1 + x2) / 2 * .55 + 225, (y1 + y2) / 2 * .55 + 225
            s.append('<path d="M%.1f %.1f Q%.1f %.1f %.1f %.1f" fill="none" stroke="#4fd0ff" stroke-opacity=".8" stroke-width="2" stroke-dasharray="7 4"/>' % (x1, y1, mx, my, x2, y2))
    for u in UNI.values():
        x, y = pos[u['id']]; col = CLS_COL[u['c']]; gid = 'sp' + str(abs(hash(col)) % 9999)
        n = CNT_IDX[u['id']] + CNT_DB[u['id']] / 8.0; r = 28 if u['id'] == sel else min(15, 6 + 1.4 * math.sqrt(n))
        halo = '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s" opacity=".16" filter="url(#bl)"/>' % (x, y, r * 2.1, col)
        sph = '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="url(#%s)"/><ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="#fff" opacity=".28"/>' % (x, y, r, gid, x - r * .3, y - r * .38, r * .38, r * .22)
        isl = '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="none" stroke="#fff1cf" stroke-width="2.4"/><circle cx="%.1f" cy="%.1f" r="%.1f" fill="none" stroke="#ddbb82" stroke-opacity=".75" stroke-dasharray="3 4"/>' % (x, y, r + 9, x, y, r + 19) if u['id'] == sel else ''
        s.append(halo + sph + isl)
        if u['id'] == sel or u['id'] in focus_labels:
            nm = u['n'].split('—')[-1].strip(); ax = 'middle'
            tx = x; ty = y - r - 26 if u['id'] == sel else y - r - 12
            s.append('<text class="lbl key" x="%.1f" y="%.1f" text-anchor="%s">%s</text>' % (tx, ty, ax, E(nm)))
    s.append('</svg>'); return ''.join(s)
def filters():
    cnt = collections.Counter(u['c'] for u in UNI.values())
    rows = [('Continuità principale', 'Continuità principale'), ('Diramazione / universo alternativo', 'Diramazioni'), ('Universo autonomo', 'Universi autonomi'), ('Universo documentato da fonte singola', 'Fonte singola'), ('Raggruppamento editoriale', 'Raggruppamenti editoriali')]
    f = ''.join('<span class="chip on"><i style="background:%s"></i>%s · %d</span>' % (CLS_COL[k], lab, cnt[k]) for k, lab in rows)
    f += '<span class="chip on"><i style="background:%s"></i>Luoghi narrativi · %d</span>' % (CLS_COL['Luogo narrativo'], cnt['Luogo narrativo'] + cnt['Luogo narrativo (non un universo)'])
    return f
def observatory():
    sel = UNI['uni-earth-199999-mcu']; ut = NX['ut'].get('uni-earth-199999-mcu', [])
    tb = '<div class="tb"><div class="sr">%s Cerca un universo, un luogo o un personaggio…</div><div class="bt"><span>+</span><span>−</span><span>Centra</span><span>Etichette: auto</span><span>⛶ Schermo intero</span></div></div><div class="tb"><div class="fl">%s<span class="chip on"><i style="background:#4fd0ff"></i>Controparti · %d coppie</span></div></div>' % (ic('search'), filters(), len({tuple(sorted((BY[a]['u'], BY[b]['u']))) for a, b in CTR if BY[a]['u'] != BY[b]['u']}))
    side = '''<aside class="panel"><p class="kick">Nodo selezionato · Universo</p><h3 style="font-size:28px;margin:6px 0">%s</h3><div class="chips" style="display:flex;gap:8px;flex-wrap:wrap"><span class="chip on">%s</span><span class="vb v2">Classificazione verificata</span></div><p style="margin-top:12px;color:var(--dim)">%s</p>
<div class="stat3" style="margin-top:14px"><div><b>%d</b><small>schede curate</small></div><div><b>%d</b><small>voci dell’archivio esteso</small></div><div><b>%d</b><small>titoli del Nastro</small></div></div>
<div class="acts"><span class="btn fill">Apri il dossier</span><span class="btn">Confronta</span><span class="btn">Vedi nel Nexus</span></div>
<p class="note">Distanza e orbita non indicano parentela né gerarchia: l’orbita è la classificazione del nodo. La dimensione cresce con il numero di voci collegate. Vedi «Classificazioni e conteggi».</p></aside>''' % (E(sel['n']), E(sel['c']), E(sel['nt']), CNT_IDX[sel['id']], CNT_DB[sel['id']], len(ut))
    mp = '<div class="pl3"><div class="bgm" style="background-image:url(%s)"></div>%s<div class="zm">Zoom 100%% · trascina per spostare · pizzica per ingrandire</div></div>' % (IMG('multiverso'), planet(sel['id'], ('uni-earth-96283-raimi-verse', 'uni-earth-120703-garfield-verse')))
    return '<div class="wrap obs">%s%s<div class="mapgrid"><div>%s</div>%s</div></div>' % (B.ph('Osservatorio del Multiverso', 'Planetario interattivo: 79 nodi classificati. Tocca una sfera per aprire il suo pannello.', 'universi'), tb, mp, side)
def observatory_fs():
    sel = UNI['uni-earth-96283-raimi-verse']
    mp = '<div class="pl3 fs" style="margin-top:0"><div class="bgm" style="background-image:url(%s)"></div>%s</div>' % (IMG('multiverso'), planet(sel['id'], ('uni-earth-199999-mcu', 'uni-earth-120703-garfield-verse'), '120 40 760 920'))
    cnt = collections.Counter(u['c'] for u in UNI.values())
    return '''<div class="wrap" style="position:relative;padding-bottom:0"><div style="position:relative">%s
<div class="fsp" style="left:14px;top:14px;width:min(330px,calc(100%% - 28px))"><div class="sr" style="display:flex;gap:8px;align-items:center;color:var(--dim);font-size:14px">%s Cerca nel planetario…</div><div class="fl" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">%s</div></div>
<div class="fsp" style="right:14px;top:14px;width:min(300px,calc(100%% - 28px))"><p class="kick">Selezionato</p><h3 style="font-size:20px;margin:4px 0">%s</h3><span class="chip on">%s</span><p style="font-size:12.5px;color:var(--dim);margin-top:8px">Controparti documentate: Garfield-Verse, MCU, Tobey-Verse. Nessun altro legame è dedotto.</p><div class="acts"><span class="btn fill">Dossier</span><span class="btn">Esci ⛶</span></div></div></div></div>''' % (mp, ic('search'), filters(), E(sel['n']), E(sel['c']))

# ---------------- 3. DOSSIER ----------------
def dossier():
    cid = 'id-peter-parker-mcu'; d = J('atlante2/data/d/009.json')[cid]; sec = d['sec']
    rel = best_rel(cid); rk = {'n': 0, 'c': 1, 'e': 2}
    rows = sorted(rel.values(), key=lambda r: (rk[r['cl']], -r['v'], nm(r['o'])))
    def rr(r):
        o = BY[r['o']]; lab = 'Associazione editoriale (non narrativa)' if r['cl'] == 'e' else TL[r['t']] + (' · ' + r['q'] if r['q'] and r['q'].lower() != TL[r['t']].lower() else '')
        return '<div class="rr">%s<div class="n"><b>%s</b><small><span class="ty" style="background:%s"></span>%s</small></div>%s</div>' % (mono(o['n'], B.ukind(o['u']), 40, 16), E(short(o['n']) + ((' · ' + unm(o['u'])) if r['t'] == 'controparte' else '')), TC.get(r['t'], '#b9b09a'), E(lab), vb(r['v']) if r['cl'] != 'e' else '<span class="chip">editoriale</span>')
    hub = d['var'][0]; unres = [m for m in hub['membri'] if m not in BY]
    mem = ''.join('<span class="chip">%s <small>· %s</small></span>' % (E(BY[m]['n']), E(unm(BY[m]['u']))) for m in hub['membri'] if m in BY)
    posters = ''.join('<div class="pst"><span class="n">N°%s</span><span class="emb">%s</span><b>%s</b></div>' % (a, emblem('event', 46), E(t)) for a, t in d['app'])
    storia = sec['storia'][0]['t'][0]; poteri = sec['poteri'][0]['t'][0]; alias = sec['identita'][0]['t'][0]
    head = '''<section class="dh cine"><div class="lbt"></div><div class="bgi" style="background-image:url(%s)"></div><div class="in3"><div class="row"><div class="seal"><svg viewBox="0 0 200 200">%s<circle cx="100" cy="100" r="97" fill="none" stroke="#ddbb82" stroke-opacity=".6"/></svg><div class="core">PP</div></div>
<div style="flex:1;min-width:260px"><p class="kick">Identità · Variante Terra-199999</p><h1>Peter Parker (MCU)</h1><div class="chips"><span class="chip on">Terra-199999 · MCU</span><span class="chip">Continuità principale</span><span class="chip">Interprete: Tom Holland</span><span class="vb v2">Scheda verificata</span><span class="chip dash">Ritratto privato non ancora aggiunto</span></div>
<div class="acts"><span class="btn">%s Preferito</span><span class="btn">Raccolte</span><span class="btn fill">TVA Nexus</span><span class="btn">Percorso da qui</span><span class="btn bx">Chiedi a Miss Minutes</span></div></div></div>
<div class="film" aria-label="Apparizioni nel Nastro">%s</div><p class="note" style="margin-top:-8px;padding-bottom:14px">Locandine: le carica l’app da TMDB (non raggiungibile in questa anteprima); in assenza resta il segnaposto qui sopra.</p></div></section>''' % (IMG('personaggi'), ticks(100, 100, 97, 60, 5, 4, 8, num=False), ic('star', 16), posters)
    sw = '<div class="sw"><span class="on">Questa Variante (MCU)</span><span class="ed">Storia editoriale del personaggio</span><span>Tutte le varianti</span><span>Relazioni</span><span>Fonti</span></div>'
    anomalies = ['L’elenco «Alias e nomi» riunisce tre interpreti/continuità (Holland, Maguire, Garfield) nella scheda MCU: andrebbe separato per Variante.', 'Il testo «Nei fumetti» (Amazing Fantasy #15, 1962) è storia editoriale generale ma compare come storia della Variante MCU.', 'Il gruppo di varianti contiene %d riferimento/i a segmenti Terra-616 senza scheda propria (ID grezzo).' % len(unres), 'Equipaggiamento: nessun dato nella scheda attuale; resta uno stato vuoto dichiarato, non un testo inventato.']
    body = '''<div class="wrap">%s<div class="mas">
<div class="panel"><h3>Identità e biografia della Variante</h3><dl class="kv"><dt>Universo</dt><dd>Earth-199999 · MCU</dd><dt>Interprete</dt><dd>Tom Holland</dd><dt>Prima apparizione</dt><dd>N°067 · Captain America: Civil War</dd><dt>Alias</dt><dd>%s</dd></dl></div>
<div class="panel"><h3>Abilità e capacità</h3><p>%s</p></div>
<div class="panel"><h3>Equipaggiamento</h3><div class="sl">%s<span>Nessun dato nella scheda: non ancora documentato. Quando disponibile compare come elenco di oggetti collegati agli artefatti dell’Atlante.</span></div></div>
<div class="panel"><div class="ban ed"><b>Storia editoriale</b><span>Vale per il personaggio in generale, non per questa Variante.</span></div><p>%s</p></div>
<div class="panel"><h3>Fonti e verifica</h3><div class="ban ok"><b>Fonte consultata</b><span>Livello verificato: guida di identità + schede del registro.</span></div><p style="font-size:13px;color:var(--dim)">%s</p></div>
<div class="panel"><h3>Relazioni</h3><div class="rl">%s</div><p class="note">%d narrative, %d controparti, %d associazioni editoriali. Le associazioni editoriali e le co-apparizioni non sono relazioni narrative.</p></div>
<div class="panel"><h3>Varianti e incarnazioni</h3>%s<p style="color:var(--dim);font-size:13px;margin:10px 0">Hub «%s»: continuità distinte, mai unificate.</p><div style="display:flex;gap:8px;flex-wrap:wrap">%s</div></div>
<div class="panel"><h3>Controllo dei dati</h3><div class="ban"><b>%d segnalazioni</b><span>Solo segnalazioni: nessuna riscrittura automatica dei dati.</span></div><ul class="an">%s</ul></div>
</div></div>''' % (sw, E(alias), E(poteri), ic('star', 22), E(storia), E('; '.join(d['fonti'])), ''.join(rr(r) for r in rows[:9]), sum(r['cl'] == 'n' for r in rows), sum(r['cl'] == 'c' for r in rows), sum(r['cl'] == 'e' for r in rows), B.constellation(cid, hub['membri']), E(hub['n']), mem, len(anomalies), ''.join('<li>%s</li>' % E(a) for a in anomalies))
    return head + body

# ---------------- 4. NEXUS ----------------
def nexus():
    cid = 'id-peter-parker-mcu'; rel = best_rel(cid)
    ns = sorted([r for r in rel.values() if r['cl'] == 'n'], key=lambda r: (-r['v'], r['o'])); cs = [r for r in rel.values() if r['cl'] == 'c']; es = [r for r in rel.values() if r['cl'] == 'e']
    items = ns + cs; cx, cy = 500, 430
    s = ['<svg viewBox="0 0 1000 860" role="img" aria-label="TVA Nexus di Peter Parker (MCU)"><defs><radialGradient id="gl3"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".4" stop-color="currentColor" stop-opacity=".35"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient></defs>']
    s.append(ticks(cx, cy, 405, 180, 10, 5, 10, op=.28, num=False) + '<circle cx="500" cy="430" r="290" fill="none" stroke="#ddbb82" stroke-opacity=".22" stroke-dasharray="2 5"/>')
    N = len(items); pts = []
    for k, r in enumerate(items):
        a = 2 * math.pi * k / N - math.pi / 2 + .2; x, y = cx + 290 * math.cos(a), cy + 290 * math.sin(a) * .98; col = TC.get(r['t'], '#b9b09a'); pts.append((r, x, y, col))
        dash = '10 6' if r['cl'] == 'c' else '0'; w = 4 if r['v'] == 2 else (3 if r['v'] == 1 else 2)
        s.append('<line x1="%d" y1="%d" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="%d" stroke-opacity=".95" stroke-dasharray="%s"/>' % (cx, cy, x, y, col, w, dash))
        mx, my = (cx + x) / 2, (cy + y) / 2
        s.append('<g><rect x="%.1f" y="%.1f" width="%d" height="20" rx="10" fill="#0b0b0f" stroke="%s" stroke-opacity=".7"/><text x="%.1f" y="%.1f" text-anchor="middle" dominant-baseline="central" font-size="11" fill="%s" style="font-family:Inter,sans-serif;paint-order:normal;stroke:none">%s</text></g>' % (mx - 46, my - 10, 92, col, mx, my, col, E({'controparte':'Controparte','partner':'Sentimentale'}.get(r['t'], TL[r['t']]))))
    for r, x, y, col in pts:
        o = BY[r['o']]; uc = CLS_COL.get(UNI.get(o['u'], {}).get('c', ''), '#c4a46a')
        nmx = short(o['n']); un = unm(o['u']).replace('-Verse', '').replace('-verse', '')
        lab = nmx if not nmx.startswith('Peter Parker') else 'Peter Parker'
        s.append('<g style="color:%s"><circle cx="%.1f" cy="%.1f" r="70" fill="url(#gl3)"/><circle cx="%.1f" cy="%.1f" r="42" fill="#15110f" stroke="%s" stroke-width="3"/><circle cx="%.1f" cy="%.1f" r="35" fill="none" stroke="#ddbb82" stroke-opacity=".5" stroke-dasharray="3 4"/><text x="%.1f" y="%.1f" font-family="Crimson Text,serif" font-weight="700" font-size="30" fill="#ecd2a2" text-anchor="middle" dominant-baseline="central">%s</text><text class="lbl key" x="%.1f" y="%.1f" text-anchor="middle">%s</text><text class="lbl" x="%.1f" y="%.1f" text-anchor="middle">%s</text></g>' % (col, x, y, x, y, uc, x, y, x, y, E(mono_(o['n'])), x, y + 64, E(lab[:20]), x, y + 82, E(un[:18])))
    s.append('<circle cx="500" cy="430" r="120" fill="url(#gl3)" style="color:#f59a23"/><circle cx="500" cy="430" r="62" fill="#1a110d" stroke="#f59a23" stroke-width="4"/><circle cx="500" cy="430" r="74" fill="none" stroke="#ddbb82" stroke-opacity=".6" stroke-dasharray="3 5"/><text x="500" y="430" font-family="Crimson Text,serif" font-weight="700" font-size="44" fill="#ffe7b0" text-anchor="middle" dominant-baseline="central">PP</text><rect x="420" y="506" width="160" height="26" rx="13" fill="#0b0b0f" stroke="#f59a23" stroke-opacity=".6"/><text class="lbl key" x="500" y="519" text-anchor="middle" dominant-baseline="central" style="stroke:none">Peter Parker (MCU)</text></svg>')
    used = [('mentorato', 'Mentorato'), ('amicizia', 'Amicizia'), ('alleanza', 'Alleanza'), ('rivalita', 'Rivalità'), ('partner', 'Relazione sentimentale')]
    leg = ''.join('<div class="mini"><i style="background:%s"></i>%s <small style="color:var(--faint)">linea piena</small></div>' % (TC[k], v) for k, v in used) + '<div class="mini"><i style="background:%s"></i>Controparte multiversale <small style="color:var(--faint)">linea tratteggiata</small></div>' % TC['controparte']
    iron = [r for r in rel.values() if r['o'] == 'id-iron-man'][0]
    side = '''<aside class="panel"><p class="kick">Relazione selezionata</p><div style="display:flex;gap:14px;align-items:center;margin:10px 0">%s<span style="font:italic 24px var(--serif);color:var(--gold)">·</span>%s</div><h3 style="font-size:24px">Peter Parker e Tony Stark/Iron Man</h3><p style="margin:8px 0"><span class="ty" style="background:%s"></span>%s</p>%s<p class="note">Relazione narrativa documentata. Spessore della linea = livello di verifica (v2 più spessa).</p><div class="acts"><span class="btn fill">Apri il dossier</span><span class="btn">Percorso da qui</span></div>
<h4 style="margin:18px 0 6px;font-size:16px;color:var(--gold2)">Legenda</h4>%s
<div class="ban" style="margin-top:12px"><b>%d nascoste</b><span>Associazioni editoriali: non sono relazioni narrative. Si mostrano solo se le attivi, in stile puntinato e con etichetta «editoriale».</span></div>
<div class="sl" style="margin-top:10px">%s<span>I nodi mostreranno il ritratto approvato dall’utente quando esiste; altrimenti monogramma.</span></div></aside>''' % (mono('Peter Parker', 'mcu', 56, 22), mono('Iron Man', 'mcu', 56, 22), TC['mentorato'], TL['mentorato'], vb(iron['v']), leg, len(es), emblem('portrait', 34))
    return '<div class="wrap">%s<div class="tb"><div class="sr">%s Cerca un’identità nel Nexus…</div><div class="bt"><span>+</span><span>−</span><span>Centra</span><span>Mostra editoriali: no</span></div></div><div class="mapgrid"><div class="pl3"><div class="bgm" style="background-image:url(%s)"></div>%s</div>%s</div></div>' % (B.ph('TVA Nexus', 'La rete delle relazioni narrative documentate di un’identità.', 'relazioni'), ic('search'), IMG('relazioni'), ''.join(s), side)
mono_ = B.mono_

# ---------------- 5. GUIDA classificazioni e conteggi ----------------
def guida():
    cnt = collections.Counter(u['c'] for u in UNI.values()); nl = cnt['Luogo narrativo'] + cnt['Luogo narrativo (non un universo)']
    spec = [('Continuità principale', 'Continuità principale', 'La realtà di riferimento dell’app (Earth-199999, MCU). Una sola.', 1), ('Diramazione / universo alternativo', 'Diramazioni e universi alternativi', 'Realtà collegate alla principale da una controparte multiversale documentata.', cnt['Diramazione / universo alternativo']), ('Universo autonomo', 'Universi autonomi', 'Realtà con continuità propria, senza legame di diramazione documentato.', cnt['Universo autonomo']), ('Universo documentato da fonte singola', 'Universi da fonte singola', 'Presenti in una sola fonte secondaria: dichiarati non verificati, senza XP né completamenti.', cnt['Universo documentato da fonte singola']), ('Raggruppamento editoriale', 'Raggruppamenti editoriali', 'Insiemi creati dall’app per organizzare le schede. Non sono realtà narrative.', cnt['Raggruppamento editoriale']), ('Luogo narrativo', 'Luoghi narrativi', 'Luoghi o dimensioni che compaiono nella mappa ma non sono universi.', nl)]
    tb = ''.join('<tr><td><i style="background:%s"></i><b>%s</b></td><td>%s</td><td style="text-align:right"><b>%d</b></td></tr>' % (CLS_COL[k], E(lab), E(desc), n) for k, lab, desc, n in spec)
    tot = sum(s[3] for s in spec)
    eq = [('2.171', 'voci «identità» nel totale mostrato in Home: 1.976 identità + 171 varianti documentate da fonte singola + 24 voci cosmiche/affini (somma registrata nel censimento; la scomposizione dei 24 va ricontrollata)'), ('1.976', 'identità del canone esteso (livelli A, B, C), esclusi varianti, hub e mantelli'), ('%d' % len(IX['voci']), 'schede della scheda curata dell’Atlante classico (identità, varianti, copie, hub, mantelli e voci di altro tipo)'), ('6.801', 'voci canoniche totali: personaggi, organizzazioni, artefatti, luoghi, eventi, attori, opere, specie…'), ('79', 'nodi della mappa: 60 tra universi e raggruppamenti, 19 luoghi'), ('77', 'voci di categoria «universo» nel canone: differisce dai 79 nodi e va riconciliata prima dell’implementazione')]
    eqh = ''.join('<div><b>%s</b><small>%s</small></div>' % (a, E(b)) for a, b in eq)
    return '''<div class="wrap">%s<section class="sec"><div class="sh"><h2>Che cosa rappresenta ogni nodo della mappa</h2><div class="rule"></div></div><div class="panel"><table class="tbl"><tr><th>Classe</th><th>Significato nell’app</th><th style="text-align:right">Nodi</th></tr>%s<tr><td></td><td><b>Totale nodi</b></td><td style="text-align:right"><b>%d</b></td></tr></table></div></section>
<section class="sec"><div class="sh"><h2>Perché i conteggi sono diversi</h2><div class="rule"></div></div><div class="eq">%s</div><p class="note" style="margin-top:12px">Ogni conteggio risponde a una domanda diversa. Nelle schermate finali ogni numero avrà l’etichetta di ciò che conta e un «?» che rimanda a questa guida. Nessun dato viene riscritto: le discrepanze sono segnalate.</p></section></div>''' % (B.ph('Classificazioni e conteggi', 'Universi, luoghi, raggruppamenti editoriali e perché i numeri non coincidono.', 'multiverso'), tb, tot, eqh)

# ---------------- 6. SISTEMA ASSET trasversale ----------------
def assets():
    sizes = ''.join('<div style="text-align:center">%s<small style="display:block;margin-top:6px;color:var(--dim)">%dpx</small></div>' % (mono('Peter Parker', 'mcu', s, max(12, s // 3)), s) for s in (28, 40, 56, 88, 140))
    ctx = [('Atlante · Dossier e Nexus', 'Ritratto grande nel dossier, nodo nel Nexus, miniatura nel catalogo.', mono('Peter Parker', 'mcu', 72, 26)),
           ('Atelier (Tessera)', 'Emblemi e distintivi per le vetrine; i ritratti di personaggi restano separati dagli emblemi della Tessera.', emblem('portrait', 72)),
           ('Friends', 'Solo identità della Tessera già condivisa: avatar ed emblema. Nessun ritratto privato inviato al cloud.', '<div style="display:flex;gap:10px">%s%s</div>' % (mono('Peter Parker', 'mcu', 56, 20), emblem('universe', 56))),
           ('Miss Minutes', 'Chip da 28 px accanto ai nomi citati, monogramma o emblema; mai immagini inviate al servizio AI.', '<div class="mm">%s<span>Peter Parker è collegato a Iron Man tramite mentorato.</span></div>' % mono('Peter Parker', 'mcu', 28, 12)),
           ('Arcade (Who Am I?, Draft)', 'Segno neutro durante il gioco; ritratto solo a risposta svelata, per non anticipare la soluzione.', '<div style="display:flex;gap:10px">%s%s</div>' % (emblem('portrait', 56), mono('Peter Parker', 'mcu', 56, 20)))]
    cx = ''.join('<div class="c"><h4>%s</h4>%s<small>%s</small></div>' % (E(t), v, E(d)) for t, d, v in ctx)
    chain = '<div class="chain"><span>Ritratto approvato dall’utente <small>(privato, IndexedDB)</small></span><em>›</em><span>Emblema originale <small>(SVG, 0 €)</small></span><em>›</em><span>Monogramma <small>(sempre disponibile)</small></span></div>'
    rules = ['Un solo punto di risoluzione (tvaAsset.resolve con tipo, ID, dimensione e contesto) usato da tutte le superfici; nessuna superficie legge direttamente gli archivi.', 'Chiave sempre per ID di Variante: nessuna immagine passa da una Variante o un universo a un altro.', 'I ritratti privati e gli asset già approvati hanno la precedenza assoluta e non vengono mai sovrascritti; nessun asset entra nel repository, nel pacchetto o nel cloud.', 'Gli emblemi originali sono SVG statici (uno «sprite» unico, pochi KB) disegnati con Canvas Design, con i token del TVA Design System; nessun servizio a pagamento.', 'Scala di dimensioni fissa (28, 40, 56, 88, 140 px) e stato visibile: monogramma, emblema, candidato, approvato.', 'Modalità offline: nessuna richiesta di rete per i segni; le locandine restano un’aggiunta runtime con segnaposto.']
    return '''<div class="wrap">%s<section class="sec"><div class="sh"><h2>Una sola catena di risoluzione</h2><div class="rule"></div></div>%s</section>
<section class="sec"><div class="sh"><h2>Stesso asset, cinque superfici</h2><div class="rule"></div></div><div class="ctx">%s</div></section>
<section class="sec"><div class="sh"><h2>Scala dimensionale</h2><div class="rule"></div></div><div class="panel" style="display:flex;gap:26px;align-items:flex-end;flex-wrap:wrap">%s</div></section>
<section class="sec"><div class="sh"><h2>Regole</h2><div class="rule"></div></div><div class="panel"><ul class="an">%s</ul></div></section></div>''' % (B.ph('Sistema di asset trasversale', 'Un’architettura riutilizzabile in tutta l’app.', 'reliquiario'), chain, cx, sizes, ''.join('<li>%s</li>' % E(r) for r in rules))

SCREENS = [('01_home', 'Home Atlante (ibrida)', home), ('02_osservatorio', 'Osservatorio: planetario', observatory), ('02b_osservatorio_schermo_intero', 'Osservatorio a schermo intero', observatory_fs), ('03_dossier', 'Dossier personaggio', dossier), ('04_nexus', 'TVA Nexus', nexus), ('05_classificazioni', 'Classificazioni e conteggi', guida), ('06_asset', 'Sistema di asset trasversale', assets)]
PV = B.PV.replace('<button data-k="dir" data-v="A">A · Archivio celeste</button><button data-k="dir" data-v="B">B · Osservatorio cinematografico</button>', '')
def page(t, fn):
    return '<!doctype html><html lang="it" data-dir="A" data-h="1" data-theme="dark" data-anim="on"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%s · Consegna D rev.3</title><style>%s</style></head><body><div class="app">%s%s<div class="wrap foot">Anteprima Consegna D rev.3 · identità ibrida · dati reali del catalogo · non è l’app</div></div>%s</body></html>' % (E(t), CSS, B.bar('TVA Atlas'), fn(), PV)
if __name__ == '__main__':
    for n, t, f in SCREENS: open(os.path.join(OUT, n + '.html'), 'w', encoding='utf-8').write(page(t, f))
    li = ''.join('<li><a href="%s.html">%s</a></li>' % (n, E(t)) for n, t, f in SCREENS)
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write('<!doctype html><meta charset=utf-8><title>Consegna D rev.3</title><body style="font:16px system-ui;background:#0b0b0f;color:#eceae5;padding:30px"><h1>Consegna D rev.3: identità ibrida</h1><p>Comandi in basso a destra: tema e animazioni. Dati reali, nessun runtime modificato.</p><ol>%s</ol></body>' % li)
    print('html', len(SCREENS))
