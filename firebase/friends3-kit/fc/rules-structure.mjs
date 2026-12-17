// Validazione STRUTTURALE ricorsiva di un albero di Security Rules del Realtime Database.
// Nasce dal collaudo ufficiale negativo (emulatore: «Invalid indexOn expression», 108:18): il simulatore non valida la forma delle regole,
// il compilatore ufficiale sì. Qui si intercettano PRIMA dell'emulatore gli errori di forma che il simulatore lascia passare.
// Non sostituisce l'emulatore ufficiale: controlla solo ciò che è noto e documentato.
//
// Regole verificate su OGNI nodo (anche nei canali a epoche c/$e, nei duplicati e nei nodi annidati):
//  - le chiavi che iniziano con «.» sono solo .read .write .validate .indexOn;
//  - .read/.write/.validate = stringa non vuota oppure booleano;
//  - .indexOn = stringa non vuota OPPURE array NON vuoto di stringhe non vuote, senza duplicati, senza «.»/«$» iniziali;
//  - nessun array nell'albero delle regole fuori da .indexOn; nessun oggetto con chiavi «0»,«1»,… consecutive (array appiattito da una trasformazione);
//  - nessun valore null/numero; nessuna chiave vuota.
export const ALLOWED_DOT = new Set(['.read', '.write', '.validate', '.indexOn']);

export function structureProblems(rules) {
  const bad = [];
  const root = rules && rules.rules;
  if (!root || typeof root !== 'object' || Array.isArray(root)) return ['radice «rules» assente o non è un oggetto'];
  const isFlatArray = o => { const k = Object.keys(o); return k.length > 0 && k.every((x, i) => x === String(i)); };
  (function walk(node, path) {
    for (const [k, v] of Object.entries(node)) {
      const here = path + '/' + k;
      if (k === '') { bad.push('chiave vuota in ' + path); continue; }
      if (k.startsWith('.')) {
        if (!ALLOWED_DOT.has(k)) { bad.push('proprietà non ammessa ' + here); continue; }
        if (k === '.indexOn') {
          if (typeof v === 'string') { if (!v.trim()) bad.push('.indexOn stringa vuota in ' + here); }
          else if (Array.isArray(v)) {
            if (!v.length) bad.push('.indexOn array vuoto in ' + here);
            const seen = new Set();
            for (const x of v) {
              if (typeof x !== 'string' || !x.trim()) bad.push('.indexOn con elemento non stringa/vuoto in ' + here);
              else { if (/^[.$]/.test(x)) bad.push('.indexOn con nome non valido «' + x + '» in ' + here); if (seen.has(x)) bad.push('.indexOn con duplicato «' + x + '» in ' + here); seen.add(x); }
            }
          } else bad.push('Invalid indexOn expression: deve essere stringa o array di stringhe, trovato ' + (v === null ? 'null' : typeof v) + (v && typeof v === 'object' && isFlatArray(v) ? ' (array appiattito in oggetto {"0":…})' : '') + ' in ' + here);
        } else if (typeof v === 'string') { if (!v.trim()) bad.push(k + ' vuota in ' + here); }
        else if (typeof v !== 'boolean') bad.push('tipo non valido per ' + k + ' (' + (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v) + ') in ' + here);
      } else if (Array.isArray(v)) bad.push('array fuori da .indexOn in ' + here);
      else if (v && typeof v === 'object') { if (isFlatArray(v)) bad.push('nodo con chiavi «0»,«1»,… consecutive (array appiattito?) in ' + here); walk(v, here); }
      else bad.push('valore non ammesso (' + (v === null ? 'null' : typeof v) + ') in ' + here);
    }
  })(root, '');
  return bad;
}

// Ambito dei wildcard: ogni $nome usato in un'espressione deve essere un wildcard definito da un nodo AVO (o dal nodo stesso) del percorso;
// un nodo può avere al massimo un figlio wildcard; lo stesso nome non può ricorrere due volte lungo uno stesso percorso (ombreggiamento).
// Tutti e tre sono errori che il simulatore non vede e che il compilatore ufficiale segnala; le baseline F0–F3 (già accettate dall'emulatore) li soddisfano.
export function scopeProblems(rules) {
  const bad = [], root = rules && rules.rules; if (!root || typeof root !== 'object') return bad;
  const strip = e => e.replace(/'(?:[^'\\]|\\.)*'/g, "''").replace(/\/\^[^/]*\/[a-z]*/g, '""');   // via stringhe e regex (che contengono «$» di ancoraggio)
  (function walk(node, path, scope) {
    const wild = Object.keys(node).filter(k => k.startsWith('$'));
    if (wild.length > 1) bad.push('più di un wildcard figlio (' + wild.join(', ') + ') in ' + (path || '/'));
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('.')) {
        if (typeof v !== 'string') continue;
        for (const m of strip(v).matchAll(/\$[A-Za-z_][\w-]*/g)) if (!scope.has(m[0])) bad.push('wildcard «' + m[0] + '» non definito nel percorso, usato in ' + path + '/' + k);
      } else if (v && typeof v === 'object' && !Array.isArray(v)) {
        if (k.startsWith('$')) { if (scope.has(k)) bad.push('wildcard «' + k + '» già definito più in alto (ombreggiamento) in ' + path + '/' + k); walk(v, path + '/' + k, new Set([...scope, k])); }
        else walk(v, path + '/' + k, scope);
      }
    }
  })(root, '', new Set());
  return bad;
}

// Tutti i percorsi .indexOn (con il loro valore), per confronti tra regole di base e regole generate.
export function indexOnMap(rules) {
  const m = new Map();
  (function walk(node, path) { for (const [k, v] of Object.entries(node)) { if (k === '.indexOn') m.set(path, JSON.stringify(v)); else if (v && typeof v === 'object' && !Array.isArray(v)) walk(v, path + '/' + k); } })(rules.rules, '');
  return m;
}
