#!/usr/bin/env python3
"""AT1.2 - schede approfondite dei 120 combattenti del Draft.
Legge: data/draft/portrait_map.json (120 combattenti), raccolta mirata at12_raw.json (branch db-raw), canon/relazioni dell'Atlante.
Scrive (con --scrivi): data/atlante/espansione/canon/w10_at12_identita.jsonl (identita' Terra-616 mancanti: SOLO con pagina Marvel Database Earth-616 + voce Wikidata con articolo Wikipedia),
  data/atlante/espansione/at12_schede.json (per atlante_id: sezioni in italiano + matrice campo->stato/fonti), data/draft/at12_bridge.json (combattente -> identita' risolta),
  docs/consolidamento/at12_audit.json.
Regole: nessun testo copiato (frasi originali costruite da parametri brevi); una fonte secondaria singola = 'documentata-fonte-singola'; «verificata» SOLO con accordo di >= 2 FAMIGLIE di fonte indipendenti
(famiglie: fandom [Marvel Database + MCU Wiki, trattate come una sola], wikidata, relazioni-db [Wikidata+Wikipedia gia' verificate dalla pipeline]); piu' riferimenti della stessa famiglia NON bastano.
Fumetti (Terra-616) e incarnazioni cinematografiche sono SEMPRE separati. Uso: python3 tools/at12_build.py [--scrivi] [--raw PERCORSO]"""
import json, re, sys, pathlib, collections, urllib.parse
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from db_w1_build import dedup_canon
R = pathlib.Path(__file__).resolve().parent.parent; E = R/'data/atlante/espansione'
RAW = pathlib.Path(sys.argv[sys.argv.index('--raw') + 1]) if '--raw' in sys.argv else pathlib.Path('/tmp/raw/at12_raw.json')
def norm(s): return re.sub(r'[^a-z0-9]+', ' ', (s or '').lower().replace('&', ' and ')).strip()
def lista(v, n=8): return ', '.join('«%s»' % x for x in list(dict.fromkeys(v))[:n])
def spezza(v):
    out = []
    for x in re.split(r'\s*(?:;|\*|\n|<br\s*/?>|\band\b)\s*', str(v or '')):
        x = re.sub(r'\([^)]*\)', '', x).strip(' ,.')
        if x and len(x) <= 60: out.append(x)
    return list(dict.fromkeys(out))
POTERI = {'Energy Projection', 'Flight', 'Force Field', 'Martial Arts', 'Energy Manipulation', 'Astral Projection', 'Energy Absorption', 'Claws', 'Concussive Blasts', 'Immortality', 'Appearance Alteration', 'Illusions', 'Fencing', 'Advanced Longevity', 'Cosmic Awareness', 'Fangs', 'Invulnerability', 'Fire Generation', 'Healing', 'Electricity Generation', 'Disease Immunity', 'Camouflage', 'Intangibility', 'Superhuman Strength', 'Hypnosis', 'Multilingual', 'Regeneration', 'Fire Manipulation', 'Superhuman Durability', 'Danger Sense', 'Clairvoyance', 'Disintegration', 'Athletic Skills', 'Computer Hacking Skills', 'Energy Construct Creation', 'Heat Generation', 'Mind Control', 'Empathy', 'Extrasensory Perception', 'Disruption', 'Invisibility', 'Shapeshifting', 'Energy Senses', 'Matter Manipulation', 'Biological Manipulation', 'Superhuman Speed', 'Chi Manipulation', 'Cold Immunity', 'Fire Immunity', 'Heat Immunity', 'Adaptation', 'Duplication', 'Espionage', 'Telepathy', 'Telekinesis', 'Teleportation', 'Time Travel', 'Size Alteration', 'Magic', 'Weather Manipulation', 'Super-Speed', 'Superhuman Reflexes', 'Superhuman Agility', 'Superhuman Stamina', 'Longevity', 'Reality Manipulation', 'Probability Manipulation', 'Density Control', 'Sonic Manipulation', 'Gravity Manipulation', 'Darkforce Manipulation', 'Telepathic Resistance', 'Technopathy', 'Mimicry', 'Possession', 'Precognition', 'Weapon Master', 'Marksmanship', 'Genius Intellect', 'Super-Strength', 'Elemental Manipulation', 'Ice Generation', 'Magnetism', 'Lightning Generation', 'Light Manipulation', 'Sound Manipulation', 'Wall-Crawling', 'Web-Slinging', 'Spider-Sense', 'Webbing', 'Absorption', 'Transmutation', 'Dimensional Travel', 'Portal Creation', 'Sorcery', 'Mysticism', 'Combat Skills', 'Stealth', 'Leadership'}
GRID = {'Intelligence': 'Intelligenza', 'Strength': 'Forza', 'Speed': 'Velocità', 'Durability': 'Resistenza', 'Energy Projection': 'Proiezione di energia', 'Fighting Skills': 'Abilità di combattimento'}
EQUIP = re.compile(r'(Armor Users|Blade User|Hammer|Shield|Weapon|Sword|Gauntlet|Suit|Wielder|Users?$)', re.I)
OSPITE = re.compile(r'^(Hosts? of|Former Hosts? of)\s+(.+)$', re.I)
def pagina_ok(p, nome, rea):
    return bool(p) and not p.get('disambigua') and (rea in (p.get('infobox', {}).get('reality', '') or rea) or p['titolo'].endswith('(%s)' % rea.replace('Earth-', 'Earth-')))
