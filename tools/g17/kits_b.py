# G1.7 — kit individuali (parte B: X-Men e mutanti)
from g17.dsl import k
K = {}
K['wolverine'] = k('fisico', {'fisico': .85}, {'magnetismo': 1.25}, 0,
  ('g_regen', dict(p=.035), 'Fattore rigenerante'), ('Frenesia di adamantio', 2, 2, 1.0, 'fisico', dict(evit=True, pierce=.4, self=[('st', 'furia', 2)])), ('g_retaliate', dict(x=.5), 'Artigli di risposta'),
  'Combattente di logoramento', 'Si rigenera ogni round: lascia che il nemico spenda risorse, poi entra in Furia con la Frenesia.', 'Scheletro di adamantio: il magnetismo lo strattona; gli attacchi fisici scivolano.')
K['jean-grey'] = k('psichico', {'psichico': .8}, {'fisico': 1.1}, 0,
  ('g_hit', dict(st='sigillato', dur=1), 'Sonda telepatica'), ('Onda telecinetica', 2, 2, 1.0, 'psichico', dict(evit=False, foe=[('st', 'rallentato', 2), ('st', 'sigillato', 1)])), ('g_punish', dict(st='indebolito', dur=2, en=1), 'Muro mentale'),
  'Controllore psichico', 'Apre sigillando e rallentando: neutralizza gli Speciali avversari e vince la battaglia di attrito.', 'Mente potentissima, ma il corpo è quello di una donna: un pugno è un pugno.')
K['cyclops'] = k('energia', {'energia': .85}, {'magia': 1.1}, 0,
  ('g_pierce', dict(p=.25), 'Raggio calibrato'), ('Raffica ottica', 2, 2, 1.1, 'energia', dict(evit=False, pierce=.35)), ('g_parry', dict(x=.4), 'Visore parato'),
  'Cecchino', 'Il raggio ignora parte della Guardia: contro chi si copre è la scelta migliore.', 'Il visore ferma l’energia, non gli attacchi fisici o magici.')
