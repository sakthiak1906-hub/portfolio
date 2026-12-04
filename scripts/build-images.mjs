#!/usr/bin/env node
// Builds optimised image variants (AVIF + WebP at 640/1280/1920, never upscaled)
// from the originals in reference/. Originals are only ever read.
// Usage: node scripts/build-images.mjs        (requires ImageMagick: `magick`)
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const run = promisify(execFile);
const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const REF = path.join(ROOT, 'reference');
const OUT = path.join(ROOT, 'assets', 'img');
const BREAKPOINTS = [640, 1280, 1920];

// name -> source (relative to reference/). "_from-pdf/..." are PDF-extracted FALLBACKS:
// no matching file exists in reference/ yet. Drop a real file in and change the path here.
const SLOTS = {
  'brand-logo': 'Logo_Final.png',
  'portrait': 'Me.jpg',
  'misunderstood-01-hero': 'Misunderstood/Keyy100.jpg',
  'misunderstood-02-brain-wash': 'Misunderstood/Mockup03.jpg',
  'misunderstood-03-butter-fly': 'Misunderstood/Mockup02.jpg',
  'misunderstood-04-book-worm': 'Misunderstood/Mockup04.jpg',
  'misunderstood-05-dead-line': 'Misunderstood/Mockup05.jpg',
  'misunderstood-06-logo': 'Misunderstood/Poster_Close-up_1.jpg',
  'misunderstood-07-wall-posters': 'Misunderstood/Mockup01.jpg',
  'tamil-01-hero': 'Tamil/Keyy.jpg',
  'tamil-02-stone': '_from-pdf/p13_0.png',
  'tamil-03-palm-leaf': '_from-pdf/p13_1.png',
  'tamil-04-print': '_from-pdf/p13_2.png',
  'tamil-05-digital': '_from-pdf/p13_3.png',
  'tamil-06-lp-cover': 'Tamil/LP-Cover.jpg',
  'tamil-07-letterform-poster': 'Tamil/Postets.jpg',
  'tamil-08-lp-sleeve-front': '_from-pdf/p16_1.png',
  'tamil-09-lp-sleeve-waveform': '_from-pdf/p16_0.png',
  'tamil-10-poster-wall': 'Tamil/IMG_9629.jpg',
  'tamil-11-book-cover': 'Tamil/Cover.jpg',
  'tamil-12-spreads': 'Tamil/Book-Mockup.jpg',
  'tamil-13-publication-a': 'Tamil/IMG_9898.jpg',
  'tamil-14-publication-b': 'Tamil/Copy of Studio 2 (1).png',
  'tamil-15-publication-c': 'Tamil/Copy of Studio 2.png',
  'tamil-16-interaction': 'Tamil/Pub n Mac02.jpg',
  'tamil-17-morphology': 'Tamil/mac 02.jpg',
  'tamil-18-matrix': 'Tamil/Mac-04.jpg',
  'glasgow-01-hero': 'Glasgow/Glasgow - Posters.jpg',
  'glasgow-02-kelvingrove': '_from-pdf/p24_0.png',
  'glasgow-03-motion-film': 'Glasgow/MV.jpg',
  'glasgow-04-badges': 'Glasgow/Glasgow - Logos.jpg',
  'glasgow-05-fvs-tool': '_from-pdf/p28_0.png',
  'glasgow-06-public-site': 'Glasgow/Macbook Pro Mockup.jpg',
  'glasgow-07-mack-display': 'Glasgow/Glasgow - Typo.jpg',
  'glasgow-08-poster-stone-circle': 'Glasgow/Poster-SighthillStoneCircle.jpg',
  'glasgow-09-poster-museum': 'Glasgow/Poster-RiversideMuseum.jpg',
  'glasgow-10-poster-goma': '_from-pdf/p31_2.png',
  'glasgow-11-poster-langside': '_from-pdf/p31_4.png',
  'glasgow-12-poster-cathedral': 'Glasgow/Poster-GlasgowCathedral.jpg',
  'glasgow-13-merch': 'Glasgow/All.jpg',
  'glasgow-14-brand-book': 'Glasgow/Glasgow - Brandbook.jpg',
  'glasgow-15-merch-caps': 'Glasgow/Caps.jpg',
  'glasgow-16-merch-totes': 'Glasgow/Totes.jpg',
  'mml-01-hero': '_from-pdf/p35_0.png',
  'mml-02-logo-banner': 'MML/mml-07.jpg',
  'mml-03-building': 'MML/mml-08.jpg',
  'mml-04-poster-case': 'MML/4Poster.jpg',
  'mml-05-poster-wall': 'MML/5POster.jpg',
  'mml-06-brochure': 'MML/mml-06.jpg',
  'mml-07-portraits': '_from-pdf/p41_0.png',
  'mml-08-immersive': 'MML/Immersive page_MML.jpg',
};