def scegli_md(rs, md, nome, hint, extra=()):
    # prima pagina Earth-616 non di disambiguazione, il cui titolo base coincide con il nome (o con il nome dichiarato nell'infobox/alias); mai scelte «per somiglianza» debole
    cand = [t for t in rs['md'] if md.get(t)]
    n = norm(nome); best = None; ex = {norm(x) for x in extra if x}; ex.discard('')
    for t in cand:
        p = md[t]; base = norm(re.sub(r'\s*\([^)]*\)\s*$', '', p['titolo']))
        ib = p.get('infobox', {}); nomi = {base, norm(ib.get('name', '')), norm(ib.get('currentalias', ''))} | {norm(x) for x in spezza(ib.get('aliases', ''))}
        if not p['titolo'].endswith('(Earth-616)'): continue
        if re.search(r'\((?!Earth-616)[^)]*\)\s*\(Earth-616\)$', p['titolo']): continue    # varianti di un'altra linea temporale/forma: non la voce principale
        if n in nomi or (ex & {base}) or any(n in x or x in n for x in nomi if len(x) > 3):
            if best is None: best = t
    return best
def scegli_wd(rs, wd, nome, md_p):
    # Wikidata: voce con sitelink enwiki, descrizione Marvel/comics/fictional e (label o alias) coerenti con il nome o con i nomi dell'infobox Marvel Database; i candidati MCU/film non sono ammessi per il fumetto
    nomi = {norm(nome)}
    if md_p:
        ib = md_p.get('infobox', {}); nomi |= {norm(re.sub(r'\s*\([^)]*\)\s*$', '', md_p['titolo'])), norm(ib.get('name', '')), norm(ib.get('currentalias', ''))} | {norm(x) for x in spezza(ib.get('aliases', ''))}
    nomi.discard('')
    ok = []; t1 = []
    for q in rs.get('wd') or []:
        e = wd.get(q)
        if not e: continue
        d = (e['d'].get('en') or '').lower(); lab = norm(e['l'].get('en')); al = {norm(x) for x in e['a'].get('en', [])} | {norm(x) for x in e['a'].get('it', [])}
        if not (('marvel' in d and 'comics' in d) or 'fictional character in marvel comics' in d or 'marvel comics' in d): continue
        if 'marvel cinematic' in d or 'film' in d or 'episode' in d or 'television' in d: continue
        if not e['sl'].get('enwiki'): continue
        if lab in nomi: t1.append(q)
        elif al & nomi: ok.append(q)
    return t1 if t1 else ok
