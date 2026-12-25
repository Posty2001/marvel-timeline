#!/usr/bin/env python3
"""G2.0/G2.1 Who Am I? — generatore dei casi dai dati documentati dell'Atlante.

Uso:  python3 tools/wai_g20_build.py --scrivi | --verifica
Scrive arcade/who-am-i/wai/data/casi.json (+ report in data/wai/g20_report.json).

Regole (specifica G2.0):
  * un caso = identità non-alias, con >= 5 bucket di indizi puliti (da campi documentati);
  * ogni indizio dichiara campo e fonte; nessun indizio contiene nome, alias o nome reale
    (filtro anti-rivelazione, controllato anche dalla verifica);
  * nessun testo inventato: solo etichette italiane fisse + valori citati dalla fonte;
  * 80 storiche mantengono gli stessi ID (record Daily compatibili); i loro indizi editoriali
    restano dichiarati come tali.
G2.1 (rifinitura): sei storici ripristinati con indizi documentati; supplemento editoriale DICHIARATO
(`data/wai/editoriale_g21.json`) per i temi poveri; temi da evidenze documentate (hub, specie, affiliazioni);
difficolta' a quantili della notorieta' (22/28/28/22); primo indizio variabile per categoria (origine, affiliazione,
poteri, storia, apparizioni; la continuita' non e' piu' il primo indizio); identikit solo dove esiste l'asset.
Deterministico: stesso input -> stesso output.
"""
import glob
import hashlib
import json
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'arcade/who-am-i/wai/data/casi.json'
REP = ROOT / 'data/wai/g20_report.json'
EDIT = ROOT / 'data/wai/editoriale_g21.json'
# storici G2.0 esclusi: ancoraggio a identita' documentate (nessuna immagine/variante di altre continuita')
LEG_ATL = {'spider-gwen': 'id-gwen-stacy-spider-woman', 'morbius': 'id-michael-morbius', 'kitty-pryde': 'id-kitty-pryde-earth-616', 'elektra': 'id-elektra-earth-616'}
CONT_B = 6.5   # la continuita' e' un indizio tardivo, mai il primo
CAT = {'identita': 'origine', 'profilo': 'origine', 'occupazione': 'affiliazione', 'luoghi': 'affiliazione', 'gruppi': 'affiliazione',
       'poteri': 'poteri', 'vicende': 'storia', 'fumetti': 'storia', 'descrizione': 'storia', 'editoriale': 'storia', 'opere': 'apparizioni'}

STOP = set('the of and for with from a an il lo la le i gli di da del della dei delle in su per con man woman boy girl lady mister miss mrs dr doctor captain king queen lord prince princess black white red green blue super ms mr agent sir'.split())


