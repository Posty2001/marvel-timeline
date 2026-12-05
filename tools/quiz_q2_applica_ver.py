#!/usr/bin/env python3
"""Q2 — applica gli esiti delle verifiche indipendenti (data/quiz/q2/ver/ver_*.tsv, pr_*.tsv). Idempotente.
confermata -> evidenza registrata in evidenze_w3q.tsv; se l'opera ha un permalink Wikipedia (fonti_rev.json) la domanda diventa «documentata»
(fonte singola secondaria, MAI «verificata»). correggere -> revisioni.tsv (OPZ/Q/EX). ritirare/staging -> RITIRA (+ copia in staging/ind_w3q.txt).
Profili: correggere = sostituzione riga, ritirare = rimozione. --scrivi applica; senza flag stampa il riepilogo."""
import os, sys, glob, json, collections
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R + '/data/quiz/q2'
S = '¦'
def rd(p): return [l.rstrip('\n') for l in open(p, encoding='utf-8')] if os.path.exists(p) else []
def main(scrivi):
    ass = {}
    for p in glob.glob(D + '/assegnazioni/ass_[idc]*.tsv'):
        for l in rd(p):
            f = l.split(S)
            if len(f) >= 8: ass[f[0]] = f
    frev = json.load(open(D + '/fonti_rev.json', encoding='utf-8'))
    esiti = collections.defaultdict(list)
    for p in sorted(glob.glob(D + '/ver/ver_[idc]*.tsv')):
        for l in rd(p):
            f = l.split(S)
            if len(f) >= 4 and f[1] in ('confermata', 'correggere', 'staging', 'ritirare'): esiti[f[0]].append(f)
    prev = set(l.split(S)[0] + S + l.split(S)[1] for l in rd(D + '/revisioni.tsv') if S in l and not l.startswith('#'))
    ev, ver, rev, stg = [], [], [], []
    cnt = collections.Counter(); manc = []
    for k, rows in esiti.items():
        e = rows[0][1]; a = ass.get(k)
        if not a: manc.append(k); continue
        if e == 'confermata':
            cnt['confermata'] += 1; ev.append(S.join([k, rows[0][2].replace(S, ' ')]))
            f2 = rows[0][3].strip() if len(rows[0]) > 3 else ''
            u = f2.split()[0] if f2 else ''
            if u.startswith('https://') and not any(b in u.lower() for b in ('wikipedia.', 'fandom.', 'marvel.com', 'wikia.', 'wikimedia.', 'behindthevoiceactors', 'spoiler', 'whatsafter', 'imdb.', 'reddit.', 'tvtropes', 'blogspot', 'awn.com', 'theplaylist')):
                ver.append(S.join([k, 'verificata', f2.replace(S, ' ')])); cnt['verificata_seconda_fonte'] += 1; continue
            pg = frev.get(a[1], [])
            if pg:
                x = pg[1] if (k.startswith(('ep-', 'w3ep-')) and len(pg) > 1) else pg[0]
                ver.append(S.join([k, 'documentata', 'https://en.wikipedia.org/w/index.php?title=%s&oldid=%s' % (x['url'].rsplit('/', 1)[1], x['revid'])]))
                cnt['promossa_documentata'] += 1
            else: cnt['confermata_senza_permalink'] += 1
        elif e == 'correggere':
            cnt['correggere'] += 1
            for r in rows:
                az = r[4:] if len(r) > 4 else []
                az = [x for x in az if x != ''] if az else []
                if not az or az[0] not in ('OPZ', 'Q', 'EX'): cnt['azione_non_valida'] += 1; continue
                rev.append(S.join([k] + az))
        else:
            cnt[e] += 1
            rev.append(S.join([k, 'RITIRA', ('spostata in staging: non supportata dalla fonte acquisita' if e == 'staging' else 'verifica indipendente: ' + rows[0][2])[:200].replace(S, ' ')]))
            stg.append(S.join(a + [e, rows[0][2]]))
    # profili
    pr = {}
    for p in sorted(glob.glob(D + '/ver/pr_*.tsv')):
        for l in rd(p):
            f = l.split(S)
            if len(f) >= 3 and f[1] in ('ok', 'correggere', 'ritirare'): pr[f[0]] = f
    pc = collections.Counter(); per_file = collections.defaultdict(dict)
    for ref, f in pr.items():
        fn, ln = ref.rsplit(':', 1); pc[f[1]] += 1
        if f[1] == 'correggere':
            az = S.join(f[3:]).split(S)
            if az and az[0] == ref: az = az[1:]
            per_file[fn][int(ln)] = az
        elif f[1] == 'ritirare': per_file[fn][int(ln)] = None
    print('domande', dict(cnt), 'mancanti', len(manc), '| profili', dict(pc))
    if not scrivi: return
    # idempotenza: scrive solo righe non già presenti
    def append(path, lines, hdr):
        cur = set(rd(path)); new = [l for l in lines if l not in cur]
        if new:
            with open(path, 'a', encoding='utf-8') as fh:
                if hdr and hdr not in cur: fh.write(hdr + '\n')
                fh.write('\n'.join(new) + '\n')
        return len(new)
    print('revisioni', append(D + '/revisioni.tsv', rev, '# Verifica indipendente 05/12 (ondata 1): correzioni/ritiri/staging'))
    print('evidenze', append(D + '/evidenze_w3q.tsv', ev, '# chiave¦passo letto nella fonte acquisita (verifica 05/12)'))
    print('verifiche', append(D + '/verifiche_w3q.tsv', ver, '# chiave¦stato¦evidenza — Wikipedia, fonte singola secondaria = documentata (05/12)'))
    os.makedirs(D + '/staging', exist_ok=True)
    print('staging', append(D + '/staging/ind_w3q.txt', stg, ''))
    # profili: applicati sulle righe ORIGINALI (guardia: il nome deve coincidere); marcati per non riapplicare
    done = D + '/profili_applicati.json'; dj = json.load(open(done)) if os.path.exists(done) else {}
    for fn, ed in per_file.items():
        p = D + '/src/profili/' + fn
        if not os.path.exists(p): print('file profili assente', fn); continue
        L = rd(p); out = []; ch = rm = skip = 0
        for i, l in enumerate(L, 1):
            if i in ed and (fn + ':' + str(i)) not in dj:
                nm = l.split(S)[2] if len(l.split(S)) > 2 else ''
                if ed[i] is None: rm += 1; dj[fn + ':' + str(i)] = 'ritirato'; out.append('# RITIRATO 05/12 (verifica indipendente): ' + nm); continue
                nf = ed[i]
                if len(nf) >= 8 and nf[2] == nm: out.append(S.join(nf)); ch += 1; dj[fn + ':' + str(i)] = 'corretto'; continue
                skip += 1; out.append(l); continue
            out.append(l)
        open(p, 'w', encoding='utf-8').write('\n'.join(out) + '\n'); print(fn, 'corretti', ch, 'ritirati', rm, 'saltati', skip)
    json.dump(dj, open(done, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
if __name__ == '__main__': main('--scrivi' in sys.argv)
