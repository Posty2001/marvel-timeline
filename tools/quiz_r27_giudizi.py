#!/usr/bin/env python3
"""R27 — registro dei GIUDIZI di lettura sui 56 casi P0/P1 (lettura umana dei passi in data/quiz/q2/r27/r27_passi_p01.tsv e delle ricerche
di secondo passaggio). Scrive data/quiz/q2/r27/r27_giudizi.tsv e, per i soli casi 'diretto' + 'indicata' + passo esplicito nella pagina dell'opera,
propone/applica la promozione a «documentata» (fonte singola secondaria con permalink, mai «verificata»). Idempotente.
Uso: python3 tools/quiz_r27_giudizi.py [--promuovi]"""
import glob, json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, 'data/quiz/q2'); O = os.path.join(D, 'r27')
# giudizio: D = supporto diretto, P = parziale, N = nessun supporto nel testo acquisito, A = associazione errata (+ parziale)
G = {
'q2g-famig-toussaint-3b77d': ('D', ''), 'q2g-rival-peter-parker-mcu-97eac': ('A', "Opera assegnata CW: Toomes/Vulture compare in Homecoming (riassegnata a HC, op. OPERA). Passo HC: «facing the Vulture (Keaton)»"),
'q2g-rival-matt-murdock-daredevil-m-64bab': ('P', 'Passo: stagione 1 = Murdock contro la cospirazione guidata da Fisk; antagonismo non dichiarato in forma esplicita'),
'c6-dp1-nome': ('D', 'già applicata (R25)'), 'c6-dpw-compleanno': ('D', 'già applicata (R25)'),
'q2g-rival-nebula-c08ba': ('P', 'GG1: Nebula insegue Gamora e distrugge la sua nave; il termine «antagonista/rivale» non è nel testo'),
'q2g-famig-loki-abaa4': ('N', 'TH acquisita: Laufey capo dei Giganti di Ghiaccio; nessuna frase su Loki come figlio biologico'),
'q2g-appar-nightcrawler-7fade': ('N', 'XM1 dichiara Nightcrawler ELIMINATO dal film (associazione XM1 errata → XM2); nessun passo su X2 che lo dia membro degli X-Men'),
'q2g-famig-logan-wolverine-5d553': ('A', 'Opera DOFP; la relazione è documentata nell’URL di WO, ma nessuna frase acquisita dice che Victor/Sabretooth è fratello (riassegnata a WO); resta N sul contenuto'),
'q2g-mento-jean-grey-fenice-c62ed': ('D', 'passo in DPH (Dark Phoenix) e XM3, non in X2; continuità Fox'),
'w3f-ax-pu04-saint-fine': ('N', 'pagina del film The Punisher (2004) non acquisita'),
'iw-snap': ('D', 'combinato: due frasi IW («kill half of all life» + «snapping his fingers»)'), 'bw-red-guardian': ('D', ''), 'bw-taskmaster-twist': ('D', ''),
'w2-bl-daywalker': ('D', ''), 'c2-ca2-fuggitivo': ('P', 'confermato solo il rifiuto di rispondere a Pierce su Fury; «fuggitivo» non è nel testo'),
'w3f-ddf-el-tesoro': ('N', '«Treasure» nel testo è Abby; nessun passo su Elektra come Tesoro'), 'dd-hand': ('N', 'pagina della stagione 2 di Daredevil non acquisita (DD copre solo la serie)'),
'w2-dd-fisk-motive': ('P', 'Fisk guida la cospirazione di Hell’s Kitchen; «controllare il futuro» non nel testo'), 'w3d-dp2-variante': ('N', 'nessun passo sulla morte di Wade ad opera di una variante'),
'w3f-gr-gr07-patto': ('D', ''), 'c2-gg1-gemma-condivisa': ('N', 'nessun passo sulla condivisione del potere della Gemma'), 'c2-gg1-taglia': ('D', ''), 'gg1-star-lord': ('D', ''),
'he-echo': ('D', ''), 'he-kate': ('D', ''), 'w2-if-kun-lun': ('P', 'K’un-Lun confermata come luogo d’origine; «città mistica» non nel testo'),
'im1-jarvis': ('D', ''), 'im1-postcredit': ('D', ''), 'im1-stane-betrayal': ('D', ''), 'c1-im3-vp': ('D', 'trovato in secondo passaggio (prima segnalato senza riscontro)'),
'im3-armors': ('D', ''), 'im3-mandarin-real': ('D', ''), 'im3-panic': ('D', ''), 'w3e-lg-limousine': ('D', ''), 'lk1-sylvie': ('D', ''),
'c8-mb-martine': ('N', 'MB acquisita non descrive la morte di Martine né il sangue bevuto'), 'w3b-sv1-pine': ('N', 'nessun passo su elogio funebre/«studente laureato»'),
'ta2-director': ('D', 'TA1 e TA2: «Directed by Marc Webb»'), 'av1-post-2': ('N', 'AV1 cita solo la scena con Thanos; shawarma non nel testo'),
'th-earth-state': ('D', ''), 'w2-th-loki-motive': ('D', ''), 'c4-lt-hercules': ('D', ''),
'rag-post': ('P', 'passo: due scene post-credit (Sanctuary II e Gran Maestro); «intercetta Thor» non nel testo'),
'w2-rag-hulk-thor': ('P', 'Contest of Champions Thor–Hulk confermato; «arena di Sakaar» non esplicito nella stessa frase'),
'c1-th2-secret-portal': ('D', ''), 'th2-loki-fake': ('D', 'secondo passaggio: «Loki … impersonating Odin»'), 'w3b-vn2-mist': ('D', ''),
'd-vn3-suspect': ('P', 'confermata l’accusa per l’omicidio di Mulligan; il motivo del viaggio a New York non è nel testo'), 'w3-wbn-bw': ('D', 'il passo conferma il passaggio da bianco e nero a colori'),
'wv2-japan': ('D', ''), 'c6-wo-memoria': ('D', ''), 'apo-jean': ('N', 'nessun passo sullo scontro finale'), 'w3d-dph-lehnsherr-sconfitto': ('D', ''),
'c5-dofp-mccoy-informa': ('D', ''), 'w3c-dofp-sunspot': ('N', 'Sunspot citato solo tra i superstiti; il potere solare non è nel testo'),
}
OV = {  # passi di secondo passaggio (pagina, oldid, frase)
'iw-snap': ('Avengers: Infinity War', 1389456524, 'Thanos … quest to kill half of all life in the universe. / Thanos activates the completed Gauntlet by snapping his fingers'),
'bw-red-guardian': ('Black Widow (2021 film)', 1389459395, 'David Harbour as Alexei Shostakov / Red Guardian: The Russian super-soldier counterpart to Captain America'),
'bw-taskmaster-twist': ('Black Widow (2021 film)', 1389459395, "Olga Kurylenko as Antonia Dreykov / Taskmaster: Dreykov's daughter who completes missions for the Red Room."),
'w3f-gr-gr07-patto': ('Ghost Rider (2007 film)', 1387897119, "In 1986, Mephistopheles reaches out to 17-year-old Johnny Blaze, offering to cure his father's cancer in exchange for Johnny's soul."),
'w2-th-loki-motive': ('Thor (film)', 1389452178, 'Thor arrives, and Loki reveals his plan to destroy Jotunheim with the Bifröst Bridge.'),
'th2-loki-fake': ('Thor: The Dark World', 1389454497, 'After he leaves, Loki is revealed to be alive and impersonating Odin.'),
'he-kate': ('Hawkeye (miniseries)', 1389460062, 'It sees Clint Barton as he partners with Kate Bishop to confront enemies'),
'im1-postcredit': ('Iron Man (2008 film)', 1389452024, 'In a post-credits scene, S.H.I.E.L.D. director Nick Fury visits Stark at his home'),
'im3-armors': ('Iron Man 3', 1389454481, 'Stark orders J.A.R.V.I.S. to destroy all the Iron Man suits.'),
'ta2-director': ('The Amazing Spider-Man 2', 1388002565, 'The sequel … was directed by Marc Webb (TA1: Directed by Marc Webb)'),
'w3d-dph-lehnsherr-sconfitto': ('Dark Phoenix (film)', 1386840395, "Lehnsherr confronts Jean and Vuk but is defeated by Jean's amplified powers."),
'q2g-mento-jean-grey-fenice-c62ed': ('Dark Phoenix (film)', 1386840395, 'Professor Charles Xavier brings her to his School for Gifted Youngsters, promising to teach her to control her mutant abilities.'),
'w3-wbn-bw': ('Werewolf by Night (TV special)', 1389460236, 'the special change from black-and-white to color'),
'q2g-rival-matt-murdock-daredevil-m-64bab': ('Daredevil (TV series)', 1387644702, 'Matt Murdock … fight crime … uncovering a conspiracy of the criminal underworld led by Wilson Fisk.'),
'q2g-rival-nebula-c08ba': ('Guardians of the Galaxy (film)', 1389454533, "Nebula destroys Gamora's ship, leaving her floating in space"),
'q2g-rival-peter-parker-mcu-97eac': ('Spider-Man: Homecoming', 1389456377, 'Peter … facing the Vulture (Keaton).'),
}
passi = {}
for l in open(os.path.join(O, 'r27_passi_p01.tsv'), encoding='utf-8'):
    if l.startswith('#'): continue
    f = l.rstrip('\n').split('\t'); passi[f[0]] = f
