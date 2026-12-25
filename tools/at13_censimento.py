#!/usr/bin/env python3
"""AT1.3 - censimento strutturale dell'Atlante (SOLA LETTURA: non modifica alcun dato).
Uso: python3 tools/at13_censimento.py --scrivi   -> data/atlante/at13/censimento.json + docs/consolidamento/AT13_CENSIMENTO.md
Regole: nessuna fusione e' applicata; ogni gruppo ha una classe di confidenza e una proposta che richiede l'approvazione dell'utente."""
import json, glob, re, sys, unicodedata, collections, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def norm(s):
    s = unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\([^)]*\)', ' ', s); s = re.sub(r'[^a-z0-9 ]+', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()
# traduzioni IT->EN di termini ricorrenti (solo per CONFRONTARE i nomi, mai per riscriverli)
TR = {'odino': 'odin', 'dottor': 'doctor', 'dott': 'doctor', 'dr': 'doctor', 'destino': 'doom', 'capitan': 'captain', 'capitano': 'captain', 'il conquistatore': 'the conqueror', 'guardiani della galassia': 'guardians of the galaxy', 'guardiano rosso': 'red guardian', 'vedova nera': 'black widow', 'pantera nera': 'black panther', 'uomo ragno': 'spider man', 'occhio di falco': 'hawkeye', 'stregone supremo': 'sorcerer supreme', 'donna invisibile': 'invisible woman', 'cosa': 'thing', 'torcia umana': 'human torch', 'uomo formica': 'ant man', 'vedova': 'widow', 'il': '', 'la': '', 'lo': ''}
def tr(n):
    n = norm(n)
    for k in sorted(TR, key=len, reverse=True): n = re.sub(r'\b' + re.escape(k) + r'\b', TR[k], n)
    n = re.sub(r'\bjr\b', 'jr', n); return re.sub(r'\s+', ' ', n).strip()
cur = json.load(open(R / 'data/atlante/identita.json'))
CUR = {i['id']: i for i in cur['identita']}
recs = {}
for f in glob.glob(str(R / 'atlante2/data/db/n/*.json')):
    for r in json.load(open(f)): recs[r['i']] = r
uni = {v['id']: v for v in json.load(open(R / 'data/atlante/universi.json'))['voci']}
def natura(u):
    v = uni.get(u)
    if not v: return None
    for c in v.get('campi', []):
        if c['k'] == 'NATURA': return c['testo']
    return None
LUOGO_UNI = {u for u in uni if 'Luogo narrativo' in (natura(u) or '')}
# nomi di interpreti
ATT = {}
for r in recs.values():
    if r['t'] == 'attore' or r['i'].startswith('att-'):
        for n in [r['n']] + list(r.get('al') or []):
            if n and not n.startswith('att-'): ATT[norm(n)] = r['i']
for r in recs.values():
    for n in r.get('ip') or []: ATT.setdefault(norm(n), 'ip:' + n)
for i in CUR.values():
    for n in i.get('interpreti') or []: ATT.setdefault(norm(n), 'ip:' + n)
TIPI_ID = ('identita', 'variante', 'x')
ent = []   # entita' confrontabili: id, nome, universo, tipo, wd, origine
for k, i in CUR.items(): ent.append(dict(id=k, nome=i['nome'], u=i['universo'], t='identita', wd=(recs.get(k) or {}).get('wd'), src='curata', cat=i['categorie'], ip=i.get('interpreti') or [], app=len(i.get('apparizioni') or [])))
for k, r in recs.items():
    if k in CUR: continue
    if r['t'] in ('identita', 'variante', 'organizzazione', 'specie', 'entita-cosmica'): ent.append(dict(id=k, nome=r.get('it') or r['n'], u=r.get('u'), t=r['t'], wd=r.get('wd'), src='db', cat=r.get('cg') or [], ip=r.get('ip') or [], app=0, en=r['n']))
    elif r['t'] == 'x' and not k.startswith('att-'): ent.append(dict(id=k, nome=r['n'], u=None, t='x', wd=r.get('wd'), src='placeholder', cat=[], ip=[], app=0))
out = {'schema': 'tva-at13-censimento/1', 'nota': 'SOLA LETTURA. Nessuna fusione applicata. Ogni gruppo richiede approvazione.'}
# 1. duplicati
G = collections.defaultdict(list)
for e in ent:
    if e['t'] in ('identita', 'variante', 'x', 'specie', 'entita-cosmica', 'organizzazione'):
        G['n:' + tr(e['nome'])].append(e)
        if e.get('en'): G['n:' + tr(e['en'])].append(e)
        if e['wd']: G['w:' + e['wd']].append(e)
