#!/usr/bin/env python3
"""Q2 — autocontrollo di un lotto editoriale PRIMA della consegna (sola lettura, non scrive nulla).
Uso: python3 tools/quiz_q2_autocheck.py data/quiz/q2/src_doc/doc_XX.tsv [profili.tsv] [fatti.tsv]
Controlla: colonne, tag, lunghezze, risposta più lunga delle alternative, risposta nella domanda, opzioni duplicate,
quota domande «Chi è…», quota produzione/cast (X), quasi-duplicati interni (Jaccard), domande per opera, fatti per opera."""
import sys, re, os, collections, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
def norm(s):
    s = unicodedata.normalize('NFD', str(s).lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]+', ' ', s)).strip()
def toks(s): return set(w for w in norm(s).split() if len(w) > 2)
def main(a):
    qf = [x for x in a if '/src_doc/' in x or '/staging/' in x]; pf = [x for x in a if '/profili/' in x]; ff = [x for x in a if '/fatti/' in x]
    res = collections.Counter(); msg = []
    for fp in qf:
        rows = []
        for n, l in enumerate(open(fp, encoding='utf-8'), 1):
            if not l.strip() or l.startswith('#'): continue
            f = l.rstrip('\n').split('¦')
            if len(f) != 10: msg.append('%s:%d colonne=%d' % (fp, n, len(f))); continue
            rows.append((n, f))
        per = collections.Counter(f[0] for _, f in rows); chi = sum(1 for _, f in rows if re.match(r'(chi è|chi sono|chi era)\b', f[4].lower()))
        x = sum(1 for _, f in rows if f[2].startswith('X')); keys = collections.Counter(f[3] for _, f in rows)
        for n, f in rows:
            o, d, tm, k, q, c, e1, e2, e3, sp = f
            if not re.fullmatch(r'[TPWVCX][0-2](:(tr|ev|sc|pe|mo|re|ba|po|ar|lu|co|cl|cu))?', tm): msg.append('%s:%d tag %s' % (fp, n, tm))
            if not (10 <= len(q) <= 300 and 10 <= len(sp) <= 400 and all(len(z) <= 120 for z in (c, e1, e2, e3))): msg.append('%s:%d lunghezze' % (fp, n))
            if len({norm(c), norm(e1), norm(e2), norm(e3)}) != 4: msg.append('%s:%d opzioni duplicate' % (fp, n))
            if max(len(e1), len(e2), len(e3)) * 1.25 < len(c) and len(c) > 28: msg.append('%s:%d [%s] risposta più lunga delle alternative (%d vs %d)' % (fp, n, k, len(c), max(len(e1), len(e2), len(e3))))
            if min(len(e1), len(e2), len(e3)) * 2.2 < len(c) and len(c) > 40: msg.append('%s:%d [%s] alternative sproporzionate' % (fp, n, k))
            if len(norm(c)) > 5 and norm(c) in norm(q): msg.append('%s:%d [%s] risposta nella domanda' % (fp, n, k))
            if keys[k] > 1: msg.append('%s:%d chiave duplicata %s' % (fp, n, k))
        for i in range(len(rows)):
            for j in range(i + 1, len(rows)):
                a_, b_ = rows[i][1], rows[j][1]
                if a_[0] != b_[0]: continue
                s = len(toks(a_[4]) & toks(b_[4])) / max(1, len(toks(a_[4]) | toks(b_[4])))
                if s >= .62 or (s >= .45 and norm(a_[5]) == norm(b_[5])): msg.append('%s:%d~%d quasi-duplicato (%.2f) [%s | %s]' % (fp, rows[i][0], rows[j][0], s, a_[3], b_[3]))
        print('%s: domande %d | per opera %s | «Chi è» %d (%.0f%%) | X %d (%.0f%%)' % (os.path.basename(fp), len(rows), dict(per), chi, 100 * chi / max(1, len(rows)), x, 100 * x / max(1, len(rows))))
        if chi / max(1, len(rows)) > .12: msg.append('%s: troppe domande «Chi è» (>12%%)' % fp)
        if x / max(1, len(rows)) > .07: msg.append('%s: troppa produzione/cast (X>7%%)' % fp)
    for fp in pf:
        n_ = sum(1 for l in open(fp, encoding='utf-8') if l.strip() and not l.startswith('#')); print('%s: profili %d' % (os.path.basename(fp), n_))
    for fp in ff:
        per = collections.Counter(); rel = collections.Counter()
        for l in open(fp, encoding='utf-8'):
            f = l.rstrip('\n').split('¦')
            if len(f) == 7 and not l.startswith('#'): per[f[0]] += 1; rel[f[3]] += 1
        print('%s: fatti %d | per opera %s | relazioni %s' % (os.path.basename(fp), sum(per.values()), dict(per), dict(rel.most_common(6))))
    for m in msg[:80]: print('!!', m)
    print('RISULTATO:', 'OK' if not msg else '%d segnalazioni da correggere' % len(msg))
    return 0 if not msg else 1
if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
