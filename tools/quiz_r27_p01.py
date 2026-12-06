#!/usr/bin/env python3
"""R27 — ricerca mirata (parole chiave scelte a mano, in inglese) dei passi di supporto per i 56 casi P0/P1.
Stampa/scrive i passi candidati; il GIUDIZIO resta in data/quiz/q2/r27/r27_giudizi.tsv (lettura umana). Nessuna verifica automatica."""
import glob, json, os, re, sys
RAW = sys.argv[1] if len(sys.argv) > 1 else '/tmp/qr'
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KW = {  # chiave: (codici opera da cercare o '*', [regex che devono comparire nella stessa frase o in frasi adiacenti])
'q2g-famig-toussaint-3b77d': ('WF', ['toussaint', "t'challa"]),
'q2g-rival-peter-parker-mcu-97eac': ('HC', ['toomes|vulture', 'peter|spider-man']),
'q2g-rival-matt-murdock-daredevil-m-64bab': ('DD', ['fisk', 'murdock|daredevil']),
'c6-dp1-nome': ('DP1', ['dead ?pool', 'weasel|bet']),
'c6-dpw-compleanno': ('DPW', ['birthday', 'tva|time variance']),
'q2g-rival-nebula-c08ba': ('GG1|GG2|GG3|IW|EG', ['nebula', 'gamora']),
'q2g-famig-loki-abaa4': ('TH', ['loki', 'laufey']),
'q2g-appar-nightcrawler-7fade': ('XM2|APO|XM1', ['nightcrawler', 'x-men|team|school|recruit']),
'q2g-famig-logan-wolverine-5d553': ('WO|LG|XM1|DPW', ['sabretooth|victor creed', 'brother|sibling']),
'q2g-mento-jean-grey-fenice-c62ed': ('XM2|XM1|XM3|APO', ['jean', 'xavier']),
'w3f-ax-pu04-saint-fine': ('PU', ['saint', 'explosiv|car|parking']),
'iw-snap': ('IW', ['snap|half', 'half|universe|population|life']),
'bw-red-guardian': ('BW', ['alexei|red guardian', 'super[- ]?soldier|soviet|russian']),
'bw-taskmaster-twist': ('BW', ['taskmaster', 'antonia|dreykov']),
'w2-bl-daywalker': ('BL', ['daywalker', 'blade']),
'c2-ca2-fuggitivo': ('CA2', ['fugitive|wanted|pierce', "fury|s\\.h\\.i\\.e\\.l\\.d"]),
'w3f-ddf-el-tesoro': ('DDF|EC', ['elektra', 'treasure']),
'dd-hand': ('DD', ['hand', 'season 2|second season']),
'w2-dd-fisk-motive': ('DD', ['fisk', "hell's kitchen|control|city"]),
'w3d-dp2-variante': ('DP2', ['cable', 'variant|himself|kills|killed']),
'w3f-gr-gr07-patto': ('GR', ['mephisto', 'cancer|soul']),
'c2-gg1-gemma-condivisa': ('GG1', ['stone|infinity|orb', 'together|share|hold|power']),
'c2-gg1-taglia': ('GG1', ['yondu', 'bounty']),
'gg1-star-lord': ('GG1', ['quill', 'star-lord']),
'he-echo': ('HE', ['maya lopez', 'tracksuit|deaf|commander']),
'he-kate': ('HE', ['kate bishop', 'clint|hawkeye']),
'w2-if-kun-lun': ('IF', ["k'un-lun", 'rand']),
'im1-jarvis': ('IM1', ['j\\.a\\.r\\.v\\.i\\.s|jarvis', 'bettany|voice']),
'im1-postcredit': ('IM1', ['fury', 'avenger']),
'im1-stane-betrayal': ('IM1', ['stane', 'reactor|arc|chest']),
'c1-im3-vp': ('IM3', ['vice president|vp', 'killian|daughter']),
'im3-armors': ('IM3', ['armor|suit', 'destroy|jarvis|blow']),
'im3-mandarin-real': ('IM3', ['slattery', 'mandarin']),
'im3-panic': ('IM3', ['panic', 'stark|tony']),
'w3e-lg-limousine': ('LG', ['laura', 'limo']),
'lk1-sylvie': ('LK1', ['sylvie', 'loki']),
'c8-mb-martine': ('MB', ['martine', 'blood|drink']),
'w3b-sv1-pine': ('SV1', ['peter', 'graduate|student|funeral|eulogy']),
'ta2-director': ('TA2', ['webb', 'direct']),
'av1-post-2': ('AV1', ['shawarma', 'avengers']),
'th-earth-state': ('TH', ['new mexico', 'thor']),
'w2-th-loki-motive': ('TH', ['loki', 'jotunheim']),
'c4-lt-hercules': ('LT', ['zeus', 'hercules']),
'rag-post': ('RAG', ['post-credit|mid-credit|credits', 'ship|spaceship|thanos']),
'w2-rag-hulk-thor': ('RAG', ['hulk', 'thor', 'arena|contest|sakaar']),
'c1-th2-secret-portal': ('TH2', ['portal', 'loki']),
'th2-loki-fake': ('TH2', ['loki', 'odin']),
'w3b-vn2-mist': ('VN2', ['carnage', 'mist|fog|gas']),
'd-vn3-suspect': ('VN3', ['mulligan', 'suspect|murder']),
'w3-wbn-bw': ('WBN', ['black[- ]and[- ]white|monochrome', 'horror']),
'wv2-japan': ('WV2', ['japan', 'wolverine|logan']),
'c6-wo-memoria': ('WO', ['memory|memories', 'logan|wolverine']),
'apo-jean': ('APO', ['jean', 'apocalypse']),
'w3d-dph-lehnsherr-sconfitto': ('DPH', ['lehnsherr', 'jean']),
'c5-dofp-mccoy-informa': ('DOFP', ['mccoy', 'school']),
'w3c-dofp-sunspot': ('DOFP', ['sunspot', 'sun|solar|energy']),
}
def sents(t): return [s.strip() for s in re.split(r'(?<=[.!?])\s+|\n+', t) if len(s.strip()) > 20]
PAGES = []
for f in glob.glob(os.path.join(RAW, 'src_*.json')):
    d = json.load(open(f, encoding='utf-8'))
    for p in d.get('pagine', []): PAGES.append((d['codice'], p['titolo'], p['revid'], sents(p['testo'])))
