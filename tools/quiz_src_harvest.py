#!/usr/bin/env python3
"""Q2 — acquisizione di fonti PER OPERA (si esegue in GitHub Actions, che ha rete). Modalità:
  probe   : sonda di accessibilità, licenze, limiti e costi (nessuna acquisizione estesa) -> probe.json
  harvest : per ogni opera scarica le pagine Wikipedia in inglese elencate in data/quiz/q2/wiki_titoli.tsv (testo semplice, revid, URL) -> src_<codice>.json
Rispetto: API ufficiale MediaWiki in sola lettura, User-Agent dichiarato, maxlag, >=1,0 s tra le richieste, nessun login, nessun aggiramento; 429/503 rispettano Retry-After.
Licenza: testo Wikipedia CC BY-SA 4.0 -> il testo grezzo resta SOLO sul branch dati quiz-raw (mai nel runtime/ZIP); le domande sono formulate in parole proprie con riferimento puntuale (pagina+revid).
Uso: python3 tools/quiz_src_harvest.py probe|harvest <out_dir>"""
import json, sys, time, pathlib, re, urllib.request, urllib.parse, urllib.error
R = pathlib.Path(__file__).resolve().parent.parent
UA = 'TVA-Archives-Quiz/1.0 (progetto personale non commerciale, sola lettura; https://github.com/Posty2001/marvel-timeline)'
PAUSA = 5.0  # robots.txt di Wikimedia: Crawl-delay 5
ERR = []
def get(url, tries=4, raw=False):
    last = ''
    for i in range(tries):
        try:
            time.sleep(PAUSA)
            r = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=90)
            b = r.read(); hdr = dict(r.headers)
            return (b if raw else json.loads(b)), hdr
        except urllib.error.HTTPError as e:
            last = 'HTTP %s' % e.code
            if e.code in (429, 503):
                try: w = min(120, int(e.headers.get('Retry-After', '') or 0))
                except Exception: w = 0
                time.sleep(max(w, 10 * (i + 1)))
            elif 500 <= e.code < 600: time.sleep(5 * (i + 1))
            else: break
        except Exception as e: last = str(e)[:120]; time.sleep(5 * (i + 1))
    ERR.append('%s: %s' % (last, url[:100])); return None, {'errore': last}
