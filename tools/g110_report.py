#!/usr/bin/env python3
"""G1.10: genera G110_PILOTA.md e G110_MANCANTI.md dal registro (deterministico)."""
import json,collections
m=json.load(open('data/draft/portrait_map.json'))['voci']
P="spider-man-peter-parker hulk iron-man thor captain-america doctor-doom magneto doctor-strange thanos knull galactus deadpool".split()
SPEC="verticale 3:4, 480×640 px, WebP (JPEG di ripiego su Safari), ≤ 400 KB, busto/figura intera centrata, volto nel terzo superiore"
NOTE={'auto':'Ponte Atlante automatico: se nell’Atlante del dispositivo esiste già una copia privata di questa identità (Terra-616), viene mostrata senza duplicare l’asset.',
 'conferma':'Ponte Atlante SOLO dopo adozione esplicita: l’abbinamento passa per un alias editoriale.',
 'no':'Nessun ponte: non esiste un’identità Terra-616 sicura (solo versioni di altra continuità o variante). Serve un’immagine dedicata.'}
L=['# G1.10 — 12 carte pilota (stato REALE)','',
'Nessuna immagine autorizzata è presente nel repository: **le 12 carte pilota mostrano ancora il manichino con il nastro «Ritratto mancante»**. Questo documento elenca cosa manca esattamente. Specifica comune: '+SPEC+'.','',
'| # | Combattente (id) | Identità Atlante | Ponte | Cosa manca esattamente |','|---|---|---|---|---|']
for i,k in enumerate(P,1):
    v=m[k]; a=v['atlante_id'] or '—'
    mis={'auto':'ritratto privato sull’Atlante del tuo dispositivo, OPPURE import diretto','conferma':'adozione esplicita del ritratto Atlante di Peter Parker (Terra-616) OPPURE import diretto','no':'immagine dedicata di questa versione (Terra-616), da importare'}[v['ponte']]
    L.append(f"| {i} | {v['nome']} (`{k}`) | `{a}` | {v['ponte']} | {mis} |")
L+=['','## Come si completa il pilota','1. Aprire Draft tattico → «Ritratti N/120» → «Pilota (12)».','2. Importare le immagini autorizzate (file con nome = id o nome del combattente, oppure CSV/JSON con colonna `file`) e spuntare la dichiarazione di autorizzazione.','3. Controllare la coda di revisione (ritaglio/illuminazione), poi salvare. Le immagini restano private (IndexedDB), mai nel repository, ZIP, backup o sync.','','Le catture in `docs/arcade/g16/g110/` con ritratti sintetici etichettati «TEST» dimostrano solo la pipeline, NON sono ritratti reali.']
open('docs/arcade/g16/G110_PILOTA.md','w').write('\n'.join(L)+'\n')
# mancanti completo
c=collections.Counter(v['classe'] for v in m.values()); pc=collections.Counter(v['ponte'] for v in m.values())
M=['# G1.10 — Immagini mancanti (elenco esatto)','',f'Totale combattenti: {len(m)}. Immagini autorizzate disponibili: **0**. Ritratti mancanti: **{len(m)}/120**.','',
'Per classe: '+', '.join(f'{k} {n}' for k,n in sorted(c.items()))+'. Per ponte: '+', '.join(f'{k} {n}' for k,n in sorted(pc.items()))+'.','',
'| id | Nome | Identità Atlante | Ponte | Classe | Variante |','|---|---|---|---|---|---|']
for k,v in m.items(): M.append(f"| `{k}` | {v['nome']} | `{v['atlante_id'] or '—'}` | {v['ponte']} | {v['classe']} | {'sì' if v.get('variante') else ''} |")
open('docs/arcade/g16/G110_MANCANTI.md','w').write('\n'.join(M)+'\n')
