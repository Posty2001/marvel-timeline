#!/usr/bin/env python3
"""TVA Image Resolver - Fase 1: sonda di fattibilita' (SOLO METADATI).
Fonti attive: Wikidata (CC0), Wikimedia Commons (API imageinfo), Wikipedia (pageimages).
Connettori SOSPESI (termini non verificabili / non conformi): TMDB, Comic Vine, Marvel API, Fandom, IMDb.
Nessuna immagine viene scaricata o archiviata: si leggono solo riferimenti (nome file, URL, licenza, attribuzione).
Correttezza visiva = SEMPRE 'non verificata' (richiede il Centro Approvazione).
Uso: python3 tools/image_resolver_probe.py <campione.json> <out_dir> [--head]
"""
import json, os, re, sys, time, glob, unicodedata, urllib.request, urllib.parse, urllib.error, collections

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = 'TVA-Archives-ImageResolver/1.0 (progetto personale non commerciale; probe di fattibilita; github.com/Posty2001/marvel-timeline)'
PAUSA = 0.6
CONNETTORI_SOSPESI = {
    'tmdb': 'ToU non leggibili (robots) e termini di caching contraddittori: sospeso (si usano solo i 287 candidati gia\' calcolati offline)',
    'comicvine': 'solo uso non commerciale, nessuna regola esplicita sulle immagini, divieto di riproduzione su altri supporti: sospeso',
    'marvel_api': 'portale non piu\' raggiungibile / servizio dismesso: sospeso',
    'fandom': 'testo CC BY-SA ma immagini NON CC (fair use): sospeso',
    'imdb': 'scraping vietato dai termini: sospeso',
}
SOGLIA_ALTA, SOGLIA_MEDIA = 0.85, 0.60  # provvisorie (D-IR-5), da validare con le approvazioni

class Stats:
    def __init__(s): s.req = collections.Counter(); s.err = collections.Counter(); s.r429 = 0; s.t = time.time(); s.bytes = 0
ST = Stats()

def http_get(url, method='GET'):
    tmo, tent = (10, 2) if method == 'HEAD' else (30, 4)
    """Restituisce (status, testo). Ritenta su 429/5xx con backoff. Mai scarica immagini (solo API JSON o HEAD)."""
    host = urllib.parse.urlparse(url).netloc
    for i in range(tent):
        time.sleep(PAUSA)
        try:
            rq = urllib.request.Request(url, method=method, headers={'User-Agent': UA, 'Accept-Encoding': 'identity'})
            with urllib.request.urlopen(rq, timeout=tmo) as r:
                body = r.read() if method == 'GET' else b''
                ST.req[host] += 1; ST.bytes += len(body)
                return r.status, body.decode('utf-8', 'replace') if method == 'GET' else dict(r.headers)
        except urllib.error.HTTPError as e:
            ST.req[host] += 1
            if e.code == 429: ST.r429 += 1
            if e.code in (429, 500, 502, 503, 504) and i < tent - 1:
                time.sleep(float(e.headers.get('Retry-After') or 2 ** (i + 1))); continue
            ST.err[f'{host}:{e.code}'] += 1; return e.code, ''
        except Exception as e:
            if i < tent - 1: time.sleep(2 ** (i + 1)); continue
            ST.err[f'{host}:{type(e).__name__}'] += 1; return 0, ''
    return 0, ''

GET = http_get  # sostituibile nei test

def api(base, **p):
    """Chiamata API MediaWiki. Gestisce gli errori applicativi (maxlag, ratelimited) con attesa e nuovi tentativi; mai eccezioni."""
    p['format'] = 'json'; p['maxlag'] = '10'; p['errorformat'] = 'plaintext'
    for i in range(5):
        st, t = GET(base + '?' + urllib.parse.urlencode(p))
        try: d = json.loads(t) if st == 200 else None
        except Exception: d = None
        if d is not None and 'error' not in d: return d
        code = ((d or {}).get('error') or {}).get('code') or ('http-%s' % st)
        ST.err['api:' + code] += 1
        if ST.err['api:' + code] <= 3: print('API', code, (t or '')[:200].replace('\n', ' '), flush=True)
        time.sleep(min(5 * (i + 1), 30))
    return None

