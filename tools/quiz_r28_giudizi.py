#!/usr/bin/env python3
"""R28 – giudizi (lettura di un solo lettore) sui 47 'candidato-forte' P2/P3. D=diretto, P=parziale, N=nessun supporto, A=associazione errata.
--promuovi: indicata→documentata SOLO per giudizio D (passo letto + permalink della pagina acquisita); mai 'verificata'. Idempotente."""
import json, glob, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, 'data/quiz/q2')
D_ = 'D s3-ac-zero-matter w3g-sx-hel-esther w3g-sx-inh-origine-mcu c2-am1-scott-casa s5-an3-aa-wi-wanda c3-bp-ross dd-matt d-an4-skaar s5-an4-sm-stane d-ffs-elder c8-kr-proposta c8-mb-spiderman c7-s2-teatro w3-spx-cw c3-nwh-lutto-ben c7-sv1-prowler sv1-prowler th-selvig c6-wv2-mori c5-xm1-erik-eta w3c-xm1-macchina-effetto w3c-xm1-scuola-stato s4-an1-97-bastion c5-xm2-yuriko d-yf1-finesse im1-hogan w3a-ta2-felicia'.split()
J = {k: ('D', '') for k in D_[1:]}
J.update({
 'c4-mom-wong': ('P', 'passo: Wong «Sorcerer Supreme» nel film; «Terra-616» non nel passo'),
 'd-kr-aleksei': ('P', 'esperimento di Miles Warren e forza da rinoceronte confermati; «mercenario russo» non nel passo'),
 'w3d-dp1-aiuto-colossus': ('P', 'Colossus e Negasonic intervengono (interrompono Wade); «aiutano» non nel passo'),
 'w3d-dpw-nicepool-morte': ('P', 'Nicepool compare tra le varianti; la morte per mano dell\'esercito non è nel passo'),
 'w3-cf1-ff': ('P', 'Lee e Kirby citati insieme sui Fantastici Quattro; «creò» non esplicito nel passo'),
 'w3b-sv1-scorpion': ('P', 'passo troncato a 300 caratteri: rileggere per intero'),
 'ff-reed': ('A', 'il passo è di «Rise of the Silver Surfer» (2007), non del film 2005; pagina del film 2005 non acquisita'),
 'c4-qm-visione': ('N', 'nessun passo sulla visione di Janet'), 's5-an3-aa-antman': ('N', 'passo = cast; nessuna rivelazione dopo Ultron'),
 's5-an3-aa-winter': ('N', 'Bucky compare solo nell\'elenco dei personaggi'), 'c9-bl-ii-nomak-fine': ('N', 'passo su Nomak e Blade, non sulla morte'),
 'w3d-dp2-collare-morte': ('N', 'nessun passo sul collare'), 's2-jj-igh-kozlov': ('N', 'passo non pertinente (cast)'),
 'w3b-mw-taunt': ('N', 'passo sulla morte di Constance, non sulla provocazione'), 'c8-mb-emil-morte': ('N', 'passo su Emil generico'), 'c8-mb-milo-rabbia': ('N', 'passo generico sulla cura'),
 'c2-hc-ned-segreto': ('N', 'passo su altra scena'), 'c4-mom-darkhold': ('N', 'Darkhold citato ma non usato da Wanda in questo passo'),
 'w3a-s2-covo': ('N', 'passo su altra scena'), 'c6-wo-teamx': ('N', 'passo generico su Team X; reclutamento non esplicito')})
cand = {l.split('\t')[0]: l.rstrip('\n').split('\t') for l in open(os.path.join(D, 'r28/r28_p2p3_candidati.tsv'), encoding='utf-8') if not l.startswith('#')}
vf = {}
for f in glob.glob(os.path.join(R, 'quiz2/data/q2/*.json')):
    d = json.load(open(f, encoding='utf-8'))
    if isinstance(d, dict):
        for x in d.get('q', []): vf[x['tag']] = x['q2']['vf']
promo = []
with open(os.path.join(D, 'r28/r28_p2p3_giudizi.tsv'), 'w', encoding='utf-8') as g:
    g.write('# chiave\tgiudizio\tstato_corrente\tpagina\toldid\tpasso (candidato, NON verifica)\tnota\n')
    for k, (j, n) in J.items():
        c = cand[k]; g.write('\t'.join([k, j, vf.get(k, '?'), c[6], c[7], c[8], n]) + '\n')
        if j == 'D' and vf.get(k) == 'indicata': promo.append((k, c[6], c[7], c[8]))
import collections; print(collections.Counter(v[0] for v in J.values()), 'da promuovere:', [p[0] for p in promo])
if '--promuovi' in sys.argv:
    ev = open(os.path.join(D, 'evidenze_w3q.tsv'), encoding='utf-8').read(); ver = open(os.path.join(D, 'verifiche_w3q.tsv'), encoding='utf-8').read()
    va = []; ea = []
    for k, pg, rv, ps in promo:
        if (k + '¦') in ver: continue
        va.append('%s¦documentata¦https://en.wikipedia.org/w/index.php?title=%s&oldid=%s' % (k, pg.replace(' ', '_'), rv)); ea.append('%s¦R28 passo letto nella fonte acquisita: %s' % (k, ps))
    if va:
        open(os.path.join(D, 'verifiche_w3q.tsv'), 'a', encoding='utf-8').write(('' if ver.endswith('\n') else '\n') + '\n'.join(va) + '\n')
        open(os.path.join(D, 'evidenze_w3q.tsv'), 'a', encoding='utf-8').write(('' if ev.endswith('\n') else '\n') + '\n'.join(ea) + '\n')
    print('promosse a documentata:', len(va))
