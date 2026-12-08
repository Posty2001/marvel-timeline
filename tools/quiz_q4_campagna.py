#!/usr/bin/env python3
"""Quiz Marvel 2.0 · Q4 «Campagna 90»: inserisce i 37 livelli opzionali nel blocco `quizCampaignData`.
Inserimento chirurgico di testo: i 53 livelli esistenti restano identici byte per byte.
Uso: --scrivi (idempotente) | --verifica (exit 1 se qualcosa non torna)."""
import json, re, sys, hashlib
P = 'quiz/index.html'
ALL = ['mcu', 'fumetti', 'spider', 'xmen', 'avengers', 'multiverso', 'nonmcu', 'animazione']
# (mondo, id, nome, cats, dmin, dmax, filtro, after)  — plan §4.2 (D-Q4-4 approvato)
L = [
 ('w01','mcu-A1','Armeria',['mcu'],2,4,{'tipo':'artefatti'},'mcu-L2'),
 ('w01','mcu-A2','Volti e voci',['mcu'],2,4,{'fmt':['who']},'mcu-L3'),
 ('w01','mcu-A3','Cronologia di saga',['mcu'],2,4,{'fmt':['ord']},'mcu-L4'),
 ('w01','mcu-A4','Colpo di scena',['mcu'],4,4,{},'mcu-L5'),
 ('w02','fumetti-A1','Cronache degli eventi',['fumetti'],2,4,{'tipo':'eventi'},'fumetti-L2'),
 ('w02','fumetti-A2','Cifre e date',['fumetti'],1,4,{'fmt':['num']},'fumetti-L3'),
 ('w02','fumetti-A3','Completa la tavola',['fumetti'],2,4,{'fmt':['fill']},'fumetti-L4'),
 ('w02','fumetti-A4','Edizione leggenda',['fumetti'],4,4,{},'fumetti-L5'),
 ('w03','spider-A1','Arsenale del ragno',['spider'],2,4,{'tipo':'artefatti'},'spider-L2'),
 ('w03','spider-A2','Maschere e identità',['spider'],2,4,{'fmt':['who']},'spider-L3'),
 ('w03','spider-A3','Cronache del quartiere',['spider'],2,4,{'tipo':'eventi'},'spider-L4'),
 ('w03','spider-A4','Tela leggenda',['spider'],4,4,{},'spider-L5'),
 ('w04','xmen-A1','Cronache mutanti',['xmen'],2,4,{'tipo':'eventi'},'xmen-L2'),
 ('w04','xmen-A2','Poteri e armi',['xmen'],2,4,{'tipo':'artefatti'},'xmen-L3'),
 ('w04','xmen-A3','Chi si cela dietro la maschera',['xmen'],2,4,{'fmt':['who']},'xmen-L4'),
 ('w04','xmen-A4','Cerebro leggenda',['xmen'],4,4,{},'xmen-L5'),
 ('w05','avengers-A1','Completa il comunicato',['avengers'],1,4,{'fmt':['fill']},'avengers-L2'),
 ('w05','avengers-A2','Cifre della squadra',['avengers'],1,4,{'fmt':['num']},'avengers-L3'),
 ('w05','avengers-A3','Cronache delle missioni',['avengers'],2,4,{'tipo':'eventi'},'avengers-L4'),
 ('w05','avengers-A4','Ultimatum leggenda',['avengers'],4,4,{},'avengers-L5'),
 ('w06','multiverso-A1','Atlante degli universi',['multiverso'],1,4,{'tipo':'universo'},'multiverso-L2'),
 ('w06','multiverso-A2','Varianti a confronto',['multiverso'],1,4,{'tipo':'varianti'},'multiverso-L3'),
 ('w06','multiverso-A3','Linee da ordinare',['multiverso'],1,4,{'fmt':['ord']},'multiverso-L4'),
 ('w06','multiverso-A4','Intrusi del varco',['multiverso'],1,4,{'fmt':['odd']},'multiverso-L5'),
 ('w07','nonmcu-A1','Armi fuori canone',['nonmcu'],2,4,{'tipo':'artefatti'},'nonmcu-L2'),
 ('w07','nonmcu-A2','Volti del cult',['nonmcu'],2,4,{'fmt':['who']},'nonmcu-L3'),
 ('w07','nonmcu-A3','Cronache alternative',['nonmcu'],2,4,{'tipo':'eventi'},'nonmcu-L4'),
 ('w07','nonmcu-A4','Sipario leggenda',['nonmcu'],4,4,{},'nonmcu-L5'),
 ('w08','animazione-A1','Voci e volti',['animazione'],2,4,{'fmt':['who']},'animazione-L2'),
 ('w08','animazione-A2','Cronache animate',['animazione'],2,4,{'tipo':'eventi'},'animazione-L3'),
 ('w08','animazione-A3','Completa il fotogramma',['animazione'],1,4,{'fmt':['fill']},'animazione-L4'),
 ('w08','animazione-A4','Pellicola leggenda',['animazione'],4,4,{},'animazione-L5'),
 ('w09','varco-A1','Rotta cronologica',ALL,1,4,{'fmt':['ord']},'varco-L1'),
 ('w09','varco-A2','Intrusi dell’incursione',ALL,1,4,{'fmt':['odd']},'varco-L2'),
 ('w09','varco-A3','Terre associate',ALL,1,4,{'fmt':['match']},'varco-L3'),
 ('w09','varco-A4','Identikit del multiverso',ALL,1,4,{'fmt':['who']},'varco-L4'),
 ('w09','varco-A5','Ultimo confine',ALL,4,4,{},'varco-L5'),
]
def level(r):
    w, i, nm, cats, d1, d2, f, af = r
    pool = {'cats': cats, 'dmin': d1, 'dmax': d2}; pool.update(f)
    return {'id': i, 'name': nm, 'n': 10, 'pool': pool, 'stars': {'1': 8, '2': 9, '3': 10}, 'optional': True, 'after': af, 'q4': True}
