/* Secret Wars Draft — G1.10 Portrait System.
   - Archivio PRIVATO dei ritratti (IndexedDB «tva-draft-portraits», chiave = id combattente): le immagini restano nel dispositivo,
     mai nel repository, nello ZIP, nel backup, nella sincronizzazione.
   - Ponte di SOLA LETTURA sull'archivio privato dell'Atlante («tva-atlante-ritratti»): nessuna copia, nessuna duplicazione degli asset,
     nessuna scrittura, mai creazione del database dell'Atlante. Vale solo per identità della STESSA continuità (Terra-616, portrait_map.json):
     «auto» = abbinamento esatto; «conferma» = solo dopo adozione esplicita dell'utente; varianti/trasformazioni = mai.
   - Normalizzatore: ritaglio verticale 3:4, 480×640, livelli/saturazione/luminosità uniformi, vignettatura coerente, WebP (JPEG dove il browser non codifica WebP).
   - Importazione multipla con abbinamento per nome file, elenco CSV/JSON facoltativo, dichiarazione di autorizzazione obbligatoria.
   Nessuna immagine è inclusa o scaricata dal gioco. Nessun ritratto già salvato viene sovrascritto senza una scelta esplicita. */
(function () {
  'use strict';
  const W = window, D = document;
  const DBN = 'tva-draft-portraits', STORE = 'ritratti', ATL = 'tva-atlante-ritratti', BRK = 'tva-draft-portraits-ponte-v1';
  const OUT_W = 480, OUT_H = 640, MAX_IN = 16 * 1024 * 1024, MAX_OUT = 400 * 1024, MAX_BATCH = 130;
  const OK_MIME = /^image\/(png|jpe?g|webp|gif|avif|bmp)$/;
  const state = { map: {}, urls: {}, own: {}, atl: {}, atlUrls: {}, adopt: {}, mem: false, listeners: [], atlStatus: 'non verificato', roster: null };
  let dbp = null; const MEM = {};

  /* ---------- archivio proprio ---------- */
  function open() {
    if (dbp) return dbp;
    dbp = new Promise((res) => {
      const mem = () => { state.mem = true; res(null); };
      try {
        if (!W.indexedDB) return mem();
        const rq = W.indexedDB.open(DBN, 1);
        rq.onupgradeneeded = () => { const d = rq.result; if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: 'id' }); };
        rq.onsuccess = () => res(rq.result); rq.onerror = mem; rq.onblocked = mem;
      } catch (e) { mem(); }
    });
    return dbp;
  }
  function run(mode, fn) {
    return open().then((db) => {
      if (!db) return fn(null);
      return new Promise((res, rej) => { const t = db.transaction(STORE, mode), os = t.objectStore(STORE), out = fn(os); t.oncomplete = () => res(out && typeof out === 'object' && 'readyState' in out ? (out.result === undefined ? null : out.result) : out); t.onerror = t.onabort = () => rej(t.error || new Error('archivio')); });
    });
  }
  const allRecs = () => run('readonly', (os) => os ? os.getAll() : Object.keys(MEM).map((k) => MEM[k])).then((r) => r || []);
  const putRec = (rec) => run('readwrite', (os) => { if (!os) { MEM[rec.id] = rec; return null; } return os.put(rec); });
  const delRec = (id) => run('readwrite', (os) => { if (!os) { delete MEM[id]; return null; } return os.delete(id); });
  function persist() { try { if (W.navigator.storage && W.navigator.storage.persist) W.navigator.storage.persist(); } catch (e) { /* nulla */ } }

  function setOwn(rec) {
    if (state.urls[rec.id]) { try { URL.revokeObjectURL(state.urls[rec.id]); } catch (e) { /* nulla */ } }
    state.own[rec.id] = { credit: rec.credit || '', fonte: rec.fonte || '', t: rec.t || 0, w: rec.w, h: rec.h, bytes: rec.blob ? rec.blob.size : 0, mime: rec.mime };
    state.urls[rec.id] = URL.createObjectURL(rec.blob);
  }
  function dropOwn(id) { if (state.urls[id]) { try { URL.revokeObjectURL(state.urls[id]); } catch (e) { /* nulla */ } } delete state.urls[id]; delete state.own[id]; }

  /* ---------- ponte di sola lettura sull'Atlante ---------- */
  function loadAdopt() { try { const o = JSON.parse(localStorage.getItem(BRK) || 'null'); state.adopt = o && o.v === 1 && o.map && typeof o.map === 'object' ? o.map : {}; } catch (e) { state.adopt = {}; } }
  function saveAdopt() { try { localStorage.setItem(BRK, JSON.stringify({ v: 1, map: state.adopt })); return true; } catch (e) { return false; } }
  /* Non crea MAI il database dell'Atlante: se non esiste (o il browser non sa dirlo) il ponte resta spento. */
  function atlasRead() {
    return new Promise((res) => {
      try {
        if (!W.indexedDB || typeof W.indexedDB.databases !== 'function') { state.atlStatus = 'non disponibile in questo browser'; return res({}); }
        W.indexedDB.databases().then((l) => {
          if (!l.some((d) => d.name === ATL)) { state.atlStatus = 'nessun ritratto privato nell’Atlante di questo dispositivo'; return res({}); }
          const rq = W.indexedDB.open(ATL); let aborted = false;
          rq.onupgradeneeded = () => { aborted = true; try { rq.transaction.abort(); } catch (e) { /* nulla */ } };   /* mai creare/aggiornare lo schema dell'Atlante */
          rq.onerror = rq.onblocked = () => { state.atlStatus = aborted ? 'Atlante non inizializzato' : 'Atlante non leggibile'; res({}); };
          rq.onsuccess = () => {
            const db = rq.result;
            try {
              if (!db.objectStoreNames.contains('ritratti')) { db.close(); state.atlStatus = 'archivio Atlante senza ritratti'; return res({}); }
              const g = db.transaction('ritratti', 'readonly').objectStore('ritratti').getAll();
              g.onsuccess = () => { const o = {}; (g.result || []).forEach((r) => { if (r && r.kind === 'copy' && r.blob instanceof Blob && typeof r.id === 'string') o[r.id] = r.blob; }); db.close(); state.atlStatus = Object.keys(o).length + ' ritratti privati nell’Atlante (lettura)'; res(o); };
              g.onerror = () => { db.close(); state.atlStatus = 'Atlante non leggibile'; res({}); };
            } catch (e) { try { db.close(); } catch (x) { /* nulla */ } state.atlStatus = 'Atlante non leggibile'; res({}); }
          };
        }, () => { state.atlStatus = 'non disponibile in questo browser'; res({}); });
      } catch (e) { state.atlStatus = 'non disponibile'; res({}); }
    });
  }
  /* AT1.3: due collegamenti separati. dossier_id = scheda dell'Atlante (sempre presente, qualsiasi forma); ritratto_id = unica sorgente da cui leggere un'immagine (stessa incarnazione). */
  const portraitSrc = (m) => (m && (m.ritratto_id !== undefined ? m.ritratto_id : m.atlante_id)) || null;
  function bridgeTarget(id) {                       /* id Atlante da leggere per questo combattente, oppure null */
    const m = state.map[id], t = portraitSrc(m); if (!m || !t || m.variante) return null;
    if (m.ponte === 'auto') return t;
    if (m.ponte === 'conferma' && state.adopt[id]) return t;
    return null;
  }
  function refreshBridge() {
    Object.keys(state.atlUrls).forEach((k) => { try { URL.revokeObjectURL(state.atlUrls[k]); } catch (e) { /* nulla */ } }); state.atlUrls = {};
    Object.keys(state.map).forEach((id) => { const t = bridgeTarget(id); if (t && state.atl[t]) state.atlUrls[id] = URL.createObjectURL(state.atl[t]); });
  }

  /* ---------- API di lettura (sincrona dopo `ready`) ---------- */
  const url = (id) => state.urls[id] || state.atlUrls[id] || null;
  const src = (id) => state.urls[id] ? 'propria' : state.atlUrls[id] ? 'atlante' : null;
  const has = (id) => !!url(id);
  function changed(id) { state.listeners.forEach((f) => { try { f(id); } catch (e) { /* nulla */ } }); }
  function counts(ids) {
    const l = ids || Object.keys(state.map); let p = 0, a = 0;
    l.forEach((i) => { if (state.urls[i]) p++; else if (state.atlUrls[i]) a++; });
    return { tot: l.length, propri: p, atlante: a, reali: p + a, mancanti: l.length - p - a };
  }

  const ready = new Promise((res) => {
    loadAdopt();
    const j = fetch('portrait_map.json', { credentials: 'same-origin' }).then((r) => r.ok ? r.json() : null).then((o) => { if (o && o.voci) { state.map = o.voci; } }).catch(() => { /* senza mappa: nessun ponte */ });
    const own = allRecs().then((l) => { l.forEach((r) => { if (r && r.blob instanceof Blob && typeof r.id === 'string') setOwn(r); }); }).catch(() => { /* archivio non disponibile: restano i segnaposto */ });
    const atl = atlasRead().then((o) => { state.atl = o; });
    Promise.all([j, own, atl]).then(() => { refreshBridge(); res(true); }, () => res(false));
  });

  /* ---------- normalizzatore: 3:4, 480×640, tono uniforme ---------- */
  function decode(blob) {
    if (W.createImageBitmap) return W.createImageBitmap(blob, { imageOrientation: 'from-image' }).catch(() => viaImg(blob));
    return viaImg(blob);
  }
  function viaImg(blob) { return new Promise((res, rej) => { const u = URL.createObjectURL(blob), im = new Image(); im.onload = () => { res(im); setTimeout(() => URL.revokeObjectURL(u), 3000); }; im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('immagine non leggibile')); }; im.src = u; }); }
  const dims = (im) => ({ w: im.naturalWidth || im.width, h: im.naturalHeight || im.height });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* p = {z:1..4, cx:0..1, cy:0..1} (centro del ritaglio nell'immagine sorgente, in frazioni) */
  function defaultCrop(im) {
    const d = dims(im), tall = d.h / d.w;
    return { z: 1, cx: 0.5, cy: tall > 1.35 ? 0.36 : tall > 1 ? 0.42 : 0.5 };       /* busto: nelle immagini alte si privilegia la parte alta */
  }
  function cropBox(im, p) {
    const d = dims(im), z = clamp(p.z || 1, 1, 4);
    let bw = Math.min(d.w, d.h * 0.75) / z, bh = bw / 0.75;
    const cx = clamp(p.cx == null ? 0.5 : p.cx, 0, 1) * d.w, cy = clamp(p.cy == null ? 0.5 : p.cy, 0, 1) * d.h;
    return { x: clamp(cx - bw / 2, 0, d.w - bw), y: clamp(cy - bh / 2, 0, d.h - bh), w: bw, h: bh };
  }
  function drawScaled(im, bx, w, h) {                /* riduzione a gradini: niente aliasing sulle foto grandi */
    let cur = D.createElement('canvas'); let cw = Math.round(bx.w), ch = Math.round(bx.h);
    cur.width = cw; cur.height = ch; cur.getContext('2d').drawImage(im, bx.x, bx.y, bx.w, bx.h, 0, 0, cw, ch);
    while (cw / 2 >= w * 1.2) { const nx = D.createElement('canvas'); nx.width = Math.round(cw / 2); nx.height = Math.round(ch / 2); const c = nx.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(cur, 0, 0, nx.width, nx.height); cur = nx; cw = nx.width; ch = nx.height; }
    const out = D.createElement('canvas'); out.width = w; out.height = h; const o = out.getContext('2d'); o.imageSmoothingQuality = 'high'; o.drawImage(cur, 0, 0, w, h); return out;
  }
  /* Livelli automatici (1°–99° percentile), gamma verso una luminosità media comune, saturazione verso un valore comune. */
  function tone(cv) {
    const c = cv.getContext('2d'), w = cv.width, h = cv.height, id = c.getImageData(0, 0, w, h), a = id.data, n = w * h, hist = new Uint32Array(256);
    let sat = 0;
    for (let i = 0; i < a.length; i += 4) { const y = (a[i] * 77 + a[i + 1] * 150 + a[i + 2] * 29) >> 8; hist[y]++; const mx = Math.max(a[i], a[i + 1], a[i + 2]), mn = Math.min(a[i], a[i + 1], a[i + 2]); sat += mx ? (mx - mn) / mx : 0; }
    let acc = 0, lo = 0, hi = 255; for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= n * 0.01) { lo = v; break; } }
    acc = 0; for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc >= n * 0.01) { hi = v; break; } }
    if (hi - lo < 40) { lo = Math.max(0, lo - 10); hi = Math.min(255, hi + 10); if (hi - lo < 40) { lo = 0; hi = 255; } }
    let sum = 0; for (let v = 0; v < 256; v++) sum += hist[v] * clamp((v - lo) / (hi - lo), 0, 1);
    const mean = clamp(sum / n, 0.08, 0.92), gamma = clamp(Math.log(0.44) / Math.log(mean), 0.7, 1.45), ms = sat / n, sf = clamp(0.34 / Math.max(ms, 0.02), 0.85, 1.3);
    const lut = new Uint8Array(256); for (let v = 0; v < 256; v++) lut[v] = Math.round(255 * Math.pow(clamp((v - lo) / (hi - lo), 0, 1), gamma));
    for (let i = 0; i < a.length; i += 4) {
      let r = lut[a[i]], g = lut[a[i + 1]], b = lut[a[i + 2]]; const y = (r * 77 + g * 150 + b * 29) >> 8;
      r = clamp(y + (r - y) * sf, 0, 255); g = clamp(y + (g - y) * sf, 0, 255); b = clamp(y + (b - y) * sf, 0, 255); a[i] = r; a[i + 1] = g; a[i + 2] = b;
    }
    c.putImageData(id, 0, 0); return { lo, hi, gamma: +gamma.toFixed(3), sat: +sf.toFixed(3), mean: +mean.toFixed(3) };
  }
  function finish(cv) {                                 /* illuminazione/composizione comuni: vignettatura morbida + leggero chiarore dall'alto */
    const c = cv.getContext('2d'), w = cv.width, h = cv.height;
    const key = c.createRadialGradient(w * 0.38, h * 0.18, 0, w * 0.38, h * 0.18, h * 0.8); key.addColorStop(0, 'rgba(255,244,224,.07)'); key.addColorStop(1, 'rgba(255,244,224,0)'); c.fillStyle = key; c.fillRect(0, 0, w, h);
    const v = c.createRadialGradient(w / 2, h * 0.46, h * 0.28, w / 2, h * 0.5, h * 0.78); v.addColorStop(0, 'rgba(7,10,18,0)'); v.addColorStop(1, 'rgba(7,10,18,.42)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
  }
  function render(im, p, o) {
    o = o || {}; const w = o.w || OUT_W, h = o.h || OUT_H, cv = drawScaled(im, cropBox(im, p), w, h);
    const info = o.tone === false ? null : tone(cv); if (o.finish !== false) finish(cv); cv.__tone = info; return cv;
  }
  function encode(cv) {
    return new Promise((res, rej) => {
      const jpg = (q) => cv.toBlob((b) => b ? res(b) : rej(new Error('codifica')), 'image/jpeg', q);
      const webp = (q, last) => cv.toBlob((b) => { if (!b || b.type !== 'image/webp') return jpg(0.86); if (b.size > MAX_OUT && q > 0.55) return webp(q - 0.12); res(b); }, 'image/webp', q);
      try { webp(0.82); } catch (e) { rej(e); }
    });
  }
  /** Normalizza un File/Blob in un ritratto 480×640 (WebP dove codificabile). → {blob, w, h, tone, crop} */
  function normalize(file, crop) {
    if (!file || !OK_MIME.test(file.type || '')) return Promise.reject(new Error('formato non supportato'));
    if (file.size > MAX_IN) return Promise.reject(new Error('file troppo grande (max 16 MB)'));
    return decode(file).then((im) => { const p = crop || defaultCrop(im), cv = render(im, p); return encode(cv).then((b) => ({ blob: b, w: OUT_W, h: OUT_H, tone: cv.__tone, crop: p, mime: b.type })); });
  }

  /* ---------- scrittura (mai sovrascrive senza scelta esplicita) ---------- */
  function put(id, blob, meta) {
    if (!state.map[id]) return Promise.reject(new Error('combattente sconosciuto'));
    const m = meta || {}, rec = { id, blob, mime: blob.type, w: OUT_W, h: OUT_H, credit: String(m.credit || '').slice(0, 160), fonte: String(m.fonte || '').slice(0, 160), auth: true, t: Date.now(), orig: String(m.orig || '').slice(0, 120) };
    return getOne(id).then((old) => { if (old && !m.replace) throw new Error('ritratto già presente: non sovrascritto'); return putRec(rec); }).then(() => { setOwn(rec); persist(); changed(id); return true; });
  }
  const getOne = (id) => run('readonly', (os) => os ? os.get(id) : (MEM[id] || null)).then((r) => r || null);
  function remove(id) { return delRec(id).then(() => { dropOwn(id); changed(id); return true; }); }
  function adopt(id, on) {
    const m = state.map[id]; if (!m || m.ponte !== 'conferma' || m.variante) return false;
    if (on) state.adopt[id] = true; else delete state.adopt[id];
    if (!saveAdopt()) return false; refreshBridge(); changed(id); return true;
  }
  function atlasAvailable(id) { const m = state.map[id], t = portraitSrc(m); return !!(m && t && !m.variante && state.atl[t]); }

  /* ---------- abbinamento nomi file → combattente ---------- */
  const slug = (s) => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\.[a-z0-9]{2,5}$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  function keys(id, name) {
    const s = new Set([slug(id), slug(name), slug(String(name).replace(/\(.*?\)/g, ''))]); const par = (String(name).match(/\((.*?)\)/) || [])[1];
    if (par) { s.add(slug(String(name).replace(/\(.*?\)/g, '') + ' ' + par)); }
    return s;
  }
  function matchFile(fn, roster) {
    let b = slug(fn).replace(/-(portrait|ritratto|card|carta|art|img|image|foto)$/, '').replace(/-\d+$/, '');
    const hit = roster.filter((r) => keys(r.id, r.name).has(b) || (r.base == null && false));
    const exact = roster.filter((r) => slug(r.id) === b);
    if (exact.length === 1) return exact[0].id;
    return hit.length === 1 ? hit[0].id : null;
  }
  /* elenco facoltativo: CSV (; o ,) o JSON [{id,file,autore_o_fonte,licenza_o_permesso,autorizzata}] */
  function parseList(txt) {
    const t = String(txt || '').replace(/^\uFEFF/, '').trim(); if (!t) return [];
    if (t[0] === '[' || t[0] === '{') { try { const j = JSON.parse(t); return (Array.isArray(j) ? j : j.voci || []).filter((x) => x && x.id); } catch (e) { return []; } }
    const lines = t.split(/\r?\n/).filter(Boolean), sep = lines[0].indexOf(';') >= 0 ? ';' : ',', head = lines[0].split(sep).map((x) => slug(x).replace(/-/g, '_'));
    return lines.slice(1).map((l) => { const c = l.split(sep), o = {}; head.forEach((k, i) => { o[k] = (c[i] || '').trim(); }); return o; }).filter((o) => o.id);
  }
  const yes = (v) => /^(si|sì|s|yes|y|true|1)$/i.test(String(v == null ? '' : v).trim());

  W.TvaPortraits = {
    ready, url, src, has, counts, put, remove, adopt, atlasAvailable, normalize, defaultCrop, render, encode, decode, matchFile, parseList, yes, slug,
    info: (id) => ({ sorgente: src(id), ...(state.own[id] || {}), atlante_id: portraitSrc(state.map[id]), ritratto_id: portraitSrc(state.map[id]), dossier_id: state.map[id] ? state.map[id].dossier_id || null : null, dossier_nome: state.map[id] ? state.map[id].dossier_nome || null : null, dossier_rel: state.map[id] ? state.map[id].dossier_rel || null : null, ponte: state.map[id] ? state.map[id].ponte : 'no', variante: !!(state.map[id] && state.map[id].variante), adottato: !!state.adopt[id] }),
    map: () => state.map, status: () => ({ atlante: state.atlStatus, memoria: state.mem }),
    ids: () => Object.keys(state.map), onchange: (f) => { state.listeners.push(f); },
    OUT_W, OUT_H, MAX_BATCH
  };
})();
