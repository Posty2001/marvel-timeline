#!/usr/bin/env python3
"""Test del TVA Release Packaging System (veloce, senza browser)."""
import os, sys, json, zipfile, tempfile, shutil
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tools'))
import release_package as R
ok = fail = 0
def ck(n, c, x=''):
    global ok, fail
    if c: ok += 1; print('PASS', n)
    else: fail += 1; print('FAIL', n, x)
sel, sk = R.netlify_files(); S = set(sel)
ck('allowlist: index.html, sw.js e moduli runtime inclusi', {'index.html', 'sw.js', 'tessera2/tessera2.js', 'atlante2/a3.js', 'miss-minutes/app.js', 'quiz/index.html', 'arcade/index.html'} <= S)
ck('allowlist: nulla di docs/tests/tools/data/.claude/.github/firebase nel deploy', not any(p.split('/')[0] in ('docs', 'tests', 'tools', 'data', '.claude', '.github', 'firebase', '_report') for p in S))
ck('allowlist: test e gateway di Miss Minutes esclusi, domande di valutazione incluse', not any('/tests/' in p or p.startswith('miss-minutes/gateway/') for p in S) and 'miss-minutes/eval/domande.json' in S)
ck('esclusioni_file documentate hanno motivo', all(e.get('motivo') for e in R.CFG['esclusioni_file']))
ck('esclusioni_file: il file escluso esiste ancora nel repository (nulla eliminato)', all(os.path.exists(os.path.join(ROOT, e['path'])) for e in R.CFG['esclusioni_file']))
ck('cartelle dinamiche incluse per intero (shard, episodi, candidati)', all(any(p.startswith(d) for p in S) for d in ('atlante2/data/db/n/', 'atlante2/data/pilot/c/', 'atlante2/data/d/', 'assets/episodes/')))
rep = {'zip': 20_000_000, 'files': 1, 'uncompressed': 1, 'piu_pesanti': [{'path': 'x', 'bytes': 9_000_000, 'zip_bytes': 1}]}
tmp = tempfile.mkdtemp(); hp = os.path.join(tmp, 'h.json'); json.dump([{'tipo': 'netlify', 'build': 'vecchia', 'zip_bytes': 10_000_000}], open(hp, 'w'))
R.CFG['dimensioni']['storico'] = hp; R.ROOT_BAK = R.ROOT; R.ROOT = '/'
w = R.check_sizes(rep, 'netlify', 'nuova', False)
ck('controllo dimensioni: crescita anomala segnalata', any(x.startswith('CRESCITA ANOMALA') for x in w), w)
ck('controllo dimensioni: file singolo pesante segnalato', any('file singolo' in x for x in w), w)
rep['zip'] = 10_300_000; rep['piu_pesanti'] = []
ck('controllo dimensioni: crescita normale non segnalata', not R.check_sizes(rep, 'netlify', 'nuova', False))
R.ROOT = R.ROOT_BAK; shutil.rmtree(tmp)
p0 = os.path.join(tempfile.mkdtemp(), 'x'); os.makedirs(p0); open(os.path.join(p0, 'sw.js'), 'w').write("const SW_BUILD='b'; const A=['./atlante2/a3.js','./sw-mancante.js'];")
e, n = R.sw_check(p0)
ck('sw_check: segnala file di precache assenti', any('sw-mancante' in x for x in e), e)
# Guardia 29/11: il precache di Quiz/Arcade non deve dipendere dall'uguaglianza con SW_BUILD (solo la shell principale la richiede)
swsrc = open(os.path.join(ROOT, 'sw.js'), encoding='utf8').read()
ck('sw.js: uguaglianza tva-build == SW_BUILD solo nella shell principale (1 occorrenza)', swsrc.count('m[1] === SW_BUILD') == 1, swsrc.count('m[1] === SW_BUILD'))
import re as _re
_shells = ['quiz/index.html'] + ['arcade/' + x + 'index.html' for x in ('', 'who-am-i/', 'time-crisis/', 'draft/', 'escape/')]
ck('Quiz/Arcade: ogni shell precaricata dichiara un meta tva-build', all(_re.search(r'name="tva-build"\s+content="[^"]+"', open(os.path.join(ROOT, f), encoding='utf8').read(8192)) for f in _shells))
ck('build index.html == SW_BUILD == CACHE_NAME', (lambda a, b, c: a and a == b == c)(*[(_re.search(p, t) or [None, None])[1] for p, t in ((r'name="tva-build"\s+content="([^"]+)"', open(os.path.join(ROOT, 'index.html'), encoding='utf8').read(8192)), (r"SW_BUILD = '([^']+)'", swsrc), (r"marvel-timeline-cache-([0-9a-z-]+)'", swsrc))]))
# Guardia 29/11: precache immagini operative di Arcade (manifest generato, completo, entro budget, sw.js lo usa in modo non bloccante)
import subprocess as _sp, json as _js
ck('arcade/assets/precache.json allineato alle cartelle immagini (tools/arcade_precache.py --verifica)', _sp.run([sys.executable, os.path.join(ROOT, 'tools', 'arcade_precache.py'), '--verifica'], capture_output=True).returncode == 0)
_pm = _js.load(open(os.path.join(ROOT, 'arcade', 'assets', 'precache.json'), encoding='utf8'))
ck('precache.json: file esistenti, solo ./arcade/assets/, nessun .., peso <= 4,5 MB', all(f.startswith('./arcade/assets/') and '..' not in f and os.path.exists(os.path.join(ROOT, f[2:])) for f in _pm['files']) and _pm['bytes'] <= 4_500_000, _pm['bytes'])
ck('sw.js: precacheArcadeImages in install, con budget di tempo e catch per file', 'precacheArcadeImages(cache)' in swsrc and 'ARCADE_IMG_BUDGET_MS' in swsrc and 'Promise.race' in swsrc)
ck('precache.json incluso nel pacchetto Netlify', 'arcade/assets/precache.json' in S)
# Guardia 09/12 (Q7 Final Polish): gli avvisi del crawl non dichiarano mai «preesistente» per deduzione; file presente + richiesta interrotta != file mancante
import tempfile as _tf
_d = _tf.mkdtemp(); os.makedirs(os.path.join(_d, 'quiz2')); open(os.path.join(_d, 'quiz2', 'ui.js'), 'w').write('x')
_w1 = R.crawl_warn(_d, '/quiz2/ui.js', 'FAILED', 'net::ERR_ABORTED'); _w2 = R.crawl_warn(_d, '/manca.js', 404, '')
ck('crawl_warn: file nuovo presente e richiesta interrotta -> «richiesta interrotta», mai «preesistente»', 'interrotta' in _w1 and 'preesistente' not in _w1 and 'ERR_ABORTED' in _w1, _w1)
_w3 = R.crawl_warn(_d, '/quiz2/ui.js', 'FAILED', 'csp')
ck('crawl_warn: risorsa bloccata dalla CSP -> ERRORE (difetto reale), mai avviso', _w3.startswith('ERRORE') and 'Content Security Policy' in _w3, _w3)
ck('crawl_warn: file assente in entrambi -> «riferimento da verificare»', 'assente sia' in _w2 and 'preesistente' not in _w2, _w2)
ck('release_package.py non contiene più l\'etichetta «preesistente» negli avvisi del crawl', "identico nel repository, preesistente" not in open(os.path.join(ROOT, 'tools', 'release_package.py'), encoding='utf8').read())
print('release_packaging_test: %d ok, %d fail' % (ok, fail)); sys.exit(1 if fail else 0)
