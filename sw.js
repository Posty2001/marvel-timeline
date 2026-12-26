// Service Worker per Marvel Multiverse — TVA Archive.
// Strategia principale: network-first con fallback su cache. Quando sei online, ricevi sempre
// la versione più recente del file (utile dato che il progetto viene aggiornato spesso);
// quando sei offline, ricevi l'ultima versione che il browser è riuscito a scaricare.
// Non pre-carica nulla per nome file esplicito: cattura dinamicamente ogni richiesta GET
// alla prima visita online, così funziona qualunque sia il nome con cui l'HTML viene caricato.
//
// Font Google: la registrazione di questo SW avviene DOPO che la pagina ha già finito di
// caricarsi (window.onload), quindi il fetch handler generico sotto non farebbe mai in tempo a
// intercettare le richieste font della primissima visita — solo dalla seconda visita online in
// poi. Per risolverlo, durante "install" questo SW scarica DIRETTAMENTE il CSS di Google Fonts
// (qui gira nel browser reale, non ha i limiti di un tool esterno), lo analizza per trovare gli
// URL dei file .woff2 referenziati, e li mette in cache esplicitamente — indipendentemente da
// quando/come la pagina stessa li carica.

const SW_BUILD = '20261226-1500-fe4';
const CACHE_PREFIX = 'marvel-timeline-cache-';   // C26: si cancellano solo le cache di questa app
const CACHE_NAME = 'marvel-timeline-cache-20261226-1500-fe4';
const FONT_CSS_URL = 'https://fonts.googleapis.com/css2?family=Special+Elite&family=Spectral:ital,wght@0,400;0,500;0,600;0,700;1,400&family=IBM+Plex+Mono:wght@400;500;600&display=swap';

/* 3.2.4: ritratti avatar approvati, precaricati per l'uso offline (Tessera, editor, esportazione PNG). */
const AVATAR_ASSETS = ['agente', 'variante', 'esploratore', 'tecnologico', 'mistico', 'astratto', 'cronista', 'sentinella'].map(function (n) { return 'assets/avatars/' + n + '.webp'; });
function precacheAvatars(cache) {
  return Promise.all(AVATAR_ASSETS.map(function (u) { return cache.add(u).catch(function () { /* un asset mancante non blocca l'installazione */ }); }));
}

/* Consegna A (15/12/2026): SDK Firebase classici ora locali (friends3/vendor/firebase/10.13.0, verificati byte-identici al pacchetto npm ufficiale) + Design System runtime: precaricati per l'uso offline. */
const CA_ASSETS = ['friends3/vendor/firebase/10.13.0/firebase-app-compat.js', 'friends3/vendor/firebase/10.13.0/firebase-database-compat.js', 'friends3/vendor/firebase/10.13.0/firebase-auth-compat.js', 'assets/tva-tokens.css', 'assets/tva-ui.css', 'assets/tva-ds.js', 'assets/home-b.css', 'assets/home-b.js', 'assets/rankings-b.css'];
function precacheCA(cache) {
  return Promise.all(CA_ASSETS.map(function (u) { return cache.add(u).catch(function () { /* un asset mancante non blocca l'installazione */ }); }));
}

/* C26: la pagina della build corrente entra subito in cache: dopo un aggiornamento la guida resta apribile offline anche prima della prima navigazione. */
function precacheShell(cache) {
  return Promise.all(['./', './index.html'].map(function (u) {
    return fetch(new Request(u, { cache: 'no-cache' })).then(function (r) {
      if (!r || r.status !== 200) return;
      // C26b: non si salva HTML di una build diversa da SW_BUILD (es. deploy a meta': sw.js nuovo, index.html ancora vecchio)
      return r.clone().text().then(function (t) {
        var m = /name="tva-build"\s+content="([^"]+)"/.exec(t.slice(0, 8192));
        if (m && m[1] === SW_BUILD) return cache.put(u, r);
      });
    }).catch(function () { /* offline: nessun errore fatale */ });
  }));
}