QS = {}; STATO = {}
for fp in glob.glob(os.path.join(R, 'quiz2/data/q2/*.json')):
    d = json.load(open(fp, encoding='utf-8'))
    if 'q' in d and not fp.endswith('profili.json'):
        for x in d['q']: QS[x['tag']] = x
out = ['# chiave\tgiudizio (D=diretto,P=parziale,N=nessun supporto nel testo acquisito,A=associazione errata)\tstato_corrente\tpagina\toldid\tpasso (candidato, NON verifica)\tnota']
cont = {'D': 0, 'P': 0, 'N': 0, 'A': 0}; promo = []
for k, (g, nota) in G.items():
    x = QS.get(k); st = x['q2']['vf'] if x else 'fuori-pool'
    if k in OV: pg, rv, ps = OV[k]
    else:
        f = passi.get(k); pg, rv, ps = (f[3], f[4], f[5]) if f and f[1] != 'nessun-passo-nel-testo' else ('', '', '')
    if g == 'N': pg = rv = ps = ''
    cont[g] += 1; out.append('\t'.join([k, g, st, pg, str(rv), ps.replace('\t', ' '), nota]))
    if g == 'D' and st == 'indicata' and k not in ('iw-snap', 'ta2-director', 'w3-wbn-bw', 'q2g-mento-jean-grey-fenice-c62ed') and rv:
        promo.append((k, pg, rv, ps))
open(os.path.join(O, 'r27_giudizi.tsv'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print(cont, '| promozioni indicata→documentata candidate:', len(promo))
if '--promuovi' in sys.argv:
    ev = open(os.path.join(D, 'evidenze_w3q.tsv'), encoding='utf-8').read(); ver = open(os.path.join(D, 'verifiche_w3q.tsv'), encoding='utf-8').read()
    ev_add = []; ver_add = []
    for k, pg, rv, ps in promo:
        if (k + '¦') in ver: continue
        ver_add.append('%s¦documentata¦https://en.wikipedia.org/w/index.php?title=%s&oldid=%s' % (k, pg.replace(' ', '_'), rv)); ev_add.append('%s¦R27 passo letto nella fonte acquisita: %s' % (k, ps))
    if ver_add:
        open(os.path.join(D, 'verifiche_w3q.tsv'), 'a', encoding='utf-8').write(('' if ver.endswith('\n') else '\n') + '\n'.join(ver_add) + '\n')
        open(os.path.join(D, 'evidenze_w3q.tsv'), 'a', encoding='utf-8').write(('' if ev.endswith('\n') else '\n') + '\n'.join(ev_add) + '\n')
    print('promosse a documentata:', len(ver_add), [k for k, *_ in promo])
