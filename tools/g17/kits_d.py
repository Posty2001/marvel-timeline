# G1.7 — kit individuali (parte D: Cosmici, mistici e altri)
from g17.dsl import k
K = {}
K['loki'] = k('magia', {'magia': .85}, {'tuono': 1.2}, 0,
  ('g_ender', dict(x=.3), 'Dio dell’inganno'), ('Illusione speculare', 2, 2, .7, 'magia', dict(evit=False, foe=[('st', 'indebolito', 2), ('st', 'sigillato', 1)])), ('g_punish', dict(st='esposto', dur=1, en=1), 'Trappola'),
  'Ingannatore', 'Indebolisce, poi sfrutta i punti deboli: punisce chi usa Speciali.', 'Maestro di illusioni, ma il martello del fratello lo raggiunge.')
K['hela'] = k('abisso', {'fisico': .8, 'magia': .85}, {'tuono': 1.15}, 0,
  ('g_stand', dict(thr=.4, sh=22), 'Regina dei morti'), ('Lama necrotica', 3, 1, 1.4, 'abisso', dict(evit=False, pierce=.4, foe=[('st', 'esposto', 2), ('st', 'indebolito', 2)])), ('g_punish', dict(st='sigillato', dur=1, en=1), 'Mietitrice'),
  'Sovrana della morte', 'Costosa e potentissima: il suo segreto è usare la Lama dopo aver intaccato le difese.', 'Dea della morte; il tuono di Asgard la contrasta.')
K['ultron'] = k('tecnologia', {'tecnologia': .8, 'fisico': .9}, {'elettrico': 1.15, 'magnetismo': 1.1}, 0,
  ('g_stand', dict(thr=.4, sh=20), 'Backup di rete'), ('Raggio di Ultron', 2, 2, 1.1, 'tecnologia', dict(evit=False, foe=[('st', 'sigillato', 2)])), ('g_aegis', dict(v=14), 'Sistema adattivo'),
  'Costrutto', 'Protezione automatica: il Raggio sigilla gli Speciali nemici.', 'Meccanica e magnetismo non vanno d’accordo.')
K['silver-surfer'] = k('cosmico', {'cosmico': .7, 'fisico': .85}, {'magia': 1.1}, 6,
  ('g_dodge', dict(b=16), 'Cavalcata cosmica'), ('Potere cosmico', 3, 1, 1.35, 'cosmico', dict(evit=False, pierce=.4, foe=[('st', 'esposto', 2)])), ('g_riposte', dict(x=.7), 'Virata cosmica'),
  'Araldo', 'Veloce e potente: schiva e usa il Potere cosmico al momento giusto.', 'Il potere cosmico non protegge dalla magia terrena.')
K['adam-warlock'] = k('cosmico', {'cosmico': .75}, {'abisso': 1.15}, 0,
  ('g_stand', dict(thr=.4, sh=22), 'Gemma dell’anima'), ('Potere dell’Anima', 2, 2, 1.1, 'cosmico', dict(evit=False, self=[('heal', .1)], foe=[('st', 'indebolito', 2)])), ('g_siphon', dict(en=1, heal=.05), 'Assorbe l’anima'),
  'Custode', 'Cura e protegge: sotto il 40% dei PV, scudo e ripresa.', 'Cosmico contro cosmico; l’Abisso gli è ostile.')
K['star-lord'] = k('energia', {}, {'cosmico': 1.1}, 2,
  ('g_battery', dict(n=1), 'Leader improvvisato'), ('Doppia pistola', 1, 3, .7, 'energia', dict(evit=True, foe=[('st', 'esposto', 1)])), ('g_riposte', dict(x=.5), 'Salto di abilità'),
  'Capitano di ventura', 'Più Energia a inizio partita: apri con tre colpi rapidi.', 'Solo pistole e riflessi.')
K['gamora'] = k('fisico', {}, {'magia': 1.1}, 4,
  ('g_pierce', dict(p=.2), 'Lama di Godslayer'), ('Colpo dell’assassina', 2, 2, 1.0, 'fisico', dict(evit=True, pierce=.4, foe=[('st', 'esposto', 1)])), ('g_riposte', dict(x=.6), 'Contrattacco mortale'),
  'Assassina', 'La lama ignora parte della Guardia: ideale contro chi si copre.', 'Allenata ma senza difese magiche.')