def q(base, **p): return base + '?' + urllib.parse.urlencode(dict(p, format='json', formatversion='2', maxlag='5'))
SITI = {'wikipedia': 'https://en.wikipedia.org', 'wikidata': 'https://www.wikidata.org', 'mcuwiki': 'https://marvelcinematicuniverse.fandom.com', 'marveldb': 'https://marvel.fandom.com', 'wikiquote': 'https://en.wikiquote.org'}
def probe(out):
    rep = dict(data=time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), siti={})
    for k, base in SITI.items():
        s = {}
        d, h = get(q(base + ('/w/api.php' if 'fandom' not in base else '/api.php'), action='query', meta='siteinfo', siprop='rightsinfo|general'))
        if d and 'query' in d:
            s['api'] = 'ok'; s['licenza'] = d['query'].get('rightsinfo', {}); s['generator'] = d['query'].get('general', {}).get('generator')
        else: s['api'] = 'non raggiungibile'
        s['rate_headers'] = {a: b for a, b in h.items() if a.lower() in ('retry-after', 'x-ratelimit-limit', 'x-ratelimit-remaining', 'server', 'x-cache')}
        b, _ = get(base + '/robots.txt', raw=True, tries=2)
        if b:
            t = b.decode('utf-8', 'ignore'); s['robots'] = 'ok'; s['robots_api_disallow'] = bool(re.search(r'^Disallow:\s*/api\.php', t, re.M))
            s['robots_extra'] = [l for l in t.splitlines() if l.lower().startswith(('crawl-delay', 'request-rate'))][:3]
        else: s['robots'] = 'non raggiungibile'
        rep['siti'][k] = s
    # estratto di prova: pagine reali, misura latenza e dimensione
    t0 = time.time(); d, h = get(q(SITI['wikipedia'] + '/w/api.php', action='query', prop='extracts|revisions', explaintext='1', redirects='1', rvprop='ids', titles='Iron Man (2008 film)'))
    rep['estratto_prova'] = dict(secondi=round(time.time() - t0, 2), ok=bool(d and d.get('query', {}).get('pages')), caratteri=len((d['query']['pages'][0].get('extract') or '')) if d and d.get('query', {}).get('pages') else 0)
    # sezioni del wikitext non necessarie: dump
    b, h = get('https://dumps.wikimedia.org/robots.txt', raw=True, tries=2); rep['dumps_wikimedia'] = 'raggiungibile' if b else 'non raggiungibile'
    # accessi Marvel ufficiale: NON usato (decisione di progetto: marvel.com escluso)
    rep['marvel_com'] = 'non usato (decisione di progetto)'
    # pagine mappate: esistono davvero?
    mp = titoli(); tot = [t for v in mp.values() for t in v]; mancanti = []
    for i in range(0, len(tot), 40):
        d, _ = get(q(SITI['wikipedia'] + '/w/api.php', action='query', redirects='1', titles='|'.join(tot[i:i + 40])))
        if d and 'query' in d:
            for p in d['query'].get('pages', []):
                if p.get('missing'): mancanti.append(p.get('title'))
    rep['pagine_mappate'] = len(tot); rep['pagine_mancanti'] = mancanti; rep['errori'] = ERR
    rep['stima'] = dict(richieste_per_acquisizione=len(tot), durata_minuti=round(len(tot) * (PAUSA + 1.5) / 60, 1), costo_eur=0)
    (pathlib.Path(out) / 'probe.json').write_text(json.dumps(rep, ensure_ascii=False, indent=1)); print(json.dumps(rep, ensure_ascii=False, indent=1)[:3000])
def titoli():
    mp = {}
    for l in (R / 'data/quiz/q2/wiki_titoli.tsv').read_text(encoding='utf-8').splitlines():
        if l.startswith('#') or '¦' not in l: continue
        c, t = l.split('¦', 1); mp[c] = [x.strip() for x in t.split(';') if x.strip()]
    return mp
SKIP = re.compile(r'^(References|External links|Notes|See also|Further reading|Bibliography|Reception|Accolades|Box office|Marketing|Release|Home media|Soundtrack|Music|Awards and nominations|Ratings|Critical response)\b', re.I)
def pulisci(txt):
    out = []; salta = False
    for riga in txt.splitlines():
        m = re.match(r'^(=+)\s*(.*?)\s*=+\s*$', riga)
        if m:
            salta = bool(SKIP.match(m.group(2))) and len(m.group(1)) <= 2 or (salta and len(m.group(1)) > 2)
            if not salta: out.append(riga)
        elif not salta: out.append(riga)
    return re.sub(r'\n{3,}', '\n\n', '\n'.join(out)).strip()
def harvest(out):
    out = pathlib.Path(out); mp = titoli(); done = {p.stem[4:] for p in out.glob('src_*.json')}
    for c, ts in mp.items():
        if c in done and len(json.load(open(out / ('src_%s.json' % c)))['pagine']) >= len(ts): continue
        pag = []
        for t in ts:
            d, _ = get(q(SITI['wikipedia'] + '/w/api.php', action='query', prop='extracts|revisions', explaintext='1', exsectionformat='wiki', redirects='1', rvprop='ids|timestamp', titles=t))
            ps = (d or {}).get('query', {}).get('pages', [])
            if not ps or ps[0].get('missing') or not ps[0].get('extract'): ERR.append('pagina assente/vuota: ' + t); continue
            p = ps[0]; rv = (p.get('revisions') or [{}])[0]
            pag.append(dict(titolo=p['title'], url='https://en.wikipedia.org/wiki/' + p['title'].replace(' ', '_'), revid=rv.get('revid'), ts=rv.get('timestamp'), licenza='CC BY-SA 4.0', testo=pulisci(p['extract'])))
        (out / ('src_%s.json' % c)).write_text(json.dumps(dict(codice=c, pagine=pag), ensure_ascii=False))
    man = dict(data=time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), opere=len(list(out.glob('src_*.json'))), caratteri=sum(len(p['testo']) for f in out.glob('src_*.json') for p in json.load(open(f))['pagine']), errori=ERR)
    (out / 'manifest.json').write_text(json.dumps(man, ensure_ascii=False, indent=1)); print(json.dumps(man, ensure_ascii=False)[:1500])