const size = async (f) => {
  const { stdout } = await run('magick', ['identify', '-format', '%w %h', f + '[0]']);
  const [w, h] = stdout.trim().split(' ').map(Number); return { w, h };
};
// Home-cover tiles show a small crop of a large image (scaled 2.7-4.4x inside the tile), so they need
// far more source pixels than other slots: extra 2560/3200 variants, never upscaled.
const HERO = new Set(['tamil-07-letterform-poster', 'glasgow-04-badges', 'mml-02-logo-banner', 'misunderstood-07-wall-posters']);
const widthsFor = (w, name) => {
  const bps = HERO.has(name) ? [...BREAKPOINTS, 2560, 3200] : BREAKPOINTS;
  const ws = bps.filter((b) => b < w);
  ws.push(Math.min(w, bps[bps.length - 1]));
  return [...new Set(ws)];
};
async function encode(src, name, width, fmt) {
  const out = path.join(OUT, `${name}-${width}.${fmt}`);
  if (fs.existsSync(out) && fs.statSync(out).mtimeMs > fs.statSync(src).mtimeMs) return;
  const args = [src + '[0]', '-auto-orient', '-strip', '-colorspace', 'sRGB', '-filter', 'Lanczos', '-resize', `${width}x>`];
  if (fmt === 'avif') args.push('-quality', '52', '-define', 'heic:speed=6');
  else args.push('-quality', '82', '-define', 'webp:method=5');
  await run('magick', [...args, out], { maxBuffer: 1 << 26 });
}
async function pool(items, n, fn) {
  const q = [...items]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); }));
}

fs.mkdirSync(OUT, { recursive: true });
const manifest = {}; const problems = [];
await pool(Object.entries(SLOTS), 4, async ([name, rel]) => {
  const src = path.join(REF, rel);
  if (!fs.existsSync(src)) { problems.push(`MISSING ${name} <- ${rel}`); return; }
  const { w, h } = await size(src);
  const widths = widthsFor(w, name);
  for (const width of widths) for (const fmt of ['webp', 'avif']) await encode(src, name, width, fmt);
  manifest[name] = { w, h, widths, src: rel, fallback: rel.startsWith('_from-pdf/') };
  if (!rel.startsWith('_from-pdf/') && w < 1920) problems.push(`LOW-RES ${name}: ${w}px wide (<1920) <- ${rel}`);
  if (rel.startsWith('_from-pdf/')) problems.push(`PDF-FALLBACK ${name} (${w}x${h}) <- ${rel}`);
});

// Visual Archive media that is NOT in reference/ (kept as-is): record intrinsic sizes for width/height.
const { archive, projects } = require(path.join(ROOT, 'assets/js/content.js'));
const processImgs = projects.flatMap((p) => (p.process || []).flatMap((x) => (x.images || []).map((i) => i.src)));
const archiveDims = {};
for (const src of [...archive.left, ...archive.right, ...processImgs]) {
  if (/\.(mp4|webm)$/i.test(src)) continue;
  const f = path.join(ROOT, src);
  if (!fs.existsSync(f)) { problems.push(`MISSING archive file ${src}`); continue; }
  archiveDims[src] = await size(f);
}
const sorted = Object.fromEntries(Object.keys(manifest).sort().map((k) => [k, manifest[k]]));
fs.writeFileSync(path.join(ROOT, 'assets/js/images.js'),
  `/* GENERATED by scripts/build-images.mjs - do not edit */\n(function (r) { if (typeof module === 'object' && module.exports) module.exports = r; else window.IMAGES = r; })(${JSON.stringify({ slots: sorted, archive: archiveDims }, null, 1)});\n`);
console.log(`${Object.keys(manifest).length} slots, ${Object.keys(archiveDims).length} archive images`);
problems.sort().forEach((p) => console.log('  ! ' + p));
