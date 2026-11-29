#!/usr/bin/env python3
"""Missioni ed Evolution 2.0 — anteprime v2 (SOLO direzione grafica; nessuna modifica al runtime).
Genera HTML in docs/missioni2/v2/ e PNG ad alta risoluzione in docs/missioni2/v2/png/, poi esegue l'audit
(overflow orizzontale, bersagli < 44 px, contrasto WCAG peggior caso). Uso: python3 tools/missioni2_anteprime.py [--solo nome]"""
import os, sys, json, re
sys.path.insert(0, os.path.dirname(__file__))
from missioni2_ui_lib import *

ROOT = os.path.join(os.path.dirname(__file__), "..", "docs", "missioni2", "v2")
PNG = os.path.join(ROOT, "png")

def fasc(title, desc, steps_ok, steps_tot, xp, kind="pr", num="", big=False, foot=None):
    stt = {"pr": st("pr", "In corso"), "ok": st("ok", "Completata"), "av": st("av", "Disponibile"), "lk": st("lk", "Bloccata")}[kind]
    return (f'<article class="fasc {"big" if big else ""}"><span class="num">{num}</span><div class="row sp" style="margin-bottom:6px">{stt}</div>'
            f'<h3>{title}</h3><p>{desc}</p><div class="foot"><span>{tape(steps_ok, steps_tot, steps_ok if kind=="pr" else None)}</span><span><b>+{xp} XP</b></span></div></article>')

# ------------------------------------------------------------------ iPhone ----------------------------------------
def s_oggi():
    return (top("Centrale Operazioni", "TVA · Oggi, 29 novembre", back=False) + tabs("oggi") +
        '<div class="card" style="margin-bottom:6px"><div class="row sp"><div><div class="kick">Stagione «Cartografia»</div><div style="font:600 17px var(--serif)">Sigilli 4 di 10</div></div>'
        '<div class="ring" style="--p:40;--c:var(--amber)" data-t="4/10"></div></div><div class="pbar"><b style="width:40%"></b></div></div>'
        '<div class="sec"><span>Rapporti del giorno</span><b>10 / 15 XP</b></div>'
        + fasc("Segna come visto un titolo", "Un titolo nuovo della Timeline conta come Rapporto.", 1, 1, 5, "ok", "R·01") +
        fasc("Esplora un dossier mai aperto", "Apri una scheda dell'Atlante che non hai ancora consultato.", 1, 1, 5, "ok", "R·02") +
        fasc("Gioca un mondo mai giocato", "Una partita valida in un mondo del Quiz nuovo per te.", 0, 1, 5, "av", "R·03") +
        '<div class="sec"><span>Ordine della settimana</span><b>2 di 3 passi</b></div>'
        '<article class="fasc big"><div class="row sp" style="margin-bottom:6px">' + st("pr", "In corso") + '<span class="stamp s">URGENTE</span></div>'
        '<div class="kick">Ordine N°47</div><h3>Dal titolo al dossier</h3><p>Un titolo di una saga in corso, il dossier di un personaggio che vi compare, una partita Quiz valida.</p>'
        '<div style="margin-top:10px">'
        '<div class="step ok"><span class="dot">✓</span><div><b>Titolo di una saga in corso</b><small><span class="sect">Timeline</span>Iron Man 2</small></div><span></span></div>'
        '<div class="step ok"><span class="dot">✓</span><div><b>Dossier di un personaggio presente</b><small><span class="sect">Atlante</span>Nick Fury</small></div><span></span></div>'
        '<div class="step pr"><span class="dot">3</span><div><b>Una partita Quiz valida</b><small><span class="sect">Quiz</span>Qualsiasi mondo</small></div><span></span></div></div>'
        '<div class="foot"><span>Rinnovabile ogni settimana</span><b>+100 XP</b></div></article>'
        '<div class="sec"><span>I miei obiettivi</span><b>2 di 3</b></div>'
        '<div class="card"><div class="row sp"><div><h4>Operazione Infinito</h4><small class="note">Capitolo II · La squadra</small></div><div class="ring" style="--p:30;--c:var(--cy)" data-t="30%"></div></div></div>')