def hit(S, pats, win):
    for i in range(len(S)):
        blk = ' '.join(S[i:i + win]).lower()
        if all(re.search(p, blk) for p in pats): return i, ' '.join(S[i:i + win])
    return None
out = []
for k, (codes, pats) in KW.items():
    cs = set(codes.split('|')); found = None; esito = 'nessun-passo-nel-testo'
    for scope, tag in ((lambda c: c in cs, 'opera'), (lambda c: True, 'altra-opera')):
        for c, ti, rv, S in PAGES:
            if not scope(c): continue
            h = hit(S, pats, 1) or hit(S, pats, 2)
            if h: found = (c, ti, rv, h[1]); esito = 'passo-candidato' if tag == 'opera' else 'passo-in-altra-opera'; break
        if found: break
    out.append((k, esito, found))
    print(f"{k} [{esito}]" + (f" ({found[0]}:{found[1]} oldid {found[2]}) :: {found[3][:330]}" if found else ''))
if '--scrivi' in sys.argv:
    with open(os.path.join(R, 'data/quiz/q2/r27/r27_passi_p01.tsv'), 'w', encoding='utf-8') as f:
        f.write('# chiave\tesito_ricerca\tcodice\tpagina\toldid\tpasso (candidato, NON verifica)\n')
        for k, e, fd in out: f.write('\t'.join([k, e] + ([str(fd[0]), fd[1], str(fd[2]), fd[3].replace('\t', ' ')] if fd else ['', '', '', ''])) + '\n')
