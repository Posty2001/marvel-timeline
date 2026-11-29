#!/usr/bin/env python3
"""Missioni ed Evolution 2.0 — simulatore di bilanciamento (SOLO analisi, nessun codice runtime).

Modello a valore atteso, deterministico, a passo giornaliero. OGNI parametro e' un'IPOTESI di
simulazione dichiarata (non un dato misurato): PROFILI, SOGLIE, CAMPAGNE, MANDATI. Uso:
    python3 tools/missioni2_sim.py [--json out.json] [--md out.md]
"""
import json, math, sys

R = 130                                   # titoli usciti ipotizzati (il vero stato di uscita lo da' l'app)
CHECK = [7, 14, 30, 60, 90, 365]
XP_STAGIONE = 500                         # regola esistente (non modificata)
TETTO_RINNOVABILI = 300                   # PROPOSTA: XP/settimana da Rapporti + Ordine + sostitute (Atlas ha il suo tetto 30/giorno)

PROFILI = {   # azioni per GIORNO ATTIVO (valori attesi); gs = giorni attivi/settimana
 "occasionale": dict(gs=3, tit=0.8, note=0.35, voti=0.45, ep=0.4, dos=4, rel=1.5, quiz=0.6, arc=0.5, sost_max=1, cls=[0, .5, 0, 0], ordine=.5),
 "regolare":    dict(gs=5, tit=1.2, note=0.4, voti=0.6, ep=0.6, dos=6, rel=3, quiz=0.8, arc=0.6, sost_max=1, cls=[1, 1, .2, .1], ordine=.9),
 "intensivo":   dict(gs=7, tit=2.5, note=0.8, voti=1.2, ep=1.2, dos=14, rel=8, quiz=1.5, arc=1.0, sost_max=1, cls=[1, 1, .5, .3], ordine=1.0),
 "veterano":    dict(gs=5, tit=0.1, note=0.3, voti=0.3, ep=0.5, dos=6, rel=3, quiz=0.8, arc=0.6, sost_max=2, cls=[1, 1, .2, .1], ordine=.9,
                     iniz=dict(tit=128, note=30, voti=70, ep=40, dos=30, rel=10, quiz=3, arc=0)),
}

# requisiti DIVERSIFICATI: volume + varieta' (sag saghe, uni universi, mon mondi Quiz, gio giochi) + gesti (gest: confronti, percorsi, universi completati)
SOGLIE = {
 "Agente sul Campo":          [dict(arc=1, gio=1), dict(arc=3, gio=3), dict(arc=5, gio=4)],
 "Analista (Quiz)":           [dict(quiz=1, mon=1), dict(quiz=5, mon=3), dict(quiz=12, mon=5)],
 "Cartografo del Multiverso": [dict(dos=6, uni=2, rel=2), dict(dos=30, uni=7, rel=10, gest=1), dict(dos=70, uni=13, rel=25, gest=3)],
 "Cronista del Tempo":        [dict(tit=3, sag=2, note=1), dict(tit=14, sag=5, note=4, voti=4), dict(tit=30, sag=8, note=8, voti=8, ep=8)],
}
CAMPAGNE = [  # capitoli, titoli distinti del blocco, dossier collegati; l'epilogo e' sempre un'azione NUOVA (mai retroattiva)
 ("Spider-Verse", dict(cap=4, tit=8, dos=5)), ("Genesi Mutante", dict(cap=5, tit=11, dos=7)),
 ("Oltre il Tempo", dict(cap=4, tit=11, dos=6)), ("Infinito", dict(cap=5, tit=14, dos=8)),
 ("Incursione", dict(cap=3, tit=16, dos=4)),   # = Road to Doomsday: 16 titoli, +300 invariato; capitoli e campagna SENZA XP (nessun doppio credito)
]
SOVR, XP_CAP, XP_CAMP = 0.85, 30, 150
XP_SPEC = {"Cronista del Tempo", "Cartografo del Multiverso"}          # Quiz/Arcade: solo prestigio (M7/M8, lettura prudente)
MAND_SENZA_XP = {"Allievo del Quiz", "Mondi del Quiz", "Agente di campo", "Assiduita"}
SOGLIE_V1 = {   # soglie della prima proposta (docs/MISSIONI_EVOLUTION_2_0_PROGETTO.md §7), solo per confronto
 "Cronista del Tempo": [dict(tit=10), dict(tit=40), dict(tit=100)],
 "Cartografo del Multiverso": [dict(dos=10), dict(dos=60), dict(dos=200)],
 "Analista (Quiz)": [dict(quiz=1), dict(quiz=10), dict(quiz=40)],
 "Agente sul Campo": [dict(arc=1), dict(arc=4), dict(arc=12)],
}
MANDATI = {   # 10 mandati di volume x 3 passi (passo 3 = +30 XP, passi 1-2 prestigio); l'11° (Assiduita') e' a tempo: NON blocca catalogo ne' Variante Prima
 "Visionario (titoli)":         ("tit",  [6, 16, 32]),   "Cronista di bordo (note)":   ("note", [3, 6, 12]),
 "Giudice del Multiverso":      ("voti", [4, 9, 16]),    "Serialista (episodi)":       ("ep",   [4, 9, 18]),
 "Esploratore di dossier":      ("dos",  [10, 40, 90]),  "Tessitore del Nexus":        ("rel",  [5, 15, 32]),
 "Viaggiatore tra universi":    ("uni",  [3, 8, 14]),    "Allievo del Quiz":            ("quiz", [3, 8, 16]),
 "Mondi del Quiz":              ("mon",  [2, 3, 4]),     "Agente di campo":             ("arc",  [2, 4, 8]),
}
A_TEMPO = ("Assiduita' (giorni attivi, a tempo)", "att", [5, 14, 30])

