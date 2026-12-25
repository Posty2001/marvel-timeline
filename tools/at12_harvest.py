#!/usr/bin/env python3
"""AT1.2 - raccolta MIRATA per i 120 combattenti del Draft (solo fatti brevi, mai prosa; stesse regole di W1.b/W5.b).
Fonti: Marvel Database (Fandom, CC BY-SA: solo parametri di infobox <=160 car. + categorie) per il fumetto Earth-616; MCU Wiki per le incarnazioni cinematografiche;
Wikidata (CC0) per QID, alias, descrizione, universo di finzione, creatori, appartenenze, sitelink Wikipedia (solo riferimento: nessun testo Wikipedia copiato).
Riprendibile (at12_checkpoint.json), tollerante, anomalie nel manifest. Uso: python3 tools/at12_harvest.py <out_dir> [--max N]   (rete -> Actions, branch db-raw)"""
import json, sys, time, pathlib, urllib.parse, urllib.request
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import db_w1b_harvest as B
R = B.R; WD = 'https://www.wikidata.org/w/api.php'
PROPS = {'P31': 'istanza', 'P1080': 'universo', 'P170': 'creatore', 'P463': 'membro_di', 'P1441': 'presente_in', 'P1344': 'partecipante', 'P3342': 'persona_significativa', 'P1038': 'parenti', 'P22': 'padre', 'P25': 'madre', 'P26': 'coniuge', 'P451': 'partner', 'P8345': 'franchise', 'P1889': 'diverso_da', 'P175': 'interprete', 'P2868': 'ruolo', 'P3373': 'fratelli'}
# AT1.2 (passo 2): ricerche Wikidata mirate per i nomi ambigui (il solo nome restituisce omonimi non Marvel); nessun ID inventato: la scelta avviene in at12_build.py con regole sui dati
WDQ = {'thor': ['Thor Marvel Comics', 'Thor Odinson'], 'vision': ['Vision Marvel Comics', 'Vision (Marvel Comics)'], 'rune-king-thor': ['Rune King Thor'], 'phoenix': ['Phoenix Force Marvel Comics', 'Jean Grey'], 'nova-richard-rider': ['Nova Richard Rider', 'Richard Rider'], 'odin': ['Odin Marvel Comics', 'Odin (Marvel Comics)'], 'drax': ['Drax the Destroyer'], 'doctor-doom': ['Doctor Doom'], 'knull': ['Knull'], 'spider-man-miles-morales': ['Miles Morales'], 'agent-venom': ['Flash Thompson', 'Agent Venom'], 'anti-venom': ['Anti-Venom'], 'archangel': ['Angel Warren Worthington III', 'Archangel Marvel Comics'], 'scarlet-spider-ben-reilly': ['Ben Reilly'], 'winter-soldier': ['Bucky Barnes'], 'spider-gwen': ['Spider-Gwen', 'Gwen Stacy Ghost-Spider'], 'zarathos': ['Zarathos'], 'captain-marvel': ['Carol Danvers'], 'doctor-voodoo': ['Brother Voodoo Jericho Drumm']}
def targets():
    pm = json.load(open(R/'data/draft/portrait_map.json'))['voci']
    out = []
    for k, v in pm.items():
        an = v.get('atlante_nome') or ''
        out.append({'k': k, 'nome': v['nome'], 'md': an if an.endswith('(Earth-616)') else None, 'classe': v['classe']})
    return out
def wd_get(params):
    url = WD + '?' + urllib.parse.urlencode(dict(params, format='json', maxlag='5'))
    for i in range(4):
        try:
            time.sleep(B.PAUSA); return json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': B.UA}), timeout=90))
        except Exception as e: time.sleep(5 * (i + 1)); last = str(e)[:100]
    B.ERRLOG.append('Wikidata fallita: %s %s' % (last, str(params)[:60])); return {'errore': last}
def wd_cerca(nome):
    r = wd_get({'action': 'wbsearchentities', 'search': nome, 'language': 'en', 'type': 'item', 'limit': 8})
    return [x['id'] for x in r.get('search', [])] if 'errore' not in r else None
def wd_entita(ids):
    out = {}
    for i in range(0, len(ids), 40):
        r = wd_get({'action': 'wbgetentities', 'ids': '|'.join(ids[i:i + 40]), 'props': 'labels|descriptions|aliases|claims|sitelinks', 'languages': 'en|it', 'sitefilter': 'enwiki|itwiki'})
        for q, e in r.get('entities', {}).items():
            cl = {}
            for p, nm in PROPS.items():
                v = []
                for c in e.get('claims', {}).get(p, []):
                    dv = (c.get('mainsnak', {}).get('datavalue') or {}).get('value')
                    if isinstance(dv, dict) and 'id' in dv: v.append(dv['id'])
                if v: cl[nm] = v[:12]
            out[q] = {'l': {k: x['value'] for k, x in e.get('labels', {}).items()}, 'd': {k: x['value'] for k, x in e.get('descriptions', {}).items()},
                      'a': {k: [y['value'] for y in x][:12] for k, x in e.get('aliases', {}).items()}, 'c': cl,
                      'sl': {k: x.get('title') for k, x in e.get('sitelinks', {}).items()}}
    return out
