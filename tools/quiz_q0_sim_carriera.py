#!/usr/bin/env python3
"""Quiz 2.0 · Q0/D7 — simulazione (NON implementazione) della Carriera con la formula PRELIMINARE indicata dall'utente il 04/12/2026.
Concetto nuovo risposto correttamente: Principiante +1, Intermedia +2, Esperto +3, Leggenda +4. Errore consolidato +2. Primo completamento livello +5.
Prima Prova Suprema +25, prima medaglia d'oro per Prova +15, prima vittoria Leggenda +30 (interpretazione: PER CIASCUNA delle 9 Prove — da confermare).
Ripetizione di concetti già padroneggiati: nessun PC. Modello del giocatore e parametri = IPOTESI dichiarate sotto, da calibrare con dati reali. Uso: python3 tools/quiz_q0_sim_carriera.py"""
import random, statistics, json, sys
GR = [('Recluta', 0), ('Ricercatore', 100), ('Archivista', 250), ('Analista', 500), ('Custode della Conoscenza', 850), ('Maestro del Multiverso', 1300), ('Enciclopedia Vivente', 1900), ('Onnisciente', 2500)]
DIFF_MIX = [(1, .20, .93), (2, .40, .85), (3, .30, .75), (4, .10, .55)]   # (livello PC, quota nel pool, probabilità di risposta corretta)
Q_MIN = 0.4   # minuti per domanda (10 domande ≈ 4 min)
def player(pool, min_day, seed, days=730, p_new=0.75, mastery_days=1):
    r = random.Random(seed); lv = [r.choices([1, 2, 3, 4], [d[1] for d in DIFF_MIX])[0] for _ in range(pool)]
    state = [0] * pool  # 0 mai visto, 1 sbagliato (non ancora consolidato), 2 corretto, 3 consolidato/padroneggiato
    last_day = [-9] * pool; pc = 0; unseen = list(range(pool)); r.shuffle(unseen); seen = []; hist = []
    levels = 0; prove = 0; gold = 0; leg = 0; got = {}
    for day in range(days):
        if r.random() < 0.85:   # giorni attivi
            for _ in range(int(min_day / Q_MIN)):
                if unseen and (not seen or r.random() < p_new): c = unseen.pop(); seen.append(c)
                else: c = r.choice(seen)
                ok = r.random() < DIFF_MIX[lv[c] - 1][2]
                if state[c] == 0:
                    if ok: pc += lv[c]; state[c] = 2
                    else: state[c] = 1
                elif state[c] == 1 and ok and day - last_day[c] >= mastery_days: pc += 2; state[c] = 3   # errore consolidato: risposta corretta in un giorno successivo
                elif state[c] == 2 and ok and day - last_day[c] >= mastery_days: state[c] = 3             # padroneggiato: nessun PC
                elif state[c] == 1 and not ok: pass
                last_day[c] = day
            # campagna: ~1 livello ogni 2 giorni attivi (principali e facoltativi, 90 totali)
            if levels < 90 and r.random() < 0.5 and min_day >= 10: levels += 1; pc += 5
            # prove supreme: una nuova prova ogni ~9 giorni attivi dopo 20 giorni di gioco
            if day > 20 and prove < 9 and r.random() < 0.11: prove += 1; pc += 25
            if prove > gold and r.random() < 0.05: gold += 1; pc += 15
            if gold > leg and r.random() < 0.03: leg += 1; pc += 30
        hist.append(pc)
    out = {}
    for g, th in GR:
        d = next((i for i, v in enumerate(hist) if v >= th), None); out[g] = d
    return out, hist[-1]
def run(pool, mins, n=120):
    res = [player(pool, mins, s) for s in range(n)]; tab = {}
    for g, th in GR:
        ds = [x[0][g] for x in res]; reached = [d for d in ds if d is not None]
        tab[g] = (statistics.median(reached) if len(reached) > n * .5 else None, round(100 * len(reached) / n))
    return tab, statistics.median(x[1] for x in res)
if __name__ == '__main__':
    rows = []
    for pool in (1792, 3000, 5000):
        for mins in (10, 20, 45):
            tab, fin = run(pool, mins); rows.append({'pool': pool, 'min_giorno': mins, 'giorni_mediani': {g: tab[g][0] for g, _ in GR}, 'raggiunto_%': {g: tab[g][1] for g, _ in GR}, 'PC_a_730_giorni': fin})
    json.dump(rows, open('/tmp/q0_carriera_sim.json', 'w'), indent=1)
    for r in rows:
        print('pool %5d · %2d min/g · PC a 2 anni %5d · ' % (r['pool'], r['min_giorno'], r['PC_a_730_giorni']) + ' · '.join('%s %s' % (g.split()[0][:5], ('%dg' % r['giorni_mediani'][g]) if r['giorni_mediani'][g] is not None else '—') for g, _ in GR[1:]))