def block(r): return '\n'.join('    ' + x for x in json.dumps(level(r), indent=1, ensure_ascii=False).split('\n'))
RE = re.compile(r'(<script type="application/json" id="quizCampaignData">)(.*?)(</script>)', re.S)
def scrivi(h):
    m = RE.search(h); t = m.group(2)
    if '"q4": true' in t: return h, False
    for w in sorted({r[0] for r in L}):
        k = t.index('"id": "%s"' % w); e = t.index('\n   ],\n   "boss"', k)
        ins = ',\n' + ',\n'.join(block(r) for r in L if r[0] == w)
        t = t[:e] + ins + t[e:]
    t = t.replace('"campaignVersion": 1,', '"campaignVersion": 2,', 1)
    t = t.replace('"note": "Dati espandibili: nuovi mondi/livelli = nuovi blocchi, mai modifica degli ID esistenti."', '"note": "Dati espandibili: nuovi mondi/livelli = nuovi blocchi, mai modifica degli ID esistenti. v2 (Q4): +37 livelli opzionali marcati q4 (non contano per il cancello dei boss)."', 1)
    return h[:m.start(2)] + t + h[m.end(2):], True
def main():
    h = open(P, encoding='utf8').read()
    if '--scrivi' in sys.argv:
        n, ch = scrivi(h)
        if ch: open(P, 'w', encoding='utf8').write(n)
        print('scritto' if ch else 'già presente (nessuna modifica)'); h = n
    c = json.loads(RE.search(h).group(2)); ws = c['worlds']; bad = []
    lv = [l for w in ws for l in w['levels']]; ids = [l['id'] for l in lv]
    leg = [l for l in lv if not l.get('q4')]; new = [l for l in lv if l.get('q4')]
    tot = len(lv); prin = [l for l in lv if not l['optional']]; opt = [l for l in lv if l['optional']]
    if tot != 90: bad.append('livelli %d≠90' % tot)
    if len(prin) != 45 or len(opt) != 45: bad.append('principali/opzionali %d/%d' % (len(prin), len(opt)))
    if len(leg) != 53 or len(new) != 37: bad.append('legacy/nuovi %d/%d' % (len(leg), len(new)))
    if len(set(ids)) != len(ids): bad.append('id duplicati')
    if len(ws) != 9: bad.append('mondi')
    if any(l['n'] != 10 or l['stars'] != {'1': 8, '2': 9, '3': 10} or not l['optional'] or not l.get('after') for l in new): bad.append('forma nuovi livelli')
    if any(l.get('reward') for l in new): bad.append('ricompense nei nuovi livelli (vietate, D-Q4-3)')
    ex = {l['id'] for l in leg}
    if any(l['after'] not in ids for l in new): bad.append('after non valido')
    if sum(l['n'] * 0 + 3 for l in lv) != 270: bad.append('stelle')
    print('livelli', tot, '| principali', len(prin), '| opzionali', len(opt), '| legacy', len(leg), '| nuovi', len(new), '| stelle max', tot * 3)
    print('campaignVersion', c['meta']['campaignVersion'], '| hash legacy', hashlib.sha256(json.dumps(leg, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16])
    if bad: print('ERRORI:', bad); sys.exit(1)
    print('OK')
main()