def norm(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()


def toks(s):
    return [t for t in norm(s).split() if t]


def ident_tokens(names):
    """token identificativi: dai nomi (alias e nome reale inclusi), esclusi quelli troppo generici."""
    out = set()
    for n in names:
        for t in toks(re.sub(r'\([^)]*\)', ' ', str(n or ''))):
            if len(t) >= 4 and t not in STOP:
                out.add(t)
    return out


def leaks(text, idt, fullnames):
    nt = norm(text)
    words = set(nt.split())
    for t in idt:
        if t in words:
            return True
        if len(t) >= 6 and t in nt:
            return True
    for fn in fullnames:
        f = norm(fn)
        if len(f) >= 4 and f in nt:
            return True
    return False


def load_json(p):
    return json.loads(Path(p).read_text(encoding='utf8'))


def cut(items, n):
    return [str(x) for x in items if str(x).strip()][:n]


def quote(items):
    return ', '.join('«' + str(x) + '»' for x in items)


# ---------------------------------------------------------------- sorgenti
def load_sources():
    R = {}
    for f in sorted(glob.glob(str(ROOT / 'atlante2/data/db/n/*.json'))):
        for r in load_json(f):
            R[r['i']] = r
    idx = load_json(ROOT / 'atlante2/data/index.json')
    IDX = {v['i']: v for v in idx['voci']}
    SH = {}
    for f in sorted(glob.glob(str(ROOT / 'atlante2/data/d/*.json'))):
        SH.update(load_json(f))
    AT = load_json(ROOT / 'atlante2/data/at13.json')
    REL = load_json(ROOT / 'data/atlante/relazioni.json')['relazioni']
    RDB = []
    p = ROOT / 'data/atlante/espansione/relazioni_db.json'
    if p.exists():
        j = load_json(p)
        RDB = j.get('relazioni', j) if isinstance(j, dict) else j
    legacy = load_json(ROOT / 'data/wai/legacy_80.json')
    PM = dict(load_json(ROOT / 'data/draft/portrait_map.json')['voci'])
    return R, IDX, SH, AT, REL, RDB, legacy, PM


GENERE = {'Maschio': 'maschile', 'Femmina': 'femminile'}
STATO = {'Deceduto': 'deceduto', 'In vita': 'in vita'}


def first_sentence(t):
    t = re.sub(r'\s+', ' ', t or '').strip()
    m = re.match(r'(.{20,260}?[.!?])(\s|$)', t)
    return (m.group(1) if m else t[:240]).strip()


def build(MV=False):
    R, IDX, SH, AT, REL, RDB, legacy, PM = load_sources()
    UNI0 = {k: v['n'] for k, v in load_json(ROOT / 'atlante2/data/index.json')['meta']['universi'].items()}
    for k_, r_ in R.items():
        if r_.get('t') == 'universo':
            UNI0.setdefault(k_, r_.get('it') or r_['n'])
    alias_map = AT.get('alias', {})
    redirect = load_json(ROOT / 'atlante2/data/index.json').get('redirect', {})
    # relazioni verificate per identità (da -> a, tipo)
    VREL = defaultdict(list)
    for r in REL:
        if r.get('verifica') != 'verificata':
            continue
        VREL[r['da']].append((r['tipo'], r['a'], True))
        VREL[r['a']].append((r['tipo'], r['da'], False))
    for r in RDB if isinstance(RDB, list) else []:
        if isinstance(r, dict) and r.get('verifica') == 'verificata':
            VREL[r['da']].append((r.get('tipo', ''), r['a'], True))
            VREL[r['a']].append((r.get('tipo', ''), r['da'], False))
    NAME = {}
    for i, v in IDX.items():
        NAME[i] = v['n']
    for i, r in R.items():
        nm_ = r.get('it') or r['n']
        if nm_ != i or i not in NAME:      # G2.1: mai sovrascrivere il nome leggibile con un id grezzo (difetto G2.0: «org-x-men»)
            NAME[i] = nm_

    REL_PHRASE = {
        'rivalita': 'Ha una rivalità documentata con {x}.',
        'alleanza': 'Ha un\'alleanza documentata con {x}.',
        'amicizia': 'Ha un legame di amicizia documentato con {x}.',
        'partner': 'Ha una relazione di coppia documentata con {x}.',
        'mentorato': 'Ha un rapporto di mentorato documentato con {x}.',
        'tradimento': 'Ha un episodio di tradimento documentato che coinvolge {x}.',
        'famiglia_fratelli': 'È fratello o sorella di {x}.',
        'famiglia_coniugi': 'È coniuge di {x}.',
        'famiglia_genitore_da': 'È genitore di {x}.',
        'famiglia_genitore_a': 'È figlio o figlia di {x}.',
        'appartenenza': 'Ha un\'appartenenza documentata a {x}.',
    }

    cases = {}
    scartate = Counter()

    def make_case(iid, name, aliases, realnames, uni, cont_label, atoms, attrs, source_kind,
                  dz, tags, legacy_id=None, notor=0):
        idt = ident_tokens([name] + list(aliases) + list(realnames))
        full = [x for x in [name] + list(aliases) + list(realnames) if len(norm(x)) >= 5]
        label = cont_label or UNI0.get(uni, '')
        if label and source_kind != 'leg':
            atoms = list(atoms) + [(7 if MV else CONT_B, 'continuita', 'Appartiene alla continuità «' + label + '».', 'Atlante · continuità')]
        buckets = defaultdict(list)
        for (b, k, text, src) in atoms:
            if not text or (not MV and leaks(text, idt, full)):
                continue
            buckets[b].append((k, text, src))
        info = [b for b in buckets if b not in (0, 7, CONT_B)]
        need_info, need_tot = (2, 3) if MV else (4, 5)
        if len(info) < need_info or len(buckets) < need_tot:
            scartate['indizi puliti insufficienti' + (' (multiverso)' if MV else '')] += 1
            return None
        clues = []
        for b in sorted(buckets):
            k, text, src = buckets[b][0]
            clues.append({'b': b, 'k': k, 'x': text, 's': src})
        if len(clues) > 6:
            clues = clues[:5] + [clues[-1]]
        # indizi ulteriori per il confronto nella schermata finale (non mostrati durante il gioco)
        return {
            'i': iid, 'n': name, 'al': sorted(set(a for a in aliases if a and a != name))[:12],
            'd': 0, 'u': uni, 'c': cont_label, 't': sorted(set(tags)), 'cl': clues,
            'at': attrs, 'dz': dz, 'k': source_kind, 'nt': notor,
            **({'lg': legacy_id} if legacy_id else {}),
        }

    # ------------------------------------------------------------ identità del database esteso (con fatti)
    n_cand = 0
    for iid, r in R.items():
        if r.get('t') not in ('identita', 'entita-cosmica'):
            continue
        if r.get('lv') not in ('A', 'B', 'C') or r.get('sv') or iid in alias_map or iid in redirect:
            continue
        f = r.get('f') or {}
        if len(f) < 6:
            continue
        n_cand += 1
        name = r.get('it') or r['n']
        name = re.sub(r'\s*\(Earth-[^)]*\)\s*$', '', name).strip()
        aliases = list(r.get('al') or [])
        real = [x for x in [f.get('nome_reale')] if x]
        atoms = []
        g = GENERE.get(f.get('genere'))
        sp = cut(f.get('specie') or [], 2)
        org = f.get('origine')
        if g or sp:
            parts = []
            if g:
                parts.append('Genere: ' + g + '.')
            if sp:
                parts.append('Specie o razza dichiarata: ' + quote(sp) + '.')
            atoms.append((1, 'identita', ' '.join(parts), 'Marvel Database / MCU Wiki · specie e genere'))
        elif org:
            atoms.append((1, 'identita', 'Origine dei poteri o della condizione: «' + str(org) + '».', 'Marvel Database / MCU Wiki · origine'))
        if f.get('cittadinanza') or f.get('occupazione'):
            parts = []
            if f.get('occupazione'):
                parts.append('Occupazioni documentate: ' + quote(cut(f['occupazione'], 3)) + '.')
            if f.get('cittadinanza'):
                parts.append('Cittadinanza riportata: ' + quote(cut(f['cittadinanza'], 2)) + '.')
            atoms.append((2, 'occupazione', ' '.join(parts), 'Marvel Database / MCU Wiki · occupazione e cittadinanza'))
        if f.get('ubicazione') or f.get('affiliazioni'):
            parts = []
            if f.get('ubicazione'):
                parts.append('Luoghi collegati: ' + quote(cut(f['ubicazione'], 3)) + '.')
            if f.get('affiliazioni'):
                parts.append('Gruppi di appartenenza citati: ' + quote(cut(f['affiliazioni'], 3)) + '.')
            atoms.append((3, 'luoghi', ' '.join(parts), 'Marvel Database / MCU Wiki · luoghi e affiliazioni'))
        pw = cut(f.get('poteri') or [], 4)
        eq = cut(f.get('equipaggiamento') or [], 3)
        db = cut(f.get('debolezze') or [], 3)
        if pw or eq or db:
            parts = []
            if pw:
                parts.append('Poteri documentati: ' + quote(pw) + '.')
            if eq:
                parts.append('Equipaggiamento: ' + quote(eq) + '.')
            if db:
                parts.append('Debolezze: ' + quote(db) + '.')
            atoms.append((4, 'poteri', ' '.join(parts), 'Marvel Database / MCU Wiki · poteri, equipaggiamento, debolezze'))
        vit = []
        if f.get('stato') in STATO:
            vit.append('Stato secondo le fonti: ' + STATO[f['stato']] + '.')
        if f.get('nascita'):
            vit.append('Dati di nascita riportati: ' + str(f['nascita'])[:80] + '.')
        if vit and not pw:
            atoms.append((4, 'vicende', ' '.join(vit), 'Marvel Database / MCU Wiki · vicende'))
        elif vit:
            atoms.append((4, 'vicende', ' '.join(vit), 'Marvel Database / MCU Wiki · vicende'))
        app = cut(f.get('apparizioni_narrativa') or [], 3)
        pa = f.get('prima_apparizione')
        if pa or app:
            parts = []
            if pa:
                parts.append('La prima apparizione documentata è «' + str(pa) + '».')
            if app:
                parts.append('Compare in: ' + quote(app) + '.')
            atoms.append((5, 'opere', ' '.join(parts), 'Marvel Database / MCU Wiki · apparizioni'))
        ip = cut(r.get('ip') or [], 2)
        if ip:
            atoms.append((6, 'interpreti', 'Interpretato da ' + ' e '.join(ip) + '.', 'MCU Wiki · interpreti'))
        rels = []
        for tipo, other, outgoing in VREL.get(iid, [])[:6]:
            ph = REL_PHRASE.get(tipo if tipo != 'famiglia_genitore' else ('famiglia_genitore_da' if outgoing else 'famiglia_genitore_a'))
            on = NAME.get(other)
            if ph and on and not re.match(r'^(org|id|hub|hubf|uni|var|op|cos)-', on):
                rels.append(ph.format(x='«' + re.sub(r'\s*\(Earth-[^)]*\)', '', on) + '»'))
        for t in rels:
            atoms.append((6, 'relazioni', t, 'Relazione verificata dall\'Atlante'))
        attrs = {
            'g': (f.get('genere') or '')[:1].lower(),
            'sp': [norm(x) for x in sp][:3],
            'gr': [norm(x) for x in cut(f.get('affiliazioni') or [], 4)],
            'po': [norm(x) for x in pw][:5],
        }
        uni = r.get('u') or ''
        notor = len(f.get('apparizioni_narrativa') or []) + len(f.get('apparizioni_fumetti') or []) // 2 + (3 if ip else 0) + len(VREL.get(iid, []))
        tags = []
        sp_n = ' '.join(norm(x) for x in (f.get('specie') or []) + [org or ''])
        aff_n = ' '.join(norm(x) for x in (f.get('affiliazioni') or []))
        if 'mutant' in sp_n:
            tags.append('mutanti')
        if 'symbiote' in sp_n or 'simbion' in sp_n:
            tags.append('simbionti')
        if re.search(r'\bavengers\b', aff_n):
            tags.append('avengers')
        if re.search(r'x men', aff_n):
            tags.append('mutanti')
        if re.search(r'guardians of the galaxy', aff_n):
            tags.append('guardiani')
        if r.get('t') == 'entita-cosmica':
            tags.append('cosmiche')
        if re.search(r'criminal|villain|terrorist|mercenar|assassin', ' '.join(norm(x) for x in (f.get('occupazione') or []))):
            tags.append('villain')
        c = make_case(iid, name, aliases, real, uni, '', atoms, attrs, 'doc', iid, tags, notor=notor)
        if c:
            cases[iid] = c

    # ------------------------------------------------------------ identità curate (schede dell'Atlante) con testo italiano
    n_cur = 0
    for iid, d in SH.items():
        if d.get('k') != 'ident' or iid in alias_map or iid in redirect:
            continue
        v = IDX.get(iid) or {}
        if v.get('s') or v.get('sv'):
            continue
        name = re.sub(r'\s*\(.*?\)\s*$', '', d['n']).strip()
        parts_name = [p.strip() for p in re.split(r'/', name) if p.strip()]
        sec = d.get('sec') or {}
        rows = {(s, r['l']): r['t'] for s, rr in sec.items() for r in rr}

        def txt(key):
            t = rows.get(key)
            return ''.join(x if isinstance(x, str) else (x[2] if len(x) > 2 else '') for x in t) if t else ''
        atoms = []
        uni = (v.get('u') or '')
        uni_name = ''.join(rows.get(('identita', 'Universo'), [''])[:1]) if rows.get(('identita', 'Universo')) else ''
        pw = txt(('poteri', 'Poteri'))
        if pw:
            atoms.append((4, 'poteri', first_sentence(pw), 'Atlante · poteri e capacità'))
        ap = d.get('app') or []
        if ap:
            titles = [a[1] for a in ap]
            atoms.append((5, 'opere', ('Compare in %d %s della guida, tra cui: %s.' % (len(ap), 'opera' if len(ap) == 1 else 'opere', quote(titles[:3]))), 'Atlante · apparizioni'))
        it = txt(('identita', 'Interpreti'))
        if it:
            atoms.append((6, 'interpreti', 'Interpreti documentati: ' + it[:140] + '.', 'Atlante · interpreti'))
        cm = txt(('storia', 'Nei fumetti'))
        if cm:
            atoms.append((3, 'fumetti', first_sentence(cm), 'Atlante · storia nei fumetti'))
        ds = txt(('identita', 'Descrizione'))
        if ds:
            atoms.append((2, 'descrizione', first_sentence(ds), 'Atlante · descrizione'))
        for tipo, other, outgoing in VREL.get(iid, [])[:6]:
            ph = REL_PHRASE.get(tipo if tipo != 'famiglia_genitore' else ('famiglia_genitore_da' if outgoing else 'famiglia_genitore_a'))
            on = NAME.get(other)
            if ph and on and not re.match(r'^(org|id|hub|hubf|uni|var|op|cos)-', on):
                atoms.append((6, 'relazioni', ph.format(x='«' + re.sub(r'\s*\(Earth-[^)]*\)', '', on) + '»'), "Relazione verificata dall'Atlante"))
        attrs = {'g': '', 'sp': [], 'gr': [], 'po': []}
        c = make_case(iid, name, parts_name, [], uni, uni_name, atoms, attrs, 'cur', iid, [], notor=len(ap) * 2 + len(VREL.get(iid, [])))
        if c:
            c['c'] = uni_name
            cases[iid] = c
            n_cur += 1

    def sh_atoms(aid, idt, full):
        """G2.1: atomi documentati dalla scheda curata dell'Atlante (sezioni italiane), scartando quelli che rivelano il nome."""
        d = SH.get(aid)
        if not d:
            return []
        rows = {(s_, r_['l']): r_['t'] for s_, rr_ in (d.get('sec') or {}).items() for r_ in rr_}

        def txt(key):
            t = rows.get(key)
            return ''.join(x if isinstance(x, str) else (x[2] if len(x) > 2 else '') for x in t) if t else ''
        out = []
        pw = first_sentence(txt(('poteri', 'Poteri')))
        if pw and not leaks(pw, idt, full):
            out.append((4.5, 'poteri', pw, 'Atlante · poteri e capacità'))
        cm = first_sentence(txt(('storia', 'Nei fumetti')))
        if cm and not leaks(cm, idt, full):
            out.append((3.5, 'fumetti', cm, 'Atlante · storia nei fumetti'))
        ap = d.get('app') or []
        if ap:
            titles = [a[1] for a in ap if not leaks(a[1], idt, full)]
            if titles:
                out.append((5, 'opere', 'Compare in %d %s della guida, tra cui: %s.' % (len(ap), 'opera' if len(ap) == 1 else 'opere', quote(titles[:3])), 'Atlante · apparizioni'))
            else:
                out.append((5, 'opere', 'Compare in %d %s della guida (N°%s).' % (len(ap), 'opera' if len(ap) == 1 else 'opere', ' e N°'.join(a[0] for a in ap[:3])), 'Atlante · apparizioni'))
        cor = rows.get(('relazioni', 'Correlati'))
        if cor:
            names_ = [x[2] for x in cor if isinstance(x, list) and len(x) > 2 and not leaks(x[2], idt, full)]
            if names_:
                out.append((5.5, 'relazioni', 'Tra i personaggi collegati dall’Atlante: ' + quote(names_[:3]) + '.', 'Atlante · personaggi correlati'))
        return out

    # ------------------------------------------------------------ 80 storiche (ID invariati)
    leg_out = {}
    for L in legacy:
        a_id = LEG_ATL.get(L['id']) or (PM.get(L['id']) or {}).get('atlante_id')
        rec = R.get(a_id) or {}
        name = L['name']
        aliases = list(L.get('aliases') or [])
        real = [L.get('real_name')] if L.get('real_name') else []
        atoms = []
        for k, cl in enumerate(L['clues']):
            atoms.append((2 + k * 2 if k < 3 else 6, 'editoriale', cl, 'Indizio editoriale della guida (verifica primaria in sospeso)'))
        # attributi editoriali di profilo (G2.1: voce per voce, scartando quelle che rivelerebbero il nome)
        idt_l = ident_tokens([name] + aliases + real)
        full_l = [x for x in [name] + aliases + real if len(norm(x)) >= 5]
        org_ok = [o for o in cut(L.get('origin') or [], 3) if not leaks(o, idt_l, full_l)][:2]
        prof = 'Profilo: ' + L['alignment'] + '.' + (' Origine: ' + quote(org_ok) + '.' if org_ok else '')
        atoms.append((1, 'profilo', prof, 'Scheda editoriale della guida'))
        if L.get('teams'):
            atoms.append((3, 'gruppi', 'Gruppi associati: ' + quote(cut(L['teams'], 2)) + '.', 'Scheda editoriale della guida'))
        for at_ in sh_atoms(a_id, idt_l, full_l):
            atoms.append(at_)
        ipl = cut((R.get(a_id) or {}).get('ip') or [], 3)
        if ipl:
            atoms.append((6, 'interpreti', 'Interpretato sullo schermo da ' + ' e '.join(ipl) + '.', 'Atlante · interpreti documentati'))
        for tipo, other, outgoing in VREL.get(a_id, [])[:6]:
            ph = REL_PHRASE.get(tipo if tipo != 'famiglia_genitore' else ('famiglia_genitore_da' if outgoing else 'famiglia_genitore_a'))
            on = NAME.get(other)
            if ph and on and not re.match(r'^(org|id|hub|hubf|uni|var|op|cos)-', on):
                atoms.append((5, 'relazioni', ph.format(x='«' + re.sub(r'\s*\(Earth-[^)]*\)', '', on) + '»'), "Relazione verificata dall'Atlante"))
        attrs = {'g': '', 'sp': [norm(x) for x in (L.get('origin') or [])][:3], 'gr': [norm(x) for x in (L.get('teams') or [])][:3],
                 'po': [norm(x) for x in (L.get('powers') or [])][:4], 'al': L.get('alignment', '')}
        c = make_case(L['id'], name, aliases, real, 'uni-earth-616', 'Marvel Comics (profilo editoriale)', atoms, attrs, 'leg',
                      a_id or '', [], legacy_id=L['id'], notor=12)
        if c:
            c['c'] = 'Marvel Comics (profilo editoriale)'
            leg_out[L['id']] = c
    # ------------------------------------------------------------ G2.1: supplemento editoriale dichiarato (temi poveri)
    leg_atl_ids = {(LEG_ATL.get(L_['id']) or (PM.get(L_['id']) or {}).get('atlante_id')) for L_ in legacy} - {None, ''}
    if not MV and EDIT.exists():
        ED_CAT = {'origine': (1, 'identita'), 'gruppo': (2, 'luoghi'), 'poteri': (4, 'poteri'), 'storia': (3, 'vicende')}
        for e in load_json(EDIT)['voci']:
            iid = e['i']
            if iid in cases or iid not in R:
                scartate['supplemento: gia presente o inesistente'] += 1
                continue
            if iid in leg_atl_ids:
                scartate['supplemento: storico gia presente (stessa identita)'] += 1
                continue
            r = R[iid]
            name = re.sub(r'\s*\(.*?\)\s*$', '', r.get('it') or r['n']).strip()
            aliases = list(r.get('al') or []) + [re.sub(r'\s*\(.*?\)\s*$', '', r['n']).strip()]
            atoms = [(ED_CAT[k][0], ED_CAT[k][1], t, 'Indizio editoriale G2.1 (verifica primaria in sospeso)') for k, t in e['ed'].items()]
            ip = cut(r.get('ip') or [], 3)
            if ip:
                atoms.append((6, 'interpreti', 'Interpretato sullo schermo da ' + ' e '.join(ip) + '.', 'Atlante · interpreti documentati'))
            for tipo, other, outgoing in VREL.get(iid, [])[:4]:
                ph = REL_PHRASE.get(tipo if tipo != 'famiglia_genitore' else ('famiglia_genitore_da' if outgoing else 'famiglia_genitore_a'))
                on = NAME.get(other)
                if ph and on and not re.match(r'^(org|id|hub|hubf|uni|var|op|cos)-', on):
                    atoms.append((5, 'relazioni', ph.format(x='«' + re.sub(r'\s*\(Earth-[^)]*\)', '', on) + '»'), "Relazione verificata dall'Atlante"))
            attrs = {'g': '', 'sp': [], 'gr': [], 'po': []}
            c = make_case(iid, name, aliases, [], r.get('u') or '', '', atoms, attrs, 'ed', iid, e.get('t', []), notor=e.get('nt', 8))
            if c:
                c['ed'] = 1
                cases[iid] = c
            else:
                scartate['supplemento: indizi puliti insufficienti'] += 1
    return cases, leg_out, n_cand, n_cur, scartate, R, IDX, NAME, VREL, AT



def finalize():
    cases, leg, n_cand, n_cur, scartate, R, IDX, NAME, VREL, AT = build()
    mvcases = build(MV=True)[0]
    meta = load_json(ROOT / 'atlante2/data/index.json')['meta']['universi']
    UNI = {k: v['n'] for k, v in meta.items()}
    for k, r in R.items():
        if r.get('t') == 'universo':
            UNI.setdefault(k, r.get('it') or r['n'])
    # --- unione storiche: se la storica ha ladder valida, resta caso a sé (ID storico)
    pool = {}
    for iid, c in cases.items():
        pool[iid] = c
    for lid, c in leg.items():
        pool[lid] = c
    # --- continuità leggibile
    for c in pool.values():
        if not c['c']:
            c['c'] = UNI.get(c['u'], c['u'] or 'continuità non indicata')
    # --- famiglie (documentate): hub dell'Atlante + controparti verificate + legame storica -> identità
    known = set(pool) | set(mvcases) | set(IDX) | set(R)
    fam = {}
    for hid, h in AT.get('hub', {}).items():
        mem = [m for m in h['membri'] if m in known]
        if len(mem) >= 2:
            fam[hid] = {'n': h['n'], 'm': mem}
    for hid in ('hub-peter-parker',):
        pass
    # famiglie documentate nel registro identità (hub multiversali) e collegamenti «stessa scheda»/controparte
    IDN = load_json(ROOT / 'data/atlante/identita.json')
    for h in IDN.get('hub', []):
        mem = [m for m in h.get('membri', []) if m in known]
        if len(mem) >= 2:
            fam[h['id']] = {'n': h['nome'], 'm': mem}
    REL = load_json(ROOT / 'data/atlante/relazioni.json')['relazioni']
    par = {}

    def find(x):
        while par.get(x, x) != x:
            par[x] = par.get(par[x], par[x])
            x = par[x]
        return x
    KIND = ('controparte', 'copia', 'successione', 'stessa_scheda')
    for r in REL:
        ok = r['tipo'] == 'stessa_scheda' or r.get('verifica') == 'verificata'
        if r['tipo'] in KIND and ok and r['da'] in known and r['a'] in known:
            a, b = find(r['da']), find(r['a'])
            if a != b:
                par[b] = a
    groups = defaultdict(list)
    for x in list(par.keys()):
        groups[find(x)].append(x)
    for r in REL:
        if r['tipo'] in KIND and r['da'] in known and r['a'] in known:
            for x in (r['da'], r['a']):
                if x not in groups[find(x)]:
                    groups[find(x)].append(x)
    for k, m in groups.items():
        m = sorted(set(m))
        if len(m) >= 2 and not any(set(m) <= set(f['m']) for f in fam.values()):
            fam['fam-' + hashlib.md5(k.encode()).hexdigest()[:8]] = {'n': (pool.get(m[0]) or mvcases.get(m[0]) or {'n': NAME.get(m[0], m[0])})['n'], 'm': m}
    # mantelli (stesso titolo, titolari diversi): non sono incarnazioni
    man = {}
    for m_ in IDN.get('mantelli', []):
        tit = [t['identita'] for t in m_.get('titolari', []) if t['identita'] in pool]
        man[m_['id']] = {'n': m_['nome'], 'm': [t['identita'] for t in m_.get('titolari', [])]}
    # legame storica -> identità del ponte Draft (stesso personaggio in continuità 616)
    R2, IDX2, SH2, AT2, REL2, RDB2, legacy, PM = load_sources()
    fam_of = {}
    for fid, f in fam.items():
        for m in f['m']:
            fam_of[m] = fid
    for c in pool.values():
        if c['i'] in fam_of:
            c['fam'] = fam_of[c['i']]
    mvfam = {}
    for fid, f in fam.items():
        mem = [m for m in f['m'] if m in mvcases]
        if len(mem) >= 2 and len({mvcases[m]['u'] for m in mem}) >= 2:
            mvfam[fid] = {'n': f['n'], 'm': mem}
    mvc = {m: mvcases[m]['cl'] for f in mvfam.values() for m in f['m']}
    # --- difficoltà: notorietà documentata (apparizioni in narrativa/fumetti, interpreti, relazioni verificate)
    #     d1 >= 9 · d2 >= 5 · d3 >= 3 · d4 altrimenti (soglie fisse, riportate nel report)
    #     G2.1: quantili 22/28/28/22 sull'ordine di notorieta' (parita' risolte da un hash stabile dell'id)
    order = sorted(pool.values(), key=lambda c: (-c['nt'], hashlib.md5(c['i'].encode()).hexdigest()))
    N_ = len(order)
    cut1, cut2, cut3 = int(N_ * .22), int(N_ * .50), int(N_ * .78)
    q1 = q2 = q3 = None
    for k_, c in enumerate(order):
        c['d'] = 1 if k_ < cut1 else 2 if k_ < cut2 else 3 if k_ < cut3 else 4
        if c['k'] in ('leg', 'ed'):
            c['d'] = min(c['d'], 2)
    q1, q2, q3 = order[cut1 - 1]['nt'], order[cut2 - 1]['nt'], order[cut3 - 1]['nt']
    # --- temi su regole documentate
    for c in pool.values():
        tg = set(c['t'])
        nm = norm(c['n'] + ' ' + ' '.join(c['al']))
        if re.search(r'\bspider\b|ragno|\bgwen\b|miles morales', nm) or (c.get('fam') or '').startswith('hub-peter'):
            tg.add('spiderverse')
        if c['k'] == 'leg':
            at = c['at']
            for t in c['at'].get('gr', []):
                if 'x men' in t or 'xmen' in t:
                    tg.add('mutanti')
                if 'avengers' in t:
                    tg.add('avengers')
                if 'guardian' in t:
                    tg.add('guardiani')
            if at.get('al') in ('villain', 'antagonista', 'entità', 'antieroe', 'antieroina'):
                if at.get('al') in ('villain', 'antagonista', 'entità'):
                    tg.add('villain')
            if any('simbion' in x for x in at.get('sp', [])) or 'carnage' in nm or 'venom' in nm or 'knull' in nm:
                tg.add('simbionti')
            if any(x in nm for x in ('galactus', 'silver surfer', 'thanos', 'adam warlock', 'knull', 'sentry')):
                pass
        # G2.1: evidenze documentate aggiuntive (hub dell'Atlante, nomi, appartenenze verificate)
        fid = (c.get('fam') or '') + ' ' + (fam.get(c.get('fam') or '', {}).get('n') or '')
        nmn = norm(c['n'] + ' ' + ' '.join(c['al']))
        if re.search(r'spider|peter parker|gwen|miles|noir|2099|scarlet', norm(fid)) and 'simbion' not in norm(fid):
            tg.add('spiderverse')
        if re.search(r'\b(star lord|gamora|rocket raccoon|groot|drax|nebula|mantis|yondu|kraglin|cosmo|adam warlock)\b', nmn):
            tg.add('guardiani')
        if re.search(r'\b(galactus|silver surfer|thanos|knull|adam warlock|celestials?|eternity|watcher|uatu|living tribunal|beyonder|in betweener|master order|lord chaos)\b', nmn):
            tg.add('cosmiche')
        if c['k'] != 'leg' and 'cosmiche' in tg and re.search(r'earth \d|banner|beck', nmn + ' ' + norm(c['i'])):
            tg.discard('cosmiche')
        if re.search(r'simbion|eddie brock|cletus', norm(fid)) or re.search(r'\b(venom|carnage|toxin|knull|scream|riot|lasher|phage|agony|hybrid|mania|scorn)\b', nmn):
            tg.add('simbionti')
        if any(re.search(r'guardians of the galaxy|guardiani della galassia', norm(NAME.get(o, ''))) for _, o, _ in VREL.get(c['dz'] or c['i'], VREL.get(c['i'], []))):
            tg.add('guardiani')
        c['t'] = sorted(tg)
    # --- G2.1: primo indizio variabile (categoria meno usata tra quelle disponibili; la continuita' mai per prima)
    used = Counter()
    for c in sorted(pool.values(), key=lambda c: c['i']):
        cats = {}
        for k_, cl in enumerate(c['cl']):
            cat = CAT.get(cl['k'])
            if cat and cat not in cats:
                cats[cat] = k_
        if not cats:
            c['f1'] = c['cl'][0]['k']
            continue
        best = sorted(cats, key=lambda x: (used[x], hashlib.md5((c['i'] + x).encode()).hexdigest()))[0]
        used[best] += 1
        k_ = cats[best]
        c['cl'] = [c['cl'][k_]] + c['cl'][:k_] + c['cl'][k_ + 1:]
        c['f1'] = best
    # --- identikit: solo dove esiste l'asset astratto originale (storici); per gli altri decide l'interfaccia (ritratto privato)
    for c in pool.values():
        if c['k'] == 'leg' and (ROOT / 'arcade/assets/who_am_i_identikit' / (c['i'] + '.svg')).exists():
            c['ik'] = c['i']
    # --- nomi accettabili (tutte le identità note, incluse quelle fuori pool)
    names = {}
    for iid, v in IDX.items():
        if v.get('t') in ('p',) and v.get('k') == 'i' and not v.get('s'):
            names[iid] = [iid, re.sub(r'\s*\(.*?\)\s*$', '', v['n']).strip() or v['n'], v.get('u', ''), []]
    for iid, r in R.items():
        if r.get('t') in ('identita', 'entita-cosmica') and not r.get('sv') and iid not in AT.get('alias', {}):
            nm_ = r.get('it') or r['n']
            nm_ = re.sub(r'\s*\(Earth-[^)]*\)\s*$', '', nm_).strip() or nm_
            names.setdefault(iid, [iid, nm_, r.get('u') or '', cut(r.get('al') or [], 6)])
    for c in list(mvcases.values()) + list(pool.values()):
        names[c['i']] = [c['i'], c['n'], c['u'], c['al']]
    for c in pool.values():
        if c['k'] == 'leg':
            names[c['i']] = [c['i'], c['n'], 'uni-earth-616', c['al']]
    # alias dell'Atlante -> id canonico (mantelli/riferimenti)
    redirect = {}
    for a, cdest in AT.get('alias', {}).items():
        redirect[a] = cdest
    # legami legacy storica -> atlante (per dossier e "stesso personaggio")
    leg_link = {}
    for c in leg.values():
        a_id = LEG_ATL.get(c['i']) or (PM.get(c['i']) or {}).get('atlante_id')
        if a_id:
            leg_link[c['i']] = a_id
    # --- compattazione output
    cl_sorted = sorted(pool.values(), key=lambda c: c['i'])
    uni_used = sorted({c['u'] for c in cl_sorted if c['u']} | {n[2] for n in names.values() if n[2]})
    out = {
        'v': 1, 'schema': 'wai-casi/1',
        'uni': {u: UNI.get(u, u) for u in uni_used},
        'fam': {k: v for k, v in sorted(fam.items())},
        'man': {k: v for k, v in sorted(man.items())},
        'mvf': {k: v for k, v in sorted(mvfam.items())},
        'mvc': {k: mvc[k] for k in sorted(mvc)},
        'casi': cl_sorted,
        'nomi': sorted(names.values(), key=lambda x: x[0]),
        'rd': {k: redirect[k] for k in sorted(redirect)},
        'll': leg_link,
    }
    rep = {
        'casi': len(cl_sorted), 'doc': sum(1 for c in cl_sorted if c['k'] == 'doc'), 'cur': sum(1 for c in cl_sorted if c['k'] == 'cur'),
        'storici': sum(1 for c in cl_sorted if c['k'] == 'leg'), 'storici_esclusi': [l['id'] for l in legacy if l['id'] not in leg],
        'candidati_db': n_cand, 'scarti': dict(scartate), 'famiglie': len(fam), 'famiglie_multiverso': len(mvfam), 'incarnazioni_multiverso': len(mvc),
        'per_difficolta': dict(Counter(c['d'] for c in cl_sorted)), 'per_tema': dict(Counter(t for c in cl_sorted for t in c['t'])),
        'nomi': len(names), 'soglie_notorieta': [q1, q2, q3], 'primo_indizio': dict(used),
        'editoriali_g21': sum(1 for c in cl_sorted if c.get('ed')), 'con_identikit': sum(1 for c in cl_sorted if c.get('ik')),
    }
    return out, rep


def verifica(out):
    errs = []
    ids = set()
    for c in out['casi']:
        if c['i'] in ids:
            errs.append('id duplicato ' + c['i'])
        ids.add(c['i'])
        idt = ident_tokens([c['n']] + c['al'])
        full = [x for x in [c['n']] + c['al'] if len(norm(x)) >= 5]
        if len(c['cl']) < 5:
            errs.append('meno di 5 indizi ' + c['i'])
        if c['cl'][0]['k'] not in CAT and not c.get('f1'):
            errs.append('primo indizio non valido ' + c['i'])
        if len({x['x'] for x in c['cl']}) != len(c['cl']):
            errs.append('indizi duplicati ' + c['i'])
        for cl in c['cl']:
            if re.search(r'«(org|id|hub|hubf|uni|var|op|cos|char)-', cl['x']):
                errs.append('id grezzo in un indizio ' + c['i'])
        for cl in c['cl']:
            if leaks(cl['x'], idt, full):
                errs.append('rivela il nome: %s -> %s' % (c['i'], cl['x'][:60]))
            if not cl.get('s') or not cl.get('k'):
                errs.append('indizio senza campo/fonte ' + c['i'])
        if c['k'] == 'doc' and c['i'] not in {n[0] for n in out['nomi']}:
            errs.append('caso senza nome ' + c['i'])
    return errs


def main():
    scrivi = '--scrivi' in sys.argv
    out, rep = finalize()
    errs = verifica(out)
    print(json.dumps(rep, ensure_ascii=False, indent=1))
    print('errori:', len(errs)); print('\n'.join(errs[:15]))
    data = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
    if scrivi:
        if errs:
            sys.exit(1)
        OUT.parent.mkdir(parents=True, exist_ok=True); REP.parent.mkdir(parents=True, exist_ok=True)
        OUT.write_text(data, encoding='utf8')
        rep['bytes'] = len(data.encode()); rep['sha256'] = hashlib.sha256(data.encode()).hexdigest()
        REP.write_text(json.dumps(rep, ensure_ascii=False, indent=1), encoding='utf8')
        print('scritto', OUT, len(data) // 1024, 'KB')
    elif '--verifica' in sys.argv:
        cur = OUT.read_text(encoding='utf8') if OUT.exists() else ''
        ok = (cur == data and not errs)
        print('verifica:', 'OK' if ok else 'DIFFERENTE/ERRORI')
        sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