# Decisioni di identita' DOCUMENTATE (verificate sui dati del canon: la voce esiste, e' Terra-616 e porta lo stesso QID/articolo): evitano duplicati di identita' gia' presenti con nome diverso
OVR = {'drax': ('id-drax-the-destroyer-earth-616', 'Q898039'), 'agent-venom': ('id-flash-thompson-q552000', 'Q552000'), 'nova-richard-rider': ('id-nova-q2356215', 'Q2356215')}
# AT1.3 — decisioni editoriali sulla PAGINA Marvel Database (Terra-616) della voce principale. Perche': in AT1.2 il ripiego W5.b e il confronto per sottostringa avevano scelto
# pagine di organizzazioni, navi, simulacri e varianti («Church of Thor», «Nova Corps», «Ship (Star-Lord)», «Wanda Maximoff (Onslaught Reborn)»...), e i loro fatti finivano nel dossier sbagliato.
# Regola: solo la pagina principale del personaggio (titolo con la sola parentesi (Earth-616), nome civile o nome d'arte univoco) oppure None = «non disponibile».
# Dove la pagina principale non e' stata raccolta o il Draft non specifica quale personaggio (es. Ant-Man: Pym o Lang) NON si sceglie «per somiglianza»: i campi restano non disponibili.
PAGINA = {'iron-man': 'Anthony Stark (Earth-616)', 'thor': 'Thor Odinson (Earth-616)', 'hulk': 'Bruce Banner (Earth-616)', 'black-widow': 'Natalia Romanova (Earth-616)', 'scarlet-witch': 'Wanda Maximoff (Earth-616)',
          'ant-man': None, 'wasp': 'Janet Van Dyne (Earth-616)', 'falcon': None, 'luke-cage': 'Luke Cage (Earth-616)', 'daredevil': None, 'rune-king-thor': None, 'punisher': None,
          'mr-fantastic': 'Reed Richards (Earth-616)', 'human-torch': None, 'the-thing': None, 'cyclops': 'Scott Summers (Earth-616)', 'colossus': None, 'deadpool': None,
          'apocalypse': 'En Sabah Nur (Earth-616)', 'beast': None, 'bishop': None, 'sabretooth': 'Victor Creed (Earth-616)', 'venom': 'Edward Brock (Earth-616)', 'carnage': 'Cletus Kasady (Earth-616)',
          'green-goblin': 'Norman Osborn (Earth-616)', 'doctor-octopus': 'Otto Octavius (Earth-616)', 'mysterio': 'Quentin Beck (Earth-616)', 'black-cat': None, 'spider-man-2099': None,
          'kingpin': 'Wilson Fisk (Earth-616)', 'electro': 'Maxwell Dillon (Earth-616)', 'thanos': 'Thanos (Earth-616)', 'loki': 'Loki Laufeyson (Earth-616)', 'doctor-doom': 'Victor von Doom (Earth-616)',
          'galactus': None, 'star-lord': 'Peter Quill (Earth-616)', 'gamora': 'Gamora (Earth-616)', 'mantis': None, 'moon-knight': None, 'ghost-rider': None, 'namor': 'Namor McKenzie (Earth-616)',
          'sentry': None, 'nova-richard-rider': 'Richard Rider (Earth-616)', 'hyperion': None, 'doctor-voodoo': 'Jericho Drumm (Earth-616)', 'kang-the-conqueror': 'Nathaniel Richards (Earth-616)', 'red-skull': 'Johann Shmidt (Earth-616)'}
