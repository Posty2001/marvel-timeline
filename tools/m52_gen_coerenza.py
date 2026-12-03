#!/usr/bin/env python3
"""M5.2 — genera missioni2/coerenza.css (strato additivo di coerenza cromatica). Token = Design System generale (antracite --rs-* in scuro, carta/inchiostro in chiaro).
Parte scritta a mano (token, superfici, linee, pulsanti) + rimappatura SISTEMATICA dei colori di testo caldi dei CSS di Missioni (esclusi gli elementi tematici preservati).
Uso: python3 tools/m52_gen_coerenza.py [--verifica]"""
import re, sys, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ['missioni2', 'obiettivi', 'archivio', 'stagioni', 'evolution', 'campagne']
# elementi TEMATICI da preservare (copertine, medaglioni, sigilli, anello, celebrazioni, foil leggendari): mai rimappati
PRESERVE = re.compile(r'\.cm-(art|scrim|fin[a-z-]*|stamp|stampw|seal)\b|\.ev-(scene|sbg|fin[a-z-]*|spk|rays|sweep|ring)\b|\.sg-(fin[a-z-]*|ringc|ringw|fring|rays|glow|spk|vig)\b|\.m2-ov\b(?!\.m2-emb)')   # solo ARTE e celebrazioni: i contenitori tematici con testo sono protetti dai token scuri ridefiniti (v. sotto)
INK = {'#f1e8d8', '#fff', '#ffffff', '#f2e8d8', '#ede0c0', '#e8dcc3', '#fff3cf', '#e7dcc3', '#e3d8c2', '#fff0c2'}
INK2 = {'#d9ccb2', '#cdbf9f', '#cdbfa3', '#bfb08f'}
MUTE = {'#a8997f', '#8f826b', '#6b5f4a', 'var(--mut)', 'var(--sg-mute,#b9a98d)'}
DANGER = {'#ffb4a6'}
GOLD = {'#e3c79b', '#ffd68a', '#f6dc9c', 'var(--gold)'}
AMB = {'#f59a23', 'var(--amb)'}
MAP = [(INK, 'ink'), (INK2, 'ink2'), (MUTE, 'mute'), (GOLD, 'gold'), (AMB, 'amb'), (DANGER, 'danger')]
def gen_text():
    out, seen = [], set()
    for f in FILES:
        s = re.sub(r'/\*.*?\*/', '', open(os.path.join(R, 'missioni2', f + '.css')).read(), flags=re.S)
        for m in re.finditer(r'([^{}@]+)\{([^{}]*)\}', s):
            sels, body = [x.strip() for x in m.group(1).split(',')], m.group(2)
            cm = re.search(r'(?:^|;)\s*color\s*:\s*([^;]+)', body)
            if not cm: continue
            val = cm.group(1).strip().lower()
            tok = next((t for S, t in MAP if val in S), None)
            if not tok: continue
            for sel in sels:
                if not sel or PRESERVE.search(sel) or sel.startswith(':root') or ':before' in sel or ':after' in sel or '::' in sel and 'placeholder' not in sel: continue
                k = (sel, tok)
                if k in seen: continue
                seen.add(k); out.append(':where(#cenPan-missioni) %s{color:var(--c5-%s)}' % (sel, tok))
    return out
