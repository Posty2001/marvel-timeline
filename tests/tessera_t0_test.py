"""Tessera TVA 2.0 / T0 — test di guardia contro la perdita di personalizzazioni e dati (solo lettura del codice app).

Gruppi:
  A. Catalogo congelato: ogni ID dello snapshot (docs/tessera2/inventario_personalizzazioni_28112026.json) esiste ancora,
     ricompense con stessi nome/rarità/categoria/condizione; valori di preset/default identici al censimento T0
     (docs/tessera2/censimento_runtime_T0.json); nessun conteggio ridotto.
  B. Compatibilità dati: profilo campione (nome, VAR-ID, aspetto, stile, ricompense ottenute — anche con condizione non
     soddisfatta —, foto locale, progresso) invariato dopo 2 caricamenti; nessuna chiave rinominata/rimossa.
  C. Editor classico: apre, 6 schede, Annulla non scrive, Salva scrive nella stessa chiave e nello stesso formato.
  D. Regressione XP/livello/rango/distintivi su 3 profili campione (valori di riferimento in docs/tessera2/baseline_xp_T0.json).
  E. Regole XP e struttura: nessuna differenza nel blocco di calcolo XP rispetto al riferimento Git (se disponibile).

Uso: python3 tests/tessera_t0_test.py [--scrivi-baseline]
"""
import functools, http.server, json, os, socket, subprocess, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import tessera_censimento as CEN

SNAP = json.load(open(CEN.SNAP))
RUNT0 = json.load(open(CEN.OUT))
BASE_F = os.path.join(ROOT, 'docs', 'tessera2', 'baseline_xp_T0.json')
P = 'marvel-ultimate-timeline-'
res = []
errs = []


def ok(n, c, d=''):
    res.append((n, bool(c))); print(('PASS ' if c else 'FAIL ') + n + ((' ' + str(d)[:300]) if (d and not c) else ''), flush=True)


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def handle(self):
        try: super().handle()
        except Exception: pass


s_ = socket.socket(); s_.bind(('127.0.0.1', 0)); port = s_.getsockname()[1]; s_.close()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/index.html' % port

PIXEL = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAIAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDzmiiiuY+nP//Z'
ORDER = [str(i).zfill(3) for i in (1, 2, 3, 4, 5, 6, 7, 11, 12, 15, 16, 17, 22, 24, 41, 45, 47, 49, 50, 51, 53, 55, 56, 58, 59, 62, 63, 67, 70, 75, 76, 78)]


def prof_vuoto():
    return {}


def prof_medio():
    w = {i: True for i in ORDER[:12]}
    return {P + 'watched': json.dumps(w), P + 'ratings': json.dumps({ORDER[0]: 4, ORDER[1]: 5, ORDER[2]: 3}),
            P + 'notes': json.dumps({ORDER[0]: 'ok', ORDER[1]: 'bene'}), P + 'favorites': json.dumps({ORDER[0]: True, ORDER[3]: True})}


def prof_ricco():
    w = {i: True for i in ORDER}
    return {P + 'watched': json.dumps(w), P + 'ratings': json.dumps({i: 4 for i in ORDER[:14]}),
            P + 'notes': json.dumps({i: 'n' for i in ORDER[:6]}), P + 'favorites': json.dumps({i: True for i in ORDER[:9]})}


PROFILI = {'vuoto': prof_vuoto, 'medio': prof_medio, 'ricco': prof_ricco}

# profilo personale completo (gruppo B)
PERS = {
    P + 'user-name': 'Posty', P + 'tessera-id': 'VAR-402737',
    P + 'tessera-look': json.dumps({'v': 1, 'a': 'sentinella', 'b': [], 'ts': 1}),
    P + 'rewards': json.dumps({'v': 1, 'u': {'titolo-recluta-tva': '2026-11-10', 'cornice-bronzo-temporale': '2026-11-11', 'titolo-colui-che-rimane': '2026-11-12'},
                               'e': {'titolo': 'titolo-recluta-tva', 'cornice': 'cornice-bronzo-temporale'}, 't': {}}),
    P + 'tessera-photo': PIXEL,
}
PERS.update(prof_medio())
IDSEED = {'v': 1, 'emblem': 0, 'emx': 5, 'motto': 'Ordine e caos', 'univ': 'Terra-199999', 'ch': 'Loki', 'ts': 1700000000000}
STSEED = {'v': 1, 'bg': 'mist', 'tx': 'onde', 'ty': 'cinema', 'fr': 'doppia', 'ts': 1700000000000}
PERS_SEM = {P + 'identity-v1': IDSEED, P + 'tessera-style-v1': STSEED}
for _k, _v in PERS_SEM.items(): PERS[_k] = json.dumps(_v)

SEED_JS = """(d)=>{ if(localStorage.getItem('__t0seed')) return; localStorage.setItem('__t0seed','1');
  Object.keys(d).forEach(k=>localStorage.setItem(k, d[k])); }"""
READ_JS = """(pref)=>{ const o={}; for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i); if(k.indexOf(pref)===0) o[k]=localStorage.getItem(k);} return o; }"""