WD = 'https://www.wikidata.org/w/api.php'; CM = 'https://commons.wikimedia.org/w/api.php'; EW = 'https://en.wikipedia.org/w/api.php'

def norm(s):
    s = unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\(.*?\)', ' ', s); s = re.sub(r'[^a-z0-9 ]+', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def chunks(L, n):
    for i in range(0, len(L), n): yield L[i:i + n]

def tag(s): return re.sub(r'<[^>]+>', '', s or '').strip()[:160]

# ---------- raccolta dati canon ----------
def canon_per_id(ids):
    out = {}
    for f in sorted(glob.glob(R + '/data/atlante/espansione/canon/*.jsonl')):
        for l in open(f, encoding='utf-8'):
            try: r = json.loads(l)
            except Exception: continue
            if r.get('id') in ids and 'nome' in r and 'tipo' in r: out[r['id']] = r
    for i in json.load(open(R + '/data/atlante/identita.json'))['identita']:
        r = out.get(i['id'])
        if r is not None:
            for k in ('interpreti', 'alias', 'universo'):
                if i.get(k) and not r.get(k): r[k] = i[k]
    return out

def wd_entities(qids):
    res = {}
    for ch in chunks(sorted(set(q for q in qids if q)), 40):
        d = api(WD, action='wbgetentities', ids='|'.join(ch), props='labels|aliases|descriptions|claims|sitelinks',
                languages='en', sitefilter='enwiki')
        if d is None:
            for q in ch: res[q] = {'errore_api': True}
            continue
        for q, e in ((d or {}).get('entities') or {}).items():
            if 'missing' in e: res[q] = {'missing': True}; continue
            cl = e.get('claims', {})
            def vals(p): return [c['mainsnak']['datavalue']['value'] for c in cl.get(p, []) if c.get('mainsnak', {}).get('datavalue')]
            res[q] = {
                'label': (e.get('labels', {}).get('en') or {}).get('value', ''),
                'aliases': [a['value'] for a in e.get('aliases', {}).get('en', [])],
                'desc': (e.get('descriptions', {}).get('en') or {}).get('value', ''),
                'p18': [v for v in vals('P18') if isinstance(v, str)],
                'p154': [v for v in vals('P154') if isinstance(v, str)],
                'p31': [v.get('id') for v in vals('P31') if isinstance(v, dict)],
                'p1080': [v.get('id') for v in vals('P1080') if isinstance(v, dict)],
                'enwiki': (e.get('sitelinks', {}).get('enwiki') or {}).get('title'),
            }
    return res

def wd_search(q):
    d = api(WD, action='wbsearchentities', search=q, language='en', type='item', limit='6')
    return [{'qid': x['id'], 'label': x.get('label', ''), 'desc': x.get('description', '')} for x in (d or {}).get('search', [])]

RX_PERSONAGGIO = re.compile(r'(fictional|comic|marvel|character|superhero|supervillain|villain|antihero|mutant|cinematic universe)', re.I)
RX_NON_PERSONAGGIO = re.compile(r'(film|television series|tv series|episode|album|video game|novel|comic book series|comics series|actor|actress|singer|footballer|politician|species of)', re.I)

def file_info(titles, base):
    out = {}
    for ch in chunks(sorted(set(titles)), 40):
        d = api(base, action='query', titles='|'.join('File:' + t for t in ch), prop='imageinfo',
                iiprop='url|size|mime|extmetadata', iiextmetadatafilter='LicenseShortName|Artist|Credit|AttributionRequired|Restrictions|NonFree|UsageTerms')
        for p in ((d or {}).get('query') or {}).get('pages', {}).values():
            t = p.get('title', '')[5:]
            ii = (p.get('imageinfo') or [None])[0]
            if 'missing' in p and not ii: out[t] = None; continue
            if not ii: out[t] = None; continue
            m = ii.get('extmetadata', {})
            g = lambda k: (m.get(k) or {}).get('value', '')
            out[t] = {'url': ii.get('url'), 'w': ii.get('width'), 'h': ii.get('height'), 'mime': ii.get('mime'),
                      'licenza': tag(g('LicenseShortName')), 'autore': tag(g('Artist')), 'credito': tag(g('Credit')),
                      'attribuzione_richiesta': g('AttributionRequired'), 'non_libera': g('NonFree'), 'restrizioni': g('Restrictions'),
                      'pagina': base.split('/w/')[0] + '/wiki/File:' + urllib.parse.quote(t.replace(' ', '_'))}
    return out