HEAD = '''/* TVA Archives — M5.2 «Coerenza cromatica» di Missioni ed Evolution 2.0. File GENERATO da tools/m52_gen_coerenza.py (non modificare a mano).
   Obiettivo: Missioni come parte NATIVA dell'app. Token = Design System generale: scuro = antracite neutro dell'app (--rs-bg #101014, --rs-s1 #16161c, --rs-s2 #1d1d25, bordi avorio 10/18%),
   chiaro = carta/inchiostro/linea (#efe4c9, #241d14, #c3ad82). Bronzo, oro e ambra restano COLORI DISTINTIVI (bordi, accenti, testi, stati), non sfondo di ogni componente.
   Preservati INTEGRALMENTE (palette tematiche proprie): copertine cinematografiche, medaglioni/carte di specializzazione, sigilli, anello delle Stagioni, celebrazioni, foil leggendari.
   Nessuna modifica a layout, navigazione, funzioni, salvataggi, soglie o XP: solo colore. Specificità pari alle regole originali (:where) e caricato per ultimo: gli stati (ok, attivo, bloccato) restano vincenti. */
:where(#cenPan-missioni){--c5-feat:#17171d;--c5-feat2:#131318}
html.marvel-dark-mode :where(#cenPan-missioni){--c5-bg:#101014;--c5-s1:#16161c;--c5-s2:#1d1d25;--c5-row:rgba(242,232,216,.03);--c5-input:#101014;--c5-line:rgba(242,232,216,.10);--c5-line2:rgba(242,232,216,.18);--c5-dash:rgba(242,232,216,.16);--c5-dot:rgba(242,232,216,.30);--c5-track:rgba(242,232,216,.10);--c5-ink:#F2E8D8;--c5-ink2:rgba(242,232,216,.82);--c5-mute:rgba(242,232,216,.62);--c5-gold:#E3C79B;--c5-amb:#F59A23;--c5-danger:#ffb4a6;--c5-acc-line:rgba(227,199,155,.45);--c5-acc-tint:rgba(227,199,155,.07);--c5-btn:#1d1d25;--c5-btn-ink:#F2E8D8}
html:not(.marvel-dark-mode) :where(#cenPan-missioni){--c5-bg:#efe4c9;--c5-s1:rgba(36,29,20,.035);--c5-s2:rgba(36,29,20,.06);--c5-row:rgba(255,255,255,.38);--c5-input:rgba(255,255,255,.62);--c5-line:#c3ad82;--c5-line2:#b39a6b;--c5-dash:rgba(107,66,38,.32);--c5-dot:rgba(107,66,38,.45);--c5-track:rgba(36,29,20,.13);--c5-ink:#241d14;--c5-ink2:#3d3324;--c5-mute:#5b4e3a;--c5-gold:#6b4226;--c5-amb:#923f08;--c5-danger:#9c3b2e;--c5-acc-line:rgba(107,66,38,.5);--c5-acc-tint:rgba(200,96,12,.07);--c5-btn:rgba(36,29,20,.05);--c5-btn-ink:#241d14}
/* contenitori TEMATICI scuri (copertine, carte di specializzazione, hero Stagione/Evolution, foil): i token di testo tornano ai valori scuri anche in modalità chiara, così i testi interni mantengono il contrasto originale */
:where(#cenPan-missioni) :where(.sg-hero,.ev-card,.ev-hero,.ev-vp,.ev-leg,.ev-sbg,.ev-pv,.cm-card,.cm-hero,.cm-cov,.cm-caphero,.cm-pv,.cm-art,.cm-fasc,.cm-rw,.cm-ch.sigillato,.cm-chip){color:#F2E8D8;--c5-ink:#F2E8D8;--c5-ink2:rgba(242,232,216,.82);--c5-mute:rgba(242,232,216,.62);--c5-gold:#E3C79B;--c5-amb:#F59A23;--c5-danger:#ffb4a6;--mut:#a8997f;--gold:#E3C79B;--amb:#F59A23}
:where(#cenPan-missioni) :is(.ev-card,.ev-hero:not(.foil)){--ln:rgba(242,232,216,.14)}
:where(#cenPan-missioni) :is(.cm-card,.cm-hero,.cm-cov,.cm-caphero){--ln:#3a3022}
/* linee e tracce dei moduli: variabile locale riallineata ai token (le copertine mantengono la propria) */
:where(#cenPan-missioni) :is(.ob-root,.ar-root,.sg-root,.cm-root,.ev-root){--ln:var(--c5-line);--mut:var(--c5-mute);--gold:var(--c5-gold);--amb:var(--c5-amb)}
/* 1) SUPERFICI ORDINARIE: base neutra, bordo e ombra uniformi (come le missioni classiche) */
:where(#cenPan-missioni) :is(.m2-fasc,.m2-rap,.ob-root,.ar-root,.sg-wk,.sg-panel,.ev-panel,.ev-link,.ev-rw,.ev-mand,.cm-ob,.cm-tt,.cm-chb){background:var(--c5-s1);border-color:var(--c5-line);box-shadow:none}
:where(#cenPan-missioni) .m2-fasc.big{background:linear-gradient(180deg,var(--c5-acc-tint),transparent 48%),var(--c5-s1);border-color:var(--c5-acc-line);box-shadow:none}
:where(#cenPan-missioni) .ob-r,:where(#cenPan-missioni) .ar-r{background:var(--c5-row)}
:where(#cenPan-missioni) .ob-r.ok,:where(#cenPan-missioni) .ar-r.ok{background:var(--c5-acc-tint);border-color:var(--c5-acc-line)}
:where(#cenPan-missioni) .sg-hist li{background:var(--c5-s2);border-color:var(--c5-acc-line)}
:where(#cenPan-missioni) :is(.ev-sg,.ev-ei).ok{background:var(--c5-s2)}
:where(#cenPan-missioni) :is(.m2-fasc,.m2-rap):before{border-right-color:var(--c5-dash);background:radial-gradient(circle at 10px 50%,var(--c5-bg) 3.6px,transparent 4.2px) 0 0/20px 24px repeat-y}
/* carte di FEATURE tematiche (specializzazioni, hero Stagione, hero Evolution): si conserva tinta, medaglione, anello e bordo; cambia solo la base marrone → antracite (in entrambe le modalità) */
:where(#cenPan-missioni) .ev-card{background:radial-gradient(120% 140% at 0% 0%,color-mix(in srgb,var(--ec) 16%,transparent),rgba(0,0,0,0) 58%),linear-gradient(180deg,var(--c5-feat),var(--c5-feat2));box-shadow:0 16px 30px -18px rgba(0,0,0,.7)}
:where(#cenPan-missioni) .ev-hero:not(.foil){background:radial-gradient(120% 140% at 0% 0%,color-mix(in srgb,var(--ec) 20%,transparent),rgba(0,0,0,0) 60%),linear-gradient(180deg,var(--c5-feat),var(--c5-feat2))}
:where(#cenPan-missioni) .sg-hero{background:radial-gradient(110% 130% at 0% 0%,rgba(245,154,35,.18),rgba(0,0,0,0) 62%),linear-gradient(var(--c5-feat),var(--c5-feat)) padding-box,linear-gradient(135deg,#f6dc9c,#8a6a35 40%,#F59A23 70%,#a67c3a) border-box;box-shadow:0 18px 34px -20px rgba(0,0,0,.7),0 0 40px -24px rgba(245,154,35,.5)}
/* 2) LINEE: tratteggi, punti e tracce neutri (gli stati ok/attivo restano accenti) */
:where(#cenPan-missioni) :is(.m2-r,.m2-foot,.cm-rwi,.cm-or,.cm-t,.cm-alt,.ev-req){border-color:var(--c5-dash)}
:where(#cenPan-missioni) :is(.m2-empty,.ob-empty,.ar-empty,.cm-empty,.ob-form,.ev-sg:not(.ok),.ev-ei:not(.ok)){border-color:var(--c5-dash)}
:where(#cenPan-missioni) :is(.m2-st,.m2-pips i,.m2-tape i,.ob-st,.ar-st,.sg-pips i,.ev-ck,.ev-tape i,.cm-n,.cm-cb,.cm-t i,.cm-lockb){border-color:var(--c5-dot)}
:where(#cenPan-missioni) :is(.m2-st em){background:var(--c5-bg);border-color:var(--c5-dot)}
:where(#cenPan-missioni) :is(.cm-n,.cm-cb){background:var(--c5-bg)}
:where(#cenPan-missioni) :is(.m2-wxp s,.ob-bar,.ev-bar){background:var(--c5-track)}
:where(#cenPan-missioni) :is(.m2-pips i.f,.m2-tape i.f){box-shadow:0 0 0 2px var(--c5-s1),0 0 0 3px rgba(227,199,155,.6)}
:where(#cenPan-missioni) .m2-tape i.c{box-shadow:0 0 0 2px var(--c5-s1),0 0 0 3px rgba(245,154,35,.5)}
:where(#cenPan-missioni) .sg-pips i.f{box-shadow:0 0 0 2px var(--c5-s1),0 0 0 3px rgba(245,154,35,.6)}
:where(#cenPan-missioni) .ev-tape i.f{box-shadow:0 0 0 2px var(--c5-s1),0 0 0 3px rgba(227,199,155,.7)}
:where(#cenPan-missioni) .ev-tape i.c{box-shadow:0 0 0 2px var(--c5-s1),0 0 0 3px rgba(245,154,35,.5)}
/* 3) PULSANTI e CAMPI: stessa famiglia dell'app (secondario neutro, attivo = oro pieno come le schede della Centrale, CTA = contorno oro) */
:where(#cenPan-missioni) .ob-b{background:var(--c5-btn);border-color:var(--c5-line2);color:var(--c5-btn-ink)}
:where(#cenPan-missioni) .ob-b.pri,:where(#cenPan-missioni) .ar-tab.on{color:#1a120c;background:#D2B184;border-color:#D2B184}
:where(#cenPan-missioni) .ob-b.add{background:transparent;border-color:var(--c5-acc-line);color:var(--c5-gold)}
:where(#cenPan-missioni) .ar-tab{background:var(--c5-btn);border-color:var(--c5-line2);color:var(--c5-btn-ink)}
:where(#cenPan-missioni) .ar-tab.on{background:#D2B184;border-color:#D2B184;color:#1a120c}
:where(#cenPan-missioni) :is(.ar-btn,.sg-btn,.ev-btn){background:transparent;border-color:var(--c5-acc-line);color:var(--c5-gold)}
#cenPan-missioni .ob-sel.ob-sel:not(#rs),#cenPan-missioni .ob-num.ob-num:not(#rs){background:var(--c5-input);border-color:var(--c5-line2);color:var(--c5-ink)}
.m2-toast{background:#1d1d25;border-color:rgba(227,199,155,.55);color:#F2E8D8}
/* 4) MODALITÀ CHIARA: sotto-schede e titolo della Centrale illeggibili (testo chiaro su carta) → inchiostro; solo colore */
html:not(.marvel-dark-mode) .cen-stab:not(.cen-on){color:#3d3324;background:rgba(36,29,20,.05);border-color:#c3ad82}
html:not(.marvel-dark-mode) #dashboard.cen .cen-head h2{color:#241d14}\nhtml:not(.marvel-dark-mode) #dashboard.cen .cen-head .part-sub{color:#5b4e3a}
html:not(.marvel-dark-mode) #cenPan-missioni :where(.ob-r.ok .ob-st,.ar-r.ok .ar-st){color:#efe4c9}
html[data-tva-view="centrale"]{scroll-padding-top:calc(var(--sat,0px) + 4.4rem)}
#cenPan-missioni :where(.cen-subpanel,.m2-ov,.cm-root,.sg-root,.ev-root,.ob-root,.ar-root,[id^="cenHost-"],#dashMissioni){scroll-margin-top:calc(var(--sat,0px) + 4.4rem)}
html:not(.marvel-dark-mode) #cenPan-missioni .ev-ph2 b{color:var(--c5-gold)}
html:not(.marvel-dark-mode) #cenPan-missioni .cm-tag{color:#0b5f80;border-color:rgba(11,95,128,.5)}
html:not(.marvel-dark-mode) #cenPan-missioni :is(.cm-xp,.cm-kick,.cm-n){color:var(--c5-gold)}
html:not(.marvel-dark-mode) #cenPan-missioni .cm-btn.sec{background:transparent;border-color:var(--c5-acc-line)}
html:not(.marvel-dark-mode) #cenPan-missioni .cen-dl dt,html:not(.marvel-dark-mode) #cenPan-missioni .cen-dbtn{color:#6b4226}
html:not(.marvel-dark-mode) #cenPan-missioni .cen-dbtn{border-color:rgba(107,66,38,.45)}
html:not(.marvel-dark-mode) #cenPan-missioni .cen-dl dd,html:not(.marvel-dark-mode) #cenPan-missioni .cen-pr,html:not(.marvel-dark-mode) #cenPan-missioni .cen-work{color:#241d14}
html:not(.marvel-dark-mode) #cenPan-missioni :is(.cen-help,.cen-note,.cen-work-n){color:#5b4e3a}
/* 5) TESTI: rimappatura sistematica dei colori caldi (ink/ink2/mute/gold/amb) sui moduli, esclusi gli elementi tematici */
'''
if __name__ == '__main__':
    css = HEAD + '\n'.join(gen_text()) + '\n'
    p = os.path.join(R, 'missioni2', 'coerenza.css')
    if '--verifica' in sys.argv:
        print('OK' if open(p).read() == css else 'DIVERSO'); sys.exit(0 if open(p).read() == css else 1)
    open(p, 'w').write(css); print('scritto', p, len(css), 'byte,', css.count('\n'), 'righe')