dups = []; seen = set()
for k, l in G.items():
    ids = tuple(sorted({e['id'] for e in l}))
    if len(ids) < 2 or ids in seen: continue
    seen.add(ids); us = {e['u'] for e in l if e['u']}; ts = {e['t'] for e in l}
    if k.startswith('w:'): classe = 'A-stesso-wikidata' if len(us) <= 1 else 'B-stesso-wikidata-universi-diversi'
    else: classe = 'A-stesso-nome-stesso-universo' if len(us) <= 1 else 'C-omonimi-universi-diversi'
    if len(us) > 1 and classe.startswith('A'): classe = 'C-omonimi-universi-diversi'
    pu=collections.defaultdict(set)
    for e in l:
        if e['u']: pu[e['u']].add(e['id'])
    intra={u:sorted(v) for u,v in pu.items() if len(v)>1}
    dups.append(dict(chiave=k, classe=classe, stesso_universo=intra, ids=list(ids), membri=[dict(id=e['id'], nome=e['nome'], u=e['u'], tipo=e['t'], src=e['src'], wd=e['wd']) for e in l if True][:12], proposta={'A': 'fusione proposta: canonica = ID curato se presente, altrimenti il piu\' ricco; vecchi ID come alias', 'B': 'verificare: stesso Wikidata in universi diversi (varianti o errore di attribuzione)', 'C': 'NON fondere tra universi: omonimi o varianti; creare/usare hub di identita\'' + ('; PERO\' nello stesso universo ci sono piu\' ID: candidati a fusione/riclassificazione' if intra else '')}[classe[0]]))
# deduplica per insieme di id sovrapposti (priorita' alle classi A)
dups.sort(key=lambda d: (d['classe'][0], -len(d['ids']))); chosen = []; cov = set()
for d in dups:
    key = set(d['ids'])
    if d['classe'][0] == 'A' and key <= cov: continue
    chosen.append(d)
    if d['classe'][0] == 'A': cov |= key
out['duplicati'] = {'conteggi': dict(collections.Counter(d['classe'] for d in chosen)), 'gruppi': chosen}
# 2. interpreti vs personaggi
inter = []
for e in ent:
    n = e['nome']; parts = [p.strip() for p in re.split(r'[/]', n)]
    hit = [p for p in parts if norm(re.sub(r'\([^)]*\)', '', p)) in ATT]
    if hit and e['t'] in ('identita', 'variante'): inter.append(dict(id=e['id'], nome=n, interprete=hit, u=e['u'], tipo='nome-composto-attore/personaggio' if len(parts) > 1 else 'nome-uguale-a-un-interprete'))
for r in recs.values():
    if r['t'] in ('identita', 'variante') and norm(r['n']) in ATT and r['i'] not in {x['id'] for x in inter}: inter.append(dict(id=r['i'], nome=r['n'], interprete=[r['n']], u=r.get('u'), tipo='nome-uguale-a-un-interprete'))
out['interpreti_vs_personaggi'] = inter
# 3. classificazione
TEAM = re.compile(r'\b(guardiani|guardians|avengers|vendicatori|x-?men|fantastic four|fantastici|defenders|illuminati|illuminati|thunderbolts|eternals|eterni|inhumans|inumani|howling commandos|champions|new warriors|midnight sons|ravagers|nova corps|sinister six|masters of evil|brotherhood|hellfire club|agents of|heroes for hire|secret warriors|runaways|young avengers|new mutants|x-force|excalibur|alpha flight|invaders|squadron supreme|great lakes|power pack|dora milaje|kree|skrull|chitauri|asgardian|celestials|elders|watchers|time-keepers|tva|hydra|shield|a\.i\.m|aim|ten rings|dieci anelli|legion|horde|armata|squadra|team|gang|league|guild|corps|army|council|consiglio)\b', re.I)
SPECIE = re.compile(r'\b(skrull|kree|chitauri|asgardian|asgardiani|inhuman|inumani|mutant|mutanti|symbiote|simbiont|celestial|eternal|deviant|flerken|kronan|xandarian|sakaaran|ravager|atlantean|atlantidei)s?\b', re.I)
cl = []
for e in ent:
    n = e['nome']; en = e.get('en') or ''
    if e['t'] in ('identita', 'x') and (TEAM.search(n) or TEAM.search(en)) and 'personaggio' in (e['cat'] or ['personaggio']):
        cl.append(dict(id=e['id'], nome=n, u=e['u'], tipo_attuale=e['t'], categorie=e['cat'], suggerito='squadra/organizzazione' if not SPECIE.search(n + ' ' + en) else 'specie', sicuro=bool(re.search(r'guardiani|guardians|avengers|vendicatori|x-?men|fantastic four|thunderbolts|defenders|illuminati|inhumans|howling commandos', n + ' ' + en, re.I))))