def pm(t):
    t = re.sub(r'<ref[^>]*?/>|<ref[^>]*?>.*?</ref>', '', t, flags=re.S)
    t = re.sub(r'\{\{[^{}]*\}\}', '', t)
    t = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', t)
    t = re.sub(r"'{2,3}|<[^>]+>", '', t)
    return re.sub(r'\s+', ' ', t).strip()
def estrai_ep(wt):
    """Episodi dai template {{Episode list}} (Title, ShortSummary, EpisodeNumber)."""
    out = []
    for b in re.split(r'\{\{\s*Episode list', wt, flags=re.I)[1:]:
        campi = dict((m.group(1).lower(), m.group(2)) for m in re.finditer(r'\|\s*([A-Za-z0-9_ ]+?)\s*=\s*(.*?)(?=\n\s*\|\s*[A-Za-z0-9_ ]+?\s*=|\n\}\}|\Z)', b, re.S))
        sm = pm(campi.get('shortsummary', ''))
        if len(sm) < 40: continue
        out.append(dict(n=pm(campi.get('episodenumber', '')), titolo=pm(campi.get('title', '')).strip('"'), riassunto=sm))
    return out
def episodi(out):
    """Serie: wikitext delle pagine mappate -> riassunti per episodio (ep_<codice>.json). Stessi limiti di harvest."""
    out = pathlib.Path(out); mp = titoli(); serie = set()
    for l in (R / 'data/quiz/q2/works.tsv').read_text(encoding='utf-8').splitlines():
        f = l.split('¦')
        if len(f) > 6 and not l.startswith('#') and f[6] in ('serie', 'anim', 'miniserie'): serie.add(f[0])
    for c, ts in mp.items():
        ef = out / ('ep_%s.json' % c)
        if c not in serie or (ef.exists() and any(p['episodi'] for p in json.load(open(ef))['pagine']) and len(json.load(open(ef))['pagine']) >= len(ts)): continue
        pag = []
        for t in ts:
            d, _ = get(q(SITI['wikipedia'] + '/w/api.php', action='parse', prop='wikitext|revid', redirects='1', page=t))
            pa = (d or {}).get('parse')
            if not pa: ERR.append('parse fallito: ' + t); continue
            pag.append(dict(titolo=pa['title'], url='https://en.wikipedia.org/wiki/' + pa['title'].replace(' ', '_'), revid=pa.get('revid'), licenza='CC BY-SA 4.0', episodi=estrai_ep(pa.get('wikitext', ''))))
        (out / ('ep_%s.json' % c)).write_text(json.dumps(dict(codice=c, pagine=pag), ensure_ascii=False))
    man = dict(data=time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), serie=len(list(out.glob('ep_*.json'))), episodi=sum(len(p['episodi']) for f in out.glob('ep_*.json') for p in json.load(open(f))['pagine']), errori=ERR)
    (out / 'manifest_ep.json').write_text(json.dumps(man, ensure_ascii=False, indent=1)); print(json.dumps(man, ensure_ascii=False)[:1500])

if __name__ == '__main__':
    m, o = sys.argv[1], sys.argv[2]; pathlib.Path(o).mkdir(parents=True, exist_ok=True)
    {'probe': probe, 'harvest': harvest, 'episodi': episodi}[m](o)