def distinti(x, tot, k): return min(tot, round(tot * (1 - math.exp(-x / k))))

def run(nome, P, giorni=365, stagione_capitoli=True, soglie=None, regola='r3', sigilli_stag=10, rapp_sett_max=None):
    SG = soglie or SOGLIE
    a = P["gs"] / 7.0
    ini = P.get("iniz", {})
    cum = {k: ini.get(k, 0) for k in ("tit", "note", "voti", "ep", "dos", "rel", "quiz", "arc")}
    cum.update(att=0, ordini=0, perf=0, stag=0, camp=0, seals=0)
    nuove, gest = 0.0, 0.0
    xp = dict(rapporti=0, ordini=0, classiche=0, sostitute=0, atlas=0, capitoli=0, campagne=0, sigilli=0, mandati=0, archivio=0, stagioni=0)
    retro = 0
    seals, camp_done = {}, {}
    att_acc = miss_week = wk_rapp = wk_rcount = wk_seals = 0.0
    hist = []
    def dist(c):
        return dict(sag=distinti(c["tit"], 13, 12), uni=distinti(c["dos"], 40, 70), mon=distinti(c["quiz"], 6, 14),
                    gio=min(4, math.ceil(c["arc"] * 0.8)) if c["arc"] else 0)
    def chapters(c, solo_xp=False):
        rem_t, rem_d, tot = c["tit"], c["dos"], 0
        for n, k in CAMPAGNE:
            nt, nd = k["tit"] * SOVR, k["dos"]
            q = 0 if (solo_xp and n == "Incursione") else 1      # Incursione = Road to Doomsday: capitoli senza XP (nessun doppio credito)
            if rem_t >= nt and rem_d >= nd: tot += q * (k["cap"] - 1); rem_t -= nt; rem_d -= nd
            else:
                f = min(1.0, max(0.0, rem_t / nt), max(0.0, rem_d / nd)); tot += q * int((k["cap"] - 1) * f); break
        return tot
    def sigilli(d, is_retro):
        nonlocal retro
        out = 0
        m = dict(cum); m.update(dist(cum)); m["gest"] = gest + (min(3, cum["dos"] // 25) if is_retro else 0)
        for sp, liv in SG.items():
            for i, req in enumerate(liv):
                if (sp, i) in seals or (i > 0 and (sp, i - 1) not in seals): continue
                if all(m.get(k, 0) >= v for k, v in req.items()):
                    seals[(sp, i)] = d; x = (0, 25, 50)[i] if sp in XP_SPEC else 0; out += x; cum["seals"] += 1
                    if is_retro: retro += x
                    else: xp["sigilli"] += x
        return out
    sigilli(0, True)
    chap_prev = chapters(cum, True); chap_all_prev = chapters(cum)
    for d in range(1, giorni + 1):
        attivo = math.floor(d * a) > math.floor((d - 1) * a)
        if attivo:
            cum["att"] += 1
            for k in ("tit", "note", "voti", "ep", "dos", "rel", "quiz", "arc"):
                add = P[k]
                if k == "tit": add = min(add, max(0, R - cum["tit"]))
                cum[k] += add
            nuove += P["rel"] / 6 + P["dos"] / 30            # epilogo = azione NUOVA su Atlante (percorso, confronto, relazione)
            gest += P["rel"] / 12 + P["dos"] / 25
            n = min(3, max(1, int(P["tit"] + P["note"] + P["voti"] + P["dos"] / 3 + P["quiz"] + P["ep"])))
            xp["rapporti"] += 5 * n; wk_rapp += 5 * n; wk_rcount += n
            if n == 3:
                cum["perf"] += 1
                if regola == 'sigilli' and (rapp_sett_max is None or wk_seals < rapp_sett_max): miss_week += 1; wk_seals += 1
            att_acc += 2 * P["dos"] + min(10, P["rel"])
        pay = min(30, att_acc)
        if pay > 0: att_acc -= pay; xp["atlas"] += pay
        if d % 7 == 0:
            f = max(0.0, (R - cum["tit"]) / R); w = min(1.0, f * 3)
            comp = [b * w for b in P["cls"]]
            xp["classiche"] += sum(c * v for c, v in zip(comp, [250, 150, 300, 500]))
            ordine = P["ordine"]; xp["ordini"] += 100 * ordine; cum["ordini"] += ordine
            sost = min(4 * (1 - w), P["sost_max"])
            sost_xp = max(0.0, min(100 * sost, TETTO_RINNOVABILI - 100 * ordine - wk_rapp))
            xp["sostitute"] += sost_xp; wk_rapp = 0.0
            wk_seals = 0.0
            if regola != 'sigilli' and wk_rcount >= 10: miss_week += 1      # i Rapporti della settimana valgono UNA sola unita' di Stagione (soglia 10 completati)
            wk_rcount = 0.0
            miss_week += sum(comp) + sost + ordine
        chap = chapters(cum, True); chap_all = chapters(cum)
        if chap > chap_prev: xp["capitoli"] += (chap - chap_prev) * XP_CAP; chap_prev = chap
        if chap_all > chap_all_prev:
            if stagione_capitoli: miss_week += chap_all - chap_all_prev
            chap_all_prev = chap_all
        rem_t, rem_d, needE = cum["tit"], cum["dos"], 0
        for n_, c in CAMPAGNE:
            nt, nd = c["tit"] * SOVR, c["dos"]; needE += 1
            if rem_t >= nt and rem_d >= nd:
                rem_t -= nt; rem_d -= nd
                if n_ not in camp_done and nuove >= needE:
                    camp_done[n_] = d; cum["camp"] += 1
                    xp["campagne"] += 0 if n_ == "Incursione" else XP_CAMP     # Incursione: il +300 e' la regola esistente
                    if (not stagione_capitoli) or regola == 'sigilli': miss_week += 1
            else: break
        while miss_week >= sigilli_stag: miss_week -= sigilli_stag; cum["stag"] += 1; xp["stagioni"] += XP_STAGIONE
        sigilli(d, False)
        m = dict(cum); m.update(dist(cum)); hist.append(m)
    # ---- date di completamento ---------------------------------------------------------------------------
    def first(pred):
        for i, h in enumerate(hist, 1):
            if pred(h): return i
        return None
    def at_least(metric, v): return first(lambda h: h[metric] >= v)
    mand = {n: [at_least(met, s) for s in steps] for n, (met, steps) in MANDATI.items()}
    assid = [at_least(A_TEMPO[1], s_) for s_ in A_TEMPO[2]]
    mand_xp = 30 * sum(1 for n_, v in mand.items() if v[2] is not None and not any(n_.startswith(x) for x in MAND_SENZA_XP))
    xp["mandati"] = mand_xp
    sp_c = {sp: seals.get((sp, 2)) for sp in SG}
    all_sp = max(sp_c.values()) if all(v is not None for v in sp_c.values()) else None
    all_camp = max(camp_done.values()) if len(camp_done) == len(CAMPAGNE) else None
    var = None
    if all_sp and all_camp is not None:
        c2 = sorted(camp_done.values())[1]
        st1 = at_least("stag", 1); n15 = at_least("note", 15)
        if st1 and n15: var = max(all_sp, c2, st1, n15)
    arch = {  # 8 voci dell'Archivio sigillato (condizioni oneste, nascoste solo nel testo)
     "Doppio sguardo (1 confronto)": first(lambda h: h["dos"] >= 20),
     "Ultimo capitolo (1 campagna)": min(camp_done.values()) if camp_done else None,
     "Tre su tre (3 Rapporti in un giorno)": first(lambda h: h["perf"] >= 1),
     "Giornate piene (10 giorni 3/3)": at_least("perf", 10),
     "Nastro completo (5 Ordini)": at_least("ordini", 5),
     "Prima stagione": at_least("stag", 1),
     "Cinque sigilli": at_least("seals", 5),
     "Tre campagne": sorted(camp_done.values())[2] if len(camp_done) >= 3 else None,
    }
    xp["archivio"] = 10 * sum(1 for v in arch.values() if v is not None)
    leg = {"Variante Prima": var, "Custode della Linea (tutte le campagne)": all_camp,
           "Due Stagioni": at_least("stag", 2),
           "Certificazione totale (12 sigilli + mandati passo 2)": (max(all_sp, max(v[1] for v in mand.values())) if all_sp and all(v[1] for v in mand.values()) else None)}
    cat = [all_sp, all_camp, var] + [v[2] for v in mand.values()] + list(arch.values()) + list(leg.values())
    cat_day = max(cat) if all(c is not None for c in cat) else None
    tot = lambda: sum(xp.values())
    return dict(
        profilo=nome, primo_sigillo=min(v for (s, i), v in seals.items() if i == 0) if any(i == 0 for (_, i) in seals) else None,
        spec_complete=sp_c, prima_spec=min([v for v in sp_c.values() if v is not None] or [None]) if any(v is not None for v in sp_c.values()) else None,
        tutte_spec=all_sp, campagne=camp_done, prima_campagna=min(camp_done.values()) if camp_done else None, tutte_campagne=all_camp,
        prima_stagione=at_least("stag", 1), stagioni_365=hist[-1]["stag"], variante=var, catalogo=cat_day,
        mandati_passo3=max(v[2] for v in mand.values()) if all(v[2] for v in mand.values()) else None,
        archivio=max(arch.values()) if all(v is not None for v in arch.values()) else None,
        snapshot={g: {k: round(hist[g - 1][k], 1) for k in ("tit", "dos", "quiz", "arc", "seals", "camp", "stag")} for g in CHECK if g <= giorni},
        xp_comp={k: round(v) for k, v in xp.items()}, xp_totale=round(tot()), retro_xp=round(retro),
        leggendari=leg, mand=mand, arch=arch, assiduita=assid[2],
    )

def xp_a(profilo, giorni, stagione_capitoli=True):
    """XP cumulativo 2.0+Atlas+classiche ai giorni di controllo: rieseguo troncando la simulazione."""
    return run(profilo, PROFILI[profilo], giorni=giorni, stagione_capitoli=stagione_capitoli)["xp_totale"]


def to_md(res):
    A = res["capitoli"]; S = res["stretta"]; V1 = res["soglie_v1_regolare"]
    ok = lambda v, lo, hi: "✓" if v is not None and lo <= v <= hi else "✗"
    L = []
    L.append("# Missioni ed Evolution 2.0 — Simulazioni di bilanciamento\n")
    L.append("Generato da `python3 tools/missioni2_sim.py --md docs/missioni2/SIMULAZIONI_XP.md`. **Ogni numero è una simulazione su ipotesi dichiarate, non una misura**: serve a scegliere le soglie, non a prevedere un utente reale. Nessun blocco temporale artificiale: i giorni sono il tempo che servirebbe a quel profilo, e chi usa l'app di più arriva prima.\n")
    L.append("## 1. Ipotesi\n")
    L.append(f"- Titoli usciti: {R} (ipotesi; il vero stato di uscita lo fornisce l'app). Contenuto finito: le missioni classiche si esauriscono con la guida.")
    L.append("- Profili, azioni per **giorno attivo**: " + "; ".join(f"**{n}** {p['gs']} gg/sett., {p['tit']} titoli, {p['dos']} dossier, {p['quiz']} partite Quiz, {p['arc']} giochi Arcade, {p['ep']} episodi" for n, p in PROFILI.items()) + ". «Regolare» = utente attivo di riferimento. «Veterano» parte con Timeline completata (128 titoli, 30 note, 70 voti, 40 episodi, 30 dossier, 3 partite Quiz).")
    L.append("- XP dei titoli, voti, note, preferiti e distintivi del sistema storico **non sono inclusi** (restano invariati e reversibili); sono inclusi: Atlas (tetto 30/giorno), missioni classiche, Stagioni (+500) e tutte le novità 2.0.")
    L.append(f"- Decisione D-B (approvata): **tetto di {TETTO_RINNOVABILI} XP/settimana** per Rapporti + Ordine + sostitute (le sostitute riempiono il margine). Rapporti 5 XP, max 3/giorno; Ordine 100; capitolo 30 (media 20–40); campagna 150 (Incursione: solo il +300 esistente); sigilli 0/25/50 solo per Cronista e Cartografo (Quiz e Arcade: solo prestigio, nessun XP neppure indiretto oltre ai Rapporti del Quiz); mandati passo 3 = 30 (esclusi Quiz e Arcade); Archivio sigillato 10 a voce; capitoli e campagna **Incursione senza XP** (la Road to Doomsday dà già +300: nessun doppio credito); l'epilogo di ogni campagna è un'azione nuova su Atlante (percorso, confronto o relazione).\n")
    L.append("## 2. Tempi obiettivo (decisione utente 29/11: il veterano non impiega più del regolare)\n")
    TG = {"intensivo": (30, 45), "veterano": (30, 45), "regolare": (60, 90), "occasionale": (120, 180)}
    L.append("| Profilo | Obiettivo catalogo | Simulato (catalogo) | Esito | Variante Prima | Prima Stagione | Tutte le campagne | Assiduità (a tempo, non blocca) |\n|---|---|---|---|---|---|---|---|")
    for n_ in ("intensivo", "veterano", "regolare", "occasionale"):
        o_ = A[n_]; lo, hi = TG[n_]
        L.append(f"| {n_} | {lo}–{hi} gg | {o_['catalogo']} | {ok(o_['catalogo'], lo, hi)} | giorno {o_['variante']} | giorno {o_['prima_stagione']} | giorno {o_['tutte_campagne']} | giorno {o_['assiduita']} |")
    L.append(f"\n**Verifiche**: veterano ({A['veterano']['catalogo']}) ≤ regolare ({A['regolare']['catalogo']}): " + ("✓" if A['veterano']['catalogo'] <= A['regolare']['catalogo'] else "✗") + ". Nessun traguardo di Variante Prima dipende da un obiettivo a tempo: l'**Assiduità** (5/14/30 giorni attivi) è fuori dal catalogo e dai requisiti di Variante Prima; nessun obbligo di rivedere titoli. Il veterano attivo ha la **stessa frequenza del regolare** (5 giorni/settimana); parte con la Timeline completata ed è quindi più veloce sui contatori, ma gli epiloghi delle campagne e i gesti restano azioni nuove.\n")
    r = A["regolare"]
    L.append("Tempi del profilo regolare: primo sigillo giorno " + str(r['primo_sigillo']) + ", prima campagna giorno " + str(r['prima_campagna']) + ", prima specializzazione giorno " + str(r['prima_spec']) + ", prima Stagione giorno " + str(r['prima_stagione']) + ", tutte le specializzazioni giorno " + str(r['tutte_spec']) + ".\n")
    L.append("**Stagioni**: contano missioni classiche, sostitute, Ordini, campagne concluse, **capitoli di campagna** (decisione D-C) e i **Rapporti giornalieri** (una sola unità a settimana quando se ne completano almeno 10; contati una volta, non per ogni Rapporto). Con la sola regola stretta (senza capitoli) la prima Stagione del regolare arriva al giorno " + str(S['regolare']['prima_stagione']) + ". **Ogni Stagione vale sempre +500 XP** (decisione D-D, regola esistente invariata).\n")
    L.append("## 3. Tutti i profili (soglie proposte v2)\n")
    L.append("| Profilo | 1° sigillo | 1ª campagna | 1ª spec. | Tutte spec. | Tutte campagne | 1ª Stagione | Variante Prima | Catalogo | Stagioni/anno |\n|---|---|---|---|---|---|---|---|---|---|")
    for n, o in A.items():
        f = lambda v: "—" if v is None else str(v)
        L.append(f"| {n} | {f(o['primo_sigillo'])} | {f(o['prima_campagna'])} | {f(o['prima_spec'])} | {f(o['tutte_spec'])} | {f(o['tutte_campagne'])} | {f(o['prima_stagione'])} | {f(o['variante'])} | {f(o['catalogo'])} | {o['stagioni_365']} |")
    L.append("\nGiorni dall'inizio; «—» = non completato entro 365 giorni. Il **veterano** riceve il riconoscimento retroattivo (titoli, note, voti, dossier già registrati) e deve compiere azioni nuove per gli epiloghi delle campagne, per i gesti del Cartografo e per Quiz/Arcade. Il profilo **occasionale** impiega mesi: nessuna penalità, il catalogo resta ad attenderlo.\n")
    L.append("## 4. Soglie precedenti e soglie proposte\n")
    v = V1
    L.append(f"Con le soglie della prima proposta (Cronista 10/40/100 titoli, Cartografo 10/60/200 dossier, Quiz 1/10/40, Arcade 1/4/12) il profilo regolare avrebbe: primo sigillo giorno {v['primo_sigillo']}, prima specializzazione giorno {v['prima_spec']}, tutte le specializzazioni giorno {v['tutte_spec']}: **fuori dagli obiettivi** (contatori ripetitivi, centinaia di azioni identiche). Le soglie v2 diversificano i requisiti:\n")
    L.append("| Specializzazione | Provvisorio | Autorizzato | Certificato |\n|---|---|---|---|")
    nomi = {"tit": "titoli", "note": "note", "voti": "voti", "ep": "episodi", "dos": "dossier", "rel": "relazioni Nexus", "quiz": "partite Quiz valide", "arc": "giochi Arcade completati", "sag": "saghe diverse", "uni": "universi diversi", "mon": "mondi Quiz diversi", "gio": "giochi diversi", "gest": "gesti (confronto, percorso, universo completato)"}
    for sp, liv in SOGLIE.items():
        L.append(f"| {sp} | " + " | ".join(", ".join(f"{vv} {nomi[k]}" for k, vv in req.items()) for req in liv) + " |")
    L.append("\n## 5. Evoluzione nel tempo (7, 14, 30, 60, 90 giorni)\n")
    for n in ("regolare", "veterano", "intensivo", "occasionale"):
        L.append(f"**{n.capitalize()}**\n\n| Giorno | Titoli | Dossier | Partite Quiz | Giochi Arcade | Sigilli (su 12) | Campagne (su 5) | Stagioni | XP cumulati* |\n|---|---|---|---|---|---|---|---|---|")
        for g in (7, 14, 30, 60, 90, 365):
            sn = A[n]["snapshot"][g] if g in A[n]["snapshot"] else A[n]["snapshot"][str(g)]
            L.append(f"| {g} | {sn['tit']:.0f} | {sn['dos']:.0f} | {sn['quiz']:.0f} | {sn['arc']:.0f} | {sn['seals']:.0f} | {sn['camp']:.0f} | {sn['stag']:.0f} | {res['xp_ai_giorni'][n][g] if g in res['xp_ai_giorni'][n] else res['xp_ai_giorni'][n][str(g)]:,} |")
        L.append("")
    L.append("\\* XP = Atlas (tetto 30/giorno) + classiche + Stagioni + novità 2.0; senza gli XP storici di titoli, voti, note, preferiti e distintivi. Il totale include anche, per il veterano, gli XP una tantum dei sigilli riconosciuti retroattivamente (v. §7).\n")
    L.append("## 6. Da dove arrivano gli XP (90 e 365 giorni sono nella tabella §5; composizione a 365 giorni)\n")
    keys = ["rapporti", "ordini", "sostitute", "classiche", "atlas", "capitoli", "campagne", "sigilli", "mandati", "archivio", "stagioni"]
    L.append("| Profilo | " + " | ".join(keys) + " | Totale |\n|" + "---|" * (len(keys) + 2))
    for n, o in A.items():
        L.append(f"| {n} | " + " | ".join(f"{o['xp_comp'][k]:,}" for k in keys) + f" | {o['xp_totale']:,} |")
    L.append("\n**Lettura.** Le novità 2.0 non aprono una fonte infinita: Rapporti + Ordine + sostitute valgono al massimo 300 XP/settimana, pari a una sola missione classica da 250–300. La voce più grande resta la **Stagione** (+500, regola esistente non modificata): con più missioni utili le Stagioni arrivano più spesso. Decisione D-D: **+500 sempre**; l'equilibrio è garantito dal tetto settimanale e dal numero di unità richieste per Stagione, non dal valore della ricompensa.\n")
    L.append("## 7. Retroattività e veterano\n")
    vt = A["veterano"]
    L.append(f"- Riconoscimento retroattivo **solo** da dati già registrati e verificabili (titoli visti, note, voti, dossier esplorati con data, partite e giochi registrati). Nessun obbligo di rivedere nulla.\n- XP retroattivi una tantum dei sigilli già soddisfatti dal veterano: **{vt['retro_xp']} XP** (proposta: assegnati, perché sono certificazioni nuove, non titoli ricalcolati). I capitoli di campagna riconosciuti retroattivamente danno **solo prestigio**; l'XP dei capitoli si assegna solo ai progressi nuovi; così non si duplica l'XP già dato dal titolo visto.\n- Gli XP reversibili del sistema storico non diventano permanenti: restano calcolati come oggi.\n")
    L.append("## 8. Catalogo iniziale e attività rinnovabili\n")
    L.append("- **Catalogo iniziale (finito)**: 5 campagne, 12 sigilli (4 specializzazioni × 3 livelli), 11 mandati permanenti (10 di volume + Assiduità a tempo, fuori dal catalogo), 8 voci di Archivio sigillato, 4 mandati leggendari incluso Variante Prima. Regolare: completo al giorno " + str(r['catalogo']) + ".")
    L.append("- **Rinnovabili (restano dopo la padronanza)**: Rapporti del giorno, Ordine della settimana, sostitute, Stagioni (ciclo di nomi e titoli, nessun azzeramento dei progressi permanenti), missioni classiche finché c'è contenuto, XP Atlas, obiettivi personali e **nuove campagne/capitoli** che arrivano con ogni nuova uscita o espansione dei dati.\n")
    L.append("## 9. Sensibilità (profilo regolare, tutte le azioni per giorno attivo moltiplicate)\n")
    L.append("| Ritmo | 1° sigillo | 1ª campagna | 1ª spec. | Tutte spec. | Tutte campagne | 1ª Stagione | Variante | Catalogo |\n|---|---|---|---|---|---|---|---|---|")
    for f_ in (0.7, 1.0, 1.5):
        P_ = dict(PROFILI["regolare"])
        for k_ in ("tit", "note", "voti", "ep", "dos", "rel", "quiz", "arc"): P_[k_] = P_[k_] * f_
        o_ = run("regolare", P_)
        L.append(f"| ×{f_} | {o_['primo_sigillo']} | {o_['prima_campagna']} | {o_['prima_spec']} | {o_['tutte_spec']} | {o_['tutte_campagne']} | {o_['prima_stagione']} | {o_['variante']} | {o_['catalogo']} |")
    L.append("\nA ritmo ×0,7 il catalogo supera i 90 giorni; a ×1,5 si chiude in poco più di 60 (e tutto il resto avviene prima): nessun blocco impedisce di andare veloci. Le soglie vanno ricalibrate sul collaudo reale (M16: il catalogo effettivo si approva prima dello sviluppo).")
    return "\n".join(L) + "\n"


def sezione_sigilli():
    """Confronto della regola di Stagione a sigilli (richiesta utente 29/11 16:04) con la regola precedente e due alternative NON applicate."""
    rows = [("Regola v3 (unità settimanale Rapporti)", dict()), ("**Regola dell'utente (sigilli)**", dict(regola='sigilli')),
            ("Alt. B (non applicata): Rapporti max 3 sigilli/settimana", dict(regola='sigilli', rapp_sett_max=3)),
            ("Alt. C (non applicata): 14 sigilli per Stagione", dict(regola='sigilli', sigilli_stag=14))]
    L = ["## 10. Regola di Stagione a sigilli (richiesta dell'utente, 29/11 16:04) — simulazione, NON implementata\n",
         "Sigilli: 3 Rapporti nello stesso giorno (max 1/giorno) · missione classica · sostitutiva · Ordine · capitolo · campagna conclusa; 10 sigilli = Stagione, +500 XP (invariato).\n",
         "| Regola | Profilo | 1ª Stagione | Stagioni/anno | XP da Stagioni/anno | XP totale/anno | Quota Stagioni | Variante Prima | Catalogo |\n|---|---|---|---|---|---|---|---|---|"]
    for nome, kw in rows:
        for n in ("intensivo", "veterano", "regolare", "occasionale"):
            o = run(n, PROFILI[n], **kw); x = o["xp_comp"]
            L.append(f"| {nome} | {n} | giorno {o['prima_stagione']} | {o['stagioni_365']} | {x['stagioni']:,} | {o['xp_totale']:,} | {x['stagioni']/o['xp_totale']*100:.0f}% | giorno {o['variante']} | giorno {o['catalogo']} |")
    L.append("\n**Squilibri**: con la regola dell'utente il regolare passa da ~19 a ~40 Stagioni/anno (≈ una ogni 9 giorni) e le Stagioni diventano il 43–50% degli XP simulati; ogni Stagione (500 XP) vale più del tetto settimanale di 300 XP dei rinnovabili. Il motivo è che il sigillo dei Rapporti è quasi quotidiano (5 al giorno-attivo-settimana) e pesa da solo metà della Stagione. Tempi di catalogo, Variante Prima e tutte le soglie restano invariati (le Stagioni non sono un requisito di catalogo oltre a «Prima Stagione» e «Due Stagioni»). Nessuna ricompensa è stata modificata: le alternative B/C sono solo numeri per la tua decisione.\n")
    return "\n".join(L) + "\n"

if __name__ == "__main__":
    res = {}
    for var in (True, False):
        res["capitoli" if var else "stretta"] = {n: run(n, p, stagione_capitoli=var) for n, p in PROFILI.items()}
    xpt = {n: {g: xp_a(n, g) for g in CHECK} for n in PROFILI}
    res["xp_ai_giorni"] = xpt
    res["soglie_v1_regolare"] = run("regolare", PROFILI["regolare"], soglie=SOGLIE_V1)
    if "--md" in sys.argv: open(sys.argv[sys.argv.index("--md") + 1], "w").write(to_md(res) + "\n" + sezione_sigilli())
    if "--json" in sys.argv:
        json.dump(res, open(sys.argv[sys.argv.index("--json") + 1], "w"), indent=1, ensure_ascii=False, default=str)
    for var in ("capitoli", "stretta"):
        print("== Stagione:", var)
        for n, o in res[var].items():
            print(f"{n:11s} 1°sig {o['primo_sigillo']} 1°spec {o['prima_spec']} tutte {o['tutte_spec']} 1°camp {o['prima_campagna']} "
                  f"tutteC {o['tutte_campagne']} stag {o['prima_stagione']}({o['stagioni_365']}/anno) var {o['variante']} mand3 {o['mandati_passo3']} arch {o['archivio']} CATALOGO {o['catalogo']}")
    print(xpt)
    print({n: (o["xp_comp"], o["retro_xp"]) for n, o in res["capitoli"].items()})