out['classificazione'] = {'conteggio': len(cl), 'sicuri': sum(1 for c in cl if c['sicuro']), 'voci': cl}
# 4. universo vs luogo narrativo / affiliazione
ul = [dict(id=e['id'], nome=e['nome'], universo_dichiarato=e['u'], natura=natura(e['u'])) for e in ent if e['u'] in LUOGO_UNI]
out['universo_che_e_un_luogo'] = {'universi_luogo': sorted(LUOGO_UNI), 'voci': ul}
# 5. famiglie di varianti
def base(n):
    n = re.sub(r'\([^)]*\)', ' ', n or ''); return tr(n)
F = collections.defaultdict(list)
for e in ent:
    if e['t'] in ('identita', 'variante'): F[base(e.get('en') or e['nome'])].append(e)
hubs = {m for h in cur['hub'] for m in h['membri']}
fam = []
for b, l in F.items():
    ids = {e['id'] for e in l}
    if len(ids) < 2: continue
    us = {e['u'] for e in l}
    if len(us) < 2: continue
    fam.append(dict(base=b, membri=[dict(id=e['id'], nome=e['nome'], u=e['u'], tipo=e['t']) for e in l], universi=len(us), ha_hub=bool(ids & hubs)))
fam.sort(key=lambda f: -len(f['membri']))
out['famiglie_varianti'] = {'totale': len(fam), 'senza_hub': sum(1 for f in fam if not f['ha_hub']), 'hub_esistenti': len(cur['hub']), 'famiglie': fam}
# Kang e famiglie con link/ritratti
KANG = re.compile(r'kang|immortus|rama.?tut|victor timely|he who remains|scarlet centurion|iron lad|nathaniel richards|council of kangs|centurion|ravonna|limbo', re.I)
kf = [dict(id=e['id'], nome=e['nome'], universo=e['u'], universo_e_luogo=e['u'] in LUOGO_UNI, tipo=e['t']) for e in ent if KANG.search(e['nome'] + ' ' + (e.get('en') or '')) and e['t'] != 'organizzazione']
out['kang'] = kf
# 6. apparizioni: classificazione per etichetta nel testo
pat = {'annunciata': re.compile(r'unreleased|upcoming|announced|in development|prossim', re.I), 'cameo': re.compile(r'cameo|mid-credits|post-credits|credits scene|archive footage|footage|uncredited|flashback|voice|photo', re.I), 'variante/alternativa': re.compile(r'Earth-(?!616\b|199999\b)\d+|variant|alternate', re.I)}
cnt = collections.Counter(); esempi = collections.defaultdict(list); mix = []
for r in recs.values():
    f = r.get('f') or {}
    for it in f.get('apparizioni_narrativa') or []:
        c = [k for k, p in pat.items() if p.search(it)] or ['effettiva']
        for k in c:
            cnt[k] += 1
            if len(esempi[k]) < 6: esempi[k].append(dict(id=r['i'], voce=it))
        if 'annunciata' in c or 'variante/alternativa' in c: mix.append(dict(id=r['i'], voce=it, etichette=c))
out['apparizioni'] = {'voci_in_continuita_narrativa_per_tipo': dict(cnt), 'esempi': esempi, 'annunciate_o_varianti_nella_lista_narrativa': len(mix), 'campione_da_separare': mix[:40],
    'curate_senza_apparizioni': [i['id'] for i in CUR.values() if not i.get('apparizioni')][:60],
    'richieste_utente_da_verificare': [dict(id='id-he-who-remains', richiesta='aggiungere Loki S2 (N°112)', stato='NON applicata: nessuna fonte presente nei dati raccolti; serve una fonte che documenti l\'apparizione (episodio e natura: effettiva/cameo/filmato d\'archivio)')]}
out['conteggi'] = dict(curate=len(CUR), db=len(recs), entita_confrontate=len(ent), hub=len(cur['hub']), mantelli=len(cur['mantelli']))
p = R / 'data/atlante/at13/censimento.json'
if '--scrivi' in sys.argv:
    p.write_text(json.dumps(out, ensure_ascii=False, indent=1)); print('scritto', p)
print(json.dumps({k: (v if k in ('conteggi',) else None) for k, v in out.items() if k == 'conteggi'}))
print('duplicati', out['duplicati']['conteggi']); print('interpreti', len(inter)); print('classificazione', len(cl), 'sicuri', out['classificazione']['sicuri'])
print('universo-luogo', len(ul), 'famiglie', len(fam), 'senza hub', out['famiglie_varianti']['senza_hub']); print('apparizioni', dict(cnt)); print('kang', len(kf))
