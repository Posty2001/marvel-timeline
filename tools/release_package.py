#!/usr/bin/env python3
"""TVA Release Packaging System — pacchetti DEV e NETLIFY (deploy) con verifica sul pacchetto ESTRATTO.

Uso:
  python3 tools/release_package.py netlify --nome NETLIFY_TEST_t8rc_clean [--out DIR] [--no-browser]
  python3 tools/release_package.py dev     --nome DEV_t8rc [--out DIR]
  python3 tools/release_package.py verifica --zip PATH_ZIP            # solo verifiche su uno ZIP esistente
  python3 tools/release_package.py dimensioni                         # report dimensioni dell'insieme runtime senza creare ZIP

Principi: nulla viene eliminato dal repository; il deploy contiene solo le risorse runtime dell'allowlist (tools/release_allowlist.json);
le verifiche girano sullo ZIP appena estratto in una cartella pulita (non sul repository). Costo 0 €, solo librerie standard + Playwright (già usato dai test).
Exit code: 0 ok, 1 errori bloccanti di verifica, 2 solo con --strict e avvisi dimensionali.
"""
import os, re, sys, json, zipfile, hashlib, shutil, tempfile, argparse, subprocess, time, fnmatch, functools, threading, socket, http.server, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(ROOT, 'tools', 'release_allowlist.json'), encoding='utf8'))
FIXED_DT = (2026, 1, 1, 0, 0, 0)


def rx(pat):
    """glob con ** -> regex."""
    out, i = '', 0
    while i < len(pat):
        c = pat[i]
        if pat[i:i + 3] == '**/': out += '(?:.*/)?'; i += 3; continue
        if pat[i:i + 2] == '**': out += '.*'; i += 2; continue
        if c == '*': out += '[^/]*'
        elif c == '?': out += '[^/]'
        else: out += re.escape(c)
        i += 1
    return re.compile('^' + out + '$')


def match_any(path, pats):
    return any(rx(p).match(path) for p in pats)


def walk_repo():
    out = []
    for r, ds, fs in os.walk(ROOT):
        ds[:] = [d for d in ds if d not in ('.git', 'node_modules', '__pycache__')]
        for f in fs:
            p = os.path.relpath(os.path.join(r, f), ROOT).replace(os.sep, '/')
            out.append(p)
    return sorted(out)


def build_id():
    t = open(os.path.join(ROOT, 'index.html'), encoding='utf8').read(8192)
    m = re.search(r'name="tva-build"\s+content="([^"]+)"', t)
    return m.group(1) if m else 'sconosciuta'


def netlify_files():
    inc, exc = CFG['include'], CFG['exclude']
    ex_f = {e['path'] for e in CFG.get('esclusioni_file', [])}
    sel, skipped = [], collections.OrderedDict()
    for p in walk_repo():
        if match_any(p, inc) and not match_any(p, exc) and p not in ex_f: sel.append(p)
        else: skipped[p] = 'fuori allowlist' if not match_any(p, inc) else ('esclusione file documentata' if p in ex_f else 'regola di esclusione')
    return sel, skipped


