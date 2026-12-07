#!/usr/bin/env python3
"""R29 – seconda lettura dei 29 Blade deboli + 1 parziale. Idempotente. Declassa a 'indicata' i casi senza passo; aggiunge evidenze lette."""
import os
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data/quiz/q2')
EV = {
 'c9-bl-ii-sangue-nyssa': 'Nyssa is seriously injured until Blade allows her to drink his blood to survive.',
 'c9-bl-ii-rush-epilogo': 'Sometime later in London, Blade tracks down Rush to a strip club booth and kills him.',
 'c9-bl-tr-resa': 'Demoralized, Blade surrenders and is arrested.',
 'c9-bl-tr-sangue-drake': "A recording left by Sommerfield reveals that Drake's blood is all that is needed to make it effective.",
 'w3e-bl-tr-danica': 'Blade stabs Drake with the Daystar arrow... releases it into the air, killing Danica and all the vampires.',
 'w3e-bl-ii-familiari': "Karel Kounen: A familiar, Damaskinos's human agent and lawyer.",
 'c9-bl-ii-damaskinos-fine': 'Nomak kills Damaskinos after failing to negotiate with him.',
 'c9-bl-tr-sundog': 'newly innovative ultraviolet "sundog" ammunition',
 'w3e-bl-tr-jarko': 'Abigail kills Asher while King kills Jarko.',
 'w3e-bl-tr-immunita': 'Drake is too powerful to kill because he is immune to any vampire weaknesses, including sunlight, so they hope that the virus will kill him.',
 'c9-bl-ii-bloodpack-scopo': 'the Bloodpack, an elite group of vampires originally assembled to kill him',
 'c9-bl-ii-nomak-portatore': 'The original carrier of the Reaper strain and cause of the pandemic is Jared Nomak.'}
DEM = {'c9-bl-ii-origine-reaper': 'nessun passo sulla rivelazione di Damaskinos/esperimenti', 'w3e-bl-tr-drake-progetto': 'passo: Drake immune e virus; «eliminare umani e vampiri» non nel testo'}
p = D + '/verifiche_w3q.tsv'; ev = D + '/evidenze_w3q.tsv'
L = open(p, encoding='utf-8').read().split('\n'); out = []; n = 0
for l in L:
    k = l.split('¦')[0]
    if k in DEM and '¦documentata¦' in l: l = k + '¦indicata¦'; n += 1
    out.append(l)
open(p, 'w', encoding='utf-8').write('\n'.join(out))
E0 = open(ev, encoding='utf-8').read()
add = ['%s¦R29 passo letto nella fonte acquisita: %s' % (k, v) for k, v in EV.items() if (k + '¦R29') not in E0]
if add: open(ev, 'a', encoding='utf-8').write(('' if E0.endswith('\n') else '\n') + '\n'.join(add) + '\n')
with open(D + '/r29_blade_giudizi.tsv', 'w', encoding='utf-8') as g:
    g.write('# chiave\tgiudizio\tnota\n')
    for k in EV: g.write(f'{k}\tD\tpasso letto in seconda lettura\n')
    for k, v in DEM.items(): g.write(f'{k}\tN\t{v}; scesa a indicata\n')
print('declassate', n, 'evidenze aggiunte', len(add))
