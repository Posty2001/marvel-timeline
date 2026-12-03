#!/usr/bin/env python3
"""M0 — test di integrazione nel browser (Chromium emulato) su profili SINTETICI in contesti isolati: nessun dato reale, nessun ripristino su dati dell'utente.
Verifica: migrazione tecnica senza XP; anti-riaccredito; esportazione completa; importazione a dispositivo nuovo; protezione dei registri; file vecchi; file non validi."""
import os, sys, json, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL, ORDER, P
from playwright.sync_api import sync_playwright

ok = bad = 0
def chk(name, cond, extra=''):
    global ok, bad
    if cond: ok += 1; print('PASS', name)
    else: bad += 1; print('FAIL', name, extra)

RTD = ['015','016','041','051','084','089','095','097','099','102','108','112','117','121','123','125']
K = dict(bank=P+'missioni-xp-bonus', rtd=P+'road-to-doomsday', v2=P+'missioni-v2', atl='tva-atlante-v2', tes=P+'tessera-v2', quiz='tvaquiz-lab-v1', fav=P+'favorites', watched=P+'watched')
def bank(n):
    l = []
    for i in range(n): l.append('2026-W%02d-%s-%d' % (i % 52 + 1, ['settimanale', 'tematica-azione', 'saga-1A'][i % 3], i))
    return {'totale': 7777, 'ricompensate': l}
ATL = {'v':1,'fav':{'id-a':1,'id-b':2},'col':{'c1':{'n':'Mie','ids':['id-a'],'ts':1}},'esp':{'id-a':{'ts':1,'t':'p'}},'ric':{'dossier:id-a':{'xp':2,'ts':1,'d':'2026-11-01'}},'xp':{'2026-11-01':2},'badge':{},'hub':{},'uni':{},'rel':{}}
TES = {'v':1,'vetrina':[{'t':'badge','id':'a-b'},None,None,None,None,None],'titolo':{'modo':'personale','testo':'Agente Prova'},'sbloccati':{'yggdrasil':'2026-11-01'},'ts':1700000000000}
QZ = {'v':1,'seen':{'q1':{'l':5}},'wrong':{'q9':{'l':5}},'unlocked':{'t1':5},'stats':{'games':4},'campaign':{'levels':{'L1':{'stars':2}},'bosses':{}},'missions':{'wins':2},'game':{'qs':[1,2]}}

def seed_script(items):
    return "if(!localStorage.getItem('__seeded')){" + ''.join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))) for k, v in items.items()) + "localStorage.setItem('__seeded','1');}"

def ctx(b, items):
    c = b.new_context(accept_downloads=True); c.add_init_script(seed_script(items)); p = c.new_page(); p.on('dialog', lambda d: d.accept()); return c, p

def boot(p):
    p.goto(URL); p.wait_for_function("window.tvaM0 && document.readyState==='complete'", timeout=20000); p.wait_for_timeout(1200)

def ls(p, k):
    return p.evaluate("k=>localStorage.getItem(k)", k)
def lj(p, k):
    v = ls(p, k); return json.loads(v) if v else None