def s_fascicolo():
    return (top("Fascicolo di missione", "Ordine della settimana") +
        '<article class="fasc big" style="margin-top:12px"><div class="row sp" style="margin-bottom:8px">' + st("pr", "In corso") + '<span class="stamp">PRIORITÀ</span></div>'
        '<div class="kick">Ordine N°47 · 3 passi</div><h3 style="font-size:24px">Dal titolo al dossier</h3><p>Tre gesti naturali su tre sezioni diverse. Nessun obbligo di ordine: puoi farli quando vuoi entro domenica.</p>'
        '<div style="margin-top:6px">' + tape(2, 3, 2) + '</div></article>'
        '<div class="sec"><span>Passi del fascicolo</span><b>2 / 3</b></div><div class="card">'
        '<div class="step ok"><span class="dot">✓</span><div><b>Titolo di una saga in corso</b><small><span class="sect">Timeline</span>Iron Man 2 · 26 nov</small></div><span class="xp">fatto</span></div>'
        '<div class="step ok"><span class="dot">✓</span><div><b>Dossier di un personaggio presente</b><small><span class="sect">Atlante</span>Nick Fury · 28 nov</small></div><span class="xp">fatto</span></div>'
        '<div class="step pr"><span class="dot">3</span><div><b>Una partita Quiz valida</b><small><span class="sect">Quiz</span>Qualsiasi mondo · scegli tu</small></div><span class="xp">ora</span></div></div>'
        '<div class="sec"><span>Ricompensa</span></div><div class="card"><div class="row sp"><div><h4>Timbro dell\'Ordine</h4><small class="note">Si ottiene al terzo passo</small></div><span class="xp" style="font-size:20px">+100 XP</span></div>'
        '<p class="note" style="margin-top:8px">Rinnovabile: un nuovo Ordine ogni lunedì. Nessuna penalità se salti una settimana.</p></div>'
        '<div style="margin-top:18px;display:grid;gap:10px"><a class="btn pri wide" href="#">Apri il Quiz</a><a class="btn wide" href="#">Scegli come obiettivo personale</a></div>')

def s_campagne():
    def c(name, art, sub, p, n, stt):
        return (f'<div class="hero" style="height:176px;margin-bottom:14px">{hero_art(art)}<div class="scrim"></div><div class="tr">{stt}</div>'
                f'<div class="tx"><div class="kick">{sub}</div><h3 style="font-size:23px">{name}</h3><div class="pbar"><b style="width:{p}%"></b></div></div></div>')
    return (top("Campagne", "Operazioni", back=False) + tabs("camp") +
        c("Operazione Infinito", "infinito", "Infinity Saga · 5 capitoli", 30, 5, st("pr", "In corso")) +
        c("Operazione Spider-Verse", "spider", "14 titoli · 5 capitoli", 100, 5, st("ok", "Conclusa")) +
        c("Genesi Mutante", "mutante", "Fox-Verse · 5 capitoli", 12, 5, st("av", "Disponibile")) +
        c("Oltre il Tempo", "tempo", "Multiverse Saga · bozza", 0, 5, st("lk", "Si apre dopo 1 campagna")) +
        c("Incursione", "incursione", "Road to Doomsday", 56, 4, st("pr", "In corso")))