def main():
    pm = json.load(open(R/'data/draft/portrait_map.json'))['voci']
    raw = json.load(open(RAW)); ric, md, mcu, wd = raw['ricerca'], raw['md'], raw['mcu'], raw['wd']
    w5b = RAW.parent / 'w5b_marveldb.json'
    if w5b.exists():   # pagine Marvel Database gia' raccolte da W5.b: stesso formato, stesso filtro (solo fatti brevi); le pagine at12 prevalgono
        W5 = json.load(open(w5b)); md = dict(W5.get('pagine', {}), **{t: p for t, p in md.items() if p}); W5R = W5.get('ricerca', {})
    else: W5R = {}
    rows = []
    for f in sorted((E/'canon').glob('w*_*.jsonl')) + sorted((E/'canon').glob('storico.jsonl')):
        for l in f.read_text().splitlines():
            if l.strip(): rows.append(json.loads(l))
    canon = {r['id']: r for r in dedup_canon(rows)}
    rel = json.load(open(E/'relazioni_db.json'))['relazioni']
    relby = collections.defaultdict(list)
    for r in rel: relby[r['da']].append(r); relby[r['a']].append(r)
    audit = {}; schede = {}; nuove = []; bridge = {}
    nome_di = {i: c.get('nome') or i for i, c in canon.items()}
    for k, v in pm.items():
        rs = ric.get(k, {'md': [], 'mcu': [], 'wd': []}); nome = v['nome']
        w0 = scegli_wd(rs, wd, nome, None)   # primo giro: nomi dalla voce Wikidata (etichetta e alias) per riconoscere la pagina col nome civile
        ex = []
        for q in w0[:1]: ex = [wd[q]['l'].get('en')] + wd[q]['a'].get('en', []) + wd[q]['a'].get('it', [])
        mdt = None
        if v.get('atlante_id') and v['atlante_id'] in canon and v['ponte'] != 'no':   # percorso 1: titolo gia' risolto da W5.b per la voce canonica
            t0 = W5R.get(canon[v['atlante_id']].get('nome', ''))
            if isinstance(t0, str) and md.get(t0) and t0.endswith('(Earth-616)') and not md[t0].get('disambigua'): mdt = t0
        rs2 = dict(rs, md=list(dict.fromkeys(rs['md'] + [t for t in md if t.endswith('(Earth-616)') and t.count('(') == 1 and norm(re.sub(r'\s*\([^)]*\)$', '', t)) in {norm(x) for x in ex + [nome]}])))
        if k in PAGINA: mdt = PAGINA[k] if PAGINA[k] and md.get(PAGINA[k]) and not md[PAGINA[k]].get('disambigua') else None   # AT1.3: decisione editoriale esplicita (anche «nessuna pagina»)
        else: mdt = mdt or scegli_md(rs2, md, nome, v.get('atlante_nome'), ex)
        mdp = md.get(mdt) if mdt else None
        wq = scegli_wd(rs, wd, nome, mdp)
        aid = v.get('atlante_id'); stato_id = v['ponte']
        if aid and aid not in canon: aid = None
        a = {'md': mdt, 'wd_candidati': wq, 'atlante_id_precedente': v.get('atlante_id')}
        if k in OVR and OVR[k][0] in canon and canon[OVR[k][0]].get('universo') == 'uni-earth-616' and (canon[OVR[k][0]].get('ids_esterni') or {}).get('wikidata') == OVR[k][1]:
            aid = OVR[k][0]; stato_id = 'conferma'; a['nota'] = 'identita\' gia\' presente nel canon con nome diverso (stesso QID %s, Terra-616): nessun duplicato' % OVR[k][1]
            if not wq and OVR[k][1] in wd: wq = [OVR[k][1]]
        # identita' mancante: si crea SOLO con pagina Marvel Database Earth-616 + voce Wikidata (articolo Wikipedia) coerenti e univoche
        if not aid and mdp and len(wq) == 1 and k not in OVR:
            q = wq[0]; e = wd[q]; base = re.sub(r'\s*\([^)]*\)\s*$', '', mdp['titolo'])
            X = e['l'].get('en') or nome
            nid = 'id-' + re.sub(r'[^a-z0-9]+', '-', norm(X)).strip('-') + '-earth-616'
            if nid not in canon:
                alias = sorted(set([x for x in e['a'].get('en', []) if len(x) < 60] + spezza(mdp['infobox'].get('aliases', '')) + [base]) - {nome})[:20]
                nuove.append({'alias': alias, 'descrizione': {'en': e['d'].get('en'), 'it': e['d'].get('it')}, 'fonti': [
                    {'fonte': 'Wikidata', 'licenza': 'CC0', 'url': 'https://www.wikidata.org/wiki/' + q},
                    {'fonte': 'Wikipedia - solo riferimento', 'licenza': 'CC BY-SA 4.0 (nessun testo copiato)', 'url': 'https://en.wikipedia.org/wiki/' + urllib.parse.quote((e['sl']['enwiki']).replace(' ', '_'))},
                    {'fonte': 'Marvel Database (Fandom)', 'licenza': 'CC BY-SA 3.0 (solo fatti)', 'url': mdp.get('url') or ''}],
                    'gruppi': ['at12:draft'], 'id': nid, 'ids_esterni': {'wikidata': q}, 'livello': 'C', 'nome': X + ' (Earth-616)', 'origine': 'AT12', 'stato_verifica': 'verificata', 'tipo': 'identita', 'universo': 'uni-earth-616',
                    'wikipedia': {'en': e['sl'].get('enwiki'), 'it': e['sl'].get('itwiki')}})
                canon[nid] = nuove[-1]; nome_di[nid] = nome
            aid = nid; stato_id = 'conferma'; a['creata'] = True
        if not aid and mdp and not wq and k != 'rune-king-thor' and k not in OVR:
            nid = 'id-' + re.sub(r'[^a-z0-9]+', '-', norm(nome)).strip('-') + '-earth-616'
            if nid not in canon:
                alias = sorted(set(spezza(mdp['infobox'].get('aliases', '')) + [re.sub(r'\s*\([^)]*\)\s*$', '', mdp['titolo'])]) - {nome})[:20]
                nuove.append({'alias': alias, 'fonti': [{'fonte': 'Marvel Database (Fandom)', 'licenza': 'CC BY-SA 3.0 (solo fatti)', 'url': mdp.get('url') or ''}], 'gruppi': ['at12:draft'], 'id': nid, 'livello': 'C', 'nome': nome, 'origine': 'AT12',
                              'stato_verifica': 'documentata-fonte-singola', 'tipo': 'identita', 'universo': 'uni-earth-616', 'ids_esterni': {}})
                canon[nid] = nuove[-1]; nome_di[nid] = nome
            aid = nid; stato_id = 'conferma'; a['creata'] = True; a['creata_da'] = 'solo Marvel Database (nessuna voce Wikidata univoca)'
        if k == 'rune-king-thor' and 'id-thor-earth-616' in canon: aid = 'id-thor-earth-616'; stato_id = 'conferma'; a['nota'] = 'forma di Thor Odinson (Terra-616): stessa scheda, nessun duplicato'
        if k == 'vision' and not aid and 'id-vision-earth-616' in canon: aid = 'id-vision-earth-616'; stato_id = 'conferma'; a['nota'] = 'tra le due voci Terra-616 si adotta quella con nome esplicito «Vision (Earth-616)» (Q2307071)'
        a['atlante_id'] = aid; a['ponte'] = stato_id
        bridge[k] = {'prec': v.get('atlante_id'), 'atlante_id': aid, 'ponte': stato_id, 'md': mdt, 'wd': wq[0] if len(wq) == 1 else None, 'creata': bool(a.get('creata'))}
        # ---- campi (fumetto, Terra-616) ----
        ib = (mdp or {}).get('infobox', {}); cats = (mdp or {}).get('categorie', [])
        C = {}   # categoria -> {'v': dati, 'stato':..., 'fonti': [..]}
        fandom = {'famiglia': 'fandom', 'titolo': (mdp or {}).get('titolo'), 'url': (mdp or {}).get('url')} if mdp else None
        w = wd.get(wq[0]) if len(wq) == 1 else None
        wdf = {'famiglia': 'wikidata', 'titolo': w['l'].get('en'), 'url': 'https://www.wikidata.org/wiki/' + wq[0]} if w else None
        # identita'
        ali = []
        for x in (ib.get('currentalias'), ib.get('aliases'), ib.get('nicknames')): ali += spezza(x)
        walias = (w['a'].get('en', []) + w['a'].get('it', [])) if w else []
        accordo = bool(w and mdp and ({norm(x) for x in ali} | {norm(re.sub(r'\s*\([^)]*\)\s*$', '', mdp['titolo']))}) & ({norm(x) for x in walias} | {norm(w['l'].get('en'))}))
        idv = {}
        if ib.get('name'): idv['nome_civile'] = re.sub(r'\s+', ' ', ib['name']).strip()
        if ali: idv['alias'] = ali[:10]
        if walias: idv['alias_wikidata'] = [x for x in walias if len(x) < 60][:8]
        for kk, lab in (('origin', 'origine'), ('reality', 'realta'), ('creators', 'creatori'), ('first', 'prima_apparizione'), ('gender', 'genere'), ('citizenship', 'cittadinanza'), ('placeofbirth', 'luogo_nascita'), ('occupation', 'occupazione'), ('baseofoperations', 'base'), ('identity', 'identita_pubblica')):
            if ib.get(kk): idv[lab] = re.sub(r'\s+', ' ', ib[kk]).strip()
        if w and w['d'].get('it'): idv['descrizione_wikidata'] = w['d']['it']
        cc = canon.get(aid) if aid else None
        if not idv and cc:
            # nessun infobox raccolto: si espongono solo i campi gia' presenti nel canon (alias, QID, descrizione), stato = fonte singola
            if cc.get('alias'): idv['alias'] = [x for x in cc['alias'] if len(x) < 60][:10]
            d_ = (cc.get('descrizione') or {}).get('it') or (cc.get('descrizione') or {}).get('en')
            if d_: idv['descrizione_canon'] = d_
            if (cc.get('ids_esterni') or {}).get('wikidata'):
                wdf = wdf or {'famiglia': 'wikidata', 'titolo': cc.get('nome'), 'url': 'https://www.wikidata.org/wiki/' + cc['ids_esterni']['wikidata']}
        C['identita'] = {'v': idv, 'stato': 'verificata' if accordo else ('documentata-fonte-singola' if idv else 'nd'), 'fonti': [f for f in (fandom, wdf) if f],
                         'nota': 'nome e alias concordano tra Marvel Database e Wikidata (famiglie indipendenti)' if accordo else ('una sola famiglia di fonti' if idv else None)}
        # biografia e storia: solo fatti strutturati (nessuna prosa copiata)
        bio = {}
        for kk, lab in (('placeofbirth', 'nascita'), ('death', 'morte'), ('causeofdeath', 'causa_morte'), ('placeofdeath', 'luogo_morte'), ('killedby', 'ucciso_da'), ('education', 'istruzione'), ('maritalstatus', 'stato_civile')):
            if ib.get(kk): bio[lab] = re.sub(r'\s+', ' ', ib[kk]).strip()
        for c_ in cats:
            if c_ in ('Living Characters', 'Deceased Characters', 'Formerly Deceased', 'Resurrected', 'Killed Off-Panel'): bio.setdefault('stato_categorie', []).append(c_)
        C['biografia'] = {'v': bio, 'stato': 'documentata-fonte-singola' if bio else 'nd', 'fonti': [fandom] if bio else [], 'nota': 'la narrazione estesa non viene copiata dalle fonti: sono riportati solo fatti brevi'}
        # poteri, abilita', equipaggiamento, debolezze
        pot = [c_ for c_ in cats if c_ in POTERI]; grid = {}
        for c_ in cats:
            m = re.match(r'^Power Grid/([^/]+)/(.+)$', c_)
            if m and m.group(1) in GRID: grid[GRID[m.group(1)]] = m.group(2).strip()
        eq = [x for kk in ('weapons', 'equipment', 'transportation') for x in spezza(ib.get(kk))] + [c_ for c_ in cats if EQUIP.search(c_) and c_ not in POTERI and 'Characters' not in c_ and 'Members' not in c_ and 'Power Grid' not in c_][:6]
        deb = spezza(ib.get('weaknesses'))
        pv = {}
        if pot: pv['poteri'] = pot[:14]
        if grid: pv['griglia_potere'] = grid
        if ib.get('powers'): pv['poteri_infobox'] = re.sub(r'\s+', ' ', ib['powers']).strip()
        if ib.get('abilities'): pv['abilita_infobox'] = re.sub(r'\s+', ' ', ib['abilities']).strip()
        if eq: pv['equipaggiamento'] = eq[:8]
        if deb: pv['debolezze'] = deb[:6]
        C['poteri'] = {'v': pv, 'stato': 'documentata-fonte-singola' if pv else 'nd', 'fonti': [fandom] if pv else []}
        # affiliazioni, alleati, nemici: infobox Marvel Database + relazioni gia' verificate dall'Atlante (Wikidata + Wikipedia)
        af = {}
        for kk, lab in (('affiliation', 'affiliazioni'), ('allies', 'alleati'), ('enemies', 'nemici'), ('relatives', 'parenti'), ('leaders', 'guide')):
            x = spezza(ib.get(kk))
            if x: af[lab] = x[:10]
        verif = {'alleati': [], 'rivali': [], 'appartenenza': [], 'famiglia': []}
        if aid:
            for r in relby.get(aid, []):
                if r.get('verifica') != 'verificata' or r.get('classe') != 'narrativa': continue
                altro = r['a'] if r['da'] == aid else r['da']; nm = nome_di.get(altro) or altro
                t = r['tipo']
                if t == 'rivalita': verif['rivali'].append(nm)
                elif t in ('partner', 'alleanza', 'amicizia'): verif['alleati'].append(nm)
                elif t == 'appartenenza' and r['da'] == aid: verif['appartenenza'].append(nm)
                elif t.startswith('famiglia'): verif['famiglia'].append(nm)
        verif = {kk: list(dict.fromkeys(vv))[:10] for kk, vv in verif.items() if vv}
        if verif: af['relazioni_verificate'] = verif
        C['affiliazioni'] = {'v': af, 'stato': ('verificata' if verif and (af.get('affiliazioni') or af.get('alleati') or af.get('nemici')) and False else ('documentata-fonte-singola' if af else 'nd')), 'fonti': [fandom] if (af and fandom) else [],
                             'nota': 'le relazioni elencate come «verificate» provengono dalla pipeline Wikidata + Wikipedia dell\'Atlante; le liste di infobox sono di una sola famiglia'}
        # trasformazioni e varianti
        tr = {}
        ospite = [OSPITE.match(c_).group(2) for c_ in cats if OSPITE.match(c_)]
        if ospite: tr['ospite_di'] = ospite[:6]
        for c_ in cats:
            if c_ in ('Demonic Form', 'Shapeshifting', 'Size Alteration', 'Appearance Alteration'): tr.setdefault('capacita_di_trasformazione', []).append(c_)
        va = []
        if aid:
            nb = norm(nome_di.get(aid, nome)); nb = re.sub(r'\s+earth\s+\d+$', '', nb)
            for i, c in canon.items():
                if i != aid and c.get('tipo') in ('variante', 'identita') and (c.get('variante_di') == aid or (norm(re.sub(r'\s*\([^)]*\)\s*$', '', c['nome'])) == nb and c.get('universo') != 'uni-earth-616')):
                    va.append({'id': i, 'nome': c['nome'], 'universo': c.get('universo'), 'stato': c.get('stato_verifica')})
        if va: tr['varianti_atlante'] = va[:12]
        C['trasformazioni'] = {'v': tr, 'stato': 'documentata-fonte-singola' if tr else 'nd', 'fonti': [fandom] if tr else [], 'nota': 'varianti = voci dell\'Atlante in altre continuita\', mai fuse con questa'}
        # apparizioni e archi
        ap = {}
        for kk, lab in (('first', 'prima'), ('last', 'ultima'), ('appendix', 'appendici')):
            if ib.get(kk): ap[lab] = re.sub(r'\s+', ' ', ib[kk]).strip()
        C['apparizioni'] = {'v': ap, 'stato': 'documentata-fonte-singola' if ap else 'nd', 'fonti': [fandom] if ap else [], 'nota': 'archi narrativi non disponibili nelle fonti raccolte (solo prima/ultima apparizione)'}
        # incarnazione cinematografica (separata)
        mt = None   # AT1.3: titolo MCU Wiki UGUALE al nome (mai sottopagine «Personaggio/Variante» ne' titoli con aggettivi: «God Loki», «Thanos/Zombie Outbreak», «Vision/Chaos Magic Recreation»)
        for passo in (0, 1):
            for t in rs.get('mcu', []):
                p = mcu.get(t); base = norm(re.sub(r'\s*\([^)]*\)$', '', t))
                if not p or p.get('disambigua') or '/' in t or not (p['infobox'].get('actor') or p['infobox'].get('species')): continue
                if (passo == 0 and base in (norm(nome), norm(re.sub(r'\s*\([^)]*\)', '', nome)))) or (passo == 1 and norm(re.sub(r'\s*\([^)]*\)', '', nome)) and base.startswith(norm(re.sub(r'\s*\([^)]*\)', '', nome)) + ' the ')):
                    mt = t; break
            if mt: break
        fm = {}
        if mt:
            mi = mcu[mt]['infobox']
            for kk, lab in (('actor', 'interpreti'), ('realname', 'nome_reale'), ('status', 'stato'), ('species', 'specie'), ('affiliation', 'affiliazioni'), ('movie', 'film'), ('tvseries', 'serie')):
                if mi.get(kk): fm[lab] = re.sub(r'\s+', ' ', mi[kk]).strip()[:600]
        C['cinema'] = {'v': fm, 'stato': 'documentata-fonte-singola' if fm else 'nd', 'fonti': [{'famiglia': 'fandom', 'titolo': mt, 'url': mcu[mt].get('url')}] if mt else [],
                       'nota': 'incarnazione cinematografica (MCU Wiki), distinta dal fumetto Terra-616'}
        fonti = []
        if mdp: fonti.append({'famiglia': 'fandom', 'fonte': 'Marvel Database (Fandom, CC BY-SA 3.0, solo fatti)', 'url': mdp.get('url')})
        if mt: fonti.append({'famiglia': 'fandom', 'fonte': 'MCU Wiki (Fandom, CC BY-SA 3.0, solo fatti)', 'url': mcu[mt].get('url')})
        if w: fonti.append({'famiglia': 'wikidata', 'fonte': 'Wikidata (CC0)', 'url': 'https://www.wikidata.org/wiki/' + wq[0]})
        if w and w['sl'].get('enwiki'): fonti.append({'famiglia': 'wikipedia', 'fonte': 'Wikipedia EN (solo riferimento)', 'url': 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(w['sl']['enwiki'].replace(' ', '_'))})
        if w and w['sl'].get('itwiki'): fonti.append({'famiglia': 'wikipedia', 'fonte': 'Wikipedia IT (solo riferimento)', 'url': 'https://it.wikipedia.org/wiki/' + urllib.parse.quote(w['sl']['itwiki'].replace(' ', '_'))})
        for x in C.values(): x['fonti'] = [f for f in x['fonti'] if f]
        a['campi'] = {c: {'stato': x['stato'], 'n_fonti': len(x['fonti']), 'famiglie': sorted({f['famiglia'] for f in x['fonti']})} for c, x in C.items()}
        a['famiglie_totali'] = sorted({f['famiglia'] for f in fonti})
        audit[k] = a
        if aid:
            s = schede.setdefault(aid, {'combattenti': [], 'campi': C, 'fonti': fonti})
            s['combattenti'].append(k)
    return audit, schede, nuove, bridge, canon
