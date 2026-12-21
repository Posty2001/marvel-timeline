"""Dati REALI del catalogo per le anteprime Consegna D rev.2 (nessun dato inventato). Letti da atlante2/data."""
import json, os, collections, math
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
def J(p): return json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
IX = J('atlante2/data/index.json'); NX = J('atlante2/data/nexus/g.json'); STUB = J('atlante2/data/db/stub.json')
BY = {v['i']: v for v in IX['voci']}
UNI = {}
for k, u in IX['meta']['universi'].items(): UNI[k] = dict(u, id=k, cur=True)
for k, u in STUB['uni'].items(): UNI[k] = dict(u, id=k, cur=False)
CNT_IDX = collections.Counter(v['u'] for v in IX['voci'] if v.get('u'))
CNT_DB = collections.Counter(r[3] for r in STUB['r'])
TIPI = NX['tipi']
TL = {'famiglia_genitore': 'Genitorialità', 'famiglia_fratelli': 'Fratelli', 'famiglia_coniugi': 'Coniugi', 'partner': 'Relazione sentimentale', 'famiglia_discendente': 'Discendenza', 'alleanza': 'Alleanza', 'amicizia': 'Amicizia', 'rivalita': 'Rivalità', 'mentorato': 'Mentorato', 'appartenenza': 'Appartenenza', 'successione': 'Successione', 'tradimento': 'Tradimento', 'copia': 'Copia', 'controparte': 'Controparte multiversale', 'ispirato_a': 'Ispirazione', 'correlato': 'Associazione editoriale', 'stessa_scheda': 'Scheda condivisa', 'segnaposto': 'Segnaposto'}
VL = ['Da verificare', 'Guida classica', 'Fonte consultata']
def short(n):
    n = n.replace('(MCU)', '').strip()
    if '/' in n: n = n.split('/')[-1]
    if '(' in n: n = n.split('(')[0]
    return n.strip()
def nm(i): return BY[i]['n'] if i in BY else i
def mono(n):
    p = [w for w in short(n).replace('-', ' ').split() if w[0].isalpha()]
    return (p[0][0] + (p[1][0] if len(p) > 1 else p[0][1] if len(p[0]) > 1 else '')).upper() if p else '?'
def rel_of(cid):
    out = []
    for a, b, t, cl, v, q, c in NX['r']:
        if a == cid or b == cid:
            o = b if a == cid else a
            out.append(dict(o=o, t=TIPI[t], cl=cl, v=v, q=q, d=(a == cid)))
    return out
def best_rel(cid):
    by = {}
    rk = {'n': 0, 'c': 1, 'e': 2}
    for r in rel_of(cid):
        if r['o'] not in BY: continue
        k = r['o']
        if k not in by or (rk[r['cl']], -r['v']) < (rk[by[k]['cl']], -by[k]['v']): by[k] = r
    return by
def bfs(s, e):
    adj = collections.defaultdict(list)
    for a, b, t, cl, v, q, c in NX['r']:
        if cl == 'n' and v >= 1: adj[a].append((b, TIPI[t], v)); adj[b].append((a, TIPI[t], v))
    q = [(s, [])]; seen = {s}
    while q:
        x, p = q.pop(0)
        if x == e: return p
        for y, t, v in adj[x]:
            if y not in seen: seen.add(y); q.append((y, p + [(x, y, t, v)]))
    return None
CTR = [(a, b) for a, b, t, cl, v, q, c in NX['r'] if cl == 'c' and a in BY and b in BY and BY[a].get('u') and BY[b].get('u') and BY[a]['u'] != BY[b]['u'] and v >= 1]
if __name__ == '__main__':
    print(len(UNI), CTR); print(bfs('id-peter-parker-mcu', 'id-thor')); print(CNT_IDX['uni-earth-199999-mcu'], CNT_DB['uni-earth-199999-mcu'])
    print(collections.Counter(u['c'] for u in UNI.values()))