def s_campagna_infinito():
    chs = [("I", "Le origini", "ok", "N°041–050 · 2 titoli + dossier", "+30"), ("II", "La squadra", "pr", "N°051–062 · 1 di 2 titoli, dossier", "+30"),
           ("III", "La frattura", "av", "N°063–078 · 2 titoli + dossier", "+30"), ("IV", "Verso la fine", "lk", "N°079–087", "+30"), ("V", "Il dopo", "lk", "N°088–092 + epilogo", "+30")]
    out = ""
    for n, t, k, d, xp in chs:
        cls = k
        stt = {"ok": st("ok", "Compiuto"), "pr": st("pr", "In corso"), "av": st("av", "Aperto"), "lk": st("lk", "Chiuso")}[k]
        out += f'<div class="chap {cls}"><div class="n">{n}</div><div class="card {"lk" if k=="lk" else ""}"><div class="row sp"><h4>{t}</h4><span class="xp">{xp} XP</span></div><div class="note" style="margin:4px 0 8px">{d}</div>{stt}</div></div>'
    return ('<div class="hero" style="height:300px;margin:-14px -16px 0;border-radius:0 0 18px 18px;border-width:0 0 1px 0">' + hero_art("infinito", 400, 300) + '<div class="scrim"></div>'
        '<div class="top" style="position:absolute;left:16px;top:calc(env(safe-area-inset-top,0px) + 14px)"><a class="back" href="#" aria-label="Indietro">' + ICON["back"] + '</a></div>'
        '<div class="tx"><div class="kick">Infinity Saga · N°041–092</div><h3>Operazione Infinito</h3><div class="row" style="margin-top:8px;gap:8px">' + st("pr", "Capitolo II di 5") + '<span class="pill">+150 XP chiusura</span></div></div></div>'
        '<p style="margin:16px 0 4px;color:#d9ccb2">Dieci titoli da una saga di cinquantadue, cinque dossier e un epilogo nell\'Atlante. Scegli tu quali titoli.</p>'
        '<div class="sec"><span>Capitoli</span><b>1 di 5</b></div>' + out +
        '<div class="sec"><span>Ricompensa esclusiva</span></div><div class="card foil" style="display:grid;grid-template-columns:64px 1fr;gap:12px;align-items:center">' + emblem("cart", 3, 60, C["gold"]) +
        '<div><h4>Archivista dell\'Infinito</h4><small class="note">Titolo + emblema · sbloccati alla chiusura</small></div></div>')

def s_capitolo():
    return (top("Capitolo II · La squadra", "Operazione Infinito") +
        '<div class="scene" style="height:150px;margin:12px 0">' + scene_art("rete", 360, 150) + '</div>'
        '<article class="fasc big"><span class="num">N°051–062</span><div class="row sp" style="margin-bottom:8px">' + st("pr", "In corso") + '<span class="xp">+30 XP</span></div>'
        '<h3>Riunire la squadra</h3><p>Due titoli di questo blocco e un dossier di chi la compone. Scegli quelli che preferisci.</p></article>'
        '<div class="sec"><span>Obiettivi · su due sezioni</span><b>2 / 3</b></div><div class="card">'
        '<div class="req ok"><span class="ck">✓</span><span>The Avengers (N°051)</span><span class="v"><span class="sect">Timeline</span></span></div>'
        '<div class="req"><span class="ck"></span><span>Un secondo titolo tra N°052–062</span><span class="v"><span class="sect">Timeline</span></span></div>'
        '<div class="req ok"><span class="ck">✓</span><span>Dossier di un membro della squadra</span><span class="v"><span class="sect">Atlante</span></span></div></div>'
        '<div class="sec"><span>Titoli ancora scelta tua</span></div><div class="card" style="padding:4px 12px">'
        '<div class="req"><span class="ck"></span><span>Marvel One-Shot: Item 47</span><span class="v">N°052</span></div>'
        '<div class="req"><span class="ck"></span><span>Iron Man 3</span><span class="v">N°053</span></div>'
        '<div class="req"><span class="ck"></span><span>Thor: The Dark World</span><span class="v">N°055</span></div>'
        '<div class="req"><span class="redact" style="width:150px"></span><span></span><span class="v">N°058 · futuro</span></div></div>'
        '<p class="note" style="margin-top:10px">Se hai già visto un titolo, conta subito. Nessun contenuto da rivedere.</p>')