/* Quiz Marvel (./quiz/): pagina della stessa origine, in cache per l'uso offline. Solo risorse same-origin; il Quiz ha una build propria: si salva se dichiara un tva-build (l'uguaglianza con SW_BUILD vale solo per la shell principale). Le immagini TMDB del Quiz non vengono mai messe in cache da qui. */
function precacheQuiz(cache) {
  return Promise.all(['./quiz/', './quiz/index.html'].map(function (u) {
    return fetch(new Request(u, { cache: 'no-cache' })).then(function (r) {
      if (!r || r.status !== 200) return;
      return r.clone().text().then(function (x) {
        // Quiz/Arcade hanno una build propria (non segue il bump di index.html): basta che sia una nostra pagina (meta tva-build presente). L'uguaglianza con SW_BUILD (C26b) vale solo per la shell principale.
        if (/name="tva-build"\s+content="[^"]+"/.test(x.slice(0, 8192))) return cache.put(u, r);
      });
    }).catch(function () { /* offline o assente: non blocca l'installazione */ });
  }));
}

/* TVA Arcade (./arcade/...): pagine e script condivisi same-origin in cache per l'uso offline. Le pagine si salvano se dichiarano un tva-build proprio (Arcade non segue il bump di index.html; 29/11: prima venivano scartate per il confronto con SW_BUILD). Le immagini dei giochi sono catturate dal gestore generico alla prima visita (scelta voluta, ~4 MB; i ritratti del Draft sono precaricati). */
/* FE.1: Who Am I? archiviato (fuori dalla distribuzione e dal precache; sorgenti, salvataggi e ricompense conservati). D-ARC-1 (B4): Time Crisis rimosso e Multiverse Escape sospeso dalla distribuzione (sorgenti e salvataggi restano nel repository/nel browser dell'utente) */
const ARCADE_PAGES = ['./arcade/', './arcade/draft/', './arcade/draft/tattico/'];
const ARCADE_FILES = ['./arcade/draft/tattico/combat.js', './arcade/draft/tattico/g112.html', './arcade/draft/tattico/g113.html', './arcade/draft/tattico/g112/finale.js', './arcade/draft/tattico/g112/kits108.js', './arcade/draft/tattico/g112/strength113.js', './arcade/draft/tattico/g112/cfg113.js', './arcade/draft/tattico/g112/combat12.js', './arcade/draft/tattico/g112/strength12.js', './arcade/draft/tattico/g112/recruit12.js', './arcade/draft/tattico/g112/arena.js', './arcade/draft/tattico/g112/arena.css', './arcade/draft/tattico/g112/store42.js', './arcade/draft/tattico/g112/cine.js', './arcade/draft/tattico/g112/cine.css', './arcade/draft/tattico/g112/fe3.css', './arcade/draft/tattico/g112/fe3.js', './arcade/fe3-hub.css', './arcade/draft/tattico/g112/fix111.css', './arcade/draft/tattico/tattico.js', './arcade/draft/tattico/ux.js', './arcade/draft/tattico/ux.css', './arcade/draft/tattico/recruit.js', './arcade/draft/tattico/store.js', './arcade/draft/tattico/tattico.css', './arcade/draft/tattico/tva-card.js', './arcade/draft/tattico/tva-fx.js', './arcade/draft/tattico/ritratti.js', './arcade/draft/tattico/ritratti-ui.js', './arcade/draft/tattico/ritratti.css', './arcade/draft/tattico/portrait_map.json', './arcade/draft/tattico/immersione.css', './arcade/draft/tattico/tva-card.css', './arcade/draft/tattico/roster120.json', './arcade/draft/tattico/kits120.json', './arcade/hub-b.css', './arcade/shared/arcade-nav.css', './arcade/shared/arcade-nav.js', './arcade/shared/progress-dashboard.js', './arcade/shared/arcade-backup.js'].concat(["./arcade/assets/draft_portraits/manifest.json", "./arcade/assets/draft_portraits/iron-man.webp", "./arcade/assets/draft_portraits/captain-america.webp", "./arcade/assets/draft_portraits/thor.webp", "./arcade/assets/draft_portraits/hulk.webp", "./arcade/assets/draft_portraits/black-widow.webp", "./arcade/assets/draft_portraits/hawkeye.webp", "./arcade/assets/draft_portraits/scarlet-witch.webp", "./arcade/assets/draft_portraits/vision.webp", "./arcade/assets/draft_portraits/doctor-strange.webp", "./arcade/assets/draft_portraits/captain-marvel.webp", "./arcade/assets/draft_portraits/black-panther.webp", "./arcade/assets/draft_portraits/ant-man.webp", "./arcade/assets/draft_portraits/wasp.webp", "./arcade/assets/draft_portraits/falcon.webp", "./arcade/assets/draft_portraits/war-machine.webp", "./arcade/assets/draft_portraits/spider-man-peter-parker.webp", "./arcade/assets/draft_portraits/spider-man-miles-morales.webp", "./arcade/assets/draft_portraits/spider-gwen.webp", "./arcade/assets/draft_portraits/venom.webp", "./arcade/assets/draft_portraits/carnage.webp", "./arcade/assets/draft_portraits/green-goblin.webp", "./arcade/assets/draft_portraits/doctor-octopus.webp", "./arcade/assets/draft_portraits/mysterio.webp", "./arcade/assets/draft_portraits/black-cat.webp", "./arcade/assets/draft_portraits/knull.webp", "./arcade/assets/draft_portraits/wolverine.webp", "./arcade/assets/draft_portraits/jean-grey.webp", "./arcade/assets/draft_portraits/cyclops.webp", "./arcade/assets/draft_portraits/storm.webp", "./arcade/assets/draft_portraits/magneto.webp", "./arcade/assets/draft_portraits/professor-x.webp", "./arcade/assets/draft_portraits/rogue.webp", "./arcade/assets/draft_portraits/gambit.webp", "./arcade/assets/draft_portraits/nightcrawler.webp", "./arcade/assets/draft_portraits/colossus.webp", "./arcade/assets/draft_portraits/mystique.webp", "./arcade/assets/draft_portraits/deadpool.webp", "./arcade/assets/draft_portraits/cable.webp", "./arcade/assets/draft_portraits/psylocke.webp", "./arcade/assets/draft_portraits/apocalypse.webp", "./arcade/assets/draft_portraits/thanos.webp", "./arcade/assets/draft_portraits/loki.webp", "./arcade/assets/draft_portraits/hela.webp", "./arcade/assets/draft_portraits/doctor-doom.webp", "./arcade/assets/draft_portraits/ultron.webp", "./arcade/assets/draft_portraits/silver-surfer.webp", "./arcade/assets/draft_portraits/galactus.webp", "./arcade/assets/draft_portraits/adam-warlock.webp", "./arcade/assets/draft_portraits/star-lord.webp", "./arcade/assets/draft_portraits/gamora.webp", "./arcade/assets/draft_portraits/rocket-raccoon.webp", "./arcade/assets/draft_portraits/groot.webp", "./arcade/assets/draft_portraits/drax.webp", "./arcade/assets/draft_portraits/nebula.webp", "./arcade/assets/draft_portraits/mantis.webp", "./arcade/assets/draft_portraits/shang-chi.webp", "./arcade/assets/draft_portraits/moon-knight.webp", "./arcade/assets/draft_portraits/ghost-rider.webp", "./arcade/assets/draft_portraits/namor.webp", "./arcade/assets/draft_portraits/sentry.webp", "./arcade/assets/draft_portraits/she-hulk.webp", "./arcade/assets/draft_portraits/luke-cage.webp", "./arcade/assets/draft_portraits/iron-fist.webp", "./arcade/assets/draft_portraits/daredevil.webp", "./arcade/assets/draft_portraits/ms-marvel-kamala-khan.webp", "./arcade/assets/draft_portraits/quicksilver.webp", "./arcade/assets/draft_portraits/hercules.webp", "./arcade/assets/draft_portraits/rune-king-thor.webp", "./arcade/assets/draft_portraits/winter-soldier.webp", "./arcade/assets/draft_portraits/captain-britain.webp", "./arcade/assets/draft_portraits/punisher.webp", "./arcade/assets/draft_portraits/mr-fantastic.webp", "./arcade/assets/draft_portraits/invisible-woman.webp", "./arcade/assets/draft_portraits/human-torch.webp", "./arcade/assets/draft_portraits/the-thing.webp", "./arcade/assets/draft_portraits/phoenix.webp", "./arcade/assets/draft_portraits/beast.webp", "./arcade/assets/draft_portraits/iceman.webp", "./arcade/assets/draft_portraits/archangel.webp", "./arcade/assets/draft_portraits/emma-frost.webp", "./arcade/assets/draft_portraits/jubilee.webp", "./arcade/assets/draft_portraits/bishop.webp", "./arcade/assets/draft_portraits/havok.webp", "./arcade/assets/draft_portraits/sabretooth.webp", "./arcade/assets/draft_portraits/juggernaut.webp", "./arcade/assets/draft_portraits/magik.webp", "./arcade/assets/draft_portraits/x-23.webp", "./arcade/assets/draft_portraits/domino.webp", "./arcade/assets/draft_portraits/cannonball.webp", "./arcade/assets/draft_portraits/legion.webp", "./arcade/assets/draft_portraits/spider-man-2099.webp", "./arcade/assets/draft_portraits/spider-woman-jessica-drew.webp", "./arcade/assets/draft_portraits/scarlet-spider-ben-reilly.webp", "./arcade/assets/draft_portraits/silk.webp", "./arcade/assets/draft_portraits/agent-venom.webp", "./arcade/assets/draft_portraits/anti-venom.webp", "./arcade/assets/draft_portraits/kingpin.webp", "./arcade/assets/draft_portraits/sandman.webp", "./arcade/assets/draft_portraits/electro.webp", "./arcade/assets/draft_portraits/kraven-the-hunter.webp", "./arcade/assets/draft_portraits/zarathos.webp", "./arcade/assets/draft_portraits/nova-richard-rider.webp", "./arcade/assets/draft_portraits/beta-ray-bill.webp", "./arcade/assets/draft_portraits/black-bolt.webp", "./arcade/assets/draft_portraits/ronan-the-accuser.webp", "./arcade/assets/draft_portraits/annihilus.webp", "./arcade/assets/draft_portraits/gladiator-kallark.webp", "./arcade/assets/draft_portraits/hyperion.webp", "./arcade/assets/draft_portraits/odin.webp", "./arcade/assets/draft_portraits/doctor-voodoo.webp", "./arcade/assets/draft_portraits/dormammu.webp", "./arcade/assets/draft_portraits/baron-mordo.webp", "./arcade/assets/draft_portraits/mephisto.webp", "./arcade/assets/draft_portraits/enchantress.webp", "./arcade/assets/draft_portraits/kang-the-conqueror.webp", "./arcade/assets/draft_portraits/red-skull.webp", "./arcade/assets/draft_portraits/surtur.webp", "./arcade/assets/draft_portraits/abomination.webp", "./arcade/assets/draft_portraits/gorr-the-god-butcher.webp", "./arcade/assets/draft_portraits/ikaris.webp"]);
/* Miss Minutes (./miss-minutes/): pagina, script e Knowledge Core same-origin in cache per l'uso offline. Un file mancante non blocca l'installazione. */
const MM_FILES = ['./miss-minutes/index.html', './miss-minutes/mm.css', './miss-minutes/config.js', './miss-minutes/engine.js', './miss-minutes/verify.js', './miss-minutes/lookup.js', './miss-minutes/archive.js', './miss-minutes/eval.js', './miss-minutes/eval/domande.json', './miss-minutes/knowledge/fatti.json', './miss-minutes/knowledge/tmdb_titoli.json', './miss-minutes/store.js', './miss-minutes/gateway-client.js', './miss-minutes/app.js', './miss-minutes/knowledge/core.json', './miss-minutes/knowledge/atlas_db.json'];
/* Atlante 2.0 (A3): modulo UI e indice leggero per l'uso offline; gli shard dei dossier e le immagini si memorizzano all'uso (cattura dinamica). Un file mancante non blocca l'installazione. */
const A3_FILES = ['./atlante2/a3.js', './atlante2/a3.css', './atlante2/d.js', './atlante2/d.css', './atlante2/d-asset.js', './atlante2/ritratti.js', './atlante2/a4.js', './atlante2/a4.css', './atlante2/a5.js', './tessera2/core.js', './tessera2/comp.js', './tessera2/svc.js', './tessera2/combo.js', './tessera2/fe4.js', './tessera2/pubread.js', './quiz2/core.js', './quiz2/spoiler.js', './quiz2/formats.js', './quiz2/engine2.js', './quiz2/carriera.js', './quiz2/carriera-host.js', './quiz2/carriera-ui.js', './quiz2/carriera.css', './quiz2/ui.css', './quiz2/fe3.css', './quiz2/fe3.js', './quiz2/ui-icons.js', './quiz2/ui-trophies.js', './quiz2/ui-art.js', './assets/episodes/index.json', './quiz2/ui.js', './missioni2/core.js', './missioni2/engine.js', './missioni2/segnali.js', './missioni2/campagne.js', './missioni2/campagne_art.js', './missioni2/evolution.js', './missioni2/evolution_art.js', './missioni2/evolution_ui.js', './missioni2/evolution.css', './missioni2/stagioni.js', './missioni2/stagioni_art.js', './missioni2/stagioni_ui.js', './missioni2/stagioni.css', './missioni2/archivio.js', './missioni2/archivio_ui.js', './missioni2/archivio.css', './missioni2/obiettivi.js', './missioni2/obiettivi_ui.js', './missioni2/obiettivi.css', './missioni2/coerenza.css', './missioni2/campagne_ui.js', './missioni2/campagne.css', './missioni2/data/quiz.json', './missioni2/missioni2.js', './missioni2/fe4.js', './missioni2/missioni2.css', './tessera2/sfondi.js', './tessera2/scene5.js', './tessera2/tessera2.js', './tessera2/tessera2.css', './tessera2/data/regole.json', './atlante2/db.js', './atlante2/data/db/stub.json', './atlante2/data/db/rel.json', './atlante2/a5.css', './assets/tablet.css', './atlante2/data/nexus/g.json', './atlante2/data/index.json', './atlante2/data/pilot/candidati.json', './atlante2/data/pilot/proposte.json', './atlante2/data/pilot/proposte2.json', './atlante2/data/pilot/c/_indice.json'];
function precacheA3(cache) {
  return Promise.all(A3_FILES.map(function (u) { return cache.add(new Request(u, { cache: 'no-cache' })).catch(function () { /* assente/offline */ }); }));
}
function precacheMissMinutes(cache) {
  return Promise.all(MM_FILES.map(function (u) { return cache.add(new Request(u, { cache: 'no-cache' })).catch(function () { /* offline o assente */ }); }));
}

