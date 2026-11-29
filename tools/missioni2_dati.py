#!/usr/bin/env python3
"""Genera il manifest dei mondi/livelli del Quiz usato da Missioni (M1): missioni2/data/quiz.json.
Fonte: il blocco JSON `quizCampaignData` di quiz/index.html (nessun dato inventato). `--verifica` fallisce se il manifest non è aggiornato."""
import json, re, sys, hashlib, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def leggi():
    h = open(os.path.join(R, 'quiz/index.html'), encoding='utf-8').read()
    m = re.search(r'<script type="application/json" id="quizCampaignData">(.*?)</script>', h, re.S)
    d = json.loads(m.group(1)); ws = []
    for w in d['worlds']:
        ws.append({'id': w['id'], 'stars': int(w['unlock']['starsTotal']),
                   'levels': [dict({'id': l['id']}, **({'opt': 1, 'after': l['after']} if l.get('optional') else {})) for l in w['levels']]})
    sig = hashlib.sha256(json.dumps(ws, sort_keys=True).encode()).hexdigest()[:16]
    return {'v': 1, 'fonte': 'quiz/index.html#quizCampaignData', 'sig': sig, 'worlds': ws}
out = os.path.join(R, 'missioni2/data/quiz.json')
d = leggi()
if '--verifica' in sys.argv:
    cur = json.load(open(out, encoding='utf-8')) if os.path.exists(out) else None
    ok = cur == d; print('manifest Quiz aggiornato' if ok else 'manifest Quiz NON aggiornato: eseguire con --scrivi'); sys.exit(0 if ok else 1)
open(out, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':'))); print('scritto', out, len(d['worlds']), 'mondi', sum(len(w['levels']) for w in d['worlds']), 'livelli')