def s_stagione():
    seal = "".join(f'<div class="{"f" if i<4 else ("n" if i==4 else "")}">{i+1}</div>' for i in range(10))
    arch = [("Doppio sguardo", "ok", "Un confronto tra universi", 1), ("Ultimo capitolo", "ok", "Una campagna conclusa", 1), ("Tre su tre", "ok", "Tre Rapporti in un giorno", 1),
            ("Nastro completo", "lk", "", 0), ("Prima stagione", "lk", "", 0), ("Cinque sigilli", "lk", "", 0)]
    ar = ""
    for t, k, d, o in arch:
        if o: ar += f'<div class="card" style="padding:10px"><div class="row" style="gap:8px">{emblem("var",2,34,C["gold"],False)}<div><h4 style="font-size:14px">{t}</h4><small class="note" style="font-size:11px">{d}</small></div></div></div>'
        else: ar += f'<div class="card lk" style="padding:10px"><div class="row" style="gap:8px"><span style="color:var(--dim)">{ICON["key"].replace("<svg","<svg width=26 height=26")}</span><div><h4 style="font-size:14px;color:var(--dim)">Voce sigillata</h4><small class="note" style="font-size:11px"><span class="redact" style="width:80px"></span></small></div></div></div>'
    return (top("Stagione", "Centrale Operazioni", back=False) + tabs("stag") +
        '<article class="fasc big"><span class="num">Stagione 1</span><div class="row sp" style="margin-bottom:8px">' + st("pr", "In corso") + '</div>'
        '<h3 style="font-size:26px">Cartografia</h3><p>Dieci missioni compiute, di qualsiasi tipo, chiudono la Stagione. Ogni capitolo di campagna conta.</p>'
        f'<div class="seal10">{seal}</div><div class="foot"><span>4 sigilli su 10</span><b>+500 XP · Stagione</b></div></article>'
        '<div class="sec"><span>Ultimi sigilli</span></div><div class="card"><div class="step ok"><span class="dot">✓</span><div><b>Rapporto: Esplora un dossier</b><small>oggi</small></div><span></span></div>'
        '<div class="step ok"><span class="dot">✓</span><div><b>Capitolo I · Le origini</b><small>Operazione Infinito · ieri</small></div><span></span></div></div>'
        '<div class="sec"><span>Archivio sigillato</span><b>3 di 8 aperti</b></div><div class="g2">' + ar + '</div>')

def s_evoluzione():
    def sp(nome, sub, kind, lv, col, tint, chain, note):
        ch = "".join(f'<span class="{"f" if i<lv else ("n" if i==lv else "")}" style="--c:{col}">{n}</span>' for i, n in enumerate(chain))
        return (f'<div class="spec" style="--tint:{tint}">{emblem(kind, lv, 72, col)}<div><div class="kick">{sub}</div><h3>{nome}</h3><div class="chain">{ch}</div><div class="note">{note}</div></div></div>')
    return (top("Evoluzione", "Centrale Operazioni", back=False) + tabs("evo") +
        sp("Cronista del Tempo", "Timeline", "cron", 2, C["gold"], "rgba(227,199,155,.16)", ["Provv.", "Autor.", "Cert."], "2 sigilli · 24 / 30 titoli per il terzo") +
        sp("Cartografo del Multiverso", "Atlante", "cart", 1, C["cy"], "rgba(79,208,255,.16)", ["Provv.", "Autor.", "Cert."], "1 sigillo · 14 / 30 dossier per il secondo") +
        sp("Analista", "Quiz · prestigio", "anal", 0, C["vio"], "rgba(180,138,224,.16)", ["Provv.", "Autor.", "Cert."], "Nessun sigillo ancora") +
        sp("Agente sul Campo", "Arcade · prestigio", "age", 0, C["red"], "rgba(255,92,95,.14)", ["Provv.", "Autor.", "Cert."], "Nessun sigillo ancora") +
        '<div class="foil" style="padding:16px;display:grid;grid-template-columns:72px 1fr;gap:12px;align-items:center;margin-top:4px">' + emblem("var", 0, 66, C["gold"]) +
        '<div><div class="kick">Leggendario</div><h3 style="font:600 20px var(--serif)">Variante Prima</h3><div class="note">3 sigilli su 12 · 2 campagne · 1 Stagione · 15 note</div></div></div>')