function precacheArcade(cache) {
  var pages = ARCADE_PAGES.map(function (u) {
    return fetch(new Request(u, { cache: 'no-cache' })).then(function (r) {
      if (!r || r.status !== 200) return;
      return r.clone().text().then(function (x) {
        // build propria di Arcade: vedi precacheQuiz.
        if (/name="tva-build"\s+content="[^"]+"/.test(x.slice(0, 8192))) return cache.put(u, r);
      });
    }).catch(function () { /* offline o assente: non blocca l'installazione */ });
  });
  var files = ARCADE_FILES.map(function (u) { return cache.add(u).catch(function () {}); });
  return Promise.all(pages.concat(files));
}

/* Immagini operative di TVA Arcade (29/11, autorizzato dall'utente): elenco in ./arcade/assets/precache.json (generato da tools/arcade_precache.py; solo risorse necessarie al gameplay, ~3,7 MB).
   Mai bloccante: un file che non scarica viene ignorato (resta la cattura alla prima visita), concorrenza limitata e budget di tempo, così l'installazione del Service Worker e la Home non dipendono da questo passo. */
var ARCADE_IMG_BUDGET_MS = 20000, ARCADE_IMG_CONCURRENCY = 6;
function precacheArcadeImages(cache) {
  var work = fetch('./arcade/assets/precache.json', { cache: 'no-cache' })
    .then(function (r) { return r && r.status === 200 ? r.json() : null; })
    .then(function (j) {
      var q = (j && Array.isArray(j.files) ? j.files : []).filter(function (u) { return typeof u === 'string' && u.indexOf('./arcade/assets/') === 0 && u.indexOf('..') < 0; });
      function next() {
        var u = q.shift(); if (!u) return;
        return cache.match(u)
          .then(function (hit) { return hit || fetch(u).then(function (r) { if (r && r.status === 200) return cache.put(u, r); }); })
          .catch(function () { /* singolo file non scaricato: non è un errore */ })
          .then(next);
      }
      var w = []; for (var i = 0; i < ARCADE_IMG_CONCURRENCY; i++) w.push(next());
      return Promise.all(w);
    })
    .catch(function () { /* manifest assente o offline: nessun effetto sull'installazione */ });
  return Promise.race([work, new Promise(function (res) { setTimeout(res, ARCADE_IMG_BUDGET_MS); })]);
}