if __name__ == '__main__':
    audit, schede, nuove, bridge, canon = main()
    cov = collections.Counter(); 
    for k, a in audit.items():
        for c, x in a['campi'].items(): cov[(c, x['stato'])] += 1
    print('combattenti', len(audit), 'schede', len(schede), 'nuove identita', len(nuove), 'senza identita', [k for k, b in bridge.items() if not b['atlante_id']])
    for c in ('identita', 'biografia', 'poteri', 'affiliazioni', 'trasformazioni', 'apparizioni', 'cinema'):
        print(' ', c, {s: cov[(c, s)] for s in ('verificata', 'documentata-fonte-singola', 'nd')})
    if '--scrivi' in sys.argv:
        if nuove: (E/'canon/w10_at12_identita.jsonl').write_text('\n'.join(json.dumps(r, ensure_ascii=False, sort_keys=True) for r in nuove) + '\n')
        json.dump({'schema': 'at12-schede-1', 'schede': schede}, open(E/'at12_schede.json', 'w'), ensure_ascii=False, indent=1, sort_keys=True)
        json.dump(bridge, open(R/'data/draft/at12_bridge.json', 'w'), ensure_ascii=False, indent=1, sort_keys=True)
        json.dump(audit, open(R/'docs/consolidamento/at12_audit.json', 'w'), ensure_ascii=False, indent=1, sort_keys=True)