def s_spec():
    return (top("Cartografo del Multiverso", "Specializzazione") +
        '<div class="spec" style="--tint:rgba(79,208,255,.2);margin-top:12px;grid-template-columns:96px 1fr">' + emblem("cart", 1, 92, C["cy"]) + '<div><div class="kick">Atlante · 1 sigillo su 3</div><h3 style="font-size:23px">Cartografo</h3><div class="chain"><span class="f" style="--c:var(--cy)">Provv.</span><span class="n" style="--c:var(--cy)">Autor.</span><span>Cert.</span></div></div></div>'
        '<div class="sec"><span>Sigillo Autorizzato</span><b style="color:var(--cy)">+25 XP</b></div><div class="card">'
        '<div class="req ok"><span class="ck">✓</span><span>Dossier esplorati</span><span class="v">30 / 30</span></div>'
        '<div class="req"><span class="ck"></span><span>Universi visitati</span><span class="v">5 / 7</span></div>'
        '<div class="req"><span class="ck"></span><span>Relazioni del Nexus seguite</span><span class="v">7 / 10</span></div>'
        '<div class="req"><span class="ck"></span><span>Un gesto: confronto, percorso o universo completato</span><span class="v">0 / 1</span></div>'
        '<div class="pbar"><b style="width:68%;background:linear-gradient(90deg,var(--cy),var(--gold))"></b></div></div>'
        '<div class="sec"><span>Prossimi sigilli</span></div><div class="g2"><div class="card" style="text-align:center">' + emblem("cart", 2, 60, C["cy"], False) +
        '<h4 style="font-size:14px;margin-top:6px">Autorizzato</h4><div class="note">+25 XP</div></div><div class="card lk" style="text-align:center">' + emblem("cart", 0, 60, C["cy"], False) +
        '<h4 style="font-size:14px;margin-top:6px;color:var(--dim)">Certificato</h4><div class="note">+50 XP</div></div></div>'
        '<p class="note" style="margin-top:12px">I requisiti restano sempre visibili. Ogni gesto conta anche se compiuto prima di oggi.</p>')

def s_mandati():
    def m(t, p, steps, cur):
        return (f'<div class="card" style="margin-bottom:10px"><div class="row sp"><h4>{t}</h4><span class="xp">{p}</span></div>{tape(steps, 3, cur)}<small class="note" style="display:block;margin-top:6px">Passo {steps+1 if steps<3 else 3} di 3</small></div>')
    return (top("Mandati", "Evoluzione") +
        '<div class="sec"><span>Mandati permanenti</span><b>11</b></div>' + m("Visionario", "25 / 60 titoli", 2, 2) + m("Cronista di bordo", "6 / 8 note", 1, 1) + m("Viaggiatore tra universi", "9 / 16", 2, 2) + m("Assiduità", "21 / 45 giorni", 2, 2) +
        '<div class="sec"><span>Mandati leggendari</span><b>solo prestigio</b></div>'
        '<div class="foil" style="padding:14px;display:grid;grid-template-columns:62px 1fr;gap:12px;align-items:center;margin-bottom:10px">' + emblem("var", 0, 58, C["gold"]) + '<div><h4 style="font:600 17px var(--serif)">Custode della Linea</h4><div class="note">Tutte le campagne iniziali · 1 su 5</div></div></div>'
        '<div class="foil" style="padding:14px;display:grid;grid-template-columns:62px 1fr;gap:12px;align-items:center">' + emblem("var", 0, 58, C["gold"]) + '<div><h4 style="font:600 17px var(--serif)">Due Stagioni</h4><div class="note">Completa due Stagioni · 0 su 2</div></div></div>')

def s_ricompense():
    def r(kind, nome, rar, rc, tip):
        return (f'<div class="card foil" style="padding:0;overflow:hidden"><div style="height:92px" class="scene">{scene_art(kind,200,92).replace("slice","meet")}</div><div style="padding:10px 12px"><div class="row sp"><h4 style="font-size:14px">{nome}</h4><span class="rar {rc}">{rar}</span></div><div class="note" style="font-size:11px;margin-top:3px">{tip}</div></div></div>')
    return (top("Ricompense", "Collezione esclusiva") +
        '<p style="margin:12px 0 4px;color:#d9ccb2">Sfondi, titoli ed emblemi che si ottengono solo qui. Si equipaggiano dalla Tessera.</p>'
        '<div class="sec"><span>Sfondi</span><b>2 di 6</b></div><div class="g2">' + r("orologio", "Ora zero", "Leggendario", "l", "Stagione 1") + r("rete", "Rete Sacra", "Epico", "e", "Infinito") +
        r("elica", "Doppia elica", "Epico", "e", "Genesi Mutante") + r("infinito", "Linea infinita", "Raro", "r", "Spider-Verse") + '</div>'
        '<div class="sec"><span>Titoli</span><b>3 di 9</b></div><div class="card"><div class="req ok"><span class="ck">✓</span><span>«Archivista dell\'Infinito»</span><span class="v">Infinito</span></div>'
        '<div class="req ok"><span class="ck">✓</span><span>«Tessitore di Varianti»</span><span class="v">Spider-Verse</span></div>'
        '<div class="req"><span class="ck"></span><span>«Custode del Gene X»</span><span class="v">Genesi</span></div></div>'
        '<div class="sec"><span>Emblemi</span></div><div class="g4">' + "".join(f'<div class="card" style="padding:8px;text-align:center">{emblem(k, l, 52, c, False)}</div>' for k, l, c in (("cron", 2, C["gold"]), ("cart", 1, C["cy"]), ("anal", 0, C["vio"]), ("age", 0, C["red"]))) + '</div>')

