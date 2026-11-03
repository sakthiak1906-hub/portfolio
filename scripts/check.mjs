#!/usr/bin/env node
// Post-build sanity check: every file referenced by index.html exists; no other e-mail address; every <img> has width/height + alt.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'); let bad = 0;
const refs = new Set([...html.matchAll(/\b(src|href|srcset)="([^"]+)"/g)].flatMap((m) => (m[1] === 'srcset' ? m[2].split(',').map((s) => s.trim().split(' ')[0]) : [m[2]])).filter((s) => s && !/^(https?:|mailto:|tel:|#|data:)/.test(s)));
for (const r of refs) if (!fs.existsSync(path.join(ROOT, r.split('?')[0]))) { console.log('MISSING', r); bad++; }
for (const m of html.matchAll(/<img\b[^>]*>/g)) { if (!/ width="\d+"/.test(m[0]) || !/ height="\d+"/.test(m[0]) || !/ alt="/.test(m[0])) { console.log('IMG missing width/height/alt:', m[0].slice(0, 90)); bad++; } }
const emails = new Set(html.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) || []); if ([...emails].some((e) => e !== 'sakthishriak@gmail.com')) { console.log('Other e-mail found:', [...emails]); bad++; }
console.log(bad ? `FAILED (${bad})` : `OK - ${refs.size} references resolved, e-mail: ${[...emails].join(', ')}`); process.exit(bad ? 1 : 0);