def wp_pageimages(titles):
    out = {}
    for ch in chunks(sorted(set(titles)), 40):
        d = api(EW, action='query', titles='|'.join(ch), prop='pageimages', piprop='name', redirects='1')
        for p in ((d or {}).get('query') or {}).get('pages', {}).values():
            if p.get('pageimage'): out[p['title']] = p['pageimage'].replace('_', ' ')
        for rd in ((d or {}).get('query') or {}).get('redirects', []) or []:
            if rd['to'] in out: out[rd['from']] = out[rd['to']]
    return out

# ---------- classificazione licenza ----------
def classe_licenza(fi):
    if not fi: return 'assente'
    L = (fi.get('licenza') or '').lower()
    if fi.get('non_libera') in ('true', True, '1') or 'fair use' in L or 'non-free' in L or 'copyrighted' in L: return 'non-libera'
    if not L: return 'sconosciuta'
    if re.search(r'(public domain|pd|cc0|cc[- ]by|cc[- ]by-sa|gfdl|free art)', L): return 'libera'
    return 'sconosciuta'

RX_FOTO = re.compile(r'(cosplay|cosplayer|comikaze|sdcc|dragon ?con|comic[- ]?con|convention|premiere|festival|panel|skidmore|\(\d{6,}\)|\b\d{8,}\b|\(cropped\)|photo|photograph|\bby [A-Z][a-z]+ [A-Z][a-z]+)', re.I)

# ---------- punteggio ----------
def punteggio(e, cand, fi):
    """Ritorna (score, motivi, bloccanti). cand: dict con 'via','qid','label','aliases','desc'."""
    mot, blocc = [], []
    nome_b = norm(e['nome']); alias_b = {norm(a) for a in (e.get('alias') or [])}
    lab = norm(cand.get('label', '')); als = {norm(a) for a in cand.get('aliases', [])}
    s = 0.0
    if cand['via'] == 'qid-canon': s += 0.45; mot.append('QID dal canon (+0.45)')
    elif lab == nome_b: s += 0.30; mot.append('nome esatto via ricerca (+0.30)')
    elif lab in alias_b or nome_b in als or (alias_b & als): s += 0.20; mot.append('alias via ricerca (+0.20)')
    else: blocc.append('nome non corrispondente')
    if cand['via'] == 'qid-canon':
        if lab == nome_b or lab in alias_b or nome_b in als or (alias_b & als): s += 0.15; mot.append('etichetta/alias coerenti (+0.15)')
        else: mot.append('etichetta Wikidata diversa dal nome (0)')
        if e.get('altri_id'): s += 0.10; mot.append('confermato da altro identificatore (+0.10)')
    else:
        if e.get('altri_id'): mot.append('nessuna conferma incrociata di ID (0)')
    d = cand.get('desc', '')
    if RX_NON_PERSONAGGIO.search(d) and not re.search(r'character', d, re.I): blocc.append('descrizione non da personaggio: ' + d[:60])
    elif not RX_PERSONAGGIO.search(d) and cand['via'] != 'qid-canon': blocc.append('descrizione senza indizi di personaggio')
    if fi:
        nome_f = (cand.get('file') or '').lower()
        if re.search(r'(poster|logo|cover|banner|flag|map|symbol|insignia|emblem|\.svg)', nome_f): blocc.append('file non ritratto (poster/logo/cover/svg)')
        if RX_FOTO.search(cand.get('file') or ''): blocc.append('probabile foto reale (cosplay/evento/interprete): non e\' un ritratto del personaggio')
        s += 0.20; mot.append('riferimento immagine presente (+0.20)')
        cl = classe_licenza(fi)
        if cl == 'libera': s += 0.10; mot.append('licenza libera (+0.10)')
        elif cl == 'non-libera': blocc.append('immagine non libera: non utilizzabile come riferimento remoto (D-IR-2)')
        else: blocc.append('licenza non determinata')
    else:
        blocc.append('nessuna immagine')
    # filtri duri
    if e['tipo'] == 'variante' and cand['via'] != 'qid-canon': blocc.append('variante: nessuna immagine di un altro personaggio/universo')
    if e['omonimi'] > 0 and cand['via'] != 'qid-canon': s = min(s, 0.84); mot.append('omonimi nel database: tetto 0.84 (revisione)')
    if e.get('universo_vietato'): blocc.append('universo non verificabile')
    return round(min(s, 1.0), 2), mot, blocc

