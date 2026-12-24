# G1.7 — kit individuali (parte A: Avengers e alleati). Struttura: k(atk,res,vul,spd, P, S, C, ruolo, strategia, motivo, tags)
# P=(id_meccanica, parametri, nome) · S=(nome, costo, usi, danno×Assalto, tipo, opzioni) · C=(id_meccanica, parametri, nome)
from g17.dsl import k
K = {}
K['black-widow'] = k('fisico', {}, {'cosmico': 1.15, 'tuono': 1.1}, 4,
  ('g_opener', dict(x=.35), 'Infiltrazione'), ('Morso della Vedova', 1, 2, .6, 'elettrico', dict(evit=False, foe=[('en', -1)])), ('g_riposte', dict(x=.5), 'Contromossa da spia'),
  'Infiltrata', 'Apri con l’attacco a sorpresa, poi prosciuga l’Energia nemica per negargli lo Speciale.', 'Addestrata ma senza poteri: fragile contro colpi cosmici e fulmini.')
K['hawkeye'] = k('fisico', {}, {'magia': 1.1}, 0,
  ('g_hit', dict(st='rallentato', dur=1), 'Freccia a rete'), ('Freccia esplosiva', 1, 2, .7, 'tecnologia', dict(evit=True, foe=[('st', 'esposto', 1)])), ('g_retaliate', dict(x=.35), 'Tiro di risposta'),
  'Tiratore', 'Rallenta con il primo Assalto, poi la freccia esplosiva espone il bersaglio: finisci con gli Assalti.', 'Mira infallibile ma nessuna difesa contro la magia.')
K['scarlet-witch'] = k('magia', {'magia': .8}, {'tecnologia': 1.1}, 0,
  ('g_hit', dict(st='sigillato', dur=1), 'Hex'), ('Realtà spezzata', 3, 1, 1.4, 'magia', dict(evit=False, pierce=.4, foe=[('st', 'sigillato', 2), ('en', -1)])), ('g_punish', dict(st='indebolito', dur=2, en=1), 'Caos di riflesso'),
  'Controllore del caos', 'Sigilla con il primo Assalto e riserva Realtà spezzata per chiudere il duello: non lasciare mai che il nemico usi lo Speciale.', 'Resiste alla magia caotica ma la tecnologia non è influenzata dalle sue Hex.')
K['vision'] = k('energia', {'fisico': .85, 'magia': .9}, {'tuono': 1.2}, 0,
  ('g_fortify', dict(r=.12, thr=.5), 'Densità variabile'), ('Raggio solare', 2, 2, 1.05, 'energia', dict(evit=False, foe=[('st', 'esposto', 2)])), ('g_aegis', dict(v=14), 'Fase intangibile'),
  'Muro che spara', 'Resisti con la densità variabile finché sei sopra la metà dei PV; il Raggio solare espone per il finale.', 'Corpo sintetico: ignora in parte colpi fisici e arcani, ma le scariche elettriche lo destabilizzano.')
K['captain-marvel'] = k('energia', {'energia': .75, 'cosmico': .9}, {'magia': 1.1}, 0,
  ('g_leech', dict(p=.2), 'Fotoni assorbiti'), ('Pugno fotonico', 2, 2, 1.2, 'energia', dict(evit=False, pierce=.3, foe=[('st', 'esposto', 2)])), ('g_ward', dict(x=.6), 'Barriera di fotoni'),
  'Avanguardia volante', 'Resta all’attacco: si cura con ogni colpo; usa il Pugno fotonico quando il bersaglio abbassa la Guardia.', 'Assorbe energia, ma la magia non è energia e la attraversa.')
K['black-panther'] = k('fisico', {'fisico': .9, 'magnetismo': .85}, {'magia': 1.1}, 2,
  ('g_guard', dict(gm=.85, en=0), 'Vibranio e riflessi'), ('Assalto di vibranio', 2, 2, .9, 'fisico', dict(evit=True, foe=[('st', 'rallentato', 2)])), ('g_parry', dict(x=.4), 'Parata di vibranio'),
  'Duellante tattico', 'Sfrutta la Guardia al vibranio e la parata per rimandare i colpi; l’Assalto di vibranio rallenta il bersaglio.', 'Il vibranio assorbe urti e magnetismo; non protegge dal soprannaturale.')
K['ant-man'] = k('fisico', {}, {'tuono': 1.1}, 3,
  ('g_dodge', dict(b=14), 'Scala di Pym'), ('Formiche in aiuto', 1, 3, .55, 'fisico', dict(evit=True, foe=[('st', 'rallentato', 1)])), ('g_riposte', dict(x=.6), 'Rimpicciolisce e punge'),
  'Schermidore', 'Schiva a ripetizione e contrattacca: lo Speciale economico rallenta e tiene il nemico in guardia.', 'Minuscolo, quasi impossibile da colpire, ma non regge i colpi pesanti.')