with sync_playwright() as pw:
    b = pw.chromium.launch()
    # 1) migrazione tecnica: nessun XP, banco classico invariato, RTD derivata e protetta
    base = {K['bank']: bank(210), K['rtd']: {'completata': True, 'data': '2026-11-10'}, K['watched']: {i: True for i in ORDER[:5]}}
    c, p = ctx(b, base); boot(p)
    v2 = lj(p, K['v2']); cl = lj(p, K['bank'])
    chk('1a migrazione: registro v2 creato con tutte le 210 chiavi classiche + RTD derivata', v2 and len(v2['ric']) == 211 and v2['ric']['road-to-doomsday-v1']['src'] == 'derived', str(len(v2['ric']) if v2 else None))
    chk('1b nessun XP creato dalla migrazione; totale classico invariato (7777); elenco classico non troncato (210, nessun limite)', all(x['xp'] is None for x in v2['ric'].values()) and cl['totale'] == 7777 and len(cl['ricompensate']) == 210)
    chk('1c migrazione idempotente: ricaricando nulla cambia', (p.reload(), p.wait_for_function("window.tvaM0"), p.wait_for_timeout(1000), lj(p, K['v2'])['ric'] == v2['ric'])[3])   # M4: l'attivazione delle Stagioni (cons «sgi:», orologio) avviene al primo avvio del Centro Missioni, dopo questa lettura: la migrazione riguarda il solo `ric`
    c.close()
    # 2) anti-riaccredito end-to-end: RTD con chiave uscita dal vecchio elenco e flag perso, 16 titoli visti → nessun secondo credito
    only_derived = {K['bank']: {'totale': 7777, 'ricompensate': ['2026-W40-settimanale']}, K['watched']: {i: True for i in RTD},
                    K['v2']: {'v':1,'ric':{'road-to-doomsday-v1':{'xp':None,'d':None,'ts':0,'src':'derived'}},'days':{},'weeks':{},'cons':{},'clock':{'last':0,'tz':0},'mig':{'from':'classic','n':1,'at':1,'tot0':7777,'ver':1}}}
    c, p = ctx(b, only_derived); boot(p); p.wait_for_timeout(800)
    cl2 = lj(p, K['bank']); chk('2 nessun riaccredito RTD: totale 7777, chiave non riaggiunta', cl2['totale'] == 7777 and 'road-to-doomsday-v1' not in cl2['ricompensate'], str(cl2))
    c.close()
    # 2b) controprova: senza protezione (nessun registro v2) il primo completamento assegna 300 XP UNA volta e lo specchio lo registra
    c, p = ctx(b, {K['bank']: {'totale': 0, 'ricompensate': []}, K['watched']: {i: True for i in RTD}}); boot(p); p.wait_for_timeout(1500)
    cl3 = lj(p, K['bank']); v23 = lj(p, K['v2']); chk('2b controprova: primo completamento = 300 XP una sola volta e registrato in v2', cl3 and cl3['totale'] == 300 and v23 and 'road-to-doomsday-v1' in v23['ric'], str(cl3))
    c.close()
    # 3) esportazione completa + 4) importazione su dispositivo nuovo
    full = {K['bank']: bank(30), K['atl']: ATL, K['tes']: TES, K['quiz']: QZ, K['watched']: {i: True for i in ORDER[:6]}, K['fav']: {ORDER[0]: True}}
    c, p = ctx(b, full); boot(p)
    p.evaluate("document.getElementById('exportBtn')&&1")
    with p.expect_download() as dl: p.evaluate("document.getElementById('exportBtn').click()")
    path = os.path.join(tempfile.mkdtemp(), 'export.json'); dl.value.save_as(path); exp = json.load(open(path)); c.close()
    chk('3a export contiene i 4 progressi nuovi', all(k in exp and exp[k] for k in ('missioniV2', 'atlanteV2', 'tesseraV2', 'quiz')), str([k for k in ('missioniV2', 'atlanteV2', 'tesseraV2', 'quiz') if not exp.get(k)]))
    chk('3b export: Atlas/Tessera/Quiz coincidono col salvato; Quiz senza partita in corso? (la partita è filtrata in importazione)', exp['atlanteV2']['esp'] == ATL['esp'] and exp['tesseraV2']['titolo']['testo'] == 'Agente Prova' and exp['quiz']['stats']['games'] == 4)
    c, p = ctx(b, {}); boot(p)
    p.set_input_files('#importFile', path); p.wait_for_timeout(2500); p.wait_for_load_state('load'); p.wait_for_function("window.tvaM0", timeout=15000); p.wait_for_timeout(1000)
    chk('4a dispositivo nuovo: Atlas ripristinato (esp, ric, collezioni, preferiti)', lj(p, K['atl']) and lj(p, K['atl'])['esp'] == ATL['esp'] and lj(p, K['atl'])['col']['c1']['n'] == 'Mie' and lj(p, K['atl'])['fav'] == ATL['fav'])
    chk('4b dispositivo nuovo: Tessera 3.0 ripristinata (vetrina, titolo, sblocchi)', lj(p, K['tes']) and lj(p, K['tes'])['titolo']['testo'] == 'Agente Prova' and lj(p, K['tes'])['sbloccati'] == {'yggdrasil': '2026-11-01'})
    q = lj(p, K['quiz']); chk('4c dispositivo nuovo: Quiz ripristinato; partita in corso NON importata', q and q['stats']['games'] == 4 and q['campaign']['levels']['L1']['stars'] == 2 and 'game' not in q, str(q))
    chk('4d registro missioni e banco classico ripristinati', len(lj(p, K['v2'])['ric']) >= 30 and len(lj(p, K['bank'])['ricompensate']) == 30)
    c.close()
    # 5) protezione: dispositivo con progressi PIÙ AVANZATI importa un file più VECCHIO → registri non scendono, modificabili seguono il file
    adv_atl = json.loads(json.dumps(ATL)); adv_atl['esp']['id-z'] = {'ts': 9, 't': 'p'}; adv_atl['ric']['dossier:id-z'] = {'xp': 2, 'ts': 9, 'd': '2026-11-20'}; adv_atl['xp']['2026-11-20'] = 2; adv_atl['fav'] = {'id-nuovo': 3}
    adv_q = json.loads(json.dumps(QZ)); adv_q['campaign']['levels']['L1']['stars'] = 3; adv_q['stats']['games'] = 40; adv_q['unlocked']['t2'] = 9
    adv_bank = bank(60); adv_bank['totale'] = 9999
    c, p = ctx(b, {K['bank']: adv_bank, K['atl']: adv_atl, K['quiz']: adv_q, K['tes']: dict(TES, sbloccati={'bifrost': '2026-11-15'}, ts=1700000009999)}); boot(p)
    p.set_input_files('#importFile', path); p.wait_for_timeout(2500); p.wait_for_load_state('load'); p.wait_for_function("window.tvaM0", timeout=15000); p.wait_for_timeout(1000)
    a = lj(p, K['atl']); q = lj(p, K['quiz']); bk = lj(p, K['bank']); t = lj(p, K['tes'])
    chk('5a Atlas: progressi più avanzati non persi (esp, ric, xp); preferiti seguono il file importato', 'id-z' in a['esp'] and 'dossier:id-z' in a['ric'] and a['xp'].get('2026-11-20') == 2 and a['fav'] == ATL['fav'], str(a['fav']))
    chk('5b Quiz: stelle/statistiche/sbloccati non scendono', q['campaign']['levels']['L1']['stars'] == 3 and q['stats']['games'] == 40 and 't2' in q['unlocked'] and 't1' in q['unlocked'])
    chk('5c banco classico: unione delle chiavi (60), totale non inferiore a 9999', len(bk['ricompensate']) == 60 and bk['totale'] >= 9999, str((len(bk['ricompensate']), bk['totale'])))
    chk('5d Tessera: sblocco permanente locale (bifrost) conservato + sblocchi del file; personalizzazione segue il file', 'bifrost' in t['sbloccati'] and 'yggdrasil' in t['sbloccati'] and t['titolo']['testo'] == 'Agente Prova')
    c.close()
    # 6) file di un'altra epoca (senza i 4 campi): il dato locale resta intatto
    old = {k: v for k, v in exp.items() if k not in ('missioniV2', 'atlanteV2', 'tesseraV2', 'quiz')}
    opath = os.path.join(tempfile.mkdtemp(), 'old.json'); json.dump(old, open(opath, 'w'))
    c, p = ctx(b, {K['atl']: ATL, K['tes']: TES, K['quiz']: QZ}); boot(p)
    p.set_input_files('#importFile', opath); p.wait_for_timeout(2500); p.wait_for_load_state('load'); p.wait_for_timeout(1200)
    chk('6 export precedente (senza i campi nuovi): Atlas, Tessera e Quiz locali restano intatti', lj(p, K['atl'])['esp'] == ATL['esp'] and lj(p, K['tes'])['titolo']['testo'] == 'Agente Prova' and lj(p, K['quiz'])['stats']['games'] == 4)
    c.close()
    # 7) file non valido nei campi nuovi: rifiutato, nessuna modifica
    badp = os.path.join(tempfile.mkdtemp(), 'bad.json'); e2 = json.loads(json.dumps(exp)); e2['atlanteV2']['evil'] = {'x': 1}; json.dump(e2, open(badp, 'w'))
    c, p = ctx(b, {K['atl']: ATL, K['fav']: {ORDER[1]: True}}); boot(p); before = (ls(p, K['atl']), ls(p, K['fav']))
    msgs = []; p.on('console', lambda m: None)
    p.set_input_files('#importFile', badp); p.wait_for_timeout(2000)
    chk('7 import con campo non ammesso: rifiutato, dati locali identici', (ls(p, K['atl']), ls(p, K['fav'])) == before)
    c.close(); b.close()
print('TOTALE', ok, 'superati,', bad, 'falliti'); sys.exit(1 if bad else 0)