def s_completamento():
    return ('<div style="position:absolute;inset:0;background:radial-gradient(70% 50% at 50% 38%,rgba(245,154,35,.22),rgba(0,0,0,0) 70%)"></div>'
        '<div style="position:relative;text-align:center;padding-top:70px">'
        '<div class="kick">Operazione conclusa</div><h1 style="font:600 32px/1.1 var(--serif);margin:8px 0 18px">Spider-Verse</h1>'
        '<div class="hero" style="height:210px;margin:0 -4px">' + hero_art("spider") + '<div class="scrim"></div></div>'
        '<div style="margin:-62px 0 6px"><span class="stamp" style="font-size:22px;padding:6px 14px;background:rgba(11,10,8,.7)">COMPIUTA</span></div>'
        '<div class="card foil" style="margin:26px 0 12px;text-align:left"><div class="row sp"><div><div class="kick">Ricompensa esclusiva</div><h4 style="font:600 19px var(--serif)">«Tessitore di Varianti»</h4></div><span class="xp" style="font-size:22px">+150 XP</span></div></div>'
        '<div class="card" style="text-align:left"><div class="row sp"><div><div class="kick">Sfondo sbloccato</div><h4>Linea infinita</h4></div><span class="rar r">Raro</span></div></div>'
        '<div style="margin-top:20px;display:grid;gap:10px"><a class="btn pri wide" href="#">Equipaggia dalla Tessera</a><a class="btn wide" href="#">Torna alle Campagne</a></div></div>')

# ------------------------------------------------------------------ iPad ------------------------------------------------
def s_ipad_oggi():
    return ('<div style="max-width:700px;margin:0 auto">' + top("Centrale Operazioni", "TVA · Oggi, 29 novembre", back=False) + tabs("oggi") +
        '<div class="g2" style="gap:14px;align-items:start"><div>' +
        '<div class="sec"><span>Rapporti del giorno</span><b>10 / 15 XP</b></div>' +
        fasc("Segna come visto un titolo", "Un titolo nuovo della Timeline conta come Rapporto.", 1, 1, 5, "ok", "R·01") +
        fasc("Esplora un dossier mai aperto", "Apri una scheda dell'Atlante mai consultata.", 1, 1, 5, "ok", "R·02") +
        fasc("Gioca un mondo mai giocato", "Una partita valida in un mondo nuovo.", 0, 1, 5, "av", "R·03") + '</div><div>'
        '<div class="sec"><span>Ordine della settimana</span><b>2 di 3</b></div>'
        '<article class="fasc big"><div class="row sp" style="margin-bottom:6px">' + st("pr", "In corso") + '<span class="stamp s">URGENTE</span></div><div class="kick">Ordine N°47</div><h3>Dal titolo al dossier</h3>'
        '<div class="step ok"><span class="dot">✓</span><div><b>Titolo di una saga in corso</b><small><span class="sect">Timeline</span>Iron Man 2</small></div><span></span></div>'
        '<div class="step ok"><span class="dot">✓</span><div><b>Dossier di un personaggio presente</b><small><span class="sect">Atlante</span>Nick Fury</small></div><span></span></div>'
        '<div class="step pr"><span class="dot">3</span><div><b>Una partita Quiz valida</b><small><span class="sect">Quiz</span>Qualsiasi mondo</small></div><span></span></div>'
        '<div class="foot"><span>Rinnovabile</span><b>+100 XP</b></div></article>'
        '<div class="sec"><span>I miei obiettivi</span></div><div class="card"><div class="row sp"><div><h4>Operazione Infinito</h4><small class="note">Capitolo II · La squadra</small></div><div class="ring" style="--p:30;--c:var(--cy)" data-t="30%"></div></div></div>'
        '</div></div></div>')