# ---------------- composizione delle sezioni del dossier (usata da tools/db_dossier.py) ----------------
STATO_IT = {'verificata': 'verificata (fonti indipendenti concordi)', 'documentata-fonte-singola': 'documentata da una sola famiglia di fonti, non verificata', 'nd': 'dato non disponibile'}
RUMORE = re.compile(r'(facebook|twitter|instagram|skype|smartphone|computer|internet)\s+users', re.I)
ETI = {'nome_civile': 'Nome civile', 'alias': 'Alias', 'alias_wikidata': 'Altre denominazioni', 'origine': 'Origine', 'realta': 'Realtà di appartenenza', 'creatori': 'Creatori', 'prima_apparizione': 'Prima apparizione',
       'genere': 'Genere', 'cittadinanza': 'Cittadinanza', 'luogo_nascita': 'Luogo di nascita', 'occupazione': 'Occupazione', 'base': 'Base operativa', 'identita_pubblica': 'Identità pubblica', 'descrizione_wikidata': 'In breve (Wikidata)', 'descrizione_canon': 'In breve',
       'nascita': 'Nascita', 'morte': 'Morte', 'causa_morte': 'Causa della morte', 'luogo_morte': 'Luogo della morte', 'ucciso_da': 'Ucciso da', 'istruzione': 'Istruzione', 'stato_civile': 'Stato civile', 'stato_categorie': 'Stato (categorie della fonte)',
       'poteri': 'Poteri e abilità (categorie della fonte)', 'abilita': 'Abilità', 'equipaggiamento': 'Equipaggiamento (categorie della fonte)', 'armi': 'Armi', 'debolezze': 'Debolezze', 'livelli_potere': 'Livelli di potere (scala della fonte)',
       'alleati': 'Alleati', 'rivali': 'Nemici e rivali', 'appartenenza': 'Appartenenza', 'famiglia': 'Famiglia', 'relazioni_verificate': 'Relazioni verificate dall\'Atlante', 'affiliazioni': 'Affiliazioni', 'parenti': 'Parenti', 'nemici': 'Nemici',
       'interpreti': 'Interprete', 'nome_reale': 'Nome del personaggio', 'specie': 'Specie', 'stato': 'Stato', 'apparizioni_prima': 'Prima apparizione', 'apparizioni_ultima': 'Ultima apparizione', 'film': 'Film', 'serie': 'Serie TV'}