def passo_md2(ck, T, anom):
    """Passo 4: per i bersagli senza pagina Marvel Database coerente (il titolo dell'eroe spesso e' un redirect/disambigua e la pagina vera porta il nome civile),
    nuova ricerca «<nome> Earth-616» e lettura di fino a 6 candidati di titolo semplice (solo '(Earth-616)'); la scelta resta in at12_build.scegli_md (alias/currentalias coerenti)."""
    import at12_build as AB
    for t in T:
        k = t['k']; rs = ck['ricerca'].get(k)
        if not rs or AB.scegli_md(rs, ck['md'], t['nome'], None): continue
        try:
            r = B.api(B.WIKI['marveldb'], {'action': 'query', 'list': 'search', 'srsearch': '%s Earth-616' % t['nome'], 'srnamespace': 0, 'srlimit': 12})
            c = [x['title'] for x in r.get('query', {}).get('search', []) if x['title'].endswith('(Earth-616)') and x['title'].count('(') == 1] if 'errore' not in r else []
            nuovi = [x for x in c if x not in rs['md']][:6]
            if nuovi:
                p = B.pagine('marveldb', nuovi) or {}
                for ti in nuovi: ck['md'][ti] = p.get(ti)
                rs['md'] = rs['md'] + nuovi
            rs['md2'] = True
        except Exception as e: anom.append('md2 %s: %s' % (k, str(e)[:100]))
def main():
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    mx = int(sys.argv[sys.argv.index('--max') + 1]) if '--max' in sys.argv else 10**9
    ck = {'v': 1, 'md': {}, 'mcu': {}, 'wd': {}, 'ricerca': {}}
    if (out/'at12_checkpoint.json').exists():
        try: ck = json.load(open(out/'at12_checkpoint.json'))
        except Exception: pass
    def salva(): json.dump(ck, open(out/'at12_checkpoint.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    T = targets()[:mx]; anom = []
    if '--solo' in sys.argv: T = [t for t in T if t['k'] in WDQ]
    for t in T:
        if t['k'] in WDQ and ck['ricerca'].get(t['k'], {}).get('v') != 2: ck['ricerca'].pop(t['k'], None)
    if '--solo' in sys.argv: T = targets()   # passo 3: tutti i bersagli, ma solo le pagine MCU Wiki mancanti vengono richieste
    if '--md2' in sys.argv:
        passo_md2(ck, T, anom); salva(); T = []
    for t in T:
        k = t['k']
        try:
            if k not in ck['ricerca']:
                titolo = t['md']
                cand = []
                r = B.api(B.WIKI['marveldb'], {'action': 'query', 'list': 'search', 'srsearch': '"%s" Earth-616' % t['nome'], 'srnamespace': 0, 'srlimit': 6})
                if 'errore' not in r:
                    cand = [x['title'] for x in r.get('query', {}).get('search', []) if x['title'].endswith('(Earth-616)')]
                if titolo and titolo not in cand: cand.insert(0, titolo)
                mc = B.api(B.WIKI['mcuwiki'], {'action': 'query', 'list': 'search', 'srsearch': '"%s"' % t['nome'], 'srnamespace': 0, 'srlimit': 3})
                mcu = [x['title'] for x in mc.get('query', {}).get('search', [])] if 'errore' not in mc else []
                ids = wd_cerca(t['nome']) or []
                for q2 in WDQ.get(k, []):
                    ids += [x for x in (wd_cerca(q2) or []) if x not in ids]
                ck['ricerca'][k] = {'md': cand[:4], 'mcu': mcu[:3], 'wd': ids[:16], 'v': 2}
            rs = ck['ricerca'][k]
            for ti in rs['md'][:2]:
                if ti not in ck['md']:
                    p = B.pagine('marveldb', [ti]); ck['md'][ti] = (p or {}).get(ti)
            for ti in rs['mcu'][:3]:
                if ti not in ck['mcu']:
                    p = B.pagine('mcuwiki', [ti]); ck['mcu'][ti] = (p or {}).get(ti)
            da = [q for q in (rs['wd'] or []) if q not in ck['wd']]
            if da: ck['wd'].update(wd_entita(da))
        except Exception as e: anom.append('%s: %s' % (k, str(e)[:120]))
        salva()
    json.dump({'fonte': 'AT1.2: Marvel Database (CC BY-SA 3.0), MCU Wiki (CC BY-SA 3.0), Wikidata (CC0); solo fatti brevi, nessuna prosa', 'recuperato': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
               'ricerca': ck['ricerca'], 'md': ck['md'], 'mcu': ck['mcu'], 'wd': ck['wd']}, open(out/'at12_raw.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump({'bersagli': len(T), 'anomalie': anom + B.ERRLOG[:200]}, open(out/'at12_manifest.json', 'w'), ensure_ascii=False, indent=1)
    print('fatto', len(T), 'anomalie', len(anom) + len(B.ERRLOG))
if __name__ == '__main__': main()