/* Quiz 2.0 · Q3: shard del catalogo Q2 (≈4,3 MB) precaricati senza bloccare l'installazione (stesso schema di Arcade: concorrenza limitata, budget di tempo, un file mancante è ignorato). Senza questo passo il primo avvio offline a freddo non avrebbe il catalogo esteso. */
var Q3_SHARDS = ['MCU', 'SPI', 'XMN', 'SER', 'ALT', 'ANI', 'FUM', 'profili'].map(function (n) { return './quiz2/data/q2/' + n + '.json'; });
function precacheQuizData(cache) {
  var q = Q3_SHARDS.slice();
  function next() { var u = q.shift(); if (!u) return; return cache.match(u).then(function (hit) { return hit || fetch(u).then(function (r) { if (r && r.status === 200) return cache.put(u, r); }); }).catch(function () { }).then(next); }
  var w = []; for (var i = 0; i < 3; i++) w.push(next());
  return Promise.race([Promise.all(w), new Promise(function (res) { setTimeout(res, 20000); })]);
}

function precacheFonts(cache) {
  return fetch(FONT_CSS_URL, { mode: 'cors' })
    .then(function (cssResponse) {
      var cssForCache = cssResponse.clone();
      return cssResponse.text().then(function (cssText) {
        var matches = cssText.match(/url\(([^)]+)\)/g) || [];
        var fontUrls = matches.map(function (m) {
          return m.replace(/^url\(/, '').replace(/\)$/, '').replace(/["']/g, '');
        });
        var cachePromises = fontUrls.map(function (fontUrl) {
          return fetch(fontUrl, { mode: 'cors' })
            .then(function (fontResponse) { return cache.put(fontUrl, fontResponse); })
            .catch(function () { /* un singolo peso mancante non blocca gli altri */ });
        });
        cachePromises.push(cache.put(FONT_CSS_URL, cssForCache));
        return Promise.all(cachePromises);
      });
    })
    .catch(function () { /* offline già alla prima installazione: nessun font da pre-caricare, non è un errore fatale */ });
}

self.addEventListener('install', function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) { return Promise.all([precacheFonts(cache), precacheAvatars(cache), precacheCA(cache), precacheShell(cache), precacheQuiz(cache), precacheQuizData(cache), precacheArcade(cache), precacheArcadeImages(cache), precacheMissMinutes(cache), precacheA3(cache)]); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(
          keys.filter(function (k) { return k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE_NAME; })
            .map(function (k) { return caches.delete(k); })
        );
      })
      .then(function () { return self.clients.claim(); })
  );
});