def _fmt(v, n=12):
    if isinstance(v, dict):
        return ' · '.join('%s: %s' % (ETI.get(k, k.replace('_', ' ').capitalize()), _fmt(x, n)) for k, x in v.items() if x)
    if isinstance(v, (list, tuple)):
        v = [re.sub(r'\s+', ' ', str(x)).strip() for x in v if x and not RUMORE.search(str(x))]
        return ', '.join(v[:n]) + (' …' if len(v) > n else '')
    return re.sub(r'\s+', ' ', str(v)).strip()
SEZ = [('identita', 'Identità, alias e origini'), ('biografia', 'Biografia e stato'), ('poteri', 'Poteri, abilità, equipaggiamento e debolezze'), ('affiliazioni', 'Affiliazioni, alleati e nemici'),
       ('trasformazioni', 'Trasformazioni e varianti'), ('apparizioni', 'Principali apparizioni'), ('cinema', 'Incarnazione cinematografica (distinta dal fumetto)')]
def sezioni(sc):
    """-> [(titolo, testo)]: solo campi presenti; ogni sezione dichiara stato di verifica e famiglie di fonti; nessuna prosa copiata."""
    out = []
    for key, tit in SEZ:
        c = (sc.get('campi') or {}).get(key)
        if not c or not c.get('v') or c.get('stato') == 'nd': continue
        righe = []
        for k, v in c['v'].items():
            t = _fmt(v)
            if t: righe.append('%s: %s' % (ETI.get(k, k.replace('_', ' ').capitalize()), t))
        if not righe: continue
        fam = sorted({f.get('famiglia') for f in c.get('fonti', []) if f.get('famiglia')})
        nome_f = {'fandom': 'wiki specialistica (Marvel Database / MCU Wiki)', 'wikidata': 'Wikidata', 'wikipedia': 'Wikipedia'}
        coda = 'Stato: %s. Famiglie di fonti: %s.' % (STATO_IT.get(c.get('stato'), c.get('stato')), ', '.join(nome_f.get(x, x) for x in fam) or 'archivio dell\'Atlante')
        if key == 'cinema': coda += ' Questa scheda descrive l\'incarnazione cinematografica e non va confusa con quella dei fumetti (Terra-616).'
        elif key != 'cinema': coda += ' Dati riferiti alla continuità dei fumetti (Terra-616).'
        out.append((tit, '. '.join(r.rstrip('.') for r in righe) + '. ' + coda))
    return out