K['wasp'] = k('elettrico', {}, {'fisico': 1.1}, 6,
  ('g_dodge', dict(b=18), 'Volo da insetto'), ('Pungiglione bioelettrico', 1, 3, .6, 'elettrico', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_riposte', dict(x=.5), 'Sciame di sorpresa'),
  'Sprinter', 'Velocità e Stordimenti brevi: schiva, colpisci, schiva; non farti prendere in mischia.', 'Piccola e velocissima, ma una sola botta fisica la mette in ginocchio.')
K['falcon'] = k('fisico', {}, {'tecnologia': 1.1}, 3,
  ('g_opener', dict(x=.3), 'Picchiata'), ('Redwing in ricognizione', 1, 2, .5, 'fisico', dict(evit=True, foe=[('st', 'esposto', 2)])), ('g_riposte', dict(x=.4), 'Virata'),
  'Ricognitore', 'Picchiata iniziale e Redwing per esporre: prepara i colpi dei compagni.', 'Equipaggiamento e mobilità, ma nessuna difesa dai droni e dai gadget.')
K['war-machine'] = k('tecnologia', {'fisico': .9}, {'magnetismo': 1.15}, 0,
  ('g_armor', dict(sh=14, life=2), 'Corazza Mark II'), ('Salva di missili', 2, 2, 1.0, 'tecnologia', dict(evit=False, foe=[('st', 'esposto', 1)])), ('g_aegis', dict(v=10), 'Sistemi di bordo'),
  'Artigliere', 'Parti con uno Scudo da 14: salva di missili al primo Speciale, poi mantieni la pressione.', 'Corazza militare contro il fisico; il magnetismo la afferra e la rivolta.')
K['she-hulk'] = k('fisico', {'fisico': .85}, {'magia': 1.15}, 0,
  ('g_rage', dict(k=.5, max=.3), 'Furia controllata'), ('Colpo da tribunale', 2, 1, 1.25, 'fisico', dict(evit=False, pierce=.4, foe=[('st', 'stordito', 1)])), ('g_enrage', dict(dur=2), 'Perde la pazienza'),
  'Bruiser', 'Più resta in piedi e più colpisce: la furia cresce con le ferite, ma resta lucida.', 'Pelle durissima; nulla contro la magia.')
K['luke-cage'] = k('fisico', {'fisico': .75, 'elettrico': .9}, {'magia': 1.15}, -4,
  ('g_fortify', dict(r=.2, thr=.4), 'Pelle indistruttibile'), ('Pugno di Harlem', 2, 2, 1.0, 'fisico', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_retaliate', dict(x=.5), 'Non si piega'),
  'Muro', 'Resisti finché hai più del 40% dei PV e restituisci il primo colpo: lento, ma quasi inamovibile.', 'Pelle impenetrabile; la magia non si ferma contro i muscoli.')
K['iron-fist'] = k('energia', {}, {'tecnologia': 1.1}, 3,
  ('g_hit', dict(st='esposto', dur=1), 'Pugno del Drago'), ('Chi concentrato', 2, 2, 1.0, 'energia', dict(evit=True, pierce=.5, foe=[('st', 'esposto', 2)])), ('g_parry', dict(x=.5), 'Parata di Kun-Lun'),
  'Duellante di chi', 'Esponi con il primo colpo e infila il pugno ignorando metà Guardia: premia i tempi.', 'Il chi supera la forza bruta; i gadget lo aggirano.')
K['daredevil'] = k('fisico', {}, {'sonico': 1.2}, 2,
  ('g_dodge', dict(b=12), 'Senso radar'), ('Doppio bastone', 1, 3, .65, 'fisico', dict(evit=True, foe=[('en', -1)])), ('g_riposte', dict(x=.6), 'Contrattacco al buio'),
  'Contrattaccante', 'Schiva e contrattacca; lo Speciale economico toglie Energia: sfianca senza rischiare.', 'Il radar lo avvisa di tutto tranne dei rumori assordanti.')
K['ms-marvel-kamala-khan'] = k('energia', {}, {'tuono': 1.1}, 0,
  ('g_battery', dict(n=1), 'Embiggen pronto'), ('Pugno gigante', 2, 2, 1.05, 'fisico', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_riposte', dict(x=.5), 'Si ritrae e risponde'),
  'Poliedrica', 'Parti con più Energia: apri subito con il Pugno gigante e poi schiva per riprendere fiato.', 'Elasticità contro urti secchi; il tuono la scuote.')
K['quicksilver'] = k('fisico', {}, {'elettrico': 1.15, 'fisico': 1.1}, 10,
  ('g_dodge', dict(b=22), 'Velocità supersonica'), ('Raffica', 1, 3, .5, 'fisico', dict(evit=True, foe=[('st', 'rallentato', 1)])), ('g_riposte', dict(x=.8), 'Scia'),
  'Sprinter puro', 'Nessuno lo prende se schiva: costruisci il vantaggio con Raffiche e riposte.', 'Veloce ma fragile: una botta lo spezza.')
K['hercules'] = k('fisico', {'fisico': .8}, {'magia': 1.1}, 0,
  ('g_chain', dict(x=.2), 'Lottatore olimpico'), ('Colpo del semidio', 2, 2, 1.2, 'fisico', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_punish', dict(st='esposto', dur=1, en=1), 'Sfida accettata'),
  'Picchiatore', 'Attacca ogni round: il bonus si accumula fino al colpo del semidio.', 'Divino, ma l’arte magica non è una questione di muscoli.')
K['rune-king-thor'] = k('tuono', {'fisico': .8, 'magia': .85, 'tuono': .75}, {'cosmico': 1.15}, -6,
  ('g_rage', dict(k=.6, max=.35), 'Lama del Re delle Rune'), ('Ascia del Re delle Rune', 3, 1, 1.6, 'tuono', dict(evit=False, pierce=.5, foe=[('st', 'sigillato', 2), ('st', 'esposto', 2)])), ('g_enrage', dict(dur=2), 'Giuramento del Re'),
  'Titano della guerra', 'Vale un reclutamento enorme: sopravvivi ai primi round, poi la furia e l’Ascia decidono.', 'Scudi di rune, ma il vuoto cosmico lo trapassa.')
K['winter-soldier'] = k('fisico', {'fisico': .9}, {'magia': 1.1}, 0,
  ('g_pierce', dict(p=.2), 'Braccio di metallo'), ('Raffica tattica', 2, 2, .9, 'tecnologia', dict(evit=False, pierce=.3, foe=[('st', 'esposto', 1)])), ('g_retaliate', dict(x=.4), 'Riflesso condizionato'),
  'Assassino', 'Il braccio ignora parte della Guardia: perfetto contro chi si copre troppo.', 'Condizionamento e metallo; nessuna difesa dal soprannaturale.')
K['captain-britain'] = k('magia', {'magia': .85}, {'tecnologia': 1.1}, 0,
  ('g_guard', dict(gm=.9, en=1), 'Amuleto del Destino'), ('Lancia del campione', 2, 2, 1.0, 'magia', dict(evit=False, self=[('shield', 10)])), ('g_aegis', dict(v=12), 'Egida di Excalibur'),
  'Campione', 'Alterna Guardia e Speciali: l’Energia in più della Guardia alimenta la Lancia.', 'Il mantello magico respinge la magia; i colpi tecnologici passano.')
K['punisher'] = k('tecnologia', {}, {'magia': 1.1, 'cosmico': 1.1}, 0,
  ('g_hunter', dict(x=.3, thr=.5), 'Chi non lascia scampo'), ('Arsenale', 1, 2, .8, 'tecnologia', dict(evit=False, foe=[('st', 'esposto', 1)])), ('g_retaliate', dict(x=.3), 'Fuoco di risposta'),
  'Esecutore', 'Fai scendere il bersaglio sotto il 50% e poi non lasciare scampo: il bonus raddoppia l’esito.', 'Solo armi e metodo: nessuna difesa da magia o cosmo.')
K['mr-fantastic'] = k('fisico', {'fisico': .8}, {'elettrico': 1.15}, 0,
  ('g_battery', dict(n=1), 'Mente brillante'), ('Rete elastica', 2, 2, .8, 'fisico', dict(evit=False, foe=[('st', 'rallentato', 2), ('en', -1)])), ('g_riposte', dict(x=.5), 'Si piega e rimbalza'),
  'Ingegnere del campo', 'Parte con un’Energia in più: usa la rete per rallentare e prosciugare, poi vinci ai punti.', 'Il corpo elastico assorbe gli urti ma conduce l’elettricità.')
K['invisible-woman'] = k('energia', {'energia': .8}, {'psichico': 1.15}, 0,
  ('g_armor', dict(sh=16, life=2), 'Campo di forza'), ('Esplosione di campo', 2, 2, .9, 'energia', dict(evit=False, self=[('shield', 12)], foe=[('st', 'esposto', 1)])), ('g_aegis', dict(v=14), 'Muro invisibile'),
  'Scudo della squadra', 'Prepara scudi, usa l’esplosione e riparti: lo Scudo diventa danno.', 'Il campo ferma tutto tranne chi attacca la mente.')
K['human-torch'] = k('fuoco', {'fuoco': .6}, {'gelo': 1.4}, 4,
  ('g_hit', dict(st='ardente', dur=2), 'Fiamma!'), ('Nova', 3, 1, 1.35, 'fuoco', dict(evit=False, foe=[('st', 'ardente', 3)])), ('g_punish', dict(st='ardente', dur=2, en=1), 'Fiamma in risposta'),
  'Fiammata', 'Appicca fuoco con l’Assalto e finisci con la Nova: l’Ardente erode i PV senza difese.', 'Immune al fuoco ma il gelo spegne le sue fiamme.')
K['the-thing'] = k('fisico', {'fisico': .75, 'fuoco': .8}, {'psichico': 1.15, 'magia': 1.1}, -6,
  ('g_fortify', dict(r=.18, thr=.45), 'Pelle di roccia'), ('E’ tempo di botte!', 2, 2, 1.15, 'fisico', dict(evit=False, foe=[('st', 'stordito', 1)])), ('g_retaliate', dict(x=.5), 'Non cade'),
  'Muro che picchia', 'Incassa e restituisce: resta sopra il 45% e il danno subito cala; poi lo Stordimento rovescia il duello.', 'Roccia indistruttibile; la mente e la magia gli sfuggono.')