K['storm'] = k('tuono', {'tuono': .7, 'gelo': .9}, {'magnetismo': 1.1}, 4,
  ('g_charge', dict(every=2, n=1), 'Controllo del clima'), ('Fulmine della tempesta', 2, 2, 1.1, 'elettrico', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_ward', dict(x=.7), 'Vento di protezione'),
  'Controllore del campo', 'Energia ogni due round: alterna Fulmini e Guardia per dominare i ritmi.', 'Comanda il tempo; l’acciaio non reagisce al clima.')
K['professor-x'] = k('psichico', {'psichico': .7}, {'fisico': 1.2}, -8,
  ('g_opener', dict(x=.4), 'Cerebro'), ('Blocco mentale', 3, 1, .9, 'psichico', dict(evit=False, foe=[('st', 'sigillato', 2), ('st', 'indebolito', 2), ('en', -2)])), ('g_punish', dict(st='sigillato', dur=1, en=1), 'Scudo telepatico'),
  'Stratega mentale', 'Un solo attacco di apertura devastante e un Blocco mentale decisivo: schiva e proteggi il ritmo.', 'Genio telepatico su sedia a rotelle: lento e fragile contro il fisico.')
K['rogue'] = k('fisico', {'fisico': .9}, {'psichico': 1.1}, 2,
  ('g_leech', dict(p=.18), 'Tocco assorbente'), ('Assorbimento di poteri', 2, 2, .9, 'fisico', dict(evit=False, drain=.4, foe=[('st', 'indebolito', 2)])), ('g_siphon', dict(en=1, heal=.05), 'Ruba il potere'),
  'Parassita', 'Ruba energia e cura con ogni contatto; indebolisce chi cerca di vincere con gli Speciali.', 'Invulnerabile ai colpi comuni; il contatto mentale invece la destabilizza.')
K['gambit'] = k('fuoco', {}, {'gelo': 1.2, 'fisico': 1.05}, 2,
  ('g_chain', dict(x=.18), 'Carte caricate'), ('Carta cinetica', 1, 3, .75, 'fuoco', dict(evit=True, foe=[('st', 'ardente', 2)])), ('g_riposte', dict(x=.5), 'Carta di risposta'),
  'Provocatore', 'Prepara Assalti consecutivi e lancia carte che bruciano: costo basso, uso ripetuto.', 'Scoppi cinetici sì, ma niente protezioni.')
K['nightcrawler'] = k('fisico', {}, {'magia': 1.15}, 4,
  ('g_dodge', dict(b=16), 'Teletrasporto'), ('Bamf!', 1, 3, .6, 'fisico', dict(evit=True, foe=[('st', 'rallentato', 1), ('en', -1)])), ('g_riposte', dict(x=.7), 'Colpo alle spalle'),
  'Schermidore', 'Scompare e riappare: lo Speciale economico colpisce da dietro e ruba Energia.', 'Il teletrasporto non lo protegge dalla magia.')
K['colossus'] = k('fisico', {'fisico': .75}, {'psichico': 1.1, 'magia': 1.1}, -8,
  ('g_fortify', dict(r=.2, thr=.5), 'Pelle d’acciaio organico'), ('Pugno d’acciaio', 2, 2, 1.15, 'fisico', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_brace', dict(st='rallentato', dur=2), 'Muro d’acciaio'),
  'Muro', 'Lenta ma indistruttibile: la Guardia rallenta il nemico che prova a forzarla.', 'Acciaio: il fisico non lo scalfisce, la mente e la magia sì.')
K['mystique'] = k('fisico', {}, {'psichico': 1.1}, 0,
  ('g_ender', dict(x=.3), 'Metamorfosi opportunista'), ('Impersonare', 1, 2, .6, 'fisico', dict(evit=True, foe=[('st', 'indebolito', 2), ('en', -1)])), ('g_punish', dict(st='esposto', dur=1, en=1), 'Doppio gioco'),
  'Truffatrice', 'Indebolisce, poi sfrutta ogni stato negativo con il +30% dei danni.', 'Nessun potere di difesa.')
K['cable'] = k('tecnologia', {'psichico': .85}, {'magia': 1.1}, 0,
  ('g_battery', dict(n=1), 'Telecinesi di riserva'), ('Fuoco di precisione', 2, 2, 1.0, 'tecnologia', dict(evit=False, pierce=.3, foe=[('st', 'esposto', 1)])), ('g_aegis', dict(v=12), 'Barriera telecinetica'),
  'Soldato del futuro', 'Parte con Energia e protezione: usa la precisione per aprire il bersaglio.', 'Mente allenata contro i colpi psichici; il soprannaturale non è nel suo addestramento.')
K['psylocke'] = k('psichico', {}, {'magia': 1.1}, 3,
  ('g_opener', dict(x=.3), 'Lama psichica'), ('Katana psichica', 2, 2, .95, 'psichico', dict(evit=True, pierce=.4, foe=[('st', 'sigillato', 1)])), ('g_riposte', dict(x=.5), 'Ninja'),
  'Duellante', 'Apri con la lama, poi infila la Katana psichica che ignora parte della Guardia.', 'Agilità e lama psichica; la magia le sfugge.')
K['apocalypse'] = k('cosmico', {'fisico': .8, 'psichico': .85}, {'magia': 1.1}, -4,
  ('g_stand', dict(thr=.35, sh=24), 'Sopravvivenza del più forte'), ('Rimodellamento', 3, 1, 1.4, 'cosmico', dict(evit=False, self=[('heal', .12)], foe=[('st', 'esposto', 2)])), ('g_survive', {}, 'Evoluzione'),
  'Tiranno che non cade', 'Resta in piedi: sotto il 35% la corazza si rigenera e può sopravvivere a un colpo letale una volta.', 'Rigenerazione e mutazione, ma la magia lo ferisce davvero.')
K['phoenix'] = k('fuoco', {'fuoco': .5, 'cosmico': .8, 'psichico': .8}, {'abisso': 1.2}, 0,
  ('g_rage', dict(k=.6, max=.35), 'Fiamma di vita'), ('Rinascita fiammeggiante', 3, 1, 1.5, 'fuoco', dict(evit=False, pierce=.5, foe=[('st', 'ardente', 3), ('st', 'esposto', 2)], self=[('heal', .15)])), ('g_survive', {}, 'Rinascita'),
  'Entità del fuoco', 'Più vicina alla sconfitta, più brucia: usa la Rinascita per ribaltare lo scontro; una volta torna in vita.', 'Fiamma cosmica; solo l’Abisso la spegne.')
K['beast'] = k('fisico', {}, {'psichico': 1.1}, 4,
  ('g_battery', dict(n=1), 'Scienziato'), ('Siero sperimentale', 1, 3, .6, 'veleno', dict(evit=False, foe=[('st', 'indebolito', 2)])), ('g_riposte', dict(x=.5), 'Salto acrobatico'),
  'Tattico di laboratorio', 'Parti con un’Energia e indebolisci: con tre usi, il siero erode la forza nemica.', 'Agile e geniale, ma senza protezioni.')
K['iceman'] = k('gelo', {'gelo': .6, 'fuoco': 1.05}, {'fuoco': 1.25}, 0,
  ('g_hit', dict(st='rallentato', dur=2), 'Pelle di ghiaccio'), ('Valanga di ghiaccio', 2, 2, 1.0, 'gelo', dict(evit=False, foe=[('st', 'rallentato', 2), ('st', 'indebolito', 1)])), ('g_brace', dict(st='rallentato', dur=2), 'Muro di gelo'),
  'Controllore del gelo', 'Rallenta sempre: la Guardia ghiacciata e gli Assalti congelanti tolgono il ritmo.', 'Il fuoco lo scioglie.')
K['archangel'] = k('fisico', {}, {'psichico': 1.1}, 6,
  ('g_opener', dict(x=.3), 'Picchiata alata'), ('Ali d’acciaio', 2, 2, 1.0, 'fisico', dict(evit=True, pierce=.3)), ('g_riposte', dict(x=.6), 'Vola via'),
  'Ricognitore', 'Picchia dall’alto e si sottrae: velocità prima di tutto.', 'Ali fragili, nessuna difesa mentale.')
K['emma-frost'] = k('psichico', {'fisico': .8, 'psichico': .7}, {'fuoco': 1.1}, -4,
  ('g_fortify', dict(r=.22, thr=.5), 'Forma di diamante'), ('Violazione mentale', 2, 2, .85, 'psichico', dict(evit=False, foe=[('st', 'sigillato', 2), ('en', -1)])), ('g_punish', dict(st='sigillato', dur=1, en=1), 'Intrusione'),
  'Barriera di diamante', 'Diamante contro i colpi fisici, mente contro i poteri: sigilla e soffoca.', 'Corpo di diamante: gli attacchi fisici rimbalzano; il calore no.')
K['jubilee'] = k('energia', {}, {'fisico': 1.15}, 2,
  ('g_dodge', dict(b=14), 'Acrobazie'), ('Fuochi d’artificio', 1, 3, .5, 'energia', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_riposte', dict(x=.5), 'Pioggia di scintille'),
  'Provocatrice', 'Schiva e stordisci con costo minimo: fai perdere tempo al nemico.', 'Piccola e fragile.')
K['bishop'] = k('energia', {'energia': .6}, {'magia': 1.1}, 0,
  ('g_battery', dict(n=1), 'Cecchino del futuro'), ('Assorbi e rilascia', 2, 2, 1.0, 'energia', dict(evit=False, self=[('shield', 10)])), ('g_aegis', dict(v=12), 'Campo assorbente'),
  'Tiratore a ricarica', 'Usa l’energia che assorbe: conserva Energia e rilascia con precisione.', 'Assorbe l’energia, nient’altro.')
K['havok'] = k('energia', {'energia': .7}, {'fisico': 1.1}, 0,
  ('g_rage', dict(k=.4, max=.25), 'Piastre cosmiche'), ('Esplosione cosmica', 2, 2, 1.1, 'energia', dict(evit=False, foe=[('st', 'esposto', 1)])), ('g_enrage', dict(dur=2), 'Perde il controllo'),
  'Cannone instabile', 'Danni che crescono con le ferite: lo scudo non c’è, la furia sì.', 'Emana energia, ma resta un corpo comune.')
K['sabretooth'] = k('fisico', {'fisico': .85}, {'magnetismo': 1.15}, 2,
  ('g_regen', dict(p=.03), 'Rigenerazione ferina'), ('Assalto ferino', 1, 3, .8, 'fisico', dict(evit=True, foe=[('st', 'esposto', 1)])), ('g_retaliate', dict(x=.5), 'Morso di ritorno'),
  'Belva', 'Rigenera, espone, morde: costo basso e uso ripetuto.', 'Artigli e rigenerazione, ma meno corazza del rivale.')
K['juggernaut'] = k('fisico', {'fisico': .75, 'psichico': .6}, {'magia': 1.25}, -10,
  ('g_chain', dict(x=.28), 'Inarrestabile'), ('Carica inarrestabile', 2, 2, 1.3, 'fisico', dict(evit=False, pierce=.5, foe=[('st', 'stordito', 1)])), ('g_brace', dict(st='stordito', dur=1), 'Muro di roccia'),
  'Tank da assalto', 'Tanti Assalti di fila e una carica che ignora la metà della Guardia: lento ma devastante.', 'Il mistero di Cyttorak lo protegge dalla mente ma non dalla magia.')
K['magik'] = k('magia', {'magia': .85}, {'tuono': 1.1}, 2,
  ('g_charge', dict(every=3, n=1), 'Passi di nebbia'), ('Spada d’anima', 2, 2, 1.1, 'magia', dict(evit=False, pierce=.4, foe=[('st', 'sigillato', 1)])), ('g_punish', dict(st='sigillato', dur=1, en=1), 'Dimensione di Limbo'),
  'Evocatrice', 'Passi tra le dimensioni: Spada d’anima ignora Guardia e sigilla.', 'Armatura mistica; il tuono è fuori portata.')
K['x-23'] = k('fisico', {'fisico': .9}, {'magnetismo': 1.1}, 2,
  ('g_hit', dict(st='esposto', dur=1), 'Artigli gemelli'), ('Colpo furtivo', 1, 3, .75, 'fisico', dict(evit=True, foe=[('st', 'esposto', 1)])), ('g_retaliate', dict(x=.4), 'Contrattacco'),
  'Assassina', 'Espone con il primo Assalto, punisce con il Colpo furtivo: stile aggressivo.', 'Scheletro rinforzato.')
K['domino'] = k('tecnologia', {}, {'magia': 1.15}, 0,
  ('g_opener', dict(x=.3), 'Fortuna'), ('Colpo fortunato', 1, 3, .7, 'tecnologia', dict(evit=True, foe=[('en', -1)])), ('g_riposte', dict(x=.4), 'Salto fortunato'),
  'Cecchina', 'Fortuna: apri con un colpo forte e continua con un fuoco di sbarramento.', 'Abilità senza poteri.')
K['cannonball'] = k('fisico', {'fisico': .85}, {'tuono': 1.1}, 4,
  ('g_chain', dict(x=.2), 'Missile umano'), ('Palla di cannone', 2, 2, 1.0, 'fisico', dict(evit=False, pierce=.3)), ('g_brace', dict(st='rallentato', dur=1), 'Scudo di forza'),
  'Carica', 'Gioca di slancio: più Assalti di fila, più danno; la Guardia lo protegge.', 'Corpo invulnerabile ma nessun controllo sulla magia.')
K['legion'] = k('psichico', {'psichico': .7}, {'fisico': 1.15}, -6,
  ('g_charge', dict(every=2, n=1), 'Personalità multiple'), ('Mente frammentata', 3, 1, 1.2, 'psichico', dict(evit=False, foe=[('st', 'sigillato', 2), ('st', 'indebolito', 2), ('en', -1)])), ('g_punish', dict(st='indebolito', dur=2, en=1), 'Caos mentale'),
  'Entità caotica', 'Ogni due round guadagna Energia: usa Mente frammentata per spegnere le risorse nemiche.', 'Mente enorme, corpo comune.')
