#!/usr/bin/env python3
"""Mostra le sezioni utili (Plot/Premise/Synopsis/Cast/Episodes/Story...) di una o più opere dai sorgenti acquisiti (branch quiz-raw estratto in /tmp/qraw).
Uso: python3 tools/quiz_src_leggi.py CODICE [--max N] [--sez Plot,Cast]"""
import json, re, sys
d = '/tmp/qraw'; a = sys.argv[1:]; mx = 9000; sez = r'Plot|Premise|Synopsis|Cast|Episodes?|Story|Storyline|Characters?|Publication|Fictional'
if '--max' in a: mx = int(a[a.index('--max') + 1])
if '--sez' in a: sez = a[a.index('--sez') + 1].replace(',', '|')
for c in [x for x in a if not x.startswith('--') and not x.isdigit() and ',' not in x and x.isupper() or (x[:1].isupper() and x.isalnum() and len(x) <= 4)]:
    j = json.load(open('%s/src_%s.json' % (d, c)))
    for p in j['pagine']:
        t = p['testo']; parts = re.split(r'(?m)^(==+ .*? ==+)$', t); out = parts[0][:1500] if '--lead' in a else ''
        for i in range(1, len(parts), 2):
            if re.match(r'==+ (%s)' % sez, parts[i].strip('= ').join(['== ', ' ==']) if False else parts[i], re.I) or re.search(r'\b(%s)\b' % sez, parts[i], re.I): body = parts[i + 1]; body = '\n'.join(l[:230] for l in body.splitlines()) if re.search('Cast', parts[i]) else body; out += '\n' + parts[i] + body
        print('### %s [%s] rev %s (%d car. totali)\n%s\n' % (c, p['titolo'], p['revid'], len(t), out[:mx]))
