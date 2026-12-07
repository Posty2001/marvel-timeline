#!/usr/bin/env python3
"""R29 – giudizi sugli ultimi 91 casi P2/P3 (lettura di un solo lettore). D=passo diretto, P=parziale, N=nessun passo nel testo acquisito (non demotizzato: ricerca euristica), -=non risolto. Nessun cambio di stato."""
import os, json, glob
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, 'data/quiz/q2')
DD = 'c1-av1-other c3-iw-heimdall c4-wf-erba c2-cw-zemo-fine w3d-dp1-dopinder w3d-dp1-ferris w3d-dpw-happy c2-gg2-kraglin c8-kr-rivelazione c8-vn1-mri c4-lt-hela w3b-sv1-ganke c1-th-darcy c5-dofp-xavier-aiuto c5-dofp-adattamento c2-av2-nuovi-avengers c2-hc-may c6-wv2-shingen w3a-s1-fondatore s5-an3-aa-cap-leaves'.split()
DD.remove('s5-an3-aa-cap-leaves')
PP = {'c8-vn1-dora': 'Dora Skirth = scienziata Life Foundation; l\'aiuto a Eddie non è nel passo', 'w3c-apo-memoria-moira': 'cancellazione della memoria in First Class; restituzione non nel passo', 'bp-herb': 'erba ingerita da Killmonger e bruciata; «dà forza» non nel passo',
      'c4-et-sprite-umana': 'passo generico sugli Eterni', 's1-as-radcliffe-fine': 'Kitsworth citata; motivazione non nel passo', 'iw-vision': 'passo generico', 'c9-ddf-03-urich': 'passo generico sul film', 'd-an2-venom': 'passo troncato: rileggere',
      'w3a-ta1-caccia': 'passo generico', 's3-lc-scarfe-chico': 'passo non pertinente', 'c4-et-sprite': 'passo generico', 'w3f-gr-gr12-segreto': 'Johnny vende l\'anima per salvare il padre; il segreto per l\'esorcismo non è nel passo'}
cand = {l.split('\t')[0]: l.rstrip('\n').split('\t') for l in open(os.path.join(D, 'r28/r28_p2p3_candidati.tsv'), encoding='utf-8') if not l.startswith('#')}
done = {l.split('\t')[0] for l in open(os.path.join(D, 'r28/r28_p2p3_giudizi.tsv'), encoding='utf-8') if not l.startswith('#')}
import collections; c = collections.Counter()
os.makedirs(os.path.join(D, 'r29'), exist_ok=True)
with open(os.path.join(D, 'r29/r29_p2p3_giudizi.tsv'), 'w', encoding='utf-8') as g:
    g.write('# chiave\tgiudizio (D/P/N)\tpagina\toldid\tpasso candidato (NON verifica)\tnota\n')
    for k, x in cand.items():
        if k in done: continue
        j, n = ('D', '') if k in DD else (('P', PP[k]) if k in PP else ('N', 'nessun passo trovato dalla ricerca euristica; stato invariato, da rileggere'))
        c[j] += 1; g.write('\t'.join([k, j, x[6], x[7], x[8], n]) + '\n')
print(dict(c))