// Versione leggibile dalla pagina (diagnostica ?debugLayout=1 e verifica build). Non tocca dati utente.
self.addEventListener('message', function (event) {
  var d = event.data;
  if (d && d.type === 'tva-get-version' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ swBuild: SW_BUILD, cache: CACHE_NAME });
  }
});

/* F3b: un JSON servito dalla CACHE (rete assente) porta l'intestazione X-TVA-From-Cache: la pagina (TVA Live) cosi' non scambia una copia salvata per una lettura online. Solo .json same/cross-origin con risposta leggibile; ogni altro contenuto resta identico. */
function markFromCache(req, cached) {
  try {
    if (req.mode === 'navigate' || cached.redirected || (cached.type !== 'basic' && cached.type !== 'cors') || !/\.json$/.test(new URL(req.url).pathname)) return cached;
    var h = new Headers(cached.headers); h.set('X-TVA-From-Cache', '1');
    return new Response(cached.body, { status: cached.status, statusText: cached.statusText, headers: h });
  } catch (e) { return cached; }
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  // Gateway Miss Minutes (Cloudflare Workers): mai intercettato ne' messo in cache (sfide e sessioni sono monouso)
  try { if (/(\.workers\.dev|^raw\.githubusercontent\.com)$/.test(new URL(req.url).hostname)) return; } catch (e) { /* URL non valido: prosegue */ }

  // Navigazione (l'HTML): rivalida sempre con il server, senza passare dalla cache HTTP del WebView
  // (una copia "fresca" li' darebbe una versione precedente anche con rete presente). Se la costruzione
  // della richiesta non e' supportata, si ricade sul comportamento precedente.
  var netReq = req;
  if (req.mode === 'navigate') {
    try { netReq = new Request(req, { cache: 'no-cache' }); } catch (e) { netReq = req; }
  }

  event.respondWith(
    fetch(netReq)
      .then(function (networkResponse) {
        // Solo risposte complete (200): niente 206 parziali (verifica build via Range) ne' errori in cache.
        if (networkResponse && networkResponse.status === 200 && !req.headers.get('Range')) {
          var responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            return cache.put(req, responseClone);
          }).catch(function () {});
        }
        return networkResponse;
      })
      .catch(function () {
        return caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then(function (cached) {   // C26: la navigazione ignora la query
          if (cached) return markFromCache(req, cached);   // F3b
          return new Response(
            'Contenuto non disponibile offline. Apri la guida almeno una volta con connessione attiva.',
            { status: 503, statusText: 'Offline', headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
          );
        });
      })
  );
});