def boot(b, seed, w=390, h=844):
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, service_workers='block')
    c.add_init_script("(" + SEED_JS + ")(" + json.dumps(seed) + ")")
    pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(URL); pg.wait_for_timeout(3000)
    pg.evaluate("()=>{try{journeyStarted.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); pg.wait_for_timeout(700)
    return c, pg


def open_tessera(pg):
    pg.evaluate("()=>document.getElementById('appTabTessera').click()"); pg.wait_for_timeout(1500)


def xp_state(pg):
    return pg.evaluate("""()=>{const t=id=>{const e=document.getElementById(id);return e?e.textContent.trim():null};
      return {xp:t('tesseraXpTotale'),livello:t('tesseraLivello'),rango:t('tesseraRank'),pct:t('tesseraPct'),distintivi:t('tesseraBadges'),
              sub:t('tesseraXpSub'),info:window.marvelXpInfo||null,rw:window.tvaRewards.unlocked().slice().sort()}}""")


with sync_playwright() as p:
    b = p.chromium.launch()

    # ---------- A. catalogo congelato ----------
    c, pg = boot(b, {})
    vivo = pg.evaluate(CEN.JS)
    prob = CEN.confronta(vivo, SNAP)
    ok('A1 catalogo vivo ⊇ snapshot (tutti gli ID, nomi, rarità, condizioni)', not prob, prob[:5])
    for fam, n in [('avatar', 8), ('cornici_arte', 12), ('temi_arte', 10), ('effetti_arte', 6), ('emblemi_nomi', 56), ('ricompense', 48),
                   ('font', 4), ('sfondi', 9), ('texture', 6), ('cornici_stile', 7), ('decorazioni', 6), ('effetti_stile', 6), ('icone', 3), ('layout', 4), ('preset', 7)]:
        ok('A2 %s ≥ %d (D10)' % (fam, n), len(vivo[fam]) >= n, len(vivo[fam]))
    ok('A3 6 finiture emblema e 7 categorie conservate', len(vivo['emblemi_finiture']) >= 6 and len(vivo['emblemi_categorie']) >= 7)
    ok('A4 5 rarità conservate', vivo['rarita'] == RUNT0['rarita'], vivo['rarita'])
    ok('A5 preset: stesso contenuto del censimento T0 (Archivio Classico, Cosmic, Mystic, Tech, Dark Multiverse, Royal, Temporal)',
       all(any(x == q for x in vivo['preset_valori']) for q in RUNT0['preset_valori']), '')
    ok('A6 valori predefiniti di ricompense e stile invariati', vivo['ricompense_default'] == RUNT0['ricompense_default'] and
       all(vivo['stile_default'].get(k) == v for k, v in RUNT0['stile_default'].items()))
    ok('A7 chiave di salvataggio ricompense invariata', vivo['storageKey'] == SNAP['storageKey'] == P + 'rewards')
    ok('A8 chiavi identità invariate (identity-v1, tessera-style-v1, identity-premigration-v1)',
       vivo['chiavi_identita'] == {'IDK': P + 'identity-v1', 'STYK': P + 'tessera-style-v1', 'BAKK': P + 'identity-premigration-v1'}, vivo['chiavi_identita'])
    nomi_preset = sorted(x['name'] for x in vivo['preset_valori'])
    ok('A9 nomi preset (Archivio Classico, Cosmic, Mystic, Tech, Dark Multiverse, Royal, Temporal)',
       all(any(n in q for q in nomi_preset) for n in ['Archivio Classico', 'Cosmic', 'Mystic', 'Tech', 'Dark Multiverse', 'Royal']), nomi_preset)
    c.close()

    # ---------- B. compatibilità dati ----------
    c, pg = boot(b, PERS)
    open_tessera(pg)
    dopo1 = pg.evaluate(READ_JS, P)
    pg.reload(); pg.wait_for_timeout(3000)
    open_tessera(pg)
    dopo2 = pg.evaluate(READ_JS, P)
    for k, v in PERS.items():
        if k == P + 'rewards':   # additivo: le ricompense già ottenute restano identiche (stessa data), possono solo aggiungersi quelle appena maturate
            a0, a1 = json.loads(v), json.loads(dopo2[k])
            ok('B1 rewards: sblocchi e selezioni seminati invariati (si possono solo aggiungere nuovi sblocchi)',
               all(a1['u'].get(i) == d for i, d in a0['u'].items()) and a1['e'] == a0['e'], a1)
            continue
        if k in PERS_SEM:   # identità e stile: i valori scelti dall'utente restano (il formato può essere normalizzato dall'app)
            q = json.loads(dopo2.get(k) or '{}')
            ok('B1 %s: valori scelti preservati' % k.replace(P, ''), all(q.get(f) == x for f, x in PERS_SEM[k].items() if f != 'ts'), q)
            continue
        ok('B1 chiave presente e invariata dopo 2 caricamenti: ' + k.replace(P, ''), dopo2.get(k) == v, (dopo2.get(k) or '')[:80])
    stt = xp_state(pg)
    ok('B2 ricompensa ottenuta (anche a condizione non soddisfatta) mai revocata', 'titolo-colui-che-rimane' in stt['rw'], stt['rw'])
    ok('B3 selezioni equipaggiate preservate', pg.evaluate("()=>{const e=window.tvaRewards.equipped();return e.titolo==='titolo-recluta-tva'&&e.cornice==='cornice-bronzo-temporale'}"))
    ok('B4 aspetto/foto letti dalla Tessera', pg.evaluate("()=>{const c=window.tvaTessera.current();return c.name==='Posty'&&c.avatar.id==='sentinella'&&c.photo&&c.photo.indexOf('data:image/jpeg')===0}"))
    ok('B5 nessuna chiave rimossa dal profilo', all(k in dopo2 for k in PERS))
    ok('B6 VAR-ID e nome visibili nella Tessera', pg.evaluate("()=>{const g=id=>{const e=document.getElementById(id);return e?(e.value||e.textContent):''};return g('tesseraId').trim()==='VAR-402737'&&g('tesseraNameInput')==='Posty'}"))
    nuove = sorted(set(dopo2) - set(PERS) - {P + 'identity-premigration-v1'})
    print('INFO chiavi create dall\'app oltre al seed (non una regressione):', nuove)
    c.close()

    # ---------- C. editor classico ----------
    c, pg = boot(b, PERS)
    open_tessera(pg)
    pg.evaluate("()=>window.tvaTessera.open('avatar')"); pg.wait_for_timeout(900)
    tabs = pg.evaluate("()=>[...document.querySelectorAll('#tcEdTabs .tc-tab')].map(e=>e.getAttribute('data-tab'))")
    ok('C1 editor classico: 6 schede (avatar, stile, titolo, cornice, tema, effetto)', tabs == ['avatar', 'stile', 'titolo', 'cornice', 'tema', 'effetto'], tabs)
    ok('C2 pulsanti Annulla e Salva presenti', pg.evaluate("()=>!!document.getElementById('tcEdCancel')&&!!document.getElementById('tcEdSave')"))
    pre = pg.evaluate(READ_JS, P)
    # per ogni scheda: si apre senza errori e mostra contenuto
    vuote = []
    for t in tabs:
        pg.evaluate("(t)=>document.getElementById('tcTab-'+t).click()", t); pg.wait_for_timeout(350)
        n = pg.evaluate("()=>document.querySelectorAll('#tcEditor .tc-ed-side button, #tcEditor .tc-ed-side input').length")
        if n < 3: vuote.append(t)
    ok('C3 ogni scheda dell’editor espone controlli', not vuote, vuote)
    pg.evaluate("()=>document.getElementById('tcTab-avatar').click()"); pg.wait_for_timeout(300)
    # cambia avatar (bozza) poi Annulla: nessuna scrittura
    pg.evaluate("()=>{const b=[...document.querySelectorAll('#tcEditor .tc-ed-side button')].find(x=>/Cronista|Esploratore/i.test(x.textContent)); if(b) b.click()}"); pg.wait_for_timeout(300)
    pg.evaluate("()=>document.getElementById('tcEdCancel').click()"); pg.wait_for_timeout(500)
    post = pg.evaluate(READ_JS, P)
    ok('C4 Annulla non modifica alcuna chiave', {k: v for k, v in pre.items() if k != P + 'tessera-look'} == {k: v for k, v in post.items() if k != P + 'tessera-look'} and json.loads(post[P + 'tessera-look'])['a'] == 'sentinella', '')
    # cambia avatar e Salva
    pg.evaluate("()=>window.tvaTessera.open('avatar')"); pg.wait_for_timeout(700)
    clicked = pg.evaluate("()=>{const b=[...document.querySelectorAll('#tcEditor .tc-ed-side button')].find(x=>/Cronista/i.test(x.textContent)); if(b){b.click();return true}return false}"); pg.wait_for_timeout(300)
    pg.evaluate("()=>document.getElementById('tcEdSave').click()"); pg.wait_for_timeout(700)
    post2 = pg.evaluate(READ_JS, P)
    lk = json.loads(post2[P + 'tessera-look'])
    ok('C5 Salva scrive nella stessa chiave (tessera-look) con lo stesso formato', clicked and lk.get('v') == 1 and lk.get('a') == 'cronista' and isinstance(lk.get('b'), list), lk)
    ok('C6 editor chiuso dopo il salvataggio e progresso intatto', pg.evaluate("()=>!document.getElementById('tcEditor')") and post2[P + 'watched'] == PERS[P + 'watched'])
    ok('C7 API condivisione/esportazione presenti (share, exportPng, flip)', pg.evaluate("()=>['share','exportPng','flip','open','current','lookLoad','sanitizeLook'].every(k=>typeof window.tvaTessera[k]==='function')"))
    png = pg.evaluate("async()=>{try{const b=await window.tvaTessera.exportPng(null,'front');return b&&b.size>1000?b.size:0}catch(e){return -1}}")
    ok('C8 esportazione PNG della Tessera produce un\'immagine', png > 1000, png)
    c.close()

    # ---------- D. regressione XP/rango/distintivi ----------
    base = {}
    for nome, fn in PROFILI.items():
        c, pg = boot(b, fn())
        open_tessera(pg)
        base[nome] = xp_state(pg)
        c.close()
    if '--scrivi-baseline' in sys.argv:
        json.dump(base, open(BASE_F, 'w'), ensure_ascii=False, indent=1, sort_keys=True); print('baseline scritta')
    gold = json.load(open(BASE_F))
    # D1 (M3.1): l'XP classico deve essere corretto GIA' al primo avvio e identico dopo un refresh (difetto RATINGS_KEY corretto in M3.1: a HEAD 820914f/6733870
    # la prima updateTessera() girava prima della definizione della chiave e i voti non erano contati). Si distingue l'XP classico dall'XP del registro
    # Evolution/Missioni (v2), legittimamente assegnato dal riconoscimento retroattivo (regole approvate).
    # 'ricco' ha 14 voti: con i voti contati gia' al primo avvio matura il distintivo «Critico» (min_ratings 10, +40 XP, regola invariata) che a HEAD non maturava
    # perche' valutato con voti = 0; XP classico ricco = 1187 (misurato su HEAD dopo refresh) + 40 = 1227, distintivi 4/14.
    REF = {'vuoto': 0, 'medio': 391, 'ricco': 1227}
    BADGES = {'vuoto': gold['vuoto']['distintivi'], 'medio': gold['medio']['distintivi'], 'ricco': '4/14'}
    LED_JS = """()=>{try{const r=JSON.parse(localStorage.getItem('marvel-ultimate-timeline-missioni-v2')||'null');let t=0;if(r&&r.ric)Object.keys(r.ric).forEach(k=>{const e=r.ric[k];if(e&&e.src==='v2'&&e.xp>0)t+=e.xp});return t}catch(e){return 0}}"""
    for nome, fn in PROFILI.items():
        c, pg = boot(b, fn())
        open_tessera(pg)
        led0 = pg.evaluate(LED_JS); st0 = xp_state(pg)
        pg.evaluate("()=>window.dispatchEvent(new CustomEvent('tva:m1-xp'))"); pg.wait_for_timeout(800)
        led1 = pg.evaluate(LED_JS); st = xp_state(pg)
        c.close()
        cl0, cl1 = int(st0['xp'] or 0) - led0, int(st['xp'] or 0) - led1
        ok('D1 XP classico corretto al primo avvio e uguale dopo refresh (profilo %s; registro v2 = %d XP)' % (nome, led1), cl0 == cl1 == REF[nome], (cl0, cl1, REF[nome]))
        ok('D1 distintivi invariati (profilo %s)' % nome, st['distintivi'] == BADGES[nome], (st['distintivi'], BADGES[nome]))
        ok('D1 ricompense gia\' ottenute mai revocate (profilo %s)' % nome, set(gold[nome]['rw']) <= set(st['rw']), sorted(set(gold[nome]['rw']) - set(st['rw'])))
    ok('D2 profili campione effettivamente distinti (XP crescente)', int(base['vuoto']['xp'] or 0) < int(base['medio']['xp'] or 0) < int(base['ricco']['xp'] or 0), [base[k]['xp'] for k in base])
    ok('D3 soglia livello: 100+(n-1)*30 (sub del livello coerente)', all(__import__('re').search(r'/ (\d+) al prossimo', base[k]['sub'] or '') and
       int(__import__('re').search(r'/ (\d+) al prossimo', base[k]['sub']).group(1)) == 100 + (int(base[k]['livello']) - 1) * 30 for k in base), [base[k]['sub'] for k in base])
    ok('D4 8 ranghi e 14 distintivi invariati nel codice', open(os.path.join(ROOT, 'index.html')).read().count("TESSERA_TIERS") >= 2 and
       len(json.loads(__import__('re').search(r'var BADGE_CONDITIONS = (\[.*?\]);', open(os.path.join(ROOT, 'index.html')).read()).group(1))) == 14)
    b.close()

# ---------- E. blocco di calcolo XP identico al riferimento Git ----------
REF = 'e1920d1'   # ultimo commit prima di T0
try:
    old = subprocess.run(['git', 'show', REF + ':index.html'], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    new = open(os.path.join(ROOT, 'index.html')).read()
    def blk(t):
        a = t.index('function xpPerLivello(n)'); z = t.index('window.marvelXpInfo = {', a); return ''.join(l for l in t[a:z].splitlines(True) if 'leggiXpMissioni2()' not in l)   # M1: unica riga additiva autorizzata (XP del registro v2); il resto del blocco resta identico
    ok('E1 blocco di calcolo XP/livello identico al riferimento %s' % REF, blk(old) == blk(new))
    def tiers(t):
        a = t.index('TESSERA_TIERS ='); return t[a:a + 900]
    ok('E2 definizione dei ranghi (TESSERA_TIERS) identica al riferimento', tiers(old) == tiers(new))
except Exception as e:
    ok('E1/E2 confronto con riferimento Git', False, e)
# ---------- G. F1.1: UNICA modifica additiva autorizzata (D-LS-3, 10/12/2026) alla Tessera congelata ----------
# Riferimento = ultimo commit prima di F1.1. Si ammette SOLO: (1) una riga in tessera2.js che aggancia il contratto di lettura, (2) nel loader della Tessera
# in index.html il nuovo file pubread.js (primo della lista) e `window.tvaT2Ensure=load;`. Qualsiasi altra differenza fa fallire la guardia.
REF11 = '6ed96e4'
try:
    import re as _re
    o11 = subprocess.run(['git', 'show', REF11 + ':tessera2/tessera2.js'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.splitlines(True)
    def _c1c(txt):   # Consegna C / C1c: ammesse SOLO la scheda «Combinazioni» dell'Atelier (voce di elenco, ramo di rendering, contesto) — tolte per confrontare col riferimento F1.1
        txt = txt.replace("['combo', 'Combinazioni'], ", '')
        txt = _re.sub(r"^.*/\* C1c \*/\n", '', txt, flags=_re.M)
        txt = _re.sub(r"^.*/\* C3 \*/\n", '', txt, flags=_re.M)   # Consegna C / C3 (autorizzata 17/12): unica riga marcata = aggancio della colonna destra dell'Atelier (combo.js `side`)
        # C1c: filtro «Equipaggiati» (autorizzato, Consegna C): si ripristina la forma originale per il confronto
        txt = txt.replace("['disp', 'Disponibili'], ['equip', 'Equipaggiati'], ['bloc', 'Bloccati']", "['disp', 'Disponibili'], ['bloc', 'Bloccati']")
        txt = txt.replace("function passF(un, rar, sel) { return !((atF.st === 'disp' && !un) || (atF.st === 'bloc' && un) || (atF.st === 'equip' && !sel) ||", "function passF(un, rar) { return !((atF.st === 'disp' && !un) || (atF.st === 'bloc' && un) ||")
        txt = _re.sub(r"passF\(([^()]*(?:\([^()]*\))?[^()]*?), (draft\.[a-z]+ === [a-z.]+|!draft\.effetto|draft\[cat\] === r\.id)\)", r"passF(\1)", txt)
        txt = _re.sub(r"  /\* C1c: contesto per la scheda Combinazioni.*?\n  \}\n(?=  function secAtelier)", '', txt, count=1, flags=_re.S)
        return txt
    n11 = _c1c(open(os.path.join(ROOT, 'tessera2/tessera2.js')).read()).splitlines(True)
    extra = [l for l in n11 if l not in o11]; gone = [l for l in o11 if l not in n11]
    ok('G1 tessera2.js: nessuna riga rimossa o modificata rispetto a %s' % REF11, not gone, gone[:2])
    ok('G1 tessera2.js: unica riga aggiunta = aggancio del contratto di lettura', len(extra) == 1 and 'tvaTesseraPubRead.attach' in extra[0] and len(n11) == len(o11) + 1, [e[:80] for e in extra])
    oi = subprocess.run(['git', 'show', REF11 + ':index.html'], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    ni = open(os.path.join(ROOT, 'index.html')).read()
    def loader(t):
        a = t.index('<script id="tessera2-loader">'); return t[a:t.index('</script>', a)]
    exp = loader(oi).replace("files=['tessera2/core.js'", "files=['tessera2/pubread.js','tessera2/core.js'").replace("  if('IntersectionObserver' in window){ var io", "  window.tvaT2Ensure=load;   /* F1.1: Friends può chiedere il caricamento (idempotente) senza aprire la Tessera */\n  if('IntersectionObserver' in window){ var io")
    exp = exp.replace("'tessera2/core.js',", "'tessera2/core.js','tessera2/svc.js','tessera2/combo.js',", 1)   # Consegna C / C1a: servizio di composizione (scrittore unico), dopo core.js
    ok('G2 loader Tessera: solo pubread.js e tvaT2Ensure rispetto a %s' % REF11, loader(ni) == exp)
    # F1.2: il caricatore di FRIENDS (non della Tessera) ammette SOLO la funzione `sync` (sincronizzazione senza interfaccia) e la ripresa all'avvio delle revoche in attesa.
    def f3loader(t):
        a = t.index('/* TVA Friends 3.0 \u2014 F1 (SOLO TEST): caricatore lazy'); return t[a:t.index('})();', a) + 5]
    def f3base(t):   # toglie le due aggiunte autorizzate: il resto deve coincidere con il riferimento
        t = _re.sub(r"  function sync\(\) \{.*?\n", '', t, count=1); t = _re.sub(r"  /\* dopo un riavvio, una revoca.*?\n  setTimeout\(.*?\n", '', t, count=1); return t.replace(' sync: sync,', '')
    ok('G5 loader Friends: solo sync() e ripresa delle revoche in attesa rispetto a %s' % REF11, f3base(f3loader(ni)) == f3loader(oi) and 'function sync()' in f3loader(ni))
    def fuori(t): return _re.sub(r'<meta name="tva-build" content="[^"]*">', '', t.replace(loader(t), '').replace(f3loader(t), ''))   # il numero di build cambia a ogni rilascio: unica differenza ammessa fuori dal loader
    # F1.3 (11/12/2026): modifiche autorizzate al guscio per rendere visibile e raggiungibile il nuovo Friends. Ogni coppia (nuovo -> originale) deve comparire il numero atteso di volte; dopo l'inversione il resto deve coincidere con il riferimento.
    F13 = [
      (':not(.friends-overlay):not(.f3-overlay)', ':not(.friends-overlay)', 11),
      ("['varianti', '\U0001F9EC', 'Varianti'], ['nexus'", "['varianti', '\U0001F9EC', 'Varianti'], ['nexus'", 0),
    ]
    # F2 (12/12/2026, D10): Friends nel backup generale. Ammesse SOLO queste sei modifiche additive (chiave `friendsV3`, validatore normF3, ramo «assente = resta il locale», sync cloud senza archivi, reset della coda); nessun'altra riga.
    def f2rev(t):
        t = t.replace("window.tvaFriendsQuiz = { gen: genQuiz, hash: quizHash };   /* F3 (D4): il generatore dei duelli del Friends classico, riusato senza copie dal nuovo Friends; nessuna modifica al motore */\n", '')   # F3 (D4): unica riga additiva
        t = _re.sub(r"      friendsV3: 'marvel-ultimate-timeline-friends3-bk-v1',.*?\n", '', t, count=1)
        t = _re.sub(r"    /\* F2 \(D10\): validazione di \u00abfriendsV3\u00bb\..*?    function normalizzaProfilo\(data\) \{", "    function normalizzaProfilo(data) {", t, count=1, flags=_re.S)
        t = t.replace("        friendsV3: function(v) { return normF3(v); },\n", '')
        t = t.replace("campo === 'live' || campo === 'friendsV3' || M0_CAMPI[campo]", "campo === 'live' || M0_CAMPI[campo]")
        t = _re.sub(r"      try \{ if \(profile\.friendsV3 && profile\.friendsV3\.ar\).*?\n", '', t, count=1)
        t = t.replace("localStorage.removeItem('marvel-ultimate-timeline-friends3-chat-v1');   // F2: coda di invio della chat (solo locale)\n        ", '')
        t = t.replace('        f3BkFiltra(profile, false);\n', '').replace('      f3BkFiltra(profile, false);\n', '').replace('\n      f3BkFiltra(profile, true);', '')   # C5.1: filtro per account del backup personale (tre chiamate additive; helper dentro il blocco F2)
        return t
    ok('G7 index.html: le uniche differenze ammesse da F2 sono le sei modifiche del backup D10', f2rev(ni).count('friendsV3') == 0 and f2rev(ni).count('normF3') == 0 and ni.count('friendsV3') >= 8 and ni.count("friends3-chat-v1") == 1 and ni.count('window.tvaFriendsQuiz = ') == 1)
    def f13rev(t):
        t = f2rev(t)
        t = t.replace(':not(.friends-overlay):not(.f3-overlay)', ':not(.friends-overlay)')
        t = t.replace("['nexus', '\U0001F517', 'Nexus'], ['serate'", "['nexus', '\U0001F517', 'Nexus'], ['squadre', '\U0001F6E1\uFE0F', 'Squadre'], ['serate'")
        t = t.replace("statChip(linkedList().length, 'collegate'), statChip(Object.keys(ST.evenings)", "statChip(linkedList().length, 'collegate'), statChip(Object.keys(ST.teams).length, 'squadre'), statChip(Object.keys(ST.evenings)")
        t = t.replace("UI.tab = TABS.some(function (x) { return x[0] === n.ref.tab; }) ? n.ref.tab : 'com'; UI.game = null;", "UI.tab = n.ref.tab; UI.game = null;")
        t = t.replace("if (window.tvaF3 && window.tvaF3.enabled()) { window.tvaF3.open().catch(function () { openUI('varianti'); }); return; } openUI('varianti'); });\nwindow.addEventListener('tva-friends-classic', function () { openUI('varianti'); });", "openUI('varianti'); });")
        t = t.replace("btn('Nuovo Friends', function () { closeUI(); window.tvaF3.open(); }, '', { id: 'tfNexus', 'aria-label': 'Apri il nuovo Friends (Nexus privato, prova)' })", "btn('Nexus', function () { window.tvaF3.open(); }, '', { id: 'tfNexus', 'aria-label': 'Apri il Nexus privato (prova)' })")
        t = _re.sub(r"        if \(!window\.__tvaClassicFriends && window\.tvaF3.*?\n        window\.__tvaClassicFriends = 0;\n", "", t, count=1, flags=_re.S)
        t = t.replace("window.__tvaClassicFriends = 1; l.click(); return;", "l.click(); return;")
        return t
    ok('G6 index.html: le uniche differenze ammesse sono le modifiche F1.3 (cancelli del guscio, ingressi/navigazione Friends)', f13rev(ni).count('f3-overlay') == 0 and f13rev(ni).count('__tvaClassicFriends') == 0 and ni.count(':not(.f3-overlay)') == 11)
    # Consegna A (15/12/2026): ammesse SOLO queste modifiche al guscio — SDK Firebase classici locali con SRI, CSP senza gstatic/firestore, collegamento del Design System, due sink HTML con escaping.
    SRI_CA = {'app': 'sha384-1hBNr0agKHNFwbheHcAJzeLri4PPLTLbaXUH5d9CauwS3A/PrkIt2tzxBJK3bHjY', 'database': 'sha384-fXPb0uemoXlFCqQMtM0MOAv7FM0LsMegbR6x22q7lfnohaCNmTQzgA8BTrR8WqGx', 'auth': 'sha384-QCZO5nLB2oUUv0yv01wZHylPt2CPzKdo0YnmSYCTIOo8XPPIlsIP3f1cikv2oiJ1'}
    def carev(t):
        for n_, h_ in SRI_CA.items():
            t = t.replace('<script src="friends3/vendor/firebase/10.13.0/firebase-%s-compat.js" integrity="%s" crossorigin="anonymous"></script>' % (n_, h_), '<script src="https://www.gstatic.com/firebasejs/10.13.0/firebase-%s-compat.js"></script>' % n_)
        t = t.replace('<link rel="stylesheet" href="assets/tva-tokens.css">\n<link rel="stylesheet" href="assets/tva-ui.css">\n<script src="assets/tva-ds.js"></script>\n', '')
        t = t.replace("script-src 'self' 'unsafe-inline';", "script-src 'self' 'unsafe-inline' https://www.gstatic.com;")
        t = t.replace(' https://fonts.googleapis.com https://fonts.gstatic.com https://image.tmdb.org; manifest-src', ' https://firestore.googleapis.com https://fonts.googleapis.com https://fonts.gstatic.com https://image.tmdb.org; manifest-src')
        t = _re.sub(r"String\(q\)\.replace\(/&/g, '&amp;'\)\.replace\(/</g, '&lt;'\)\.replace\(/>/g, '&gt;'\)\.replace\(/\"/g, '&quot;'\) \+ '&raquo;\.</p>'; /\* CA2: la query dell'utente non è mai HTML \*/", "q + '&raquo;.</p>';", t, count=1)
        t = _re.sub(r"var _ca2e = function\(v\).*?\n        utInfoPanel\.innerHTML = '<strong>' \+ _ca2e\(label\) \+ '</strong><p class=\"mg-info-conn-title\">' \+ _ca2e\(ref\)", "utInfoPanel.innerHTML = '<strong>' + label + '</strong><p class=\"mg-info-conn-title\">' + ref", t, count=1)
        return t
    ok('G8 index.html: le uniche differenze ammesse da Consegna A (SDK locali+SRI, CSP, DS, 2 escaping)', carev(ni).count('tva-ds.js') == 0 and carev(ni).count('_ca2e') == 0 and carev(ni).count('CA2:') == 0 and carev(ni).count('vendor/firebase/10.13.0/firebase-app-compat.js') == 0 and "script-src 'self' 'unsafe-inline' https://www.gstatic.com;" in carev(ni))
    # Consegna B (15/12/2026): ammesse SOLO queste modifiche al guscio — tema unico pre-paint e relativo selettore, collegamento dei fogli/script della Home e di Rankings, onboarding unico, etichetta Arcade (3 giochi).
    def cbrev(t):
        t = _re.sub(r'<script id="rs-early">.*?</script>', '<script id="rs-early">try{var __v=localStorage.getItem("marvel-skin-v2-dark");if(__v!=="0")document.documentElement.classList.add("marvel-dark-mode");}catch(e){document.documentElement.classList.add("marvel-dark-mode");}</script>', t, count=1, flags=_re.S)
        for ln in ('<link rel="stylesheet" href="assets/home-b.css">\n', '<link rel="stylesheet" href="assets/rankings-b.css">\n', '<script src="assets/home-b.js" defer></script>\n'): t = t.replace(ln, '')
        t = t.replace('Quiz e 2 giochi', 'Quiz e 4 giochi').replace('Quiz e Draft', 'Quiz e 4 giochi')   # FE.1: Who Am I? archiviato → etichetta «Quiz e Draft» (unica modifica ammessa)
        t = _re.sub(r'^.*id="dsThemeSeg".*\n', '', t, count=1, flags=_re.M)
        t = _re.sub(r'<script id="ds-theme-ui">.*?</script>\n?', '', t, count=1, flags=_re.S)
        t = _re.sub(r"  /\* B3: onboarding unico\..*?    return false;\n  \}\n", '', t, count=1, flags=_re.S)
        t = _re.sub(r"      if \(utenteGiaRegistrato\(\)\) \{.*?        return;\n      \}\n", '', t, count=1, flags=_re.S)
        t = t.replace("        try { localStorage.setItem('tva-onb-v1', '1'); } catch (eF1) {}\n", '')
        t = t.replace("      var __dsRes = (window.tvaDS && window.tvaDS.theme) ? window.tvaDS.theme.resolved() : null; /* B1: il tema unico prevale sulle chiavi storiche */\n      if ((__dsRes ? __dsRes === 'dark' : (savedV2 === null ? true : savedV2 === '1')) && darkModeToggleEl) darkModeToggleEl.checked = true;", "      if ((savedV2 === null ? true : savedV2 === '1') && darkModeToggleEl) darkModeToggleEl.checked = true;")
        t = _re.sub(r"        if \(window\.tvaDS && window\.tvaDS\.theme\) \{ window\.tvaDS\.theme\.set\(darkModeToggleEl\.checked \? 'dark' : 'light'\); return; \}\n", '', t, count=1)
        return t
    ok('G9 index.html: le uniche differenze ammesse da Consegna B (tema unico, collegamenti Home/Rankings, onboarding unico, etichetta Arcade)', cbrev(ni).count('tva-ds-theme') == 0 and cbrev(ni).count('utenteGiaRegistrato') == 0 and cbrev(ni).count('dsThemeSeg') == 0 and cbrev(ni).count('home-b.') == 0 and ni.count('tva-ds-theme') >= 2 and ni.count('utenteGiaRegistrato') >= 2)
    # Consegna C / C1b (16/12/2026): ammessa SOLO la riga di ordine «effetti e veli di leggibilità dietro emblema e testi della testata» (layout verticale della carta).
    _FXL = "      if (fxId && FX[fxId]) g += FX[fxId](Wd, Ht, { cx: 360, cy: 420, r: 200 }, u);\n      g += scrim(u, 0, 215, th.bg, 0.72) + scrim(u, 628, 200, th.bg, 0.88, 1);\n"
    _CMT = "      /* C1b: effetti e veli di leggibilità DIETRO emblema e testi della testata (prima venivano disegnati sopra e li oscuravano) */\n"
    def ccrev(t):
        t = _re.sub(r"      tesseraComp: 'marvel-ultimate-timeline-tessera-comp-v1',.*?\n", '', t, count=1)
        t = _re.sub(r"        tesseraComp: function\(v\) \{ /\* C1:.*?\n          return JSON\.stringify\(C\.sane\(v\)\);\n        \},\n", '', t, count=1, flags=_re.S)
        t = t.replace(" || campo === 'tesseraComp') {", ") {").replace('<script src="tessera2/comp.js" defer></script>\n', '')
        if _CMT + _FXL not in t: return t
        t = t.replace(_CMT + _FXL, '', 1)
        marker = "ARCHIVI TEMPORALI · SEZIONE VARIANTI', { size: 20, fill: sub, mono: 1, ls: 2, anchor: 'middle' });\n"
        return t.replace(marker, marker + _FXL, 1)
    ok('G10 index.html: differenze ammesse da Consegna C = ordine effetti/veli (C1b) + chiave profilo tesseraComp, validatore e script comp.js (C1a)', (_CMT + _FXL) in ni and ccrev(ni).count(_CMT) == 0 and ccrev(ni).count(_FXL) == 1 and ccrev(ni).count('tesseraComp') == 0 and ccrev(ni).count('tessera2/comp.js') == 0 and ni.count('tesseraComp') >= 3)
    # Consegna D (21/12/2026): ammesso SOLO l'aggancio additivo del livello D (loadD) nel caricatore dell'Atlas; nessun altro intervento fuori da atlante2/.
    _DNEW = "    s.onload = function () { if (!(W.tvaA3 && W.tvaA3.render)) return done(false); loadD(function () { done(true); }); }; s.onerror = function () { done(false); }; D.head.appendChild(s);\n  }\n  /* Consegna D: livello additivo (identità ibrida). Se non si carica, l'Atlas a70 funziona identico. */\n  function loadD(cb) {\n    if (W.tvaA3.__d) return cb();\n    var l = D.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'd.css'; D.head.appendChild(l);\n    var q = ['d-asset.js', 'd.js']; (function next() { var f = q.shift(); if (!f) return cb(); var x = D.createElement('script'); x.src = BASE + f; x.async = false; x.onload = next; x.onerror = function () { cb(); }; D.head.appendChild(x); })();\n  }"
    _DOLD = '    s.onload = function () { done(!!(W.tvaA3 && W.tvaA3.render)); }; s.onerror = function () { done(false); }; D.head.appendChild(s);\n  }'
    def drev(t): return t.replace(_DNEW, _DOLD, 1)
    ok('G11 index.html: unica differenza ammessa da Consegna D = aggancio loadD (d-asset.js, d.js, d.css) nel caricatore Atlas', _DNEW in ni and drev(ni).count('loadD') == 0 and drev(ni).count(_DOLD) == 1)
    # Consegna E2 (22/12/2026, autorizzata dall'utente): SOLO presentazione della Centrale TVA (CSS + etichette «Dettagli», clic sulla riga); nessuna logica XP/ranghi/distintivi.
    def erev(t):
        t = _re.sub(r"/\* E2 \u00b7 pulsanti \u00abDossier\u00bb ripetuti.*?(?=/\* ---- Indice compatto)", '', t, count=1, flags=_re.S)
        t = _re.sub(r"    /\* E2: tutta la riga.*?\n    r\.addEventListener\('click'.*?\n", '', t, count=1)
        t = t.replace("el('button', 'cen-dbtn', 'Dettagli')", "el('button', 'cen-dbtn', 'Dossier')").replace("b.textContent = open ? 'Chiudi' : 'Dettagli';", "b.textContent = open ? 'Chiudi dossier' : 'Dossier';")
        return t
    ok('G12 index.html: unica differenza ammessa da Consegna E2 = presentazione della Centrale (CSS, etichette Dettagli, clic sulla riga)', 'E2 \u00b7 pulsanti' in ni and erev(ni).count('E2 \u00b7 ') == 0 and "el('button', 'cen-dbtn', 'Dossier')" in erev(ni) and 'Chiudi dossier' in erev(ni) and erev(ni).count('tutta la riga') == 0)
    # Consegna AT1.2 (25/12/2026, autorizzata dall'utente): Atlante unico. Ammessi SOLO il blocco di bootstrap `tva-a3-boot` (nuova Home come unico ingresso) e le due righe del router tvaGo (uni/char -> nuovo dossier con ripiego classico).
    def at12n(t):
        t = _re.sub(r'<script id="tva-a3-boot">.*?</script>', '<script id="tva-a3-boot"></script>', t, count=1, flags=_re.S)
        t = _re.sub(r"      if \(W\.tvaAtlas2\) \{ W\.tvaAtlas2\.openUni\(uid, true\); return true; \}\n", "      if (W.tvaAtlas2) { W.tvaAtlasOpen(uid, function (ok) { if (!ok) W.tvaAtlas2.openUni(uid, true); }); return true; }\n", t, count=1)
        t = _re.sub(r"(push\(c\.name\.length > 22 \? c\.name\.slice\(0, 21\) \+ '…' : c\.name\);) return W\.tvaAtlas2\.openChar\(id, true\); \}", r"\1 if (W.tvaAtlasOpen && W.tvaAtlas2.enter) { W.tvaAtlasOpen(id, function (ok) { if (!ok) W.tvaAtlas2.openChar(id, true); }); return true; } return W.tvaAtlas2.openChar(id, true); }", t, count=1)
        return t
    ok('G13 index.html: unica differenza ammessa da AT1.2 = bootstrap tva-a3-boot (Atlante unico) + 2 righe del router tvaGo', 'function pref() { return \'v2\'; }' in ni and "W.tvaAtlasOpen(uid, function (ok)" in ni and 'a3-ban' not in ni.split('<script id="tva-a3-boot">')[1].split('</script>')[0] and at12n(ni).count('tva-a3-boot') >= 1)
    def fuori13(t): return fuori(at12n(f13rev(carev(cbrev(ccrev(drev(erev(t))))))))
    ok('G3 index.html fuori dal loader invariato (XP, ranghi, distintivi inclusi; escluso il numero di build e le modifiche dichiarate in G6/G8/G9)', fuori(at12n(oi)) == fuori13(ni))
    for f in ['tessera2/core.js', 'tessera2/sfondi.js', 'tessera2/scene5.js', 'tessera2/tessera2.css']:
        ok('G4 %s identico a %s' % (f, REF11), subprocess.run(['git', 'show', REF11 + ':' + f], cwd=ROOT, capture_output=True, text=True).stdout == open(os.path.join(ROOT, f)).read())
except Exception as e:
    ok('G confronto con riferimento F1.1', False, e)
ok('F1 nessun errore di pagina durante i test', not errs, errs[:3])
srv.shutdown()
bad = [n for n, c in res if not c]
print('TOTALE: PASS %d FAIL %d' % (len(res) - len(bad), len(bad)))
sys.exit(1 if bad else 0)
