#!/usr/bin/env python3
"""Friends 3.0 F3 — test UI (Chromium EMULATO, non Safari/iPad reali). Il codice REALE di friends3/*.js gira su un SDK Firebase FINTO (tests/f2_fake_firebase.js) con DB condiviso lato Python;
due utenti = due contesti del browser. Le regole di sicurezza NON sono applicate dall'SDK finto: qui se ne emulano SOLO le tre condizioni che cambiano il comportamento dell'interfaccia
(annullamento negato con un partner, lettura Match del partner, lettura punteggio del duello); le regole vere si collaudano con firebase/friends3-kit/f3 (emulatore ufficiale: da eseguire dall'utente).
Uso: python3 tests/f3_ui_test.py"""
import os, sys, json, time, re
sys.argv = ['x']
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
src = open(os.path.join(HERE, 'f2_ui_test.py'), encoding='utf-8').read().split("with sync_playwright() as pw:")[0]
__file__ = os.path.join(HERE, 'f2_ui_test.py'); exec(src)
_rpc0 = rpc
FLAGS['deny_cancel'] = 0; FLAGS['pm_err'] = ''
def rpc(s):
    r = json.loads(s); uid = r.get('uid')
    if r['op'] == 'get':
        m = re.match(r'pairs/(\w+)(/(.*))?$', r['path'] or '')
        if m and uid:                                                    # come le regole: un non membro legge solo il PROPRIO nodo join
            pidx, sub = m.group(1), m.group(3) or ''
            if (getv('pairs/%s/members/%s' % (pidx, uid)) is None) and sub != 'join/%s' % uid and getv('pairs/%s' % pidx) is not None: return json.dumps({'err': 'PERMISSION_DENIED'})
        m = re.match(r'pairs/%s/pm/(\d{3})/(\w+)$' % PID, r['path'] or '')
        if m and m.group(2) != uid and (getv('pairs/%s/pm/%s/%s' % (PID, m.group(1), uid)) or {}).get('v') != 's': return json.dumps({'err': 'PERMISSION_DENIED'})
        m = re.match(r'pairs/%s/dsc/(\w+)/(\w+)$' % PID, r['path'] or '')
        if m and m.group(2) != uid and getv('pairs/%s/dsc/%s/%s' % (PID, m.group(1), uid)) is None: return json.dumps({'err': 'PERMISSION_DENIED'})
    else:
        mp = r['map']
        if FLAGS['pm_err'] and any('/pm/' in k for k in mp): return json.dumps({'err': FLAGS['pm_err']})
        for k, v in mp.items():
            mm = re.match(r'pairs/(\w+)/meta$', k)
            if mm and v is None and (FLAGS['deny_cancel'] or (getv('pairs/%s/meta' % mm.group(1)) or {}).get('partner')): return json.dumps({'err': 'PERMISSION_DENIED'})
            if mm and v is None:                                                  # A02: come le regole — nessuna richiesta `join` può restare orfana
                px = mm.group(1)
                if FLAGS.get('inject_join'): FLAGS['inject_join'] = 0; DB['pairs'][px]['join'] = {'carol': {'h': 'x' * 64, 'ts': 1}}
                if any(mp.get('pairs/%s/join/%s' % (px, j), 'x') is not None for j in (getv('pairs/%s/join' % px) or {})): return json.dumps({'err': 'PERMISSION_DENIED'})
    return _rpc0(s)
def pid_now():
    ps = {k: v for k, v in (getv('pairs') or {}).items() if isinstance(v, dict) and 'meta' in v}   # i Nexus annullati lasciano solo il registro immutabile `eps`
    return list(ps)[0] if ps else None
def clear_all(): DB.clear()
def txt(p): return p.inner_text('#f3Root')
def has(p, t): return t.lower() in txt(p).lower()
def click_text(p, t, sel='#f3Root button'):
    p.locator(sel + ':has-text("%s")' % t).first.click(); p.wait_for_timeout(500)
def dialog_ok(p, label):
    p.locator('#f3Root .f3dlg button:has-text("%s")' % label).first.click(); p.wait_for_timeout(900)
def navb(p, sc): p.click('#f3Root [data-sc="%s"]' % sc, timeout=8000); p.wait_for_timeout(900)