def s_ipad_camp():
    chs = [("I", "Le origini", "ok", "N°041–050", "+30"), ("II", "La squadra", "pr", "N°051–062", "+30"), ("III", "La frattura", "av", "N°063–078", "+30"), ("IV", "Verso la fine", "lk", "N°079–087", "+30")]
    out = ""
    for n, t, k, d, xp in chs:
        stt = {"ok": st("ok", "Compiuto"), "pr": st("pr", "In corso"), "av": st("av", "Aperto"), "lk": st("lk", "Chiuso")}[k]
        out += f'<div class="chap {k}"><div class="n">{n}</div><div class="card {"lk" if k=="lk" else ""}"><div class="row sp"><h4>{t}</h4><span class="xp">{xp} XP</span></div><div class="note" style="margin:4px 0 8px">{d}</div>{stt}</div></div>'
    side = "".join(f'<div class="hero" style="height:112px;margin-bottom:10px;{"outline:2px solid var(--gold);outline-offset:2px" if i==0 else ""}">{hero_art(a)}<div class="scrim"></div><div class="tx" style="bottom:8px"><h3 style="font-size:16px">{t}</h3></div></div>' for i, (a, t) in enumerate((("infinito", "Infinito"), ("spider", "Spider-Verse"), ("mutante", "Genesi Mutante"), ("tempo", "Oltre il Tempo"))))
    return ('<div style="display:grid;grid-template-columns:300px 1fr;gap:24px">'
        '<div>' + top("Campagne", "Operazioni", back=False) + '<div style="height:12px"></div>' + side + '</div>'
        '<div>' + tabs("camp") + '<div class="hero" style="height:210px;margin-bottom:12px">' + hero_art("infinito", 400, 240).replace("slice","meet") + '<div class="scrim"></div><div class="tx"><div class="kick">Infinity Saga · N°041–092</div><h3>Operazione Infinito</h3></div></div>'
        '<div class="sec"><span>Capitoli</span><b>1 di 5</b></div>' + out + '</div></div>')

def s_ipad_evo():
    def sp(nome, sub, kind, lv, col, tint, note):
        return f'<div class="spec" style="--tint:{tint}">{emblem(kind, lv, 72, col)}<div><div class="kick">{sub}</div><h3>{nome}</h3><div class="note" style="margin-top:6px">{note}</div></div></div>'
    return (top("Evoluzione", "Centrale Operazioni", back=False) + tabs("evo") + '<div class="g2" style="gap:14px">' +
        sp("Cronista del Tempo", "Timeline", "cron", 2, C["gold"], "rgba(227,199,155,.16)", "2 sigilli · 24 / 30 titoli") + sp("Cartografo del Multiverso", "Atlante", "cart", 1, C["cy"], "rgba(79,208,255,.16)", "1 sigillo · 14 / 30 dossier") +
        sp("Analista", "Quiz · prestigio", "anal", 0, C["vio"], "rgba(180,138,224,.16)", "Nessun sigillo ancora") + sp("Agente sul Campo", "Arcade · prestigio", "age", 0, C["red"], "rgba(255,92,95,.14)", "Nessun sigillo ancora") + '</div>'
        '<div class="foil" style="padding:16px;display:grid;grid-template-columns:72px 1fr;gap:12px;align-items:center;margin-top:4px">' + emblem("var", 0, 66, C["gold"]) +
        '<div><div class="kick">Leggendario</div><h3 style="font:600 20px var(--serif)">Variante Prima</h3><div class="note">3 sigilli su 12 · 2 campagne · 1 Stagione · 15 note</div></div></div>')

def s_split(w):
    return (top("Centrale Operazioni", "Oggi", back=False) + ('<nav class="tabs" style="grid-template-columns:repeat(4,1fr)">' + "".join(f'<a href="#" class="{"on" if k=="oggi" else ""}">{ICON[k]}<span>{n}</span></a>' for k, n in (("oggi", "Oggi"), ("camp", "Camp."), ("stag", "Stag."), ("evo", "Evol."))) + '</nav>' if w < 400 else tabs("oggi")) +
        fasc("Esplora un dossier mai aperto", "Apri una scheda mai consultata.", 1, 1, 5, "ok", "R·02") +
        fasc("Gioca un mondo mai giocato", "Una partita valida in un mondo nuovo.", 0, 1, 5, "av", "R·03") +
        '<article class="fasc big"><span class="num">N°47</span><h3>Dal titolo al dossier</h3><div class="foot"><span>' + tape(2, 3, 2) + '</span><b>+100 XP</b></div></article>')

