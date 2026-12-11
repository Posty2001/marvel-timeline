// Lettura del riepilogo di `node --test`, indipendente dal reporter e dal sistema (Windows/CRLF, Node 18–24).
//  - spec (Node ≥ 20 su terminale non-TTY):  "ℹ pass 49"        - TAP:  "# pass 49"
// Se il riepilogo manca, conta le righe di esito (✔/✖ oppure ok/not ok) e lo dichiara in `via`. Mai un valore inventato: se nulla è riconoscibile ritorna null.
export function parseNodeTest(out) {
  const t = String(out || '').replace(/\u001b\[[0-9;]*[A-Za-z]/g, '').replace(/\r/g, '');
  const g = k => { const m = new RegExp('^\\s*(?:#|ℹ|i|\\u2139\\uFE0F?)\\s+' + k + '\\s+(\\d+)\\s*$', 'm').exec(t); return m ? +m[1] : null; };
  const pass = g('pass'), fail = g('fail');
  if (pass !== null && fail !== null) return { pass, fail, via: 'riepilogo' };
  const ok = (t.match(/^\s*(?:✔|✓|ok \d+)\s/gm) || []).length, ko = (t.match(/^\s*(?:✖|✗|not ok \d+)\s/gm) || []).length;
  return ok + ko > 0 ? { pass: ok, fail: ko, via: 'conteggio righe' } : null;
}
