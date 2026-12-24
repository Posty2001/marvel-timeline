# G1.7 — costruzione dei kit e generazione del testo regolamentare (accurato, derivato dai parametri)
ST_N = {'stordito': 'Stordito', 'esposto': 'Esposto', 'rallentato': 'Rallentato', 'sigillato': 'Sigillato', 'furia': 'Furia', 'ardente': 'Ardente', 'indebolito': 'Indebolito'}
pc = lambda x: str(round(x * 100)) + '%'
PT = {
 'g_regen': lambda a: 'Recupera il %s dei PV massimi a inizio round (non se Esposto).' % pc(a['p']),
 'g_rage': lambda a: 'Più PV perde, più colpisce forte: fino a +%s ai danni.' % pc(a['max']),
 'g_chain': lambda a: 'Se nel round precedente ha attaccato (Assalto), +%s ai danni.' % pc(a['x']),
 'g_hunter': lambda a: '+%s ai danni contro chi ha meno del %s dei PV.' % (pc(a['x']), pc(a['thr'])),
 'g_opener': lambda a: 'Il primo attacco (Assalto o Speciale) di ogni duello infligge +%s.' % pc(a['x']),
 'g_leech': lambda a: 'Recupera il %s del danno inflitto come PV.' % pc(a['p']),
 'g_charge': lambda a: 'Ogni %d round ottiene +%d Energia.' % (a['every'], a['n']),
 'g_armor': lambda a: 'Inizia ogni duello con uno Scudo di %d (dura %d round).' % (a['sh'], a['life']),
 'g_fortify': lambda a: 'Subisce il %s di danni in meno finché ha più del %s dei PV.' % (pc(a['r']), pc(a['thr'])),
 'g_stand': lambda a: 'Sotto il %s dei PV (1×/duello): Scudo %d e si libera dagli stati.' % (pc(a['thr']), a['sh']),
 'g_immune': lambda a: 'Immune a: ' + ', '.join(ST_N[s] for s in a['list']) + '.',
 'g_guard': lambda a: 'La Guardia è più efficace (danni residui ×%s)%s.' % (str(a['gm']).replace('.', ','), (' e dà +%d Energia in più' % a['en']) if a.get('en') else ''),
 'g_pierce': lambda a: 'I suoi attacchi ignorano il %s della Guardia nemica.' % pc(a['p']),
 'g_dodge': lambda a: 'La Schivata vale +%d di velocità.' % a['b'],
 'g_battery': lambda a: 'Inizia il match con +%d Energia.' % a['n'],
 'g_hit': lambda a: 'Quando il suo Assalto colpisce, applica %s per %d round (1×/duello).' % (ST_N[a['st']], a['dur']),
 'g_ender': lambda a: '+%s ai danni contro bersagli sotto un effetto negativo.' % pc(a['x']),
}
CT = {
 'g_riposte': lambda a: 'Se evita un Assalto con la Schivata, il contrattacco è +%s più forte (1×/duello).' % pc(a['x']),
 'g_parry': lambda a: 'Se para un Assalto con la Guardia, restituisce il %s del danno (1×/duello).' % pc(a['x']),
 'g_ward': lambda a: 'Il primo Speciale nemico del duello infligge il %s del danno.' % pc(a['x']),
 'g_punish': lambda a: 'La prima volta che il nemico usa uno Speciale: il nemico subisce %s (%d round) e ottieni +%d Energia.' % (ST_N[a['st']], a['dur'], a['en']),
 'g_aegis': lambda a: 'La prima volta che il nemico usa uno Speciale, ottiene uno Scudo di %d.' % a['v'],
 'g_enrage': lambda a: 'La prima volta che subisce danno da uno Speciale, entra in Furia per %d round.' % a['dur'],
 'g_siphon': lambda a: 'La prima volta che il nemico usa uno Speciale: +%d Energia e cura il %s dei PV.' % (a['en'], pc(a['heal'])),
 'g_retaliate': lambda a: 'Il primo Assalto subìto in ogni duello viene restituito al %s.' % pc(a['x']),
 'g_brace': lambda a: 'Se para un Assalto con la Guardia, il nemico subisce %s per %d round (1×/duello).' % (ST_N[a['st']], a['dur']),
 'g_survive': lambda a: '1× per partita sopravvive a un colpo letale con 1 PV.',
}
def sdesc(n, cost, uses, dmg, tag, o):
    t = []
    if dmg > 0: t.append('Danno ×%s (%s), %s' % (str(dmg).replace('.', ','), tag, 'non schivabile' if not o.get('evit', True) else 'schivabile'))
    if o.get('pierce'): t.append('ignora il %s della Guardia' % pc(o['pierce']))
    if o.get('exec'): t.append('Esecuzione sotto il %s dei PV (×2,2, ignora ogni difesa)' % pc(o['exec']))
    for e in o.get('foe', []):
        if e[0] == 'st': t.append('il bersaglio è %s per %d round' % (ST_N[e[1]], e[2]))
        elif e[0] == 'en': t.append('il bersaglio %s %d Energia' % ('perde' if e[1] < 0 else 'guadagna', abs(e[1])))
        elif e[0] == 'sh0': t.append('spezza lo Scudo avversario')
    for e in o.get('self', []):
        if e[0] == 'shield': t.append('crea uno Scudo di %d' % e[1])
        elif e[0] == 'en': t.append('+%d Energia' % e[1])
        elif e[0] == 'heal': t.append('cura il %s dei PV massimi' % pc(e[1]))
        elif e[0] == 'cleanse': t.append('ti libera dagli stati')
        elif e[0] == 'st': t.append('entri in %s per %d round' % (ST_N[e[1]], e[2]))
    if o.get('drain'): t.append('si cura del %s del danno inflitto' % pc(o['drain']))
    s = '; '.join(t); return s[:1].upper() + s[1:] + '.'
def k(atk, res, vul, spd, P, S, C, role, strat, why, tags=()):
    pid, pa, pn = P; cid, ca, cn = C; sn, cost, uses, dmg, tag, so = S
    s = dict(n=sn, cost=cost, uses=uses, dmg=dmg, tag=tag, evit=so.get('evit', True), d=sdesc(sn, cost, uses, dmg, tag, so))
    for f in ('pierce', 'exec', 'drain'):
        if so.get(f): s[f] = so[f]
    if so.get('foe'): s['foe'] = [list(e) for e in so['foe']]
    if so.get('self'): s['self'] = [list(e) for e in so['self']]
    kit = dict(atk=atk, res=res, vul=vul, spdMod=spd, p=[pid, pn, PT[pid](pa)], pp=pa, s=s, c=[cid, cn, CT[cid](ca)], cp=ca, tags=list(tags) or [atk])
    return dict(kit=kit, dossier=dict(role=role, strat=strat, why=why))
