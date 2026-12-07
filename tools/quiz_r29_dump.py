#!/usr/bin/env python3
"""R29 – estrae frasi candidate (fattuali, 70–260 caratteri) dalle pagine acquisite di un'opera per la scrittura delle domande. Uso: quiz_r29_dump.py CODICE [n] [parola-chiave...]"""
import json, os, re, sys
c = sys.argv[1]; n = int(sys.argv[2]) if len(sys.argv) > 2 else 25; kw = [k.lower() for k in sys.argv[3:]]
seen = set(); out = []
for pat in ('src_%s.json', 'ep_%s.json'):
    try: d = json.load(open('/tmp/qr/' + pat % c, encoding='utf-8'))
    except Exception: continue
    for p in d['pagine']:
        txt = ('' if (os.environ.get('PLOT') and p.get('testo')) else p.get('testo')) or '\n'.join('%s' % e.get('riassunto', '') for e in p.get('episodi', []))
        for i, s in enumerate(re.split(r'(?<=[\.\?!])\s+|\n+', txt)):
            s = s.strip()
            if not (70 <= len(s) <= 260) or s in seen or re.search(r'\bas [A-Z][^,]{2,40}:|\(born|ISBN|Retrieved|^\W', s): continue
            if os.environ.get('FILT') and re.search(r'(?i)filming|released|budget|cinematograph|announced|hired|interview|\bshot\b|effects|cast as|casting|premiere|box office|reviews|score|composer|\b20[0-2]\d\b|\b19\d\d\b', s): continue
            if kw and not any(k in s.lower() for k in kw): continue
            seen.add(s); out.append((p['titolo'], s))
step = max(1, len(out) // n)
for t, s in out[::step][:n]: print('[%s] %s' % (t[:18], s))