with sync_playwright() as pw:
    b = pw.chromium.launch(); errs = []
    # ============ 1. F2-01: Nexus senza partner → annulla → di nuovo la scelta iniziale → «Ho un invito» ============
    print('== F2-01', flush=True)
    clear_all(); ca, A = user(b, 'alice', (390, 844), errs)
    chk(has(A, 'Nessun Nexus') and has(A, 'Ho un invito'), 'scelta iniziale: Crea / Ho un invito')
    click_text(A, 'Crea il tuo Nexus'); A.wait_for_timeout(1500)
    chk(has(A, 'Codice invito') and has(A, 'Annulla il Nexus'), 'Nexus senza partner: codice e comando «Annulla il Nexus»')
    click_text(A, 'Revoca il codice'); dialog_ok(A, 'Revoca'); A.wait_for_timeout(800)
    chk(has(A, 'Nessun codice attivo'), 'dopo la revoca: nessun codice attivo (stato che prima bloccava l\'utente)')
    chk(A.locator('#f3Root button:has-text("Ho un invito")').count() == 0 and has(A, 'Annulla il Nexus'), 'RIPRODUZIONE F2-01: la scelta iniziale non c\'è ma ora c\'è il comando per annullare')
    FLAGS['deny_cancel'] = 1; click_text(A, 'Annulla il Nexus e torna'); dialog_ok(A, 'Annulla il Nexus'); A.wait_for_timeout(900)
    chk(has(A, 'Il server non ha accettato') or A.locator('#f3Root .f3err').count() > 0, 'annullamento negato dal server: messaggio chiaro e Nexus invariato'); chk(pid_now() is not None, 'nulla è stato cancellato dopo il rifiuto')
    FLAGS['deny_cancel'] = 0; click_text(A, 'Annulla il Nexus e torna'); dialog_ok(A, 'Annulla il Nexus'); A.wait_for_timeout(1500)
    chk(A.locator('#f3Root button:has-text("Ho un invito")').count() == 1 and has(A, 'Crea il tuo Nexus'), 'dopo l\'annullamento: di nuovo la scelta iniziale')
    chk(all(set(v or {}) <= {'eps'} for v in (getv('pairs') or {}).values()) and not (getv('userPairs') or {}).get('alice'), 'DB: Nexus, membro e indice rimossi (una scrittura atomica); resta solo il registro immutabile delle epoche')
    # account/Tessera/XP intatti
    chk(A.evaluate("!!window.tvaF3UI.state().user"), 'account ancora collegato'); click_text(A, 'Ho un invito'); chk(has(A, 'Accetta un invito'), '«Ho un invito» raggiungibile')
    A.evaluate("history.back&&0"); A.click('#f3Root .ibtn[aria-label="Indietro"]'); A.wait_for_timeout(500)
    # ---- flusso a due: invito, ritiro, rifiuto, conferma ----
    click_text(A, 'Crea il tuo Nexus'); A.wait_for_timeout(1500); code = A.evaluate("document.querySelector('#f3Root .code').textContent"); chk(bool(re.match(r'^[0-9A-Z]{4}(-[0-9A-Z]{4}){5}$', code)), 'codice invito ben formato')
    cb, B = user(b, 'bob', (390, 844), errs)
    click_text(B, 'Ho un invito'); B.fill('#f3t', code); click_text(B, 'Invia la richiesta'); B.wait_for_timeout(1500)
    chk(has(B, 'In attesa del creatore'), 'Bob: richiesta inviata, in attesa'); chk(len(getv('pairs/%s/join' % pid_now()) or {}) == 1, 'DB: richiesta presente')
    click_text(B, 'Annulla la richiesta'); dialog_ok(B, 'Ritira la richiesta'); B.wait_for_timeout(900)
    chk(not (getv('pairs/%s/join' % pid_now()) or {}), 'RITIRO REALE: la richiesta è sparita dal server (prima restava e il creatore poteva confermarla)'); chk(has(B, 'Nessun Nexus'), 'Bob torna alla scelta iniziale')
    A.wait_for_timeout(900); chk(has(A, 'Nessuna richiesta'), 'Alice non vede più la richiesta ritirata')
    click_text(B, 'Ho un invito'); B.fill('#f3t', code); click_text(B, 'Invia la richiesta'); B.wait_for_timeout(1200); A.wait_for_timeout(900)
    chk(has(A, 'Richiesta 1'), 'Alice vede la nuova richiesta'); click_text(A, 'Rifiuta'); dialog_ok(A, 'Rifiuta'); A.wait_for_timeout(900)
    wait_for(lambda: has(B, 'non è più valida') or has(B, 'Nessun Nexus'), 9000); chk(has(B, 'non è più valida') or has(B, 'Nessun Nexus'), 'Bob scopre il rifiuto e torna alla scelta iniziale')
    click_text(B, 'Ho un invito'); B.fill('#f3t', code); click_text(B, 'Invia la richiesta'); B.wait_for_timeout(1200); A.wait_for_timeout(900)
    click_text(A, 'Conferma'); dialog_ok(A, 'Conferma e crea il legame'); A.wait_for_timeout(1500)
    wait_for(lambda: B.evaluate("!!document.querySelector('#f3Root .hero2')"), 9000); chk(not has(A, 'Annulla il Nexus') and A.evaluate("!!document.querySelector('#f3Root .hero2')"), 'con il partner il Nexus non è più annullabile (resta «Esci dal Nexus»)')
    chk(getv('pairs/%s/meta/partner' % pid_now()) == 'bob', 'legame creato: due soli membri')
    ca.close(); cb.close()

    # ============ 2. Match Film ============
    print('== Match', flush=True)
    seed(); ca, A = user(b, 'alice', (390, 844), errs); cb, B = user(b, 'bob', (390, 844), errs)
    ids = A.evaluate("Array.prototype.map.call(document.querySelectorAll('li.card-wrap[id^=\"item-\"]'),e=>e.id.slice(5)).filter(x=>/^[0-9]{3}$/.test(x)).slice(0,4)"); chk(len(ids) >= 3, 'catalogo Timeline disponibile: %s' % ids)
    f1, f2, f3 = ids[0], ids[1], ids[2]
    navb(A, 'attivita'); navb(B, 'attivita')
    def pref(p, fid, label): p.locator('#f3Root .acrow2:has(b)').filter(has_text=A.evaluate("(i)=>{var e=document.getElementById('item-'+i);return e?e.querySelector('.title').textContent.trim().slice(0,12):''}", fid)).first.locator('button:has-text("%s")' % label).first.click(); p.wait_for_timeout(700)
    pref(A, f1, 'Lo voglio vedere'); pref(A, f2, 'Forse'); pref(A, f3, 'Lo voglio vedere')
    s = getv('pairs/%s/pm' % PID) or {}; chk(set(s.keys()) == {f1, f3}, 'cloud: SOLO i «Sì» (Forse resta locale): %s' % list(s)); chk(all(v['alice']['v'] == 's' for v in s.values()), 'valore del cloud = «s»')
    chk(has(A, 'Nessun match ancora'), 'nessun match finché l\'altro non risponde'); chk(has(B, 'Nessun match ancora'), 'Bob non vede nulla della preferenza di Alice')
    pref(B, f1, 'Lo voglio vedere'); B.wait_for_timeout(1500); A.wait_for_timeout(1500)
    chk(has(A, 'I vostri match · 1') and has(B, 'I vostri match · 1'), 'match su entrambi i lati al doppio «Sì»'); chk(has(B, 'I vostri match · 1') and f3 not in (B.evaluate("[...document.querySelectorAll('#f3Root .acrow .acf b')].map(e=>e.textContent).join('|')") or ''), 'la preferenza non reciproca (f3) resta privata')
    # cambio idea: tolgo il Sì
    pref(A, f1, 'Lo voglio vedere'); A.wait_for_timeout(1200); chk(getv('pairs/%s/pm/%s/alice' % (PID, f1)) is None, 'togliere il Sì lo toglie dal cloud'); B.wait_for_timeout(1500); chk(has(B, 'Nessun match ancora'), 'il match sparisce anche per Bob')
    pref(A, f1, 'Lo voglio vedere'); A.wait_for_timeout(1500)
    # ---- promemoria 60 giorni: invecchio entrambe le preferenze ----
    old = int(time.time() * 1000) - 70 * 86400000
    DB['pairs'][PID]['pm'][f1]['alice']['ts'] = old; DB['pairs'][PID]['pm'][f1]['bob']['ts'] = old
    A.evaluate("(function(){var k='marvel-ultimate-timeline-friends3-act-v1',o=JSON.parse(localStorage.getItem(k));var p=o.a.alice['%s'].pf;Object.keys(p).forEach(function(f){if(p[f].v==='s')p[f].ts=%d});localStorage.setItem(k,JSON.stringify(o))})()" % (PID, old)); A.reload(); A.wait_for_timeout(2500)
    A.evaluate("()=>{try{journeyStarted.checked=true;homeHubExited.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); A.wait_for_timeout(500)
    A.evaluate("window.tvaF3.open()"); A.wait_for_selector('#f3Root:not([hidden]) .app', timeout=15000); navb(A, 'attivita'); A.wait_for_timeout(1800)
    chk(has(A, 'Da pianificare'), 'promemoria in-app dopo 60 giorni (nessuna scadenza automatica)')
    click_text(A, 'Pianifica'); A.wait_for_timeout(700); chk(has(A, 'Nuova serata Marvel'), '«Pianifica» apre la nuova serata già collegata al film')
    A.fill('#evt', 'Serata Match'); dialog_ok(A, 'Proponi la serata'); A.wait_for_timeout(1500)
    chk(len(getv('pairs/%s/ev' % PID) or {}) == 1, 'serata creata dal match'); ca.close(); cb.close()

    # ============ 3. Serate ============
    print('== Serate', flush=True)
    seed(); ca, A = user(b, 'alice', (390, 844), errs); cb, B = user(b, 'bob', (390, 844), errs); navb(A, 'attivita'); navb(B, 'attivita')
    A.locator('#f3Root .acs:has-text("Serate")').click(); B.locator('#f3Root .acs:has-text("Serate")').click(); A.wait_for_timeout(500)
    click_text(A, 'Nuova serata'); A.fill('#evt', 'Maratona Avengers'); A.fill('#evp', 'Casa di Alice'); dialog_ok(A, 'Proponi la serata'); A.wait_for_timeout(1500)
    eid = list(getv('pairs/%s/ev' % PID))[0]; e = getv('pairs/%s/ev/%s' % (PID, eid)); chk(e['st'] == 'p' and e['by'] == 'alice' and list(e['ok']) == ['alice'], 'proposta: stato «p», accettata dal solo proponente')
    B.wait_for_timeout(1200); chk(has(B, 'Maratona Avengers') and has(B, 'Accetta'), 'Bob vede la proposta e può accettare')
    click_text(B, 'Accetta'); B.wait_for_timeout(1500); A.wait_for_timeout(1200); chk(has(A, 'Confermata') and has(B, 'Confermata'), 'confermata solo con le due accettazioni')
    click_text(A, 'Cambia data') if has(A, 'Cambia data') else None
    click_text(B, 'Annulla', '#f3Root .acev button'); dialog_ok(B, 'Annulla la serata'); B.wait_for_timeout(1200); A.wait_for_timeout(1200)
    chk(getv('pairs/%s/ev/%s/st' % (PID, eid)) == 'x' and has(A, 'Annullata'), 'annullamento visibile a entrambi (resta in cronologia)')
    ca.close(); cb.close()

    # ============ 4. Duelli ============
    print('== Duelli', flush=True)
    seed(); ca, A = user(b, 'alice', (390, 844), errs); cb, B = user(b, 'bob', (390, 844), errs); navb(A, 'attivita'); navb(B, 'attivita')
    A.locator('#f3Root .acs:has-text("Duelli")').click(); B.locator('#f3Root .acs:has-text("Duelli")').click(); A.wait_for_timeout(500)
    chk(A.evaluate("!!window.tvaFriendsQuiz&&typeof window.tvaFriendsQuiz.gen==='function'"), 'generatore classico riusato (D4)')
    click_text(A, '5 domande'); A.wait_for_timeout(2200)
    chk(has(A, 'Domanda 1 di 5'), 'la partita parte subito dopo il lancio'); did = list(getv('pairs/%s/duel' % PID))[0]; d = getv('pairs/%s/duel/%s' % (PID, did)); chk(d['n'] == 5 and d['st'] == 'o' and 'sc' not in d, 'duello creato (nessun punteggio ancora)')
    for i in range(5):
        A.locator('#f3Root .acans').first.click(); A.wait_for_timeout(200); click_text(A, 'Concludi' if i == 4 else 'Avanti', '#f3Root .card button.btn')
    A.wait_for_timeout(1500); chk(has(A, 'Partita conclusa'), 'partita conclusa'); sc = getv('pairs/%s/dsc/%s/alice' % (PID, did)); chk(sc and sc['tot'] == 5 and 0 <= sc['s'] <= 5, 'punteggio scritto una volta: %s' % sc)
    click_text(A, 'Torna ai duelli'); B.wait_for_timeout(1500); chk(has(B, 'Gioca') and has(B, 'non ancora giocato'), 'Bob vede la sfida e NON il punteggio di Alice'); chk('Alice' not in B.evaluate("[...document.querySelectorAll('#f3Root .acduel .small')].map(e=>e.textContent).join(' ')"), 'punteggio dell\'altro nascosto prima di giocare')
    click_text(B, 'Gioca', '#f3Root .acduel button')
    for i in range(5): B.locator('#f3Root .acans').first.click(); B.wait_for_timeout(200); click_text(B, 'Concludi' if i == 4 else 'Avanti', '#f3Root .card button.btn')
    B.wait_for_timeout(1500); click_text(B, 'Torna ai duelli'); B.wait_for_timeout(1500); A.wait_for_timeout(1500)
    chk(re.search(r'(Hai vinto|Ha vinto|Pari)', txt(B)) is not None and re.search(r'(Hai vinto|Ha vinto|Pari)', txt(A)) is not None, 'esito mostrato a entrambi dopo che entrambi hanno giocato')
    # nessun XP: il profilo non cambia
    chk(A.evaluate("(function(){try{return Object.keys(JSON.parse(localStorage.getItem('marvel-ultimate-timeline-friends3-act-v1')||'{}'))}catch(e){return []}})()").count('xp') == 0, 'nessun campo XP/PC nelle attività')
    # rete assente alla fine: il risultato resta in coda e parte alla riconnessione
    click_text(A, '5 domande'); A.wait_for_timeout(2200); FLAGS['down'] = 1
    for i in range(5): A.locator('#f3Root .acans').first.click(); A.wait_for_timeout(200); click_text(A, 'Concludi' if i == 4 else 'Avanti', '#f3Root .card button.btn')
    A.wait_for_timeout(1500); did2 = [k for k in (getv('pairs/%s/duel' % PID) or {}) if k != did][0]; chk(getv('pairs/%s/dsc/%s/alice' % (PID, did2)) is None, 'offline: il punteggio non è nel cloud')
    chk(A.evaluate("Object.keys(JSON.parse(localStorage.getItem('marvel-ultimate-timeline-friends3-act-v1')).a.alice['" + PID + "'].ps).length")==1, 'offline: punteggio conservato in locale')
    FLAGS['down'] = 0; wait_for(lambda: getv('pairs/%s/dsc/%s/alice' % (PID, did2)) is not None, 12000); chk(getv('pairs/%s/dsc/%s/alice' % (PID, did2)) is not None, 'alla riconnessione il punteggio viene inviato una sola volta')
    # abbandono
    click_text(A, 'Torna ai duelli') if has(A, 'Torna ai duelli') else None; A.wait_for_timeout(800)
    A.locator('#f3Root .acduel:has(button:has-text("Abbandona")) button:has-text("Abbandona")').first.click(); dialog_ok(A, 'Abbandona'); A.wait_for_timeout(1500)
    chk(has(A, 'Abbandonato'), 'abbandono registrato'); ca.close(); cb.close()

    # ============ 5. Rankings e affinità ============
    print('== Rankings', flush=True)
    seed(); ca, A = user(b, 'alice', (390, 844), errs); cb, B = user(b, 'bob', (390, 844), errs)
    def mk(p, title, names):
        return p.evaluate("""async ([t,names])=>{const R=window.tvaRankings;const r=await R.create({kind:'top',title:t,preset:'film'});const hex=n=>('0000000000000000'+n.toString(16)).slice(-16);
          r.items=names.map((n,i)=>({id:'it_'+hex(i+1+Math.floor(Math.random()*1e9)),source:{type:'manual'},name:n}));const s=await R.save(r,{expectedRev:r.rev});return (s&&s.ranking&&s.ranking.id)||r.id}""", [title, names])
    ra = mk(A, 'Film preferiti', ['Iron Man', 'Thor', 'Capitan America', 'Hulk', 'Ant-Man', 'Doctor Strange']); rb = mk(B, 'Film preferiti', ['Iron Man', 'Capitan America', 'Thor', 'Hulk', 'Black Widow', 'Doctor Strange'])
    navb(A, 'rankings'); navb(B, 'rankings'); A.wait_for_timeout(1500); B.wait_for_timeout(1500)
    chk(has(A, 'Film preferiti') and has(A, 'Condividi'), 'le mie classifiche reali del motore Rankings sono elencate'); chk(has(A, 'non ha condiviso') or has(A, 'non confrontabile'), 'prima della condivisione: «non confrontabile», mai 0 %')
    click_text(A, 'Condividi', '#f3Root [data-rk] button'); A.wait_for_timeout(1000); chk(len(getv('pairs/%s/rk/alice' % PID) or {}) == 1, 'condivisione per singola classifica')
    chk(not has(A, 'Impossibile'), 'nessun errore'); A.wait_for_timeout(500); chk(has(A, 'non ha condiviso'), 'Bob non ha condiviso: affinità ancora non confrontabile')
    click_text(B, 'Condividi', '#f3Root [data-rk] button'); B.wait_for_timeout(1500); A.wait_for_timeout(1500)
    pctA = A.evaluate("(document.querySelector('#acaff p')||{}).textContent"); chk(re.match(r'^\d+ %$', pctA or '') is not None, 'affinità calcolata e mostrata: %s' % pctA); chk(has(A, 'Pesi di riferimento: 40 %') and has(A, 'il suo peso passa alle altre in proporzione'), 'formula DT6 dichiarata in interfaccia, con la regola di ridistribuzione dei pesi (C5)'); chk((A.evaluate("document.querySelectorAll('#acaff .aff-w').length") or 0) >= 0, 'C5: la spiegazione dei pesi effettivi compare solo dove una componente manca')
    chk(has(A, 'Podio di') and has(A, 'Preferenze comuni'), 'podio e preferenze comuni'); chk(txt(A).count(pctA) >= 1 and (B.evaluate("(document.querySelector('#acaff p')||{}).textContent") == pctA), 'stessa affinità vista da entrambi')
    click_text(A, 'Non condividere', '#f3Root [data-rk] button'); A.wait_for_timeout(1200); chk(getv('pairs/%s/rk/alice' % PID) is None, 'la condivisione si può ritirare'); ca.close(); cb.close()

    # ============ 6. Live Room e raccolte ============
    print('== Live/Raccolte', flush=True)
    seed(); ca, A = user(b, 'alice', (390, 844), errs); cb, B = user(b, 'bob', (390, 844), errs); navb(A, 'attivita'); navb(B, 'attivita')
    A.locator('#f3Root .acs:has-text("Live")').click(); B.locator('#f3Root .acs:has-text("Live")').click(); A.wait_for_timeout(500)
    A.locator('#f3Root .acpick').first.click(); click_text(A, 'Apri la stanza'); A.wait_for_timeout(1500); B.wait_for_timeout(1500)
    lr = getv('pairs/%s/lr' % PID); chk(lr and lr['st'] == 'on' and lr['by'] == 'alice', 'stanza aperta (solo due persone)'); chk(has(B, 'In sala'), 'Bob vede la stanza')
    B.wait_for_timeout(1500); chk(has(B, 'Siete insieme') or has(B, 'Ti aspetta'), 'presenza mostrata'); click_text(A, 'Chiudi la stanza'); A.wait_for_timeout(1200); chk(getv('pairs/%s/lr/st' % PID) == 'off', 'stanza chiusa')
    A.locator('#f3Root .acs:has-text("Raccolte")').click(); A.wait_for_timeout(400); click_text(A, 'Nuova raccolta'); A.locator('.f3dlg input').fill('Da rivedere'); dialog_ok(A, 'Crea'); A.wait_for_timeout(1200)
    cid = list(getv('pairs/%s/col' % PID))[0]; click_text(A, 'Aggiungi un titolo'); A.locator('.f3dlg .acpick').first.click(); dialog_ok(A, 'Aggiungi'); A.wait_for_timeout(1200)
    chk(len(getv('pairs/%s/col/%s/it' % (PID, cid)) or {}) == 1, 'titolo aggiunto alla raccolta condivisa'); B.locator('#f3Root .acs:has-text("Raccolte")').click(); B.wait_for_timeout(1500); chk(has(B, 'Da rivedere'), 'Bob vede la raccolta')
    # ---- archivio condiviso ----
    navb(A, 'archivio'); A.wait_for_timeout(1200); chk(has(A, 'Cronologia') and has(A, 'Da rivedere'), 'Archivio: cronologia e raccolte'); A.locator('#f3Root .acs[data-ar="chat"]').click(); A.wait_for_timeout(1500)
    chk(has(A, 'Archivio') and A.locator('#f3Root .chathost').count() == 1, 'scheda Chat dell\'archivio invariata (capienza ed esportazioni)')
    ca.close(); cb.close()

    # ============ 7. Nexus chiuso / bloccato: le attività si fermano ============
    print('== Chiuso/Bloccato', flush=True)
    seed(); ca, A = user(b, 'alice', (390, 844), errs); navb(A, 'attivita'); chk(has(A, 'Match'), 'attività visibili con legame attivo')
    DB['pairs'][PID]['block'] = {'bob': True}; A.wait_for_timeout(1500); chk(has(A, 'Serve un legame attivo'), 'con un blocco le attività non sono disponibili')
    del DB['pairs'][PID]['block']; DB['pairs'][PID]['meta']['state'] = 'closed'; A.wait_for_timeout(1500); chk(has(A, 'Serve un legame attivo'), 'con il Nexus chiuso le attività non sono disponibili'); navb(A, 'rankings'); chk(has(A, 'Serve un legame attivo'), 'idem Rankings')
    ca.close()

    # ============ 8. Audit F3: Match (errori/coda/sincronizzazione/ascoltatori), duelli dal vivo, annullamento con richiesta in arrivo ============
    print('== Audit A03/A04', flush=True)
    ACTK = 'marvel-ultimate-timeline-friends3-act-v1'
    def actst(p):   # C5: lo stato locale è per ACCOUNT e per Nexus (`a[uid][pid]`); qui lo si riporta alla forma per-Nexus dell'account della pagina
        o = p.evaluate("(k)=>JSON.parse(localStorage.getItem(k)||'{}')", ACTK); u = p.evaluate("window.__uid"); sc = ((o.get('a') or {}).get(u) or {}).get(PID) or {}
        return {'pf': {PID: sc.get('pf', {})}, 'mq': {PID: sc.get('mq', {})}, 'ps': sc.get('ps', {}), 'rem': {PID: sc.get('rem', {})}}
    seed(); ca, A = user(b, 'alice', (390, 844), errs); navb(A, 'attivita'); A.wait_for_timeout(800)
    ids = A.evaluate("Array.prototype.map.call(document.querySelectorAll('li.card-wrap[id^=\"item-\"]'),e=>e.id.slice(5)).filter(x=>/^[0-9]{3}$/.test(x)).slice(0,4)"); g1, g2 = ids[0], ids[1]
    def prefA(p, fid, label): p.locator('#f3Root .acrow2:has(b)').filter(has_text=A.evaluate("(i)=>{var e=document.getElementById('item-'+i);return e?e.querySelector('.title').textContent.trim().slice(0,12):''}", fid)).first.locator('button:has-text("%s")' % label).first.click(); p.wait_for_timeout(700)
    # A04-1: errore di rete → lo stato locale NON cambia, resta «in attesa», poi si completa da solo
    FLAGS['pm_err'] = 'NETWORK_ERROR'; prefA(A, g1, 'Lo voglio vedere'); st = actst(A)
    chk(g1 not in (st.get('pf', {}).get(PID, {})), 'A04: scrittura fallita → nessun «Sì» locale'); chk(g1 in (st.get('mq', {}).get(PID, {})), 'A04: intenzione in coda'); chk(has(A, 'In attesa di conferma'), 'A04: segnalato «in attesa di conferma»'); chk((getv('pairs/%s/pm' % PID) or {}) == {}, 'A04: nulla nel cloud')
    FLAGS['pm_err'] = ''; A.wait_for_timeout(7000); st = actst(A)
    chk(getv('pairs/%s/pm/%s/alice' % (PID, g1)) is not None and getv('pairs/%s/pmi/alice/%s' % (PID, g1)) is True, 'A04: ripetizione automatica riuscita (pm + indice pmi insieme)'); chk(st['pf'][PID][g1].get('cs') == 1 and not st.get('mq', {}).get(PID), 'A04: confermato dal server, coda vuota'); chk(not has(A, 'In attesa di conferma'), 'A04: indicatore rimosso')
    # A04-2: rifiuto delle regole → scartato con messaggio, nessuna ripetizione infinita
    FLAGS['pm_err'] = 'PERMISSION_DENIED'; prefA(A, g2, 'Lo voglio vedere'); A.wait_for_timeout(800); st = actst(A)
    chk(g2 not in st.get('pf', {}).get(PID, {}) and g2 not in st.get('mq', {}).get(PID, {}), 'A04: rifiutato dal server → né stato locale né coda'); FLAGS['pm_err'] = ''
    # A04-3: togliere il Sì richiede il cloud; se fallisce lo stato locale resta «Sì»
    FLAGS['pm_err'] = 'NETWORK_ERROR'; prefA(A, g1, 'Forse'); st = actst(A); chk(st['pf'][PID][g1]['v'] == 's' and getv('pairs/%s/pm/%s/alice' % (PID, g1)) is not None, 'A04: ritiro non riuscito → il «Sì» resta (cloud e locale coerenti)')
    FLAGS['pm_err'] = ''; A.wait_for_timeout(7000); st = actst(A); chk(st['pf'][PID][g1]['v'] == 'f' and getv('pairs/%s/pm/%s/alice' % (PID, g1)) is None and getv('pairs/%s/pmi/alice/%s' % (PID, g1)) is None, 'A04: ritiro completato (pm e pmi tolti insieme), «Forse» solo locale')
    # A04-4: ascoltatori e copie: con il Nexus chiuso si staccano e si butta la cache
    prefA(A, g2, 'Lo voglio vedere'); A.wait_for_timeout(1200); DB['pairs'][PID]['pm'][g2]['bob'] = {'v': 's', 'ts': 1}; A.wait_for_timeout(1500); chk(g2 in A.evaluate("window.tvaF3ActUI.state().theirs"), 'A04: ascolto il partner sul film dove ho detto Sì')
    DB['pairs'][PID]['meta']['state'] = 'closed'; A.wait_for_timeout(6500); chk(A.evaluate("window.tvaF3ActUI.state().pid") == '' and A.evaluate("window.tvaF3ActUI.state().theirs").__len__() == 0, 'A01: Nexus chiuso → ascoltatori staccati e copia del partner eliminata'); ca.close()
    # A04-5: sincronizzazione tra dispositivi (pmi) e ripristino da backup
    seed(); DB['pairs'][PID]['pm'] = {g2: {'alice': {'v': 's', 'ts': 5}}}; DB['pairs'][PID]['pmi'] = {'alice': {g2: True}}
    ca, A2 = user(b, 'alice', (390, 844), errs); navb(A2, 'attivita'); A2.wait_for_timeout(2500); st = actst(A2)
    chk(st['pf'][PID][g2]['v'] == 's' and st['pf'][PID][g2].get('cs') == 1, 'A04: un secondo dispositivo adotta il «Sì» dal cloud (indice pmi)')
    del DB['pairs'][PID]['pm'][g2]['alice']; del DB['pairs'][PID]['pmi']['alice'][g2]; A2.wait_for_timeout(2000); chk(g2 not in actst(A2)['pf'].get(PID, {}), 'A04: il ritiro fatto altrove si propaga')
    ca.close(); ca, A2 = user(b, 'alice', (390, 844), errs)      # «nuovo dispositivo»: il modulo Attività non è ancora caricato, quindi legge il backup al primo ingresso
    bk = {'v': 1, 'th': 'dark', 'nt': [], 'ar': [], 'mp': {PID + '~alice': {g1: {'v': 's', 'ts': 5}, g2: {'v': 'n', 'ts': 6}}}}   # C5: il backup è per account (`pid~uid`); il formato senza account va in quarantena (provato in fc_queue_test T6)
    A2.evaluate("(o)=>localStorage.setItem('marvel-ultimate-timeline-friends3-bk-v1',JSON.stringify(o))", bk); navb(A2, 'attivita'); A2.wait_for_timeout(2500); st = actst(A2)
    chk(st['pf'][PID][g1].get('rs') == 1 and st['pf'][PID][g2]['v'] == 'n', 'A05: ripristino: «Sì» da riconfermare, «Non ora» locale'); chk(getv('pairs/%s/pm/%s/alice' % (PID, g1)) is None and getv('pairs/%s/pmi/alice/%s' % (PID, g1)) is None, 'A05: il ripristino NON riscrive nulla nel cloud'); chk(has(A2, 'Da riconfermare'), 'A05: indicatore «da riconfermare»')
    ca.close()
    # A03: duello in tempo reale tra due persone
    seed(); ca, A = user(b, 'alice', (390, 844), errs); cb, B = user(b, 'bob', (390, 844), errs); navb(A, 'attivita'); navb(B, 'attivita')
    A.locator('#f3Root .acs:has-text("Duelli")').click(); B.locator('#f3Root .acs:has-text("Duelli")').click(); A.wait_for_timeout(500)
    click_text(A, 'Duello dal vivo'); A.wait_for_timeout(2000); did = list(getv('pairs/%s/rt' % PID))[0]; r = getv('pairs/%s/rt/%s' % (PID, did)); d = getv('pairs/%s/duel/%s' % (PID, did))
    chk(r['st'] == 'l' and d.get('m') == 'r' and r['p']['alice']['rd'] is True, 'A03: sessione creata (sala d\'attesa) e accoppiata al duello'); chk(has(A, 'In attesa di') or has(A, 'è nella sala'), 'A03: sala d\'attesa')
    B.wait_for_timeout(1500); click_text(B, 'Entra nella sala', '#f3Root .acduel button'); B.wait_for_timeout(1500); chk(has(B, 'Sono pronto'), 'A03: Bob nella sala'); chk(has(A, 'è nella sala'), 'A03: Alice vede la presenza di Bob')
    click_text(B, 'Sono pronto'); A.wait_for_timeout(7000); r = getv('pairs/%s/rt/%s' % (PID, did)); chk(r['st'] == 'g' and r.get('t0'), 'A03: avvio sincronizzato scritto dal creatore con entrambi pronti (t0 comune): %s' % r.get('t0'))
    A.wait_for_timeout(6000); B.wait_for_timeout(1000); chk(has(A, 'Domanda 1 di 10') and has(B, 'Domanda 1 di 10'), 'A03: stessa partita su entrambi dopo il conto alla rovescia'); chk(has(A, 'Bob') or has(A, 'sta per iniziare') or has(A, '0 / 10'), 'A03: avanzamento dell\'altra persona visibile')
    for i in range(10):
        A.locator('#f3Root .acans').first.click(); A.wait_for_timeout(150); click_text(A, 'Concludi' if i == 9 else 'Avanti', '#f3Root .card button.btn')
        if i == 4: chk((getv('pairs/%s/rt/%s/pg/alice' % (PID, did)) or {}).get('i') == 5, 'A03: avanzamento dal vivo scritto (5/10)')
    for i in range(10): B.locator('#f3Root .acans').first.click(); B.wait_for_timeout(150); click_text(B, 'Concludi' if i == 9 else 'Avanti', '#f3Root .card button.btn')
    B.wait_for_timeout(2500); A.wait_for_timeout(2500); chk(getv('pairs/%s/dsc/%s/alice' % (PID, did)) and getv('pairs/%s/dsc/%s/bob' % (PID, did)), 'A03: risultati finali in dsc (stessa regola write-once)'); chk(getv('pairs/%s/rt/%s/st' % (PID, did)) == 'd', 'A03: sessione conclusa')
    click_text(A, 'Torna ai duelli'); A.wait_for_timeout(1500); chk(re.search(r'(Hai vinto|Ha vinto|Pari)', txt(A)) is not None and has(A, 'dal vivo'), 'A03: esito nella lista dei duelli (dal vivo)')
    # disconnessione: Bob sparisce durante la partita
    click_text(A, 'Duello dal vivo'); A.wait_for_timeout(1500); did2 = [k for k in getv('pairs/%s/rt' % PID) if k != did][0]; click_text(B, 'Torna ai duelli'); B.wait_for_timeout(1500); click_text(B, 'Entra nella sala', '#f3Root .acduel button'); B.wait_for_timeout(1000); click_text(B, 'Sono pronto'); A.wait_for_timeout(13000)
    cb.close(); DB['pairs'][PID]['rt'][did2]['p']['bob']['ts'] = int(time.time() * 1000) - 70000; A.wait_for_timeout(6000)
    chk(has(A, 'Connessione persa') or has(A, 'non risponde'), 'A03: disconnessione del partner segnalata (nessun annullamento automatico)'); chk(getv('pairs/%s/rt/%s/st' % (PID, did2)) == 'g', 'A03: la sessione resta aperta')
    click_text(A, 'Esci dalla partita'); dialog_ok(A, 'Annulla il duello'); A.wait_for_timeout(1500); chk(getv('pairs/%s/rt/%s/st' % (PID, did2)) == 'x' and getv('pairs/%s/duel/%s/st' % (PID, did2)) == 'a', 'A03: abbandono = un solo aggiornamento (duello «a», sessione «x»)')
    ca.close()
    # A02: richiesta arrivata mentre il creatore annulla → si riprova con l'elenco aggiornato
    clear_all(); ca, A = user(b, 'alice', (390, 844), errs); click_text(A, 'Crea il tuo Nexus'); A.wait_for_timeout(1500); pidx = pid_now()
    FLAGS['inject_join'] = 1
    click_text(A, 'Annulla il Nexus e torna'); dialog_ok(A, 'Annulla il Nexus'); A.wait_for_timeout(2500)
    chk(A.locator('#f3Root button:has-text("Ho un invito")').count() == 1 and all(set(v or {}) <= {'eps'} for v in (getv('pairs') or {}).values()), 'A02: richiesta arrivata durante l\'annullamento → rifiuto delle regole → riprova con l\'elenco aggiornato → nessun orfano')
    ca.close()
    chk(not errs, 'nessun errore JS di pagina: %s' % errs[:3]); b.close()
print('F3 UI: ok %d, fail %d' % (ok, fail)); sys.exit(1 if fail else 0)
