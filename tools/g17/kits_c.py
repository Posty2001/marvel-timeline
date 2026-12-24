# G1.7 — kit individuali (parte C: Spider-Verse e simbionti)
from g17.dsl import k
K = {}
K['spider-man-miles-morales'] = k('elettrico', {}, {'fisico': 1.1}, 2,
  ('g_hit', dict(st='stordito', dur=1), 'Venom Blast'), ('Scarica bioelettrica', 1, 3, .65, 'elettrico', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_riposte', dict(x=.5), 'Camuffamento'),
  'Schermidore elettrico', 'Il Venom Blast stordisce al primo colpo: costruisci il vantaggio con tre Scariche.', 'Ragazzo con poteri: agile e giovane, ma un colpo ben piazzato conta.')
K['spider-gwen'] = k('fisico', {}, {'tuono': 1.1}, 4,
  ('g_dodge', dict(b=16), 'Senso di ragno e ballerina'), ('Calcio rotante', 2, 2, .9, 'fisico', dict(evit=True, foe=[('st', 'rallentato', 2)])), ('g_riposte', dict(x=.7), 'Contrattacco acrobatico'),
  'Schermidore', 'Una maestra della Schivata: danza intorno ai colpi e rallenta chi la insegue.', 'Agile ma priva di difesa passiva.')
K['venom'] = k('abisso', {'fisico': .85, 'fuoco': 1.0}, {'fuoco': 1.25, 'sonico': 1.3}, 0,
  ('g_leech', dict(p=.2), 'Simbionte famelico'), ('Morso simbiotico', 2, 2, 1.0, 'abisso', dict(evit=False, drain=.4, foe=[('st', 'indebolito', 2)])), ('g_retaliate', dict(x=.5), 'Tentacoli di ritorno'),
  'Predatore', 'Si cura mordendo: dura più a lungo se resta all’attacco.', 'Il simbionte teme fuoco e suoni acuti.')
K['carnage'] = k('abisso', {'fisico': .85}, {'fuoco': 1.3, 'sonico': 1.3}, 4,
  ('g_rage', dict(k=.7, max=.4), 'Sete di sangue'), ('Frenesia di tentacoli', 2, 2, 1.1, 'abisso', dict(evit=True, pierce=.4, self=[('st', 'furia', 2)])), ('g_enrage', dict(dur=2), 'Follia'),
  'Aggressore furioso', 'Più è ferito, più colpisce: entra in Furia a comando.', 'Il simbionte rosso brucia al calore e ai suoni.')
K['green-goblin'] = k('tecnologia', {}, {'magia': 1.1}, 0,
  ('g_opener', dict(x=.35), 'Bombe a zucca'), ('Zucca esplosiva', 2, 2, .9, 'fuoco', dict(evit=True, foe=[('st', 'ardente', 2)])), ('g_punish', dict(st='esposto', dur=1, en=1), 'Follia'),
  'Terrorista', 'Apri con una bomba e poi brucia: la follia punisce chi usa Speciali.', 'Siero e deltaplano, niente scudo.')
K['doctor-octopus'] = k('tecnologia', {'fisico': .9}, {'elettrico': 1.2}, -4,
  ('g_armor', dict(sh=12, life=2), 'Tentacoli di adamantio'), ('Presa di tentacoli', 2, 2, 1.0, 'fisico', dict(evit=False, foe=[('st', 'rallentato', 2), ('st', 'esposto', 1)])), ('g_parry', dict(x=.5), 'Parata a quattro braccia'),
  'Genio meccanico', 'Parti protetto da tentacoli e blocca il nemico: sfruttando le Parate, vinci il logoramento.', 'I tentacoli conducono l’elettricità.')
K['mysterio'] = k('magia', {}, {'fisico': 1.2, 'magnetismo': 1.1}, 0,
  ('g_ender', dict(x=.25), 'Illusionista'), ('Mondo illusorio', 2, 2, .7, 'magia', dict(evit=False, foe=[('st', 'sigillato', 2), ('st', 'indebolito', 2)])), ('g_punish', dict(st='sigillato', dur=1, en=1), 'Fumo e specchi'),
  'Illusionista', 'Sigilla e indebolisce: punisce chi cade negli stati negativi.', 'Illusioni: se il bersaglio non ci casca, è indifeso.')
K['black-cat'] = k('fisico', {}, {'psichico': 1.1}, 4,
  ('g_opener', dict(x=.3), 'Colpo di fortuna'), ('Cattiva fortuna', 1, 3, .5, 'fisico', dict(evit=True, foe=[('st', 'esposto', 1), ('en', -1)])), ('g_riposte', dict(x=.5), 'Furto con scasso'),
  'Ladra', 'Sfianca con Speciali economici che tolgono Energia ed espongono.', 'Agile, ma senza poteri veri.')
K['spider-man-2099'] = k('energia', {}, {'fisico': 1.1}, 2,
  ('g_battery', dict(n=1), 'Armatura del futuro'), ('Artigli bio-energetici', 2, 2, 1.0, 'energia', dict(evit=True, pierce=.3)), ('g_riposte', dict(x=.5), 'Salto temporale'),
  'Duellante del futuro', 'Energia extra all’avvio: usa il tempo per aprire con gli Speciali.', 'Equipaggiamento avanzato ma senza protezioni mistiche.')
K['spider-woman-jessica-drew'] = k('veleno', {'veleno': .6}, {'magia': 1.1}, 2,
  ('g_hit', dict(st='indebolito', dur=2), 'Veleno paralizzante'), ('Pungiglione di venom', 1, 3, .7, 'veleno', dict(evit=False, foe=[('st', 'rallentato', 1)])), ('g_riposte', dict(x=.4), 'Salto di contrattacco'),
  'Logoratrice', 'Indebolisce con il veleno: sul lungo periodo sfianca anche i più forti.', 'Resiste ai veleni ma non alla magia.')
K['scarlet-spider-ben-reilly'] = k('fisico', {}, {'psichico': 1.1}, 2,
  ('g_chain', dict(x=.18), 'Ritmo da clone'), ('Presa del clone', 2, 2, .9, 'fisico', dict(evit=True, foe=[('st', 'esposto', 2)])), ('g_retaliate', dict(x=.4), 'Scatto da sopravvissuto'),
  'Aggressore tattico', 'Una serie di Assalti e Presa del clone: la combinazione è costante.', 'Ha i poteri del Ragno ma non il senso di pericolo di Peter.')
K['silk'] = k('fisico', {}, {'tuono': 1.1}, 6,
  ('g_dodge', dict(b=20), 'Senso estremo'), ('Rete avvolgente', 1, 3, .5, 'fisico', dict(evit=True, foe=[('st', 'rallentato', 2)])), ('g_riposte', dict(x=.6), 'Flash'),
  'Velocista', 'Il senso di ragno più sensibile: schiva tutto, ma non incassa.', 'Difensivamente fragile.')
K['agent-venom'] = k('abisso', {'fisico': .9}, {'fuoco': 1.15, 'sonico': 1.15}, 0,
  ('g_guard', dict(gm=.85, en=0), 'Addestramento militare'), ('Fuoco simbiotico', 2, 2, 1.0, 'abisso', dict(evit=False, foe=[('st', 'esposto', 1)], self=[('shield', 8)])), ('g_aegis', dict(v=12), 'Legame sicuro'),
  'Soldato simbiotico', 'La Guardia è il suo forte: copre e rilancia con un Fuoco simbiotico che dà Scudo.', 'Il simbionte ha le debolezze del Venom di origine.')
K['anti-venom'] = k('energia', {'abisso': .6, 'veleno': .5}, {'fuoco': 1.1}, 0,
  ('g_immune', dict(list=['indebolito']), 'Anticorpi'), ('Tocco purificante', 2, 2, .9, 'energia', dict(evit=False, self=[('cleanse',), ('heal', .08)])), ('g_aegis', dict(v=14), 'Guarigione'),
  'Controsimbionte', 'Resiste a Venom e ai suoi simili: ripulisce dagli stati con il Tocco purificante.', 'Dominio assoluto sull’Abisso, ma il fuoco vero lo indebolisce.')
K['kingpin'] = k('fisico', {'fisico': .85}, {'elettrico': 1.1}, -10,
  ('g_fortify', dict(r=.15, thr=.6), 'Massa e arroganza'), ('Presa di Fisk', 1, 3, .7, 'fisico', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_retaliate', dict(x=.5), 'Potere del boss'),
  'Boss', 'Resta alto di PV: la sua massa riduce il danno; sfrutta la Presa per tenere il nemico a distanza.', 'Massa e muscolo, nessun potere.')
K['sandman'] = k('fisico', {'fisico': .75, 'magia': 1.0}, {'gelo': 1.15, 'sonico': 1.1}, -4,
  ('g_regen', dict(p=.035), 'Sabbia che si rigenera'), ('Pugno di sabbia', 2, 2, 1.0, 'fisico', dict(evit=False, foe=[('st', 'rallentato', 2)])), ('g_retaliate', dict(x=.5), 'Colata di sabbia'),
  'Muro che si rigenera', 'Recupera PV ogni round: logora senza fretta.', 'La sabbia si vetrifica con il fuoco: ma ancor più vulnerabile al freddo.')
K['electro'] = k('elettrico', {'elettrico': .5, 'tuono': .7}, {'gelo': 1.1}, 2,
  ('g_charge', dict(every=2, n=1), 'Sovraccarico'), ('Scarica massima', 2, 2, 1.15, 'elettrico', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_punish', dict(st='stordito', dur=1, en=1), 'Scarica di ritorno'),
  'Cannone elettrico', 'Energia ogni due round: punta su Scariche forti e su un contratto con l’energia.', 'Immune alle scosse, non al freddo.')
K['kraven-the-hunter'] = k('fisico', {'veleno': .7}, {'magia': 1.1}, 2,
  ('g_hunter', dict(x=.35, thr=.5), 'La grande caccia'), ('Lancia della caccia', 1, 3, .8, 'fisico', dict(evit=True, foe=[('st', 'esposto', 1)])), ('g_retaliate', dict(x=.4), 'Trappola'),
  'Cacciatore', 'Metti il nemico sotto la metà: la caccia ottiene +35% ai danni.', 'Preparato contro i veleni; indifeso contro la magia.')
