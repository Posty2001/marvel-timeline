#!/usr/bin/env python3
"""R30 – genera domande «chi interpreta X in Y» dalle liste Cast di MCU Wiki (r30_<CODE>.json), con passo letterale = riga del cast.
Uso: python3 tools/quiz_r30_gen_cast.py [/tmp/qr] > data/quiz/q2/r30/lotto2_cast.txt"""
import json, glob, re, sys, os, unicodedata
RAW = sys.argv[1] if len(sys.argv) > 1 else '/tmp/qr'
PER = {'SER': 5, 'FILM': 3}
SERIE = {'AAA','BA1','EC','FWS','HE','LK1','MK','MSM','SHL','SI','WI1','WV','YF1'}
def slug(s): return re.sub(r'[^a-z0-9]+', '-', ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')).strip('-')[:28]
for f in sorted(glob.glob(os.path.join(RAW, 'r30_*.json'))):
    c = os.path.basename(f)[4:-5]
    if c.startswith('CF'): continue
    for p in json.load(open(f))['pagine']:
        if p['sito'] != 'mcuwiki': continue
        t = p['testo']; m = re.search(r'==Cast==\n(.*?)(?:\n==[^=]|\Z)', t, re.S)
        if not m: continue
        blk = m.group(1); st = re.search(r'===Starring Cast===\n(.*?)(?:\n===|\Z)', blk, re.S)
        lines = [l.strip() for l in (st.group(1) if st else blk).split('\n') if ' as ' in l and not l.startswith('=')]
        ruoli = []
        for l in lines:
            a, r = l.split(' as ', 1); r0 = re.split(r'\s*/\s*', r)[0].strip().strip('"')
            if len(a) > 3 and len(r0) > 2 and '(' not in a and not re.search(r'voice|archiv|cameo', l, re.I): ruoli.append((a.strip(), r0, l))
        n = PER['SER'] if c in SERIE else PER['FILM']
        titolo = p['titolo'].replace(' (film)', '').replace(' (TV series)', '')
        for a, r0, l in ruoli[:n]:
            alt = [x[0] for x in ruoli if x[0] != a and x[0] != 'Actor'][:3]
            if len(alt) < 3: continue
            print('¦'.join([c, '2', 'P0:pe', 'r30-cast-%s-%s' % (c.lower(), slug(r0)), 'Quale attore interpreta %s in «%s»?' % (r0, titolo), a] + alt + ['Nel cast principale della scheda %s è %s.' % (r0, a), l]))