def dev_files():
    try:
        out = subprocess.run(['git', 'ls-files', '--cached', '--others', '--exclude-standard'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split('\n')
    except Exception:
        out = walk_repo()
    ex = CFG['dev']['escludi']
    return sorted(p for p in out if p and os.path.isfile(os.path.join(ROOT, p)) and not match_any(p, ex))


def make_zip(files, dest, base=ROOT):
    if os.path.exists(dest): os.remove(dest)
    with zipfile.ZipFile(dest, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p in files:
            zi = zipfile.ZipInfo(p, FIXED_DT); zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = 0o644 << 16
            with open(os.path.join(base, p), 'rb') as fh: z.writestr(zi, fh.read(), compresslevel=9)
    return os.path.getsize(dest)


def mb(n): return round(n / 1e6, 2)


# ---------------------------------------------------------------- dimensioni
def size_report(zpath):
    z = zipfile.ZipFile(zpath); infos = [i for i in z.infolist() if not i.is_dir()]
    by_dir = collections.OrderedDict()
    for i in infos:
        top = i.filename.split('/')[0] if '/' in i.filename else i.filename
        d = by_dir.setdefault(top, [0, 0, 0]); d[0] += 1; d[1] += i.file_size; d[2] += i.compress_size
    heavy = sorted(infos, key=lambda i: -i.compress_size)[:CFG['dimensioni']['file_pesanti_report']]
    tot_u = sum(i.file_size for i in infos)
    return {'files': len(infos), 'uncompressed': tot_u, 'zip': os.path.getsize(zpath), 'per_cartella': {k: {'file': v[0], 'bytes': v[1], 'zip_bytes': v[2]} for k, v in by_dir.items()},
            'piu_pesanti': [{'path': i.filename, 'bytes': i.file_size, 'zip_bytes': i.compress_size} for i in heavy]}


def check_sizes(rep, kind, build, record):
    cfg = CFG['dimensioni']; hist_p = os.path.join(ROOT, cfg['storico'])
    hist = json.load(open(hist_p)) if os.path.exists(hist_p) else []
    warns = []
    if kind == 'netlify':
        if rep['zip'] > cfg['obiettivo_zip_mb'] * 1e6: warns.append('ZIP %.2f MB sopra l\'obiettivo indicativo di %d MB (non bloccante: verificare se le risorse sono necessarie)' % (mb(rep['zip']), cfg['obiettivo_zip_mb']))
        prev = [h for h in hist if h.get('tipo') == 'netlify' and h.get('build') != build]
        if prev:
            p = prev[-1]; d = rep['zip'] - p['zip_bytes']; pc = 100.0 * d / max(1, p['zip_bytes'])
            if pc > cfg['crescita_anomala_percentuale'] and d > 0.1e6 or d > cfg['crescita_anomala_assoluta_mb'] * 1e6:
                warns.append('CRESCITA ANOMALA: %+.2f MB (%+.1f%%) rispetto a %s (%.2f MB). Verificare i file più pesanti qui sotto' % (mb(d), pc, p['build'], mb(p['zip_bytes'])))
        for h in rep['piu_pesanti']:
            if h['bytes'] > cfg['file_singolo_avviso_mb'] * 1e6: warns.append('file singolo molto pesante: %s (%.2f MB)' % (h['path'], mb(h['bytes'])))
    if record:
        hist = [h for h in hist if not (h.get('tipo') == kind and h.get('build') == build)]
        hist.append({'tipo': kind, 'build': build, 'zip_bytes': rep['zip'], 'file': rep['files'], 'bytes': rep['uncompressed'], 'data': time.strftime('%Y-%m-%d')})
        json.dump(hist, open(hist_p, 'w'), indent=1)
    return warns


# ---------------------------------------------------------------- verifiche statiche sul pacchetto estratto
REF = re.compile(r'''["'`]((?:\.{1,2}/)?[A-Za-z0-9_@%.\-]+(?:/[A-Za-z0-9_@%.\-]+)*\.(?:js|mjs|css|json|webp|svg|png|jpe?g|gif|html|woff2?|mp3|mp4|webm|ico))(?:[?#][^"'`]*)?["'`]''')


def static_refs(pkg_dir, repo_files):
    """Ogni riferimento letterale a file nel codice runtime dell'ESTRATTO che esista nel repository ma non nel pacchetto è un errore."""
    pkg = {p for p in (os.path.relpath(os.path.join(r, f), pkg_dir).replace(os.sep, '/') for r, _, fs in os.walk(pkg_dir) for f in fs)}
    repo = set(repo_files); errs, checked = [], 0
    for p in sorted(pkg):
        if not p.endswith(('.js', '.mjs', '.css', '.html')): continue
        txt = open(os.path.join(pkg_dir, p), encoding='utf8', errors='ignore').read()
        bases = {os.path.dirname(p), ''}
        parts = os.path.dirname(p).split('/')
        for k in range(1, len(parts)): bases.add('/'.join(parts[:k]))
        for m in set(REF.findall(txt)):
            if m.startswith(('http', '//', 'data:')): continue
            cands = {os.path.normpath(os.path.join(b, m)).replace(os.sep, '/') for b in bases}
            cands = {c for c in cands if not c.startswith('..')}
            checked += 1
            if cands & pkg: continue
            hit = cands & repo
            if hit: errs.append('%s riferisce %s (presente nel repository ma ESCLUSO dal pacchetto)' % (p, sorted(hit)[0]))
    return errs, checked


def sw_check(pkg_dir):
    txt = open(os.path.join(pkg_dir, 'sw.js'), encoding='utf8').read(); errs, n = [], 0
    for m in sorted(set(re.findall(r"""['"](\./[A-Za-z0-9_@%./\-]+)['"]""", txt))):
        if m in ('./', './index.html') or m.endswith('/'): continue
        n += 1
        if not os.path.exists(os.path.join(pkg_dir, m[2:])): errs.append('sw.js precache: %s assente nel pacchetto' % m)
    for d in ['assets/avatars']:
        for name in ['agente', 'variante', 'esploratore', 'tecnologico', 'mistico', 'astratto', 'cronista', 'sentinella']:
            n += 1
            if not os.path.exists(os.path.join(pkg_dir, d, name + '.webp')): errs.append('sw.js avatar assente: %s/%s.webp' % (d, name))
    return errs, n


def essential_files(pkg_dir):
    need = ['index.html', 'sw.js', 'tessera2/tessera2.js', 'tessera2/core.js', 'tessera2/pubread.js', 'tessera2/scene5.js', 'tessera2/tessera2.css', 'tessera2/data/regole.json', 'atlante2/a3.js', 'atlante2/a4.js', 'atlante2/a5.js',
            'atlante2/data/index.json', 'atlante2/data/nexus/g.json', 'atlante2/data/db/stub.json', 'atlante2/data/db/rel.json', 'miss-minutes/index.html', 'miss-minutes/app.js', 'miss-minutes/engine.js',
            'miss-minutes/knowledge/core.json', 'miss-minutes/eval/domande.json', 'assets/episodes/index.json', 'assets/avatars/agente.webp', 'quiz/index.html', 'arcade/index.html', 'arcade/who-am-i/index.html',
            'arcade/time-crisis/index.html', 'arcade/draft/index.html', 'arcade/escape/index.html', 'arcade/shared/arcade-nav.js']
    return ['file essenziale assente: ' + f for f in need if not os.path.exists(os.path.join(pkg_dir, f))]


def forbidden_files(pkg_dir):
    bad = re.compile(r'^(docs|tests|tools|\.claude|\.github|firebase|data|_report)/|^(CLAUDE|README)\.md$|(^|/)tests/|miss-minutes/gateway/|\.zip$|\.pyc$|^a2_.*\.png$')
    return ['file non ammesso nel deploy: ' + p for p in (os.path.relpath(os.path.join(r, f), pkg_dir).replace(os.sep, '/') for r, _, fs in os.walk(pkg_dir) for f in fs) if bad.search(p)]


# ---------------------------------------------------------------- verifiche dinamiche (browser) sul pacchetto estratto
def serve(directory):
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()

    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def handle(self):
            try: super().handle()
            except Exception: pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Q, directory=directory))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, 'http://127.0.0.1:%d/' % port


SEED = {'marvel-ultimate-timeline-user-name': 'Verifica', 'marvel-ultimate-timeline-tessera-id': 'VAR-000001',
        'marvel-ultimate-timeline-watched': json.dumps({str(i).zfill(3): True for i in (1, 2, 3, 4, 5, 6, 7, 11, 12, 15)}),
        'marvel-ultimate-timeline-favorites': json.dumps({'001': True, '004': True})}


FAIL_WHY = {}   # (base, path) -> motivo del fallimento riportato dal browser (es. net::ERR_ABORTED)


def crawl(base, p):
    """Percorre sezioni e pagine; ritorna ({path: status}, [errori pagina], [passi falliti])."""
    st, perr, fails = {}, [], []
    ctx = p.chromium.launch().new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block')
    ctx.add_init_script("((d)=>{if(localStorage.getItem('__rp'))return;localStorage.setItem('__rp','1');Object.keys(d).forEach(k=>localStorage.setItem(k,d[k]))})(" + json.dumps(SEED) + ")")
    pg = ctx.new_page()
    pg.on('response', lambda r: st.__setitem__(r.url.replace(base, '').split('?')[0], r.status) if r.url.startswith(base) else None)
    def _fail(r):
        if not r.url.startswith(base): return
        u = r.url.replace(base, '').split('?')[0]; st[u] = 'FAILED'
        try: FAIL_WHY[(base, u)] = str(r.failure or '')[:60]
        except Exception: FAIL_WHY[(base, u)] = ''
    pg.on('requestfailed', _fail)
    pg.on('pageerror', lambda e: perr.append(str(e)[:160]))

    def step(name, fn, wait=900):
        try: fn(); pg.wait_for_timeout(wait)
        except Exception as e: fails.append('%s: %s' % (name, str(e)[:120]))
    step('avvio', lambda: pg.goto(base + 'index.html'), 3500)
    step('percorso', lambda: pg.evaluate("()=>{try{journeyStarted.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"), 800)
    for tab in ('appTabHome', 'appTabTimeline', 'appTabMissioni', 'appTabFriends'):
        step(tab, lambda t=tab: pg.evaluate("t=>document.getElementById(t).click()", t), 1200)
    step('episodi', lambda: pg.evaluate("""async()=>{const i=await (await fetch('assets/episodes/index.json')).json();const k=Object.keys(i.voci||{}).slice(0,3);for(const x of k){await fetch('assets/episodes/'+(i.voci[x]&&i.voci[x].tmdb||x)+'.json')}}"""), 600)
    step('rankings', lambda: pg.evaluate("()=>window.tvaRankingsUI&&window.tvaRankingsUI.open()"), 1500)
    step('rankings-chiudi', lambda: pg.keyboard.press('Escape'), 400)
    step('atlante', lambda: pg.evaluate("()=>document.getElementById('appTabAtlante').click()"), 2500)
    step('atlante-a3', lambda: pg.evaluate("()=>{const b=document.querySelector('.a3-ban');b&&b.click()}"), 2500)
    step('atlante-dossier', lambda: pg.evaluate("()=>window.tvaA3&&window.tvaA3.go&&window.tvaA3.go('id-a-bomb')"), 2500)
    step('atlante-nexus', lambda: pg.evaluate("()=>window.tvaA3&&window.tvaA3.go&&window.tvaA3.go('id-loki')"), 1500)
    step('tessera', lambda: pg.evaluate("()=>document.getElementById('appTabTessera').click()"), 2000)
    for sec in ('Carriera', 'Atelier', 'Collezione', 'Identit'):
        step('tessera-' + sec, lambda s=sec: pg.evaluate("s=>{const b=[...document.querySelectorAll('button,[role=tab],[data-sec]')].find(x=>new RegExp(s,'i').test(x.textContent));b&&b.click()}", s), 1500)
    step('miss-minutes', lambda: pg.evaluate("()=>window.tvaMissMinutesHost&&window.tvaMissMinutesHost.show()"), 2500)
    for sub in ('quiz/', 'arcade/', 'arcade/who-am-i/', 'arcade/time-crisis/', 'arcade/draft/', 'arcade/escape/'):
        step(sub, lambda s=sub: pg.goto(base + s), 2200)
    ctx.browser.close()
    return st, perr, fails


def offline_check(base, p):
    """Service Worker reale: installazione, cache, ricarica OFFLINE, apertura Tessera e Atlante da cache."""
    out = {'sw': False, 'cache_urls': [], 'offline_avvio': False, 'offline_tessera': False, 'offline_atlante': False, 'errori': []}
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
    ctx.add_init_script("((d)=>{if(localStorage.getItem('__rp'))return;localStorage.setItem('__rp','1');Object.keys(d).forEach(k=>localStorage.setItem(k,d[k]))})(" + json.dumps(SEED) + ")")
    pg = ctx.new_page(); pg.on('pageerror', lambda e: out['errori'].append(str(e)[:140]))
    try:
        pg.goto(base + 'index.html'); pg.wait_for_timeout(2500)
        pg.evaluate("()=>{try{journeyStarted.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}")
        out['sw'] = bool(pg.evaluate("()=>navigator.serviceWorker.ready.then(()=>true)")); pg.wait_for_timeout(2000)
        pg.reload(); pg.wait_for_timeout(9000)
        pg.evaluate("()=>document.getElementById('appTabAtlante').click()"); pg.wait_for_timeout(3000)
        pg.evaluate("()=>document.getElementById('appTabTessera').click()"); pg.wait_for_timeout(3000)
        out['cache_urls'] = sorted(set(pg.evaluate("async()=>{const o=[];for(const k of await caches.keys()){const c=await caches.open(k);for(const r of await c.keys())o.push(r.url)}return o}")))
        out['cache_urls'] = [u.replace(base, '') for u in out['cache_urls']]
        ctx.set_offline(True); pg.goto(base + 'index.html'); pg.wait_for_timeout(3500)
        out['offline_avvio'] = bool(pg.evaluate("()=>!!document.getElementById('appTabbar')"))
        pg.evaluate("()=>{try{journeyStarted.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); pg.wait_for_timeout(800)
        pg.evaluate("()=>document.getElementById('appTabTessera').click()"); pg.wait_for_timeout(2500)
        out['offline_tessera'] = bool(pg.evaluate("()=>!!document.querySelector('.t2, .t2-stage, .tessera-overlay.t2-on')"))
        pg.evaluate("()=>document.getElementById('appTabAtlante').click()"); pg.wait_for_timeout(2500)
        out['offline_atlante'] = bool(pg.evaluate("()=>!!document.querySelector('.a3-ban, .a2-home, [class*=a2-]')"))
    except Exception as e: out['errori'].append('offline: ' + str(e)[:140])
    b.close(); return out


COLD_PAGES = ['quiz/', 'quiz/index.html', 'arcade/', 'arcade/who-am-i/', 'arcade/time-crisis/', 'arcade/draft/', 'arcade/escape/']


def arcade_needed(root):
    """Risorse grafiche necessarie al gameplay di Arcade, ricavate dalle pagine e dal manifest dei ritratti (non da un elenco a mano)."""
    need = set(); missing = set()
    pages = [os.path.join(root, 'arcade', 'index.html')] + [os.path.join(root, 'arcade', g, 'index.html') for g in ('who-am-i', 'time-crisis', 'draft', 'escape')]
    rx_a = re.compile(r'assets/((?:who_am_i_identikit|who_am_i_reveal_cards|draft_identity_cards|escape_scenes|draft_portraits)/[\w.-]+\.(?:webp|svg|png|jpe?g)|who_am_i_hub\.webp)')
    for pg in pages:
        if os.path.exists(pg):
            for m in rx_a.finditer(open(pg, encoding='utf8').read()): need.add('arcade/assets/' + m.group(1))
    mp = os.path.join(root, 'arcade', 'assets', 'draft_portraits', 'manifest.json')
    if os.path.exists(mp):
        for v in json.load(open(mp, encoding='utf8')).get('portraits', {}).values():
            if v.get('file'): need.add('arcade/assets/draft_portraits/' + v['file'])
    for n in sorted(need):
        if not os.path.exists(os.path.join(root, n)): missing.add(n)
    return sorted(need - missing), sorted(missing)


def cold_offline_check(base, p, root=None, wait_ms=40000):
    """Offline A FREDDO: profilo pulito, solo la Home aperta e il Service Worker installato; Quiz e Arcade NON visitati.
    Poi rete spenta: ogni pagina deve rispondere dalla cache (non 503), le risorse grafiche necessarie al gameplay di Arcade devono essere
    in cache e le pagine non devono avere risposte same-origin >= 400. Guardia contro il disallineamento tva-build/SW_BUILD (29/11) e
    contro il precache incompleto delle immagini."""
    root = root or ROOT
    need, missing = arcade_needed(root)
    out = {'in_cache': {}, 'offline': {}, 'errori': [], 'immagini_necessarie': len(need), 'immagini_in_cache': 0, 'immagini_mancanti': [], 'riferimenti_senza_file': missing, 'risposte_errate': {}}
    b = p.chromium.launch(); ctx = b.new_context(service_workers='allow'); pg = ctx.new_page()
    try:
        pg.goto(base + 'index.html', wait_until='load'); pg.evaluate("()=>navigator.serviceWorker.ready.then(()=>true)")
        js = "async()=>{const o=[];for(const k of await caches.keys()){const c=await caches.open(k);for(const r of await c.keys())o.push(new URL(r.url).pathname)}return o}"
        waited = 0; paths = []
        while waited <= wait_ms:
            pg.wait_for_timeout(1000); waited += 1000; paths = pg.evaluate(js); ps = set(paths)
            if all(('/' + u) in ps for u in COLD_PAGES) and all(('/' + n) in ps for n in need): break
        ps = set(paths)
        for u in COLD_PAGES: out['in_cache'][u] = ('/' + u) in ps
        out['immagini_mancanti'] = [n for n in need if ('/' + n) not in ps]; out['immagini_in_cache'] = len(need) - len(out['immagini_mancanti'])
        ctx.set_offline(True)
        for u in COLD_PAGES:
            q = ctx.new_page(); bad = []
            q.on('response', lambda r, bad=bad: bad.append((r.status, r.url.replace(base, ''))) if r.url.startswith(base) and r.status >= 400 else None)
            try:
                r = q.goto(base + u, wait_until='load', timeout=15000); out['offline'][u] = r.status if r else None; q.wait_for_timeout(1500)
            except Exception as e: out['offline'][u] = 'ERR'
            if bad: out['risposte_errate'][u] = bad[:5]
            q.close()
    except Exception as e: out['errori'].append('offline a freddo: ' + str(e)[:140])
    b.close(); return out


def crawl_warn(pkg, u, s, why):
    """Classifica onestamente un avviso del crawl uguale nel pacchetto e nel repository: mai «preesistente» per deduzione."""
    rel = u.lstrip('/').split('#')[0] or 'index.html'
    presente = os.path.isfile(os.path.join(pkg, rel.replace('/', os.sep)))
    if s == 'FAILED' and 'csp' in (why or '').lower():
        return 'ERRORE crawl: %s -> bloccata dalla Content Security Policy della pagina [%s] (il file esiste ma il browser non lo carica: difetto reale, non un avviso)' % (u, why)
    if s == 'FAILED' and presente:
        return 'crawl: %s -> richiesta interrotta%s (file presente nel pacchetto; annullata dalla navigazione del crawl, uguale nel repository: non è un file mancante)' % (u, (' [' + why + ']') if why else '')
    if presente:
        return 'crawl: %s -> %s (file presente nel pacchetto, stesso esito nel repository: da controllare)' % (u, s)
    return 'crawl: %s -> %s (assente sia nel pacchetto sia nel repository: riferimento da verificare)' % (u, s)


def verify_zip(zpath, browser=True, expected=None):
    """Estrae in cartella pulita e verifica il pacchetto FINALE. Ritorna (errori, avvisi, dettagli)."""
    errs, warns, det = [], [], {}
    tmp = tempfile.mkdtemp(prefix='tva_pkg_'); pkg = os.path.join(tmp, 'pkg')
    with zipfile.ZipFile(zpath) as z:
        bad = z.testzip()
        if bad: errs.append('ZIP corrotto: ' + bad)
        z.extractall(pkg)
    det['estratto_in'] = pkg
    if expected is not None:
        got = {os.path.relpath(os.path.join(r, f), pkg).replace(os.sep, '/') for r, _, fs in os.walk(pkg) for f in fs}
        for m in sorted(set(expected) - got)[:20]: errs.append('completezza: file runtime assente dal pacchetto: ' + m)
        for x in sorted(got - set(expected))[:20]: errs.append('completezza: file extra non in allowlist: ' + x)
        det['completezza_allowlist'] = (got == set(expected))
    errs += essential_files(pkg); errs += forbidden_files(pkg)
    e, n = static_refs(pkg, walk_repo()); errs += e; det['riferimenti_statici_controllati'] = n
    e, n = sw_check(pkg); errs += e; det['riferimenti_sw_controllati'] = n
    # JSON validi
    badj = 0
    for r, _, fs in os.walk(pkg):
        for f in fs:
            if f.endswith('.json'):
                try: json.load(open(os.path.join(r, f), encoding='utf8'))
                except Exception: badj += 1; errs.append('JSON non valido: ' + os.path.relpath(os.path.join(r, f), pkg))
    det['json_invalidi'] = badj
    # build coerente tra index.html e sw.js
    bi = re.search(r'name="tva-build"\s+content="([^"]+)"', open(os.path.join(pkg, 'index.html'), encoding='utf8').read(8192)); bs = re.search(r"SW_BUILD = '([^']+)'", open(os.path.join(pkg, 'sw.js'), encoding='utf8').read())
    if not (bi and bs and bi.group(1) == bs.group(1)): errs.append('build index.html/sw.js non coerenti')
    det['build'] = bi.group(1) if bi else None
    if browser:
        try: from playwright.sync_api import sync_playwright
        except Exception: warns.append('Playwright assente: verifiche browser saltate'); return errs, warns, det
        srv1, b1 = serve(pkg); srv2, b2 = serve(ROOT)
        with sync_playwright() as p:
            st_p, pe_p, fl_p = crawl(b1, p); st_r, pe_r, fl_r = crawl(b2, p)
            det['richieste_pacchetto'] = len(st_p); det['richieste_repo'] = len(st_r)
            for u, s in sorted(st_p.items()):
                if s != 200 and s != 304 and (st_r.get(u) in (200, 304)): errs.append('crawl: %s -> %s nel pacchetto ma OK nel repository' % (u, s))
                elif s in (404, 'FAILED') and st_r.get(u) in (404, 'FAILED'): (lambda m: (errs if m.startswith('ERRORE') else warns).append(m))(crawl_warn(pkg, u, s, FAIL_WHY.get((b1, u), '')))
            for u in st_r:
                if st_r[u] in (200, 304) and u not in st_p: warns.append('crawl: %s richiesto nel repository ma non nel pacchetto (variazione di percorso, da controllare)' % u)
            for e in pe_p:
                if e not in pe_r: errs.append('errore di pagina solo nel pacchetto: ' + e)
            for f in fl_p:
                if f not in fl_r: errs.append('passo del crawl fallito solo nel pacchetto: ' + f)
            det['passi_crawl_falliti_identici_al_repo'] = len([f for f in fl_p if f in fl_r])
            o_p = offline_check(b1, p); o_r = offline_check(b2, p)
            det['offline'] = {k: o_p[k] for k in ('sw', 'offline_avvio', 'offline_tessera', 'offline_atlante')}; det['cache_sw_url'] = len(o_p['cache_urls'])
            for k in ('sw', 'offline_avvio', 'offline_tessera', 'offline_atlante'):
                if o_r[k] and not o_p[k]: errs.append('offline: «%s» riesce nel repository ma non nel pacchetto' % k)
                elif not o_p[k]: warns.append('offline: «%s» non riuscito (anche nel repository)' % k)
            o_c = cold_offline_check(b1, p, pkg)
            det['offline_a_freddo'] = {u: {'cache': o_c['in_cache'].get(u), 'offline': o_c['offline'].get(u)} for u in COLD_PAGES}
            for u in COLD_PAGES:
                if not o_c['in_cache'].get(u) or o_c['offline'].get(u) != 200: errs.append('offline a freddo: «%s» non precaricata/non apribile senza averla visitata (cache=%s, offline=%s)' % (u, o_c['in_cache'].get(u), o_c['offline'].get(u)))
            
            det['offline_a_freddo_immagini'] = {'necessarie': o_c['immagini_necessarie'], 'in_cache': o_c['immagini_in_cache'], 'risposte_errate': o_c['risposte_errate']}
            if o_c['immagini_mancanti']: errs.append('offline a freddo: %d immagini di gioco non in cache, es. %s' % (len(o_c['immagini_mancanti']), o_c['immagini_mancanti'][:3]))
            if o_c['risposte_errate']: errs.append('offline a freddo: risposte >=400 offline, es. %s' % list(o_c['risposte_errate'].items())[:2])
            if o_c['riferimenti_senza_file']: warns.append('Arcade: riferimenti a immagini senza file nel pacchetto, es. %s' % o_c['riferimenti_senza_file'][:3])
            errs += o_c['errori']
            miss = sorted(set(o_r['cache_urls']) - set(o_p['cache_urls']))
            if miss: errs.append('Service Worker: %d URL in cache nel repository ma non nel pacchetto, es. %s' % (len(miss), miss[:3]))
            det['sw_cache_equivalente'] = not miss
        srv1.shutdown(); srv2.shutdown()
    return errs, warns, det


def write_report(path, kind, name, build, rep, zpath, warns, errs, det, skipped, prev_zip):
    L = ['# Report release %s — %s' % (kind.upper(), name), '', 'Build: `%s` — generato %s' % (build, time.strftime('%d/%m/%Y %H:%M')), '',
         '## Dimensioni', '- ZIP: **%.2f MB** — elementi: %d — decompresso: %.2f MB' % (mb(rep['zip']), rep['files'], mb(rep['uncompressed']))]
    if prev_zip and os.path.exists(prev_zip):
        pz = zipfile.ZipFile(prev_zip); pi = [i for i in pz.infolist() if not i.is_dir()]
        L.append('- PRIMA (`%s`): %.2f MB, %d elementi, decompresso %.2f MB → riduzione ZIP %.1f%%' % (os.path.basename(prev_zip), mb(os.path.getsize(prev_zip)), len(pi), mb(sum(i.file_size for i in pi)), 100.0 * (1 - rep['zip'] / os.path.getsize(prev_zip))))
    L += ['', '## Per cartella (decompresso / compresso)']
    for k, v in sorted(rep['per_cartella'].items(), key=lambda x: -x[1]['bytes']): L.append('- `%s`: %d file, %.2f MB / %.2f MB' % (k, v['file'], mb(v['bytes']), mb(v['zip_bytes'])))
    L += ['', '## File più pesanti (compressi)'] + ['- `%s`: %.2f MB (compresso %.2f MB)' % (h['path'], mb(h['bytes']), mb(h['zip_bytes'])) for h in rep['piu_pesanti']]
    if skipped:
        cat = collections.Counter(); sz = collections.Counter()
        for p, why in skipped.items():
            top = p.split('/')[0] if '/' in p else p; cat[top] += 1
            try: sz[top] += os.path.getsize(os.path.join(ROOT, p))
            except Exception: pass
        L += ['', '## Esclusi dal deploy (restano nel repository)'] + ['- `%s`: %d file, %.2f MB' % (k, cat[k], mb(sz[k])) for k, _ in sorted(sz.items(), key=lambda x: -x[1])]
    L += ['', '## Verifiche sul pacchetto estratto', '- Errori bloccanti: **%d**' % len(errs)] + ['  - ' + e for e in errs] + ['- Avvisi: %d' % len(warns)] + ['  - ' + w for w in warns[:25]]
    L += ['', '## Dettagli', '```json', json.dumps({k: v for k, v in det.items() if k != 'estratto_in'}, indent=1, ensure_ascii=False), '```']
    open(path, 'w', encoding='utf8').write('\n'.join(L) + '\n')


def main():
    ap = argparse.ArgumentParser(description='TVA Release Packaging System')
    ap.add_argument('cmd', choices=['netlify', 'dev', 'verifica', 'dimensioni'])
    ap.add_argument('--nome'); ap.add_argument('--out', default=os.path.join(os.path.dirname(ROOT), 'release')); ap.add_argument('--zip')
    ap.add_argument('--no-browser', action='store_true'); ap.add_argument('--strict', action='store_true'); ap.add_argument('--prima', help='ZIP precedente per il confronto prima/dopo nel report'); ap.add_argument('--no-storico', action='store_true')
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); build = build_id()
    if a.cmd == 'dimensioni':
        sel, sk = netlify_files(); tot = sum(os.path.getsize(os.path.join(ROOT, p)) for p in sel); print('deploy: %d file, %.2f MB decompresso (esclusi %d file)' % (len(sel), mb(tot), len(sk))); return 0
    if a.cmd == 'verifica':
        errs, warns, det = verify_zip(a.zip, not a.no_browser, netlify_files()[0]); print(json.dumps({'errori': errs, 'avvisi': warns[:15], 'dettagli': {k: v for k, v in det.items() if k != 'estratto_in'}}, indent=1, ensure_ascii=False)); return 1 if errs else 0
    name = a.nome or ('%s_%s' % (a.cmd.upper(), build)); zpath = os.path.join(a.out, name + '.zip')
    if a.cmd == 'dev':
        files = dev_files(); make_zip(files, zpath); rep = size_report(zpath); warns = check_sizes(rep, 'dev', build, not a.no_storico)
        write_report(os.path.join(a.out, name + '.report.md'), 'dev', name, build, rep, zpath, warns, [], {}, {}, a.prima); print('DEV: %s — %.2f MB, %d file' % (zpath, mb(rep['zip']), rep['files'])); return 0
    files, skipped = netlify_files(); make_zip(files, zpath); rep = size_report(zpath)
    manifest = {'build': build, 'file': [{'path': p, 'bytes': os.path.getsize(os.path.join(ROOT, p)), 'sha256': hashlib.sha256(open(os.path.join(ROOT, p), 'rb').read()).hexdigest()} for p in files]}
    json.dump(manifest, open(os.path.join(a.out, name + '.manifest.json'), 'w'), indent=0)
    errs, warns, det = verify_zip(zpath, not a.no_browser, files)
    warns = check_sizes(rep, 'netlify', build, not a.no_storico and not errs) + warns
    write_report(os.path.join(a.out, name + '.report.md'), 'netlify', name, build, rep, zpath, warns, errs, det, skipped, a.prima)
    print('NETLIFY: %s — %.2f MB, %d file, errori %d, avvisi %d' % (zpath, mb(rep['zip']), rep['files'], len(errs), len(warns)))
    for e in errs: print('  ERRORE', e)
    for w in warns[:10]: print('  AVVISO', w)
    return 1 if errs else (2 if (a.strict and any(w.startswith(('CRESCITA', 'ZIP')) for w in warns)) else 0)


if __name__ == '__main__':
    sys.exit(main())
