// Prova senza emulatore del lettore di esiti: usa il formato REALE prodotto da Node v24.21.0 su Windows (dal log del collaudo del 11/12/2026), TAP e CRLF.
import { parseNodeTest } from './parse-node-test.mjs';
let bad = 0; const eq = (n, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) { bad++; console.error('FAIL', n, JSON.stringify(a), '≠', JSON.stringify(b)); } else console.log('ok  ', n); };
const spec = '✔ 00 backend dichiarato (66.5577ms)\nℹ tests 49\nℹ suites 0\nℹ pass 49\nℹ fail 0\nℹ cancelled 0\nℹ skipped 0\nℹ todo 0\nℹ duration_ms 26608.8299\n';
eq('Node 24 spec', parseNodeTest(spec), { pass: 49, fail: 0, via: 'riepilogo' });
eq('Node 24 spec CRLF', parseNodeTest(spec.replace(/\n/g, '\r\n')), { pass: 49, fail: 0, via: 'riepilogo' });
eq('TAP', parseNodeTest('TAP version 13\nok 1 - a\n# tests 49\n# pass 49\n# fail 0\n'), { pass: 49, fail: 0, via: 'riepilogo' });
eq('ANSI', parseNodeTest('\u001b[32m✔\u001b[39m x\n\u001b[34mℹ pass 3\u001b[39m\n\u001b[34mℹ fail 1\u001b[39m\n'), { pass: 3, fail: 1, via: 'riepilogo' });
eq('senza riepilogo → conteggio', parseNodeTest('✔ a (1ms)\n✔ b (1ms)\n✖ c (1ms)\n'), { pass: 2, fail: 1, via: 'conteggio righe' });
eq('irriconoscibile → null', parseNodeTest('niente'), null);
process.exit(bad ? 1 : 0);