K['rocket-raccoon'] = k('tecnologia', {}, {'fisico': 1.15}, 2,
  ('g_opener', dict(x=.3), 'Mente strategica'), ('Cannone di Rocket', 1, 3, .8, 'tecnologia', dict(evit=False, foe=[('st', 'esposto', 1)])), ('g_aegis', dict(v=10), 'Gadget'),
  'Ingegnere', 'Parti con un colpo forte e sfrutta i gadget: costi bassi e danni continui.', 'Piccolo e fragile.')
K['groot'] = k('fisico', {'fisico': .8, 'tuono': 1.0}, {'fuoco': 1.4}, -12,
  ('g_regen', dict(p=.045), 'Rigenerazione vegetale'), ('Gabbia di rami', 2, 2, .9, 'fisico', dict(evit=False, foe=[('st', 'rallentato', 2), ('st', 'stordito', 1)])), ('g_retaliate', dict(x=.5), 'Radici'),
  'Muro vivente', 'Lentissimo ma si rigenera ogni round: la gabbia lo protegge dai ritmi veloci.', 'Il fuoco lo divora.')
K['drax'] = k('fisico', {'fisico': .85}, {'magia': 1.1}, -4,
  ('g_rage', dict(k=.5, max=.3), 'Furia del Distruttore'), ('Colpo del Distruttore', 2, 2, 1.2, 'fisico', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_enrage', dict(dur=2), 'Vendetta'),
  'Bruiser', 'Più colpi incassa più colpisce: attacca senza esitare.', 'Forza bruta senza difese mistiche.')
K['nebula'] = k('tecnologia', {}, {'magnetismo': 1.15}, 0,
  ('g_hit', dict(st='esposto', dur=1), 'Armi cibernetiche'), ('Esecuzione', 2, 2, .9, 'tecnologia', dict(evit=True, pierce=.3, foe=[('st', 'indebolito', 2)])), ('g_retaliate', dict(x=.4), 'Vendetta'),
  'Assassina cibernetica', 'Espone con l’Assalto e chiude con l’Esecuzione: efficiente ma fragile.', 'Impianti sensibili ai campi magnetici.')
K['mantis'] = k('psichico', {}, {'fisico': 1.15}, 2,
  ('g_hit', dict(st='indebolito', dur=1), 'Empatia'), ('Sonno empatico', 2, 2, .6, 'psichico', dict(evit=False, foe=[('st', 'stordito', 2), ('en', -1)])), ('g_punish', dict(st='stordito', dur=1, en=1), 'Contatto'),
  'Controllore empatico', 'Indebolisce e stordisce: non fa danni, dà vantaggi.', 'Corpo fragile.')
K['shang-chi'] = k('fisico', {}, {'magia': 1.1}, 4,
  ('g_chain', dict(x=.22), 'Dieci anelli'), ('Pugno dei dieci anelli', 2, 2, 1.0, 'energia', dict(evit=True, pierce=.4, foe=[('st', 'rallentato', 1)])), ('g_parry', dict(x=.5), 'Kung fu'),
  'Maestro marziale', 'Serie di Assalti e parate: ritmo e disciplina.', 'Nessuna difesa dal soprannaturale.')
K['moon-knight'] = k('fisico', {}, {'psichico': 1.15}, 0,
  ('g_rage', dict(k=.45, max=.25), 'Avatar della luna'), ('Mezzaluna', 1, 3, .75, 'fisico', dict(evit=True, foe=[('st', 'esposto', 1)])), ('g_enrage', dict(dur=2), 'Personalità multiple'),
  'Combattente instabile', 'Meno PV ha, più è pericoloso: più sopravvive, più morde.', 'Mente frammentata.')
K['ghost-rider'] = k('fuoco', {'fuoco': .5, 'abisso': .8}, {'magia': 1.1}, 0,
  ('g_hit', dict(st='ardente', dur=2), 'Fuoco infernale'), ('Sguardo di penitenza', 3, 1, 1.4, 'fuoco', dict(evit=False, foe=[('st', 'ardente', 3), ('st', 'esposto', 2)])), ('g_punish', dict(st='ardente', dur=2, en=1), 'Catena infuocata'),
  'Dominatore del fuoco', 'Infiamma e finisce con lo Sguardo: un solo uso, ma devastante.', 'Il fuoco infernale non teme l’Abisso; la magia lo ferma.')
K['namor'] = k('fisico', {'fisico': .85, 'gelo': .9}, {'fuoco': 1.2}, 2,
  ('g_chain', dict(x=.2), 'Marea'), ('Tridente di Neptune', 2, 2, 1.1, 'fisico', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_riposte', dict(x=.5), 'Onda di riflusso'),
  'Principe del mare', 'Assalti in serie come un’onda: l’acqua protegge dal gelo ma il fuoco lo asciuga.', 'Il fuoco asciuga il regno.')
K['sentry'] = k('energia', {'energia': .7, 'fisico': .85}, {'abisso': 1.3}, 0,
  ('g_stand', dict(thr=.35, sh=24), 'Potere di mille soli'), ('Esplosione solare', 3, 1, 1.5, 'energia', dict(evit=False, pierce=.5, foe=[('st', 'esposto', 2)])), ('g_enrage', dict(dur=2), 'Il Vuoto'),
  'Titano instabile', 'Potente ma con un lato oscuro: sotto il 35% ha uno Scudo; il Vuoto lo fa entrare in Furia.', 'Il Vuoto è il suo punto debole.')
K['zarathos'] = k('abisso', {'fuoco': .6, 'abisso': .75}, {'magia': 1.15}, 0,
  ('g_leech', dict(p=.25), 'Divora anime'), ('Sguardo dell’anima', 3, 1, 1.4, 'abisso', dict(evit=False, drain=.5, foe=[('st', 'sigillato', 2), ('st', 'ardente', 2)])), ('g_survive', {}, 'Spirito eterno'),
  'Tormentatore', 'Si nutre del dolore: ogni colpo cura; una volta può sopravvivere alla morte.', 'Il demone teme solo la magia vera.')
K['nova-richard-rider'] = k('cosmico', {'cosmico': .85}, {'magia': 1.1}, 4,
  ('g_battery', dict(n=1), 'Nova Force'), ('Raggio della Forza', 2, 2, 1.0, 'cosmico', dict(evit=False, foe=[('st', 'esposto', 1)])), ('g_aegis', dict(v=12), 'Casco di Nova'),
  'Ricognitore cosmico', 'Energia al via e velocità: apri con il Raggio e colpisci per primo.', 'Poteri cosmici ma nessuna difesa dal mistico.')
K['beta-ray-bill'] = k('tuono', {'tuono': .8}, {'abisso': 1.1}, 0,
  ('g_chain', dict(x=.22), 'Martello Stormbreaker'), ('Tuono di Bill', 2, 2, 1.1, 'tuono', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_aegis', dict(v=12), 'Armatura Korbinita'),
  'Guerriero', 'Serie di Assalti con lo Stormbreaker: l’armatura cosmica regge i primi scambi.', 'Il tuono lo protegge dal tuono.')
K['black-bolt'] = k('sonico', {'sonico': .7}, {'psichico': 1.2}, 0,
  ('g_battery', dict(n=1), 'Silenzio'), ('Voce devastante', 3, 1, 1.5, 'sonico', dict(evit=False, pierce=.6, foe=[('st', 'stordito', 2)])), ('g_aegis', dict(v=12), 'Barriera di silenzio'),
  'Cannone sonoro', 'Mantiene il silenzio: un solo grido che spezza ogni difesa.', 'Mente indifesa: il silenzio non lo protegge dalla telepatia.')
K['ronan-the-accuser'] = k('cosmico', {'cosmico': .85, 'fisico': .9}, {'magia': 1.1}, 0,
  ('g_fortify', dict(r=.14, thr=.5), 'Armatura Kree'), ('Martello cosmico', 2, 2, 1.15, 'cosmico', dict(evit=False, foe=[('st', 'esposto', 2)])), ('g_retaliate', dict(x=.5), 'Giudizio'),
  'Giudice implacabile', 'Corazza sopra la metà dei PV; Martello e Giudizio fanno il resto.', 'Il martello è potente, la mente no.')
K['annihilus'] = k('cosmico', {'cosmico': .8, 'fisico': .85}, {'magia': 1.1}, 2,
  ('g_leech', dict(p=.15), 'Bacchetta cosmica'), ('Ondata annichilatrice', 2, 2, 1.1, 'cosmico', dict(evit=False, drain=.3, foe=[('st', 'indebolito', 2)])), ('g_retaliate', dict(x=.5), 'Sciame'),
  'Predatore cosmico', 'Si nutre del danno: la durata gioca a suo favore.', 'Fisico enorme, difese magiche nulle.')
K['gladiator-kallark'] = k('energia', {'energia': .75, 'fisico': .85}, {'magia': 1.1}, 4,
  ('g_chain', dict(x=.25), 'Guardia imperiale'), ('Raggio imperiale', 2, 2, 1.2, 'energia', dict(evit=False, pierce=.3)), ('g_parry', dict(x=.5), 'Parata imperiale'),
  'Soldato di élite', 'Assalti in serie e parata: dominio fisico controllato.', 'Il suo punto debole è la magia.')
K['hyperion'] = k('energia', {'energia': .75}, {'abisso': 1.2}, 4,
  ('g_fortify', dict(r=.12, thr=.5), 'Corpo invulnerabile'), ('Visione calorica', 2, 2, 1.1, 'energia', dict(evit=False, foe=[('st', 'ardente', 2)])), ('g_retaliate', dict(x=.4), 'Pugno d’acciaio'),
  'Titano alato', 'Si muove veloce e punisce con la visione calorica.', 'Estraneo alla magia oscura.')
K['odin'] = k('cosmico', {'cosmico': .75, 'tuono': .8, 'magia': .8}, {'abisso': 1.15}, -6,
  ('g_stand', dict(thr=.4, sh=28), 'Odinforza'), ('Colpo del Padre di Tutto', 3, 1, 1.5, 'cosmico', dict(evit=False, pierce=.5, foe=[('st', 'sigillato', 2), ('st', 'esposto', 2)])), ('g_survive', {}, 'Sonno di Odino'),
  'Sovrano', 'Costosissimo ma immenso: protezione sotto il 40% e una vita extra.', 'Sovrano di Asgard; i poteri oscuri sono la sua ombra.')
K['doctor-voodoo'] = k('magia', {'magia': .8}, {'tecnologia': 1.1}, 0,
  ('g_armor', dict(sh=14, life=2), 'Loa protettivi'), ('Maledizione dei Loa', 2, 2, .9, 'magia', dict(evit=False, foe=[('st', 'sigillato', 2), ('st', 'indebolito', 2)])), ('g_ward', dict(x=.6), 'Scudo dei Loa'),
  'Stregone difensivo', 'Parti con uno Scudo e tarpa lo Speciale nemico.', 'La magia vudù non copre la tecnologia.')
K['dormammu'] = k('magia', {'magia': .7, 'fuoco': .8}, {'tuono': 1.1}, -6,
  ('g_stand', dict(thr=.4, sh=24), 'Dimensione Oscura'), ('Oscurità infinita', 3, 1, 1.5, 'magia', dict(evit=False, pierce=.4, foe=[('st', 'sigillato', 2), ('st', 'ardente', 3)])), ('g_punish', dict(st='sigillato', dur=1, en=1), 'Trattativa'),
  'Signore dell’Oscurità', 'Prepara l’Oscurità infinita: protegge se stesso e sigilla il nemico.', 'Dormammu è eterno, ma l’Asgard lo fa tremare.')
K['baron-mordo'] = k('magia', {'magia': .85}, {'fisico': 1.1}, 0,
  ('g_hit', dict(st='sigillato', dur=1), 'Rune di Mordo'), ('Catene mistiche', 2, 2, .8, 'magia', dict(evit=False, foe=[('st', 'rallentato', 2), ('st', 'sigillato', 1)])), ('g_ward', dict(x=.6), 'Scudo di rune'),
  'Controllore mistico', 'Sigilla il nemico fin dal primo colpo: lo Speciale avversario si indebolisce.', 'Resistente alla magia ma debole al fisico.')
K['mephisto'] = k('abisso', {'abisso': .75, 'magia': .85}, {'tuono': 1.1}, 0,
  ('g_ender', dict(x=.3), 'Patto'), ('Contratto infernale', 3, 1, 1.2, 'abisso', dict(evit=False, foe=[('st', 'indebolito', 3), ('st', 'ardente', 3), ('en', -2)])), ('g_punish', dict(st='esposto', dur=2, en=1), 'Clausola'),
  'Tentatore', 'Colpisce chi ha stati negativi e li moltiplica: costa molto ma sfianca.', 'Il suo potere è l’inganno; l’onestà e il tuono lo contrastano.')
K['enchantress'] = k('magia', {'magia': .85}, {'fisico': 1.1}, 0,
  ('g_hit', dict(st='indebolito', dur=2), 'Incanto'), ('Ammaliamento', 2, 2, .7, 'magia', dict(evit=False, foe=[('st', 'sigillato', 2), ('st', 'indebolito', 2)])), ('g_punish', dict(st='indebolito', dur=2, en=1), 'Bacio avvelenato'),
  'Incantatrice', 'Danneggia poco ma tarpa molto: usa gli stati per vincere ai punti.', 'Fisicamente fragile.')
K['kang-the-conqueror'] = k('tecnologia', {'tecnologia': .85}, {'magia': 1.1}, 0,
  ('g_charge', dict(every=2, n=1), 'Tecnologia del tempo'), ('Raggio temporale', 2, 2, 1.0, 'tecnologia', dict(evit=False, foe=[('st', 'rallentato', 2), ('en', -1)])), ('g_aegis', dict(v=14), 'Campo temporale'),
  'Stratega temporale', 'Ogni due round guadagna Energia: gioca d’anticipo con il Raggio.', 'Il tempo non lo difende dalla magia.')
K['red-skull'] = k('tecnologia', {}, {'fisico': 1.15}, -2,
  ('g_ender', dict(x=.25), 'Piano nazista'), ('Cubo cosmico', 1, 2, .8, 'cosmico', dict(evit=False, foe=[('st', 'esposto', 2)])), ('g_retaliate', dict(x=.3), 'Contromisura'),
  'Manipolatore', 'Sfrutta gli stati negativi: costa poco ma esige disciplina.', 'Senza poteri veri.')
K['surtur'] = k('fuoco', {'fuoco': .4, 'fisico': .85}, {'gelo': 1.4}, -12,
  ('g_hit', dict(st='ardente', dur=3), 'Fuoco di Muspelheim'), ('Spada dell’apocalisse', 3, 1, 1.6, 'fuoco', dict(evit=False, pierce=.4, foe=[('st', 'ardente', 3), ('st', 'esposto', 2)])), ('g_retaliate', dict(x=.5), 'Furia di Surtur'),
  'Gigante del fuoco', 'Lentissimo ma devastante: l’Ardente erode e la Spada chiude.', 'Il gelo lo spegne.')
K['abomination'] = k('fisico', {'fisico': .8, 'veleno': .6}, {'magia': 1.15, 'gelo': 1.1}, -6,
  ('g_regen', dict(p=.035), 'Gamma instabile'), ('Colpo del mostro', 2, 2, 1.15, 'fisico', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_enrage', dict(dur=2), 'Rabbia gamma'),
  'Mostro', 'Si rigenera; entra in Furia quando subisce uno Speciale.', 'Mostro senza difese mistiche.')
K['gorr-the-god-butcher'] = k('abisso', {'abisso': .8}, {'tuono': 1.2}, 0,
  ('g_hunter', dict(x=.3, thr=.5), 'Macellaio degli dei'), ('Necrospada', 3, 1, 1.45, 'abisso', dict(evit=False, pierce=.4, foe=[('st', 'esposto', 2), ('st', 'indebolito', 2)])), ('g_punish', dict(st='esposto', dur=2, en=1), 'Sete di vendetta'),
  'Cacciatore di divinità', 'Premia chi porta il nemico sotto la metà: la Necrospada finisce.', 'Il tuono degli dei lo ferisce.')
K['ikaris'] = k('energia', {'energia': .8}, {'psichico': 1.1}, 4,
  ('g_opener', dict(x=.3), 'Raggio ottico'), ('Pugno dell’Eterno', 2, 2, 1.1, 'energia', dict(evit=False, foe=[('st', 'esposto', 1)])), ('g_riposte', dict(x=.6), 'Volo'),
  'Avanguardia volante', 'Apri con il raggio e picchia dall’alto: ritmo e mobilità.', 'Corpo fragile alla mente.')
