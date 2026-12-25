"""G1.10 — coerenza dei dati dei ritratti: identità/variante, nessuna immagine nel repository, meccaniche/statistiche/salvataggi invariati."""
import json, hashlib, subprocess, os, sys, glob, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
ok = bad = 0
def t(n, c, d=''):
    global ok, bad
    if c: ok += 1; print('PASS', n)
    else: bad += 1; print('FAIL', n, d)
M = json.load(open('data/draft/portrait_map.json'))['voci']; RT = json.load(open('arcade/draft/tattico/portrait_map.json'))['voci']
ro = json.load(open('arcade/draft/tattico/roster120.json')); ids = [r['id'] for r in ro]
t('M1 120 voci, stesso insieme del roster', sorted(M) == sorted(ids) and len(M) == 120)
t('M2 tutte Terra-616', all(v['continuita'] == 'uni-earth-616' for v in M.values()))
t('M3 copia di runtime allineata alla mappa dati', all(RT[k]['atlante_id'] == M[k]['atlante_id'] and RT[k]['ponte'] == M[k]['ponte'] and RT[k]['variante'] == M[k]['variante'] for k in M) and len(RT) == 120)
t('M4 «solo-altra-continuita» e «nessuna» non hanno mai un\'identità assegnata né ponte', all(v['atlante_id'] is None and v['ponte'] == 'no' for v in M.values() if v['classe'] in ('solo-altra-continuita', 'nessuna-identita', 'ambigua-616') and not v['variante']))
t('M5 varianti/trasformazioni: ponte sempre «no» (ritratto proprio obbligatorio)', all(v['ponte'] == 'no' for v in M.values() if v['variante']) and all(M[i]['variante'] for i in ('phoenix', 'rune-king-thor', 'zarathos', 'anti-venom')))
auto = {}
for k, v in M.items():
    if v['ponte'] == 'auto': auto.setdefault(v['atlante_id'], []).append(k)
t('M6 nessuna identità Atlante condivisa da due combattenti con ponte automatico', all(len(x) == 1 for x in auto.values()), {a: x for a, x in auto.items() if len(x) > 1})
t('M7 Miles Morales NON è agganciato a Peter Parker', M['spider-man-miles-morales']['atlante_id'] != M['spider-man-peter-parker']['atlante_id'] and M['spider-man-miles-morales']['ponte'] in ('no', 'conferma'))   # AT1.2: identità Terra-616 propria creata, sempre con conferma
t('M8 abbinamenti editoriali (alias) sempre con conferma', all(M[i]['ponte'] == 'conferma' for i in ('captain-marvel', 'ms-marvel-kamala-khan', 'spider-man-peter-parker', 'spider-woman-jessica-drew', 'gladiator-kallark')))
import collections
UNI = collections.defaultdict(set)
for x in json.load(open('data/atlante/identita.json'))['identita']:
    if x.get('universo'): UNI[x['id']].add(x['universo'])
for f in glob.glob('data/atlante/espansione/canon/*.jsonl'):
    for l in open(f, encoding='utf-8'):
        try: x = json.loads(l)
        except Exception: continue
        if x.get('tipo') == 'identita' and x.get('universo'): UNI[x['id']].add(x['universo'])
t('M9 ogni identità abbinata esiste nel registro Atlante ED ha UNA sola continuità: Terra-616 (nessun id in conflitto)', all(v['atlante_id'] is None or UNI.get(v['atlante_id']) == {'uni-earth-616'} for v in M.values()), [(k, v['atlante_id'], sorted(UNI.get(v['atlante_id'], []))) for k, v in M.items() if v['atlante_id'] and UNI.get(v['atlante_id']) != {'uni-earth-616'}])
# nessuna immagine di personaggio aggiunta al repository (il pacchetto resta senza ritratti reali)
man = json.load(open('arcade/assets/draft_portraits/manifest.json'))['portraits']
t('M10 i 120 file «manichino» sono quelli del manifest (sha256), non sostituiti', all(hashlib.sha256(open('arcade/assets/draft_portraits/%s.webp' % i, 'rb').read()).hexdigest() == man[i]['sha256'] for i in ids))
t('M11 nessuna immagine nuova in arcade/draft/tattico né in data/draft', not [f for f in glob.glob('arcade/draft/tattico/**/*', recursive=True) + glob.glob('data/draft/**/*', recursive=True) if re.search(r'\.(png|jpe?g|webp|gif|avif)$', f, re.I)])
t('M12 tutti i 120 restano «test_stylized» (nessun falso «approved»)', all(e['status'] == 'test_stylized' for e in man.values()))
r = subprocess.run(['git', 'diff', '--quiet', 'HEAD', '--', 'arcade/draft/tattico/roster120.json', 'arcade/draft/tattico/kits120.json', 'arcade/draft/tattico/combat.js', 'arcade/draft/tattico/store.js', 'arcade/draft/tattico/recruit.js', 'docs/arcade/g16/combat/combat.js'])
t('M13 statistiche, kit, motore, reclutamento e salvataggi INVARIATI rispetto a G1.9', r.returncode == 0)
t('M14 il tool di preparazione rifiuta cartelle dentro il repository', subprocess.run([sys.executable, 'tools/g110_portrait_prepare.py', 'arcade'], capture_output=True).returncode != 0)
print('\nOK %d, FAIL %d' % (ok, bad)); sys.exit(1 if bad else 0)