def fascia(s, blocc):
    if blocc: return 'scartata' if s < SOGLIA_MEDIA or any(b.startswith(('nessuna immagine', 'variante', 'immagine non libera', 'file non ritratto')) for b in blocc) else 'media'
    return 'alta' if s >= SOGLIA_ALTA else ('media' if s >= SOGLIA_MEDIA else 'scartata')

# ---------- pipeline ----------
def salva(out, ris, dup):
    json.dump(ris, open(os.path.join(out, 'sonda_risultati.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(metriche(ris, dup, len(ris)), open(os.path.join(out, 'sonda_metriche.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump({'duplicati': dup}, open(os.path.join(out, 'sonda_duplicati.json'), 'w'), ensure_ascii=False, indent=1)

def esegui(campione, out_dir, head=False):
    os.makedirs(out_dir, exist_ok=True)
    voci = campione['voci']; ids = {v['id'] for v in voci}
    canon = canon_per_id(ids)
    ent = []
    for v in voci:
        r = canon.get(v['id'], {}); x = r.get('ids_esterni') or {}
        altri = [k for k in ('marveldb', 'mcuwiki', 'comicvine') if x.get(k) or (k == 'comicvine' and v.get('comicvine'))]
        ent.append({'id': v['id'], 'nome': v['nome'], 'tipo': v['tipo'], 'strato': v['strato'], 'livello': v.get('livello'),
                    'universo': v.get('universo'), 'omonimi': v.get('omonimi', 0), 'alias': r.get('alias') or [],
                    'interpreti': r.get('interpreti') or [], 'qid': x.get('wikidata') or r.get('wikidata'), 'altri_id': altri})
    # 1) QID del canon
    print('fase 1: QID del canon', flush=True)
    wd = wd_entities([e['qid'] for e in ent])
    # 2) ricerca alternativa per chi non ha QID (nome, alias; MAI affidata solo al nome in caso di omonimi)
    print('fase 2: ricerca alternativa', flush=True)
    ricerca = {}
    for e in ent:
        if e['qid'] and not wd.get(e['qid'], {}).get('missing') and not wd.get(e['qid'], {}).get('errore_api'): continue
        qs = [re.sub(r'\s*\(.*?\)', '', e['nome']).strip()] + [a for a in e['alias'][:2]]
        seen, res = set(), []
        for q in qs:
            for c in wd_search(q):
                if c['qid'] not in seen: seen.add(c['qid']); res.append(c)
        ricerca[e['id']] = res[:8]
    wd.update(wd_entities([c['qid'] for L in ricerca.values() for c in L if c['qid'] not in wd]))
    print('fase 3: file candidati', flush=True)
    # 3) file candidati: P18 + immagine lead di enwiki
    titoli_wp = [w['enwiki'] for w in wd.values() if w.get('enwiki')]
    wpimg = wp_pageimages(titoli_wp)
    files = set()
    for w in wd.values():
        if w.get('missing') or w.get('errore_api'): continue
        files.update(w['p18'])
        if w.get('enwiki') and w['enwiki'] in wpimg: files.add(wpimg[w['enwiki']])
    fi_cm = file_info(files, CM)
    mancanti = [f for f in files if fi_cm.get(f) is None]
    fi_ew = file_info(mancanti, EW) if mancanti else {}
    FI = {f: (fi_cm.get(f) or fi_ew.get(f)) for f in files}
    for f, v in FI.items():
        if v is not None: v['sorgente_file'] = 'commons' if fi_cm.get(f) else 'enwiki-locale'
    # 4) valutazione
    risultati = []
    for e in ent:
        cands = []
        if e['qid'] and wd.get(e['qid']) and not wd[e['qid']].get('missing') and not wd[e['qid']].get('errore_api'):
            cands.append(dict(via='qid-canon', qid=e['qid'], **wd[e['qid']]))
        elif e['qid']: cands.append({'via': 'qid-canon', 'qid': e['qid'], 'missing': True, 'motivo': 'errore API' if (wd.get(e['qid']) or {}).get('errore_api') else 'QID inesistente su Wikidata'})
        for c in ricerca.get(e['id'], []):
            w = wd.get(c['qid'])
            if w and not w.get('missing') and not w.get('errore_api'): cands.append(dict(via='ricerca', qid=c['qid'], **w))
        valut = []
        for c in cands:
            if c.get('missing'):
                valut.append({'qid': c['qid'], 'via': c['via'], 'score': 0, 'fascia': 'scartata', 'bloccanti': [c.get('motivo', 'QID inesistente su Wikidata')], 'file': None}); continue
            opz = [(f, 'wikidata-P18') for f in c['p18'][:2]]
            if c.get('enwiki') and wpimg.get(c['enwiki']) and wpimg[c['enwiki']] not in c['p18']: opz.append((wpimg[c['enwiki']], 'wikipedia-lead'))
            if not opz: opz = [(None, None)]
            for fn, orig in opz:
                fi = FI.get(fn) if fn else None
                c2 = dict(c, file=fn)
                s, mot, bl = punteggio(e, c2, fi)
                valut.append({'qid': c['qid'], 'via': c['via'], 'label': c['label'], 'desc': c['desc'][:100], 'enwiki': c.get('enwiki'),
                              'score': s, 'fascia': fascia(s, bl), 'motivi': mot, 'bloccanti': bl, 'file': fn, 'origine_file': orig,
                              'fonte_file': (fi or {}).get('sorgente_file'), 'licenza': (fi or {}).get('licenza'), 'classe_licenza': classe_licenza(fi),
                              'autore': (fi or {}).get('autore'), 'url': (fi or {}).get('url'), 'pagina_file': (fi or {}).get('pagina'),
                              'dim': [(fi or {}).get('w'), (fi or {}).get('h')], 'mime': (fi or {}).get('mime')})
        valut.sort(key=lambda x: -x['score'])
        migliore = valut[0] if valut else None
        qtop = [x for x in valut if x['fascia'] in ('alta', 'media') and x.get('file')]
        ambigua = len({x['file'] for x in qtop}) > 1 and len(qtop) > 1 and qtop[0]['score'] - qtop[1]['score'] < 0.10
        stato = 'nessuna'
        if migliore and migliore['fascia'] in ('alta', 'media') and migliore.get('file'):
            stato = 'proposta-alta' if migliore['fascia'] == 'alta' and not ambigua else 'in-revisione'
        risultati.append({'id': e['id'], 'nome': e['nome'], 'tipo': e['tipo'], 'strato': e['strato'], 'universo': e['universo'],
                          'omonimi': e['omonimi'], 'qid_canon': e['qid'], 'n_candidati': len(valut), 'ambigua': ambigua,
                          'stato': stato, 'correttezza_visiva': 'non verificata', 'migliore': migliore, 'candidati': valut[:8]})
    # 5) duplicati (stesso file proposto a identita' diverse)
    per_file = collections.defaultdict(list)
    for r in risultati:
        m = r['migliore']
        if r['stato'] != 'nessuna' and m and m.get('file'): per_file[m['file']].append(r['id'])
    dup = {f: v for f, v in per_file.items() if len(v) > 1}
    for r in risultati:
        m = r['migliore']
        r['duplicato_con'] = [x for x in per_file.get(m['file'], []) if x != r['id']] if (m and m.get('file') and r['stato'] != 'nessuna') else []
        if r['duplicato_con'] and r['stato'] == 'proposta-alta': r['stato'] = 'in-revisione'; r['nota'] = 'stesso file proposto a piu\' identita\''
    # 6) disponibilita' reale (HEAD, nessun download)
    salva(out_dir, risultati, dup)
    if head:
        t0 = time.time()
        for r in risultati:
            if time.time() - t0 > 600: print('HEAD: limite di 10 minuti raggiunto, interrotto', flush=True); break
            m = r['migliore']
            if r['stato'] != 'nessuna' and m and m.get('url'):
                st, hd = GET(m['url'], method='HEAD')
                m['http_head'] = st
                if st == 200: m['content_length'] = int(hd.get('Content-Length') or 0)
    return risultati, dup

def metriche(risultati, dup, ent_n):
    n = len(risultati)
    C = collections.Counter
    per_strato = {}
    for s in sorted({r['strato'] for r in risultati}):
        L = [r for r in risultati if r['strato'] == s]
        per_strato[s] = {'n': len(L), **dict(C(r['stato'] for r in L)),
                         'con_qid_canon': sum(1 for r in L if r['qid_canon']),
                         'con_riferimento': sum(1 for r in L if r['stato'] != 'nessuna')}
    lic = C((r['migliore'] or {}).get('classe_licenza') for r in risultati if r['stato'] != 'nessuna')
    head = [r['migliore'].get('http_head') for r in risultati if r['migliore'] and 'http_head' in r['migliore']]
    return {
        'campione': n, 'stati': dict(C(r['stato'] for r in risultati)), 'per_strato': per_strato,
        'con_riferimento_immagine': sum(1 for r in risultati if r['stato'] != 'nessuna'),
        'candidati_ambigui': sum(1 for r in risultati if r['ambigua']),
        'duplicati_file': len(dup), 'identita_coinvolte_in_duplicati': sum(len(v) for v in dup.values()),
        'licenze_riferimenti': dict(lic),
        'candidati_con_file_per_origine_e_licenza': dict(C('%s|%s' % (c.get('origine_file'), c.get('classe_licenza')) for r in risultati for c in r['candidati'] if c.get('file')) ),
        'scartati_probabile_foto_reale': sum(1 for r in risultati for c in r['candidati'] if any('foto reale' in b for b in c.get('bloccanti', []))),
        'riferimenti_scartati_perche_non_liberi': sum(1 for r in risultati for c in r['candidati'] if any('non libera' in b for b in c.get('bloccanti', []))),
        'ricerca_alternativa': {'voci_senza_qid': sum(1 for r in risultati if not r['qid_canon']),
                                'recuperate_con_riferimento': sum(1 for r in risultati if not r['qid_canon'] and r['stato'] != 'nessuna'),
                                'recuperate_alta': sum(1 for r in risultati if not r['qid_canon'] and r['stato'] == 'proposta-alta')},
        'qid_canon_non_validi': sum(1 for r in risultati if r['qid_canon'] and r['candidati'] and r['candidati'][0]['via'] == 'qid-canon' and 'QID inesistente su Wikidata' in r['candidati'][0].get('bloccanti', [])),
        'qid_canon_senza_risposta_api': sum(1 for r in risultati if r['qid_canon'] and r['candidati'] and 'errore API' in r['candidati'][0].get('bloccanti', [])),
        'head_check': {'eseguiti': len(head), 'ok_200': sum(1 for h in head if h == 200), 'altro': dict(C(h for h in head if h != 200))},
        'limiti_costi': {'richieste_per_host': dict(ST.req), 'errori': dict(ST.err), 'http_429': ST.r429,
                         'byte_api_scaricati': ST.bytes, 'secondi': round(time.time() - ST.t, 1), 'costo_eur': 0,
                         'immagini_scaricate': 0},
        'soglie_provvisorie': {'alta': SOGLIA_ALTA, 'media': SOGLIA_MEDIA},
        'connettori_sospesi': CONNETTORI_SOSPESI,
        'avvertenza': 'Esistenza di un riferimento != correttezza dell\'immagine: la correttezza visiva e\' NON VERIFICATA per tutte le voci.',
    }

def main(a):
    camp = json.load(open(a[0])); out = a[1]
    ris, dup = esegui(camp, out, head='--head' in a)
    salva(out, ris, dup); m = metriche(ris, dup, len(camp['voci']))
    print(json.dumps({k: m[k] for k in ('campione', 'stati', 'con_riferimento_immagine', 'candidati_ambigui', 'duplicati_file', 'licenze_riferimenti', 'head_check', 'limiti_costi')}, ensure_ascii=False, indent=1))

if __name__ == '__main__':
    if len(sys.argv) < 3: sys.exit(__doc__)
    main(sys.argv[1:])
