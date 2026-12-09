#!/usr/bin/env python3
"""Test offline della sonda Image Resolver (HTTP simulato): nessuna rete, nessuna immagine."""
import sys, os, json, urllib.parse, tempfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, R + '/tools')
import image_resolver_probe as P
P.PAUSA = 0
ok = fail = 0
def chk(c, m):
    global ok, fail
    if c: ok += 1
    else: fail += 1; print('FAIL', m)
chiamate = []
def fake(url, method='GET'):
    chiamate.append((method, url))
    u = urllib.parse.urlparse(url); q = urllib.parse.parse_qs(u.query)
    if method == 'HEAD': return 200, {'Content-Length': '12345'}
    a = (q.get('action') or [''])[0]
    if a == 'wbgetentities':
        E = {}
        for i, qid in enumerate(q['ids'][0].split('|')):
            n = int(''.join(c for c in qid if c.isdigit()) or 0)
            e = {'labels': {'en': {'value': 'Tizio %s' % qid}}, 'descriptions': {'en': {'value': 'Marvel Comics character'}},
                 'aliases': {}, 'claims': {}, 'sitelinks': {}}
            if n % 3 == 0: e['claims']['P18'] = [{'mainsnak': {'datavalue': {'value': 'Libera %d.jpg' % (n % 2)}}}]
            elif n % 3 == 1: e['claims']['P18'] = [{'mainsnak': {'datavalue': {'value': 'Non libera.jpg'}}}]
            E[qid] = e
        return 200, json.dumps({'entities': E})
    if a == 'wbsearchentities':
        return 200, json.dumps({'search': [{'id': 'Q3', 'label': q['search'][0], 'description': 'fictional character'}]})
    if a == 'query':
        P_ = {}
        for i, t in enumerate(q.get('titles', [''])[0].split('|')):
            nf = 'Non libera' in t
            P_[str(i)] = {'title': t, 'imageinfo': [{'url': 'https://upload.wikimedia.org/x/' + t.replace(' ', '_'), 'width': 800, 'height': 1000, 'mime': 'image/jpeg',
                          'extmetadata': {'LicenseShortName': {'value': 'Fair use' if nf else 'CC BY-SA 4.0'}, 'Artist': {'value': '<b>Autore</b>'}, 'NonFree': {'value': 'true' if nf else ''}}}]}
        return 200, json.dumps({'query': {'pages': P_}})
    return 200, '{}'
P.GET = fake
camp = json.load(open(R + '/data/image_resolver/campione_100.json'))
out = tempfile.mkdtemp()
ris, dup = P.esegui(camp, out, head=True)
m = P.metriche(ris, dup, 100)
chk(len(ris) == 100, 'cento voci')
chk(all(r['correttezza_visiva'] == 'non verificata' for r in ris), 'correttezza sempre non verificata')
chk(all(r['stato'] in ('proposta-alta', 'in-revisione', 'nessuna') for r in ris), 'stati validi')
chk(all(c[0] == 'HEAD' or 'api.php' in c[1] for c in chiamate), 'solo API JSON o HEAD, nessun download di immagini')
chk(not any(c[0] == 'GET' and 'upload.wikimedia.org' in c[1] for c in chiamate), 'nessun GET su upload.wikimedia.org')
var = [r for r in ris if r['tipo'] == 'variante' and not r['qid_canon']]
chk(var and all(r['stato'] == 'nessuna' for r in var), 'varianti senza QID: nessuna immagine di altri personaggi')
nl = [c for r in ris for c in r['candidati'] if c.get('classe_licenza') == 'non-libera']
chk(nl and all(any('non libera' in b for b in c['bloccanti']) for c in nl), 'non libere bloccate')
chk(all(r['stato'] != 'proposta-alta' or r['migliore']['score'] >= P.SOGLIA_ALTA for r in ris), 'alta solo >= soglia')
chk(m['limiti_costi']['immagini_scaricate'] == 0 and m['limiti_costi']['costo_eur'] == 0, 'costo/immagini a zero')
chk(set(m['connettori_sospesi']) == {'tmdb', 'comicvine', 'marvel_api', 'fandom', 'imdb'}, 'connettori sospesi dichiarati')
chk(P.norm('Peter Parker (Earth-616)') == 'peter parker', 'normalizzazione')
chk(P.classe_licenza({'licenza': 'CC BY-SA 4.0'}) == 'libera' and P.classe_licenza({'licenza': 'Fair use', 'non_libera': 'true'}) == 'non-libera' and P.classe_licenza(None) == 'assente', 'classi licenza')
# errore applicativo (maxlag) -> nuovo tentativo, poi esito; errore persistente != QID inesistente
import time as _t; _t.sleep = lambda x: None
n = {'c': 0}
def flaky(url, method='GET'):
    n['c'] += 1
    return (200, json.dumps({'error': {'code': 'maxlag'}})) if n['c'] < 3 else (200, json.dumps({'entities': {'Q1': {'labels': {}, 'claims': {}}}}))
P.GET = flaky
chk('Q1' in P.wd_entities(['Q1']) and not P.wd_entities(['Q1'])['Q1'].get('errore_api'), 'maxlag ritentato')
P.GET = lambda url, method='GET': (200, json.dumps({'error': {'code': 'maxlag'}}))
chk(P.wd_entities(['Q9'])['Q9'].get('errore_api') is True, 'errore persistente = errore_api, non missing')
chk(P.RX_FOTO.search('Elektra - Kyllie Cosplay - Renaud D. Photography.jpg') and P.RX_FOTO.search('Andrew Garfield by Gage Skidmore (cropped).jpg') and not P.RX_FOTO.search('Iron Man armor Mark III.png'), 'euristica foto reale')
print('OK' if not fail else 'FAIL', ok, 'controlli', fail, 'falliti'); sys.exit(1 if fail else 0)