SCREENS = [
 ("01_oggi", 390, 844, 3, s_oggi), ("02_fascicolo", 390, 844, 3, s_fascicolo), ("03_campagne", 390, 844, 3, s_campagne),
 ("04_campagna_infinito", 390, 844, 3, s_campagna_infinito), ("05_capitolo", 390, 844, 3, s_capitolo), ("06_stagione_archivio", 390, 844, 3, s_stagione),
 ("07_evoluzione", 390, 844, 3, s_evoluzione), ("08_specializzazione", 390, 844, 3, s_spec), ("09_mandati_leggendari", 390, 844, 3, s_mandati),
 ("10_ricompense", 390, 844, 3, s_ricompense), ("11_completamento", 390, 844, 3, s_completamento),
 ("12_ipad_verticale_oggi", 820, 1180, 2, s_ipad_oggi), ("13_ipad_orizzontale_campagne", 1180, 820, 2, s_ipad_camp), ("14_ipad_orizzontale_evoluzione", 1180, 820, 2, s_ipad_evo),
 ("15_ipad_splitview_2_3", 694, 820, 2, lambda: s_split(694)), ("16_ipad_splitview_1_3", 375, 820, 2, lambda: s_split(375)),
]

def lum(rgb):
    def f(c):
        c /= 255
        return c / 12.92 if c <= .03928 else ((c + .055) / 1.055) ** 2.4
    return .2126 * f(rgb[0]) + .7152 * f(rgb[1]) + .0722 * f(rgb[2])

def main():
    solo = sys.argv[sys.argv.index("--solo") + 1] if "--solo" in sys.argv else None
    os.makedirs(PNG, exist_ok=True)
    from playwright.sync_api import sync_playwright
    report = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        for name, w, h, sc, fn in SCREENS:
            if solo and solo not in name: continue
            cls = "pd" if w >= 600 else "ph"
            html = page(fn(), w, h, cls)
            path = os.path.join(ROOT, name + ".html")
            open(path, "w", encoding="utf-8").write(html)
            ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=sc)
            pg = ctx.new_page(); pg.goto("file://" + os.path.abspath(path)); pg.wait_for_timeout(350)
            pg.evaluate("document.fonts.ready")
            audit = pg.evaluate("""() => {
              const d=document.getElementById('dev'), W=d.clientWidth, out={ox:[],tap:[],lowc:[]};
              document.querySelectorAll('#dev *').forEach(e=>{const r=e.getBoundingClientRect(); if(r.width&&(r.right>W+1||r.left<-1)&&!e.closest('.hero')&&!e.closest('svg')) out.ox.push((e.className||e.tagName)+'');});
              document.querySelectorAll('a.btn,a.back,.tabs a').forEach(e=>{const r=e.getBoundingClientRect(); if(r.height<44||r.width<44) out.tap.push((e.className||e.tagName)+':'+Math.round(r.width)+'x'+Math.round(r.height));});
              return {ox:out.ox.slice(0,6),tap:out.tap.slice(0,6),h:d.scrollHeight,sw:document.documentElement.scrollWidth};}""")
            el = pg.locator("#dev"); el.screenshot(path=os.path.join(PNG, name + ".png"))
            report.append((name, w, audit)); ctx.close()
        b.close()
    ok = True
    for n, w, a in report:
        bad = a["ox"] or a["tap"] or a["sw"] > w
        ok &= not bad
        print(("OK  " if not bad else "WARN"), n, f"{w}px h={a['h']}", ("overflow:" + str(a["ox"]) if a["ox"] else ""), ("tap:" + str(a["tap"]) if a["tap"] else ""), ("sw=%d" % a["sw"] if a["sw"] > w else ""))
    json.dump([{"n": n, "w": w, **a} for n, w, a in report], open(os.path.join(ROOT, "audit.json"), "w"), indent=1)
    sys.exit(0 if ok else 1)

if __name__ == "__main__":
    main()
