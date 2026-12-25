#!/usr/bin/env python3
"""G1.10 — Censimento ritratti Secret Wars Draft: 120 combattenti -> identita' Atlante (stessa continuita' Terra-616) e stato immagini.
Deterministico, solo metadati. Output: data/draft/portrait_map.json, docs/arcade/g16/G110_CENSIMENTO.md (+ CSV modello).
Regola Atlante: un ritratto appartiene a UNA identita' e UNA continuita'. Mai assegnare automaticamente un'altra continuita'."""
import json, glob, re, csv, os, sys, unicodedata, collections
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def P(*a): return os.path.join(R, *a)
def norm(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\(.*?\)', ' ', s)           # via le parentesi: "Spider-Man (Peter Parker)" -> "spider-man"
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()
def full(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()
roster = json.load(open(P('arcade/draft/tattico/roster120.json')))
_at = P('data/atlante/espansione/at11_registro.json')
AT11 = set(json.load(open(_at))['voci']) if os.path.exists(_at) else set()
# --- sorgenti di identita' (solo metadati)
recs = []   # (id, nome, universo, origine)
for i in json.load(open(P('data/atlante/identita.json')))['identita']:
    recs.append((i['id'], i['nome'], i.get('universo'), 'identita.json', i.get('alias', [])))
for f in sorted(glob.glob(P('data/atlante/espansione/canon/*.jsonl'))):
    for line in open(f, encoding='utf-8'):
        try: x = json.loads(line)
        except Exception: continue
        if x.get('tipo') == 'identita': recs.append((x['id'], x['nome'], x.get('universo'), os.path.basename(f), x.get('alias', [])))
NOMI = {i[0]: i[1] for i in recs}
UNIV = collections.defaultdict(set)      # continuita' dichiarate per ogni id (in registro e canon): un id con piu' continuita' e' in CONFLITTO
for i in recs:
    if i[2]: UNIV[i[0]].add(i[2])
by = collections.defaultdict(list)
seen = set()
for id_, nome, uni, org, al in recs:
    if (id_, org) in seen: continue
    seen.add((id_, org))
    for n in {full(nome), norm(nome)} | {full(a) for a in (al or []) if isinstance(a, str)}:
        if n: by[n].append((id_, nome, uni, org))
# alias editoriali espliciti Draft -> nome canonico fumetti (nessuna inferenza: solo identita' dichiarate)
ALIAS = {'iron-man': ['tony stark'], 'captain-america': ['steve rogers'], 'hulk': ['bruce banner'], 'black-widow': ['natasha romanoff'],
         'hawkeye': ['clint barton'], 'winter-soldier': ['bucky barnes'], 'daredevil': ['matt murdock'], 'wolverine': ['logan', 'james howlett'],
         'spider-man-peter-parker': ['peter parker'], 'spider-man-miles-morales': ['miles morales'], 'spider-gwen': ['gwen stacy'],
         'doctor-strange': ['stephen strange'], 'black-panther': ['t challa'], 'captain-marvel': ['carol danvers'], 'professor-x': ['charles xavier'],
         'mr-fantastic': ['reed richards'], 'ghost-rider': ['johnny blaze'], 'moon-knight': ['marc spector']}
# Correzioni editoriali verificate a mano sui nomi del registro (non inferenze): Draft id -> id Atlante Terra-616
OVR = {'captain-marvel': 'id-carol-danvers-earth-616', 'ms-marvel-kamala-khan': 'id-kamala-khan-earth-616', 'spider-man-peter-parker': 'id-spider-man-earth-616',
       'spider-woman-jessica-drew': 'id-jessica-drew-earth-616', 'gladiator-kallark': 'id-gladiator'}   # sempre con CONFERMA dell'utente (ponte 'conferma')
# AT1.2: abbinamenti risolti dall'arricchimento dei 120 combattenti (data/draft/at12_bridge.json): solo dove il censimento non aveva identita' e SEMPRE con conferma dell'utente
_b12 = P('data/draft/at12_bridge.json')
_B12 = json.load(open(_b12)) if os.path.exists(_b12) else {}
if os.path.exists(_b12):
    for _k, _v in json.load(open(_b12)).items():
        if _v.get('atlante_id') and not _v.get('prec') and _k not in OVR and _v['atlante_id'] in NOMI and (UNIV.get(_v['atlante_id']) or {'uni-earth-616'}) == {'uni-earth-616'}: OVR[_k] = _v['atlante_id']
# AT1.3: Vision aveva due identita' Terra-616 (id-vision-earth-616 con alias e dati; id-vision senza alias ne' dati). Decisione documentata: si adotta quella esplicita; id-vision resta nel registro (nessuna fusione) ed e' segnalata come possibile duplicato.
OVR.setdefault('vision', 'id-vision-earth-616')
DUPLICATI_SEGNALATI = {'id-vision': 'id-vision-earth-616'}
# Forme/trasformazioni/identita' d'azione: il ritratto e' PROPRIO della carta (mai quello dell'identita' civile in automatico)
VARIANTI = {'phoenix': 'id-jean-grey-earth-616', 'rune-king-thor': None, 'zarathos': None, 'anti-venom': 'id-eddie-brock-earth-616',
            'agent-venom': 'id-flash-thompson', 'spider-gwen': 'id-gwen-stacy-earth-616', 'scarlet-spider-ben-reilly': 'id-ben-reilly-earth-616',
            'winter-soldier': 'id-bucky-barnes-earth-616', 'archangel': 'id-warren-worthington-iii'}
def uslug(n): return re.sub(r'[^a-z0-9]+', '-', full(n)).strip('-')
out = {}
stat = collections.Counter()
for r in roster:
    # punteggio: 3 = nome canonico identico (anche senza parentesi); 2 = alias editoriale esplicito Draft->identita'; 1 = alias dell'identita' (meno affidabile)
    sc = {}
    full_n, norm_n = full(r['name']), norm(r['name'])
    for k, c in ((k, c) for k in {full_n, norm_n} for c in by.get(k, [])):
        isnome = full(c[1]) == k or norm(c[1]) == k
        sc[c[0]] = (max(sc.get(c[0], (0, c))[0], 3 if isnome else 1), c)
    for a in ALIAS.get(r['id'], []):
        for c in by.get(a, []):
            if full(c[1]) == a or norm(c[1]) == a: sc[c[0]] = (max(sc.get(c[0], (0, c))[0], 2), c)
    pm = re.search(r'\((.*?)\)', r['name']); person = full(pm.group(1)) if pm else None
    if person and r['id'] not in OVR:       # «Spider-Man (Miles Morales)» non puo' prendere l'identita' di Peter solo perche' il nome base coincide
        sc = {k: v for k, v in sc.items() if person in full(v[1][1])}
    best = max((v[0] for v in sc.values()), default=0)
    c616 = [v[1] for v in sc.values() if v[1][2] == 'uni-earth-616' and v[0] == best]
    allc616 = [v[1] for v in sc.values() if v[1][2] == 'uni-earth-616']
    cvar = [v[1] for v in sc.values() if v[1][2] != 'uni-earth-616' and v[0] >= 2]
    # doppioni dello stesso personaggio (stesso nome, id con suffisso -qNNN da Wikidata): si tiene l'id senza suffisso
    if len(c616) > 1:
        base = [c for c in c616 if not re.search(r'-q\d+$', c[0])]
        if len(base) == 1: c616 = base
    conflitto = [c for c in c616 if UNIV[c[0]] != {'uni-earth-616'}]
    c616 = [c for c in c616 if UNIV[c[0]] == {'uni-earth-616'}]
    senza = [v[1] for v in sc.values() if v[1][2] is None and not UNIV[v[1][0]] and v[0] >= 2]
    if len(c616) == 1: cls, tgt = 'esatta-616', c616[0][0]
    elif len(c616) > 1: cls, tgt = 'ambigua-616', None
    elif conflitto: cls, tgt = 'continuita-in-conflitto', None
    elif senza: cls, tgt = 'continuita-non-dichiarata', None
    elif cvar: cls, tgt = 'solo-altra-continuita', None
    else: cls, tgt = 'nessuna-identita', None
    if r['id'] in OVR and UNIV.get(OVR[r['id']]) == {'uni-earth-616'}: cls, tgt = 'esatta-616', OVR[r['id']]
    if r['id'] in VARIANTI and cls in ('esatta-616', 'nessuna-identita', 'ambigua-616'):
        base = VARIANTI[r['id']] or tgt
        if base and UNIV.get(base) == {'uni-earth-616'}: tgt = base
        else: tgt = None; cls = 'ambigua-616' if cls == 'ambigua-616' else cls
    var = r['id'] in VARIANTI or r['version'] != 'standard'
    brg = 'no'
    if cls == 'esatta-616' and not var and r['id'] in OVR: brg = 'conferma'
    elif cls == 'esatta-616' and not var: brg = 'auto' if (full(NOMI.get(tgt, '')).replace(' earth 616', '') == full(r['name']) or norm(NOMI.get(tgt, '')) == norm(r['name'])) else 'conferma'
    elif cls == 'esatta-616' and var and tgt: brg = 'no'
    if brg == 'auto' and tgt in AT11: brg = 'conferma'   # AT1.1: identita' la cui continuita' e' stata ripulita dalla contaminazione: il ritratto privato gia' salvato sull'ID potrebbe riferirsi a un'altra versione -> mai in automatico
    stat[cls] += 1
    # AT1.3 — due collegamenti SEPARATI: (1) dossier = scheda dell'Atlante a cui il combattente rimanda SEMPRE (anche forme e mantelli); (2) ritratto = unica sorgente da cui un'immagine puo' essere letta (stessa incarnazione, mai automatica per forme/varianti)
    d12 = _B12.get(r['id']) or {}; did = d12.get('atlante_id') or tgt
    drel = 'identita' if (did and not var) else ('forma-o-mantello-di' if did else None)
    ritr = {'fonte_id': tgt if brg != 'no' else None, 'ponte': brg, 'motivo': ('variante/forma/mantello: ritratto proprio, mai quello di un\'altra incarnazione' if var else ('identita\' Terra-616 esatta: lettura solo dopo conferma dell\'utente' if brg == 'conferma' else ('identita\' Terra-616 esatta con nome coincidente' if brg == 'auto' else 'nessuna identita\' Terra-616 univoca con ritratto assegnabile')))}
    out[r['id']] = {'nome': r['name'], 'gruppo': r['group'], 'versione': r['version'], 'continuita': 'uni-earth-616',
                    'dossier': {'id': did, 'nome': NOMI.get(did), 'rel': drel}, 'ritratto': ritr,
                    'classe': cls, 'atlante_id': tgt, 'atlante_nome': NOMI.get(tgt), 'variante': var, 'ponte': brg,
                    'candidati_616': [c[0] for c in (c616 if cls == 'ambigua-616' else [])], 'punteggio': best, 'altre_continuita': [{'id': c[0], 'nome': c[1], 'universo': c[2]} for c in cvar][:6]}
json.dump({'schema': 'tva-draft-portrait-map/2', 'nota': 'Solo metadati. dossier.id = scheda dell\'Atlante (sempre valorizzata per i 120); ritratto.fonte_id = unica identita\' da cui leggere un\'immagine (stessa incarnazione). atlante_id (compat.) = ritratto.fonte_id. Valorizzato SOLO con una identita\' unica nella stessa continuita\' (Terra-616). Le altre continuita\' non si assegnano mai in automatico.',
           'conteggi': dict(stat), 'duplicati_segnalati': DUPLICATI_SEGNALATI, 'voci': out}, open(P('data/draft/portrait_map.json'), 'w'), ensure_ascii=False, indent=1)
# copia di runtime (minima, solo metadati) letta dal gioco
json.dump({'schema': 'tva-draft-portrait-map/2', 'voci': {k: {'nome': v['nome'], 'dossier_id': v['dossier']['id'], 'dossier_nome': v['dossier']['nome'], 'dossier_rel': v['dossier']['rel'], 'ritratto_id': v['ritratto']['fonte_id'], 'atlante_id': v['atlante_id'], 'ponte': v['ponte'], 'variante': v['variante'], 'classe': v['classe']} for k, v in out.items()}},
          open(P('arcade/draft/tattico/portrait_map.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(dict(stat)); print(collections.Counter(v['ponte'] for v in out.values()), 'varianti', sum(v['variante'] for v in out.values()))

# ---------- modello CSV + report (solo metadati) ----------
os.makedirs(P('docs/arcade/g16'), exist_ok=True)
man = json.load(open(P('arcade/assets/draft_portraits/manifest.json')))['portraits']
cand = {v['id'] for v in json.load(open(P('data/atlante/espansione/ritratti_candidati.json')))['voci']}
pri12 = [x['id'] for x in json.load(open(P('arcade/draft/tattico/roster12.json')))]
rows = []
for r in roster:
    v = out[r['id']]
    rows.append([r['id'], r['name'], r['group'], v['continuita'], v['atlante_id'] or '', v['classe'], 'si' if v['variante'] else 'no', v['ponte'],
                 man.get(r['id'], {}).get('status', 'missing'), 'MANCANTE', '', '', '', ''])
with open(P('data/draft/ritratti_modello.csv'), 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.writer(f, delimiter=';')
    w.writerow(['id', 'nome', 'gruppo', 'continuita', 'atlante_id', 'classe_abbinamento', 'variante', 'ponte_atlante', 'placeholder_attuale', 'stato_ritratto', 'file', 'autore_o_fonte', 'licenza_o_permesso', 'autorizzata(si/no)'])
    w.writerows(rows)
md = ['# G1.10 — Censimento ritratti Secret Wars Draft (120 combattenti)', '',
      'Generato da `tools/g110_censimento.py` (solo metadati, deterministico). Immagini autorizzate presenti nel repository: **0**. I 120 file attuali in `arcade/assets/draft_portraits/` sono manichini procedurali originali (`test_stylized`, nessun diritto Marvel, NON ritratti).', '',
      '## Abbinamento all\'identità Atlante (continuità Terra-616)', '',
      '| Classe | N | Significato |', '|---|---|---|',
      '| esatta-616 | %d | identità unica nella stessa continuità (Terra-616): il ponte di sola lettura può mostrare il ritratto privato già presente nell\'Atlante |' % stat['esatta-616'],
      '| ambigua-616 | %d | più identità plausibili (es. Vision: id duplicati): nessun abbinamento automatico |' % stat['ambigua-616'],
      '| continuita-non-dichiarata | %d | nel registro esiste un\'identità con quel nome ma SENZA continuità dichiarata: non si presume Terra-616 |' % stat['continuita-non-dichiarata'],
      '| continuita-in-conflitto | %d | lo stesso id compare con continuità diverse (es. Juggernaut, Enchantress, Mephisto): da risolvere nel registro prima di usarlo |' % stat['continuita-in-conflitto'],
      '| solo-altra-continuita | %d | esiste solo la versione MCU/animata/altra: **mai** assegnata in automatico |' % stat['solo-altra-continuita'],
      '| nessuna-identita | %d | nessuna scheda (es. Rune King Thor, Richard Rider) |' % stat['nessuna-identita'], '',
      'Ponte Atlante: automatico = %d · con conferma esplicita dell\'utente = %d · nessuno = %d. Varianti/trasformazioni con ritratto proprio obbligatorio: %d.' % (
          sum(v['ponte'] == 'auto' for v in out.values()), sum(v['ponte'] == 'conferma' for v in out.values()), sum(v['ponte'] == 'no' for v in out.values()), sum(v['variante'] for v in out.values())), '',
      'Candidati Atlante (TMDB, archiviazione sospesa per i termini non confermati) per le identità abbinate: %d — sono scene/foto di interpreti di altre continuità, quindi NON utilizzabili come ritratti Terra-616.' % sum(1 for v in out.values() if v['atlante_id'] in cand), '',
      '## Elenco completo', '', '| id | nome | identità Atlante | classe | variante | ponte | stato |', '|---|---|---|---|---|---|---|']
for r in roster:
    v = out[r['id']]
    md.append('| %s | %s | %s | %s | %s | %s | MANCANTE |' % (r['id'], r['name'], v['atlante_id'] or '—', v['classe'], 'sì' if v['variante'] else 'no', v['ponte']))
md += ['', 'Modello di importazione compilabile: `data/draft/ritratti_modello.csv` (120 righe).']
open(P('docs/arcade/g16/G110_CENSIMENTO.md'), 'w').write('\n'.join(md))
