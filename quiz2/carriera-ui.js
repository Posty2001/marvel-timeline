/* TVA Quiz 2.0 · Q6 — «La mia Carriera» (interfaccia, caricata solo all'apertura). Solo textContent/nodi creati: nessun HTML da dati. Nessun XP TVA, nessuna scrittura. */
(function (root) {
  'use strict';
  var GN = { conoscenza: 'Conoscenza', precisione: 'Precisione', campagna: 'Campagna', specializzazioni: 'Specializzazioni', combo: 'Serie e Ruota', prove: 'Prove Supreme', duelli: 'Duelli', esplorazione: 'Esplorazione' };
  var BC = { livelli: 'Livelli della Campagna', prove: 'Prove Supreme', concetti: 'Nuovi concetti', errori: 'Errori consolidati' };
  function pct(a, b) { return b > 0 ? Math.min(100, Math.round(100 * a / b)) : 0; }
  function build(x) {
    var h = x.h, C = x.C, S = x.host.state(), d = S.d, pc = S.pc, g = S.grade, kids = [];
    kids.push(h('div', { class: 'kicker' }, ['Carriera Quiz']), h('h2', {}, ['La mia Carriera']));
    var next = g.next != null ? Math.max(0, g.next - pc.total) : 0;
    kids.push(h('div', { class: 'card car-hero', id: 'carHero' }, [
      h('div', { class: 'kicker' }, ['Grado ' + g.n + ' di 8']), h('div', { class: 'car-grade', id: 'carGrade' }, [g.name]),
      h('div', { class: 'car-pc' }, [h('b', { id: 'carPC' }, [String(pc.total)]), ' Punti Carriera']),
      g.next != null ? h('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': g.next - g.at, 'aria-valuenow': Math.min(pc.total - g.at, g.next - g.at), 'aria-label': 'Avanzamento verso ' + g.nextName }, [h('i', { style: 'width:' + pct(pc.total - g.at, g.next - g.at) + '%' })]) : null,
      g.next != null ? h('p', { class: 'srcl' }, [next + ' PC al grado «' + g.nextName + '».']) : h('p', { class: 'srcl' }, ['Grado massimo raggiunto.']),
      g.onnPending ? h('p', { class: 'srcl', id: 'carOnnNote' }, ['Hai i PC per «Onnisciente», ma mancano i requisiti qualitativi qui sotto.']) : null,
      (C.gradeOf(pc.total, S.onn.ok, 0).n < g.n ? h('p', { class: 'srcl', id: 'carKeptNote' }, ['Il grado «' + g.name + '» era già stato ottenuto e resta registrato: le soglie attuali (0 · 150 · 375 · 750 · 1.275 · 2.250 · 3.750 · 6.000 PC) non lo tolgono mai.']) : null),
      h('p', { class: 'srcl' }, ['Soglie dei gradi: 0 · 150 · 375 · 750 · 1.275 · 2.250 · 3.750 · 6.000 PC. I PC non sono XP TVA: non cambiano livello, rango o ricompense della Tessera.'])]));
    var on = S.onn; kids.push(h('div', { class: 'card', id: 'carOnn' }, [h('div', { class: 'kicker' }, ['Requisiti dell’Onnisciente']), h('p', { class: 'srcl' }, ['Le basi delle categorie contano dal rilascio di Carriera (Q6): non si ricostruiscono dal passato.'])].concat(on.items.map(function (it) {
      var lab = it.label + (it.precision != null ? ' — ora ' + it.precision + ' % su ' + it.answers + ' risposte' : '');
      return h('div', { class: 'row car-req' + (it.done ? ' ok' : '') }, [h('span', { 'aria-hidden': 'true' }, [it.done ? '✓ ' : '· ']), h('span', {}, [lab]), h('span', { class: 'sp' }), h('b', {}, [it.have + ' / ' + it.need])]); }))));
    var bd = pc.bd, past = bd.prima + bd.ricostruiti, rows = [h('div', { class: 'kicker' }, ['Da dove arrivano i PC'])];
    ['concetti', 'errori', 'livelli', 'prove'].forEach(function (k) { rows.push(h('div', { class: 'row' }, [BC[k], h('span', { class: 'sp' }), h('b', {}, [String(bd[k])])])); });
    rows.push(h('div', { class: 'row', id: 'carPast' }, ['PC da attività passata', h('span', { class: 'sp' }), h('b', {}, [String(past)])]));
    rows.push(h('p', { class: 'srcl' }, ['«Da attività passata» = livelli e Prove completati prima del rilascio di Carriera (' + bd.prima + ' PC) o ricostruiti dai dati salvati (' + bd.ricostruiti + ' PC); per questi non esiste una data certa e non ne viene mostrata nessuna.']));
    kids.push(h('div', { class: 'card', id: 'carBreak' }, rows));
    /* Maestria per categoria: stessa base sopra e sotto la frazione (concetti del catalogo corrente) */
    var cc = x.host.conceptCat(), tot = {}; Object.keys(cc).forEach(function (k) { tot[cc[k]] = (tot[cc[k]] || 0) + 1; });
    var mr = [h('div', { class: 'kicker' }, ['Maestria per categoria']), h('p', { class: 'srcl' }, ['«Padroneggiato» = concetto accreditato e poi risposto correttamente in un giorno successivo. Precisione e risposte contano dal rilascio Q6 (Carriera): non si ricostruiscono dal passato.'])];
    C.WHEEL.forEach(function (c) { var q = d.cat[c], cr = q.credited, den = tot[c] || 0, a = q.qa[1];
      mr.push(h('div', { class: 'car-cat', 'data-cat': c }, [h('div', { class: 'row' }, [C.WNAME[c], h('span', { class: 'sp' }), h('b', {}, [q.mastered + ' padroneggiati · ' + cr + ' accreditati su ' + den])]),
        h('div', { class: 'bar', 'aria-hidden': 'true' }, [h('i', { style: 'width:' + pct(cr, den) + '%' })]),
        h('div', { class: 'srcl' }, [a ? 'Precisione ' + Math.round(100 * q.qa[0] / a) + ' % su ' + a + ' risposte (dal rilascio Q6)' : (cr || q.mastered ? 'Nessuna risposta registrata dal rilascio Q6' : 'Non ancora esplorata')])])); });
    kids.push(h('div', { class: 'card', id: 'carMaestria' }, mr));
    var T = S.trophies, groups = {}; T.forEach(function (t) { (groups[t.g] = groups[t.g] || []).push(t); });
    var got = T.filter(function (t) { return t.earned; }).length, tr = [h('div', { class: 'kicker' }, ['Trofei · ' + got + ' / ' + T.length]), h('p', { class: 'srcl' }, ['I trofei non danno PC né XP. «Ricostruito» = maturato prima del rilascio di Carriera: nessuna data inventata.'])];
    Object.keys(GN).forEach(function (gk) { if (!groups[gk]) return; tr.push(h('div', { class: 'car-gh' }, [GN[gk]]));
      groups[gk].forEach(function (t) { var led = S.led && S.led['tr:' + t.id], retro = led && (led.rt === 1 || !(led.ts > 0));
        tr.push(h('div', { class: 'car-tr' + (t.earned ? ' on' : '') + (t.reachable ? '' : ' na'), 'data-id': t.id }, [h('div', { class: 'row' }, [h('b', {}, [t.name]), h('span', { class: 'sp' }), h('span', { class: 'srcl' }, [t.earned ? (retro ? 'Ricostruito' : 'Ottenuto') : t.reachable ? t.have + ' / ' + t.need : 'Non ottenibile'])]),
          h('div', { class: 'srcl' }, [t.cond + (t.reachable ? '' : ' — ' + t.why) + ' · base: ' + t.base])])); }); });
    kids.push(h('div', { class: 'card', id: 'carTrofei' }, tr));
    var er = d.errOpen;
    kids.push(h('div', { class: 'card', id: 'carErrori' }, [h('div', { class: 'kicker' }, ['Registro degli errori']), h('div', { class: 'row' }, ['Errori ancora aperti', h('span', { class: 'sp' }), h('b', {}, [String(er)])]), h('div', { class: 'row' }, ['Errori consolidati (+2 PC ciascuno)', h('span', { class: 'sp' }), h('b', {}, [String(pc.cnt.errori)])]),
      h('p', { class: 'srcl' }, ['Un errore si consolida quando rispondi correttamente, in un giorno successivo, a un concetto che avevi sbagliato.'])]));
    var s0 = x.stats, ps = [h('div', { class: 'kicker' }, ['Statistiche personali']), h('p', { class: 'srcl' }, ['Cumulative dall’inizio dell’uso del Quiz su questo dispositivo (non «recenti»).'])];
    ps.push(h('div', { class: 'row' }, ['Risposte esatte', h('span', { class: 'sp' }), h('b', {}, [s0.correct + ' / ' + s0.answered + (s0.answered ? ' (' + Math.round(100 * s0.correct / s0.answered) + ' %)' : '')])]));
    ps.push(h('div', { class: 'row' }, ['Concetti accreditati (dal rilascio Q6)', h('span', { class: 'sp' }), h('b', {}, [String(pc.cnt.concetti)])]), h('div', { class: 'row' }, ['Concetti padroneggiati (dal rilascio Q6)', h('span', { class: 'sp' }), h('b', {}, [String(pc.cnt.mastered)])]));
    ps.push(h('div', { class: 'row' }, ['Livelli Campagna completati', h('span', { class: 'sp' }), h('b', {}, [d.cleared + ' / ' + d.nLevels])]), h('div', { class: 'row' }, ['Prove Supreme superate', h('span', { class: 'sp' }), h('b', {}, [d.pv.pass + ' / ' + d.nBoss])]));
    kids.push(h('div', { class: 'card', id: 'carStats' }, ps));
    return kids;
  }
  root.tvaCarrieraUI = { build: build };
  if (typeof module === 'object' && module.exports) module.exports = { build: build };
})(typeof window !== 'undefined' ? window : this);
