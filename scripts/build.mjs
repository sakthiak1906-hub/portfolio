#!/usr/bin/env node
// Builds the site from the V012 deck (scripts/deck.mjs) + the existing content (assets/js/content.js).
//   index.html           home: cover, about, work index, visual archive, profile/CV, contact
//   work/<id>.html       one page per case study (the deck's slides, stacked at 16:9; no overlay, no hash routing)
// Zero dependencies. Run: node scripts/build.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { projects } from './deck.mjs';
import CLIPS from './clips.json' with { type: 'json' };
const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const P = require(path.join(ROOT, 'assets/js/content.js'));
const IMG = require(path.join(ROOT, 'assets/js/images.js'));
const c = P.contact;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const W = 1920, H = 1080;
const pc = (v, t) => +((v / t) * 100).toFixed(3) + '%';
const box = (a) => `left:${pc(a[0], W)};top:${pc(a[1], H)};width:${pc(a[2], W)}${a[3] != null ? `;height:${pc(a[3], H)}` : ''}`;

// exact clip masks read from the PDF: bbox -> visible window (tolerance 2px)
const CLIP_LIST = Object.entries(CLIPS).map(([k, v]) => [k.split(':')[1].split(',').map(Number), v]);
function pdfClip(at) {
  const m = CLIP_LIST.find(([b]) => b.every((n, i) => Math.abs(n - at[i]) <= 2));
  return m ? m[1] : null;
}

/* ───────── asset helpers (pre is '' for index.html and '../' for work/*.html) ───────── */
function picture(slot, pre, o = {}) {
  const m = IMG.slots[slot]; if (!m) throw new Error('Unknown image slot: ' + slot);
  const ws = m.widths, top = ws[ws.length - 1];
  const set = (f) => ws.map((w) => `${pre}assets/img/${slot}-${w}.${f} ${w}w`).join(', ');
  const mid = o.fallback || (ws.includes(1280) ? 1280 : top), h = Math.round((m.h * top) / m.w);
  return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${o.sizes || '100vw'}"><source type="image/webp" srcset="${set('webp')}" sizes="${o.sizes || '100vw'}">` +
    `<img src="${pre}assets/img/${slot}-${mid}.webp" width="${top}" height="${h}" alt="${esc(o.alt || '')}" loading="${o.eager ? 'eager' : 'lazy'}" decoding="async"${o.style ? ` style="${o.style}"` : ''}></picture>`;
}
const deckImg = (f, pre, alt) => `<img src="${pre}assets/img/deck/${f}.webp" alt="${esc(alt || '')}" loading="lazy" decoding="async">`;
const arrow = '<span aria-hidden="true"> ↗</span>';
const link = (l) => `<a class="textlink" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}${arrow}</a>`;

/* ───────── slide items ───────── */
function item(it, pre) {
  switch (it.k) {
    case 'img': case 'deck': {
      const inner = it.k === 'img' ? picture(it.slot, pre, { alt: it.alt, sizes: '100vw' }) : deckImg(it.f, pre, it.alt);
      if (!it.clip) { const pcl = pdfClip(it.at); if (pcl) it = { ...it, clip: pcl }; }
      const [x, y, w, h] = it.at;
      const mv = `--sp:${it._sp || 6}${it._half ? '' : ''}`; // mobile grid span (see assets/css/mobile.css)
      if (!it.clip) {
        const bleed = x < -2 || y < -2 || x + w > W + 2 || y + h > H + 2;
        const ox = it.fx ?? Math.min(100, Math.max(0, ((W / 2 - x) / w) * 100)).toFixed(1), oy = it.fy ?? Math.min(100, Math.max(0, ((H / 2 - y) / h) * 100)).toFixed(1);
        const ar = it._ar || (bleed ? '4/3' : `${w}/${h}`);
        return `<div class="i i--img${bleed ? ' i--bleed' : ''}${it._half ? ' i--half' : ''}${it._tall ? ' i--tall' : ''}" style="${box(it.at)};${mv};--ar:${ar};--ox:${ox}%;--oy:${oy}%">${inner}</div>`;
      }
      let [cx, cy, cw, ch] = it.clip;
      if (it._ar) { const R = eval(it._ar), nh = cw / R; cy += (ch - nh) / 2; ch = nh; } // re-crop to the uniform mobile ratio, same centre
      const bleedClip = cx <= 2 && cy <= 2 && cw >= W - 4 && ch >= H - 4; // the clip IS the whole slide: a full-bleed photo
      const cox = it.fx ?? Math.min(100, Math.max(0, ((cx + cw / 2 - x) / w) * 100)).toFixed(1), coy = it.fy ?? Math.min(100, Math.max(0, ((cy + ch / 2 - y) / h) * 100)).toFixed(1);
      return `<div class="i i--clip${bleedClip ? ' i--bleed' : ''}${it._half ? ' i--half' : ''}" style="${box(it.clip)};${mv};--ar:${it._ar || cw + '/' + ch};--ox:${cox}%;--oy:${coy}%"><div class="i--in" style="left:${pc(x - cx, cw)};top:${pc(y - cy, ch)};width:${pc(w, cw)};height:${pc(h, ch)}">${inner}</div></div>`;
    }
    case 'txt': {
      const head = it.h ? `<h4>${it.h}</h4>` : '';
      const ps = (it.p || []).map((t) => `<p>${esc(t)}</p>`).join('');
      return `<div class="i t${it.cls ? ' t--' + it.cls : ''}" style="${box(it.at)}">${head}${ps}${it.link ? `<p>${link(it.link)}</p>` : ''}</div>`;
    }
    case 'list': {
      const [x, y, w] = it.at, li = (a) => a.map((d) => `<li>${esc(d)}</li>`).join('');
      if (it.pos === 'two') {
        const half = Math.ceil(it.items.length / 2);
        return `<h4 class="i t" style="${box([x + 18, y, 300])}">${it.h}</h4><ul class="i t dash" style="${box([x, y + 36, 400])}">${li(it.items.slice(0, half))}</ul><ul class="i t dash" style="${box([1445, y + 36, 400])}">${li(it.items.slice(half))}</ul>`;
      }
      return `<h4 class="i t" style="${box([x + 19, y, 300])}">${it.h}</h4><ul class="i t dash" style="${box([x, y + 36, 400])}">${li(it.items)}</ul>`;
    }
    case 'vid': {
      const ext = /^https?:/.test(it.src) ? it.src : pre + it.src;
      const poster = it.poster ? ` poster="${pre}assets/img/${it.poster}-1280.webp"` : '';
      return `<div class="i i--vid${it.film ? ' is-film' : ''}${it._half ? ' i--half' : ''}" style="${box(it.at)};--sp:${it._sp || 6};--ar:${it._ar || it.at[2] + '/' + it.at[3]}"><video ${it.film ? 'controls ' : 'muted loop '}playsinline preload="none" data-src="${esc(ext)}"${poster}${it.ctl && !it.film ? ' data-ctl' : ''} aria-label="${esc(it.label || 'Looping screen recording')}"></video></div>`;
    }
    case 'frame': case 'flip': {
      const cls = it.k === 'flip' ? ' frame--flip' : it.light ? ' frame--light' : '';
      return `<div class="i frame${cls}" style="${box(it.at)};--ar:${it.at[2]}/${it.at[3]}"><iframe title="${esc(it.title)}" data-src="${esc(it.src)}" loading="lazy" allowfullscreen allow="fullscreen; clipboard-write; autoplay"></iframe><button type="button" class="shield" aria-label="Activate: ${esc(it.title)}"><span>Click to interact</span></button></div>`;
    }
    case 'chip': return `<div class="chip${it.top ? ' chip--top' : ''}"><span>${esc(it.text)}</span>${it.link ? `<a href="${esc(it.link.href)}" target="_blank" rel="noopener">${esc(it.link.label)}${arrow}</a>` : ''}</div>`;
    case 'cap': return `<p class="i cap" style="${box(it.at)}">${esc(it.text)}</p>`;
    case 'grad': return `<div class="grad grad--${it.pos}" style="height:${pc(it.h, H)}"></div>`;
    case 'html': return it.html.replace(/<br>(?!\s)/g, '<br> ');
    default: throw new Error('unknown item ' + it.k);
  }
}
// Mobile flow hints: which images pair up in a 6-column grid, and which slides are pan-able sheets.
const SPANS = { 1: [6], 2: [3, 3], 3: [2, 2, 2], 4: [3, 3, 3, 3], 5: [2, 2, 2, 3, 3], 6: [2, 2, 2, 2, 2, 2] };
function mobilePrep(s) {
  const items = s.items.map((i) => ({ ...i }));
  const sheet = s.cls === 'sheet';
  const bleedAt = (i) => i.at[0] < -2 || i.at[1] < -2 || i.at[0] + i.at[2] > W + 2 || i.at[1] + i.at[3] > H + 2;
  // everything that is a plain picture/clip/looping video sits side by side with its siblings (no full-width stacking)
  const group = items.filter((i) => {
    if (!['img', 'deck', 'vid'].includes(i.k)) return false;
    const b = i.clip || i.at, r = b[2] / b[3];
    if (i.k === 'vid') return !i.film && !bleedAt(i);
    if (i.k !== 'img' && i.k !== 'deck') return false;
    if (i.clip) return b[2] < W - 4;
    return !bleedAt(i) && i.at[2] < W - 4 && r < 2.5;
  });
  const n = group.length;
  const cols = sheet ? 3 : 2;
  const sp = SPANS[n] && !sheet ? SPANS[n] : group.map((_, k) => (k >= n - (n % cols) && n % cols ? 6 / (n % cols) : 6 / cols));
  group.forEach((g, k) => { g._half = n > 1; g._sp = n > 1 ? sp[k] : 6; });
  const rat = group.map((i) => (i.clip || i.at)[2] / (i.clip || i.at)[3]);
  if (sheet) group.forEach((i) => { i._ar = '4/3'; });
  else if (n > 1 && Math.max(...rat) / Math.min(...rat) > 1.15) group.forEach((i) => { i._ar = i.k === 'vid' ? '16/10' : '1/1'; });
  if (n === 1 && group[0].k !== 'vid' && rat[0] < 0.95) group[0]._tall = true;
  return { items, sheet };
}
const slide = (s, pre, label) => {
  const { items, sheet } = mobilePrep(s);
  const cls = `slide${s.cls ? ' ' + s.cls : ''}`;
  return `<section class="${cls}" aria-label="${esc(label)}"><div class="s">${items.map((i) => item(i, pre)).join('')}</div></section>`;
};

/* ───────── shared chrome ───────── */
const themeBtn = '';
const head = (pre, title, desc, canon) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" id="theme-color" content="#ffffff">
<meta name="color-scheme" content="light">
<link rel="canonical" href="${canon}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canon}">
<link rel="icon" type="image/png" sizes="256x256" href="${pre}assets/img/favicon-light.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${pre}assets/css/styles.css">
<link rel="stylesheet" href="${pre}assets/css/deck.css">
<link rel="stylesheet" href="${pre}assets/css/mobile.css">
`;

/* ───────── case-study pages ───────── */
function casePage(proj, i) {
  const pre = '../', n = projects.length, nx = projects[(i + 1) % n], pv = projects[(i - 1 + n) % n];
  const first = proj.slides[0].items.find((x) => x.k === 'img');
  const body = proj.slides.map((s, k) => slide(s, pre, `${proj.title}, slide ${k + 1} of ${proj.slides.length}`)).join('\n');
  return head(pre, `${proj.title} — Sakthi AK`, `${proj.title}: case study by Sakthi AK, graphic designer.`, `${P.site.url}work/${proj.id}.html`) + `</head>
<body class="case" data-project="${proj.id}">
<header class="cs-bar">
  <a class="cs-back" href="../index.html#work">← All work</a>
  <span class="cs-count">${proj.num} / ${String(n).padStart(2, '0')} · ${esc(proj.title)}</span>
  <span class="cs-nav"><a href="${pv.id}.html" aria-label="Previous project: ${esc(pv.title)}">← Prev</a><a href="${nx.id}.html" aria-label="Next project: ${esc(nx.title)}">Next →</a>${themeBtn}</span>
</header>
<main class="deck" id="main">
${body}
</main>
<footer class="cs-end"><a class="btn" href="${nx.id}.html">Next: ${esc(nx.title)} →</a><a class="textlink" href="../index.html#work">Back to all work</a></footer>
<script src="../assets/js/deck.js"></script>
</body>
</html>
`;
}

/* ───────── home ───────── */
const tiles = [ // exact windows from V012 p1
  ['tamil', 'tamil-07-letterform-poster', [-247, -7, 1103, 794], [101, 97, 406, 588], 0],
  ['glasgow', 'glasgow-04-badges', [502, 83, 1098, 627], [539, 98, 405, 588], 0.83],
  ['mml', 'mml-02-logo-banner', [645, 74, 1111, 624], [976, 97, 406, 588], 0],
  ['misunderstood', 'misunderstood-07-wall-posters', [1023, -76, 1788, 956], [1414, 97, 405, 588], 0],
];
const cover = `<section class="slide home-cover" id="cover" aria-label="Sakthi, graphic designer"><div class="s">
${tiles.map(([id, slot, at, cl, rot]) => `<a class="i tile" style="${box(cl)};--ar:${cl[2]}/${cl[3]}" href="work/${id}.html" aria-label="${esc(projects.find((p) => p.id === id).title)}, view case study"><span class="i--in" style="left:${pc(at[0] - cl[0], cl[2])};top:${pc(at[1] - cl[1], cl[3])};width:${pc(at[2], cl[2])};height:${pc(at[3], cl[3])}${rot ? `;transform:rotate(${rot}deg)` : ''}">${picture(slot, '', { alt: '', sizes: `(max-width:760px) ${Math.round((at[2] / cl[2]) * 46)}vw, ${Math.round((at[2] / W) * 100)}vw`, eager: true, fallback: 1920 })}</span></a>`).join('')}
<h1 class="i wordmark" style="${box([99, 804, 684])}">${picture('brand-logo', '', { alt: 'Sakthi AK', sizes: '40vw', eager: true })}</h1>
<p class="i t t--r" style="${box([1322, 960, 500])}">Graphic Designer</p>
</div></section>`;

const profile = P.profile;
const aboutCv = `<section id="about" class="about" aria-labelledby="about-title">
  <div class="about__grid">
    <div class="about__intro reveal">
      <h2 class="about__label" id="about-title">${esc(profile.title)}</h2>
      <div class="about__bio">${profile.bio.map((b) => `<p>${esc(b)}</p>`).join('')}</div>
      <p class="availability">${esc(profile.availability)}</p>
    </div>
    <div class="about__image reveal">${picture('portrait', '', { alt: 'Portrait of Sakthi AK', sizes: '(max-width:900px) 70vw, 24vw' })}</div>
    <div class="cv reveal">
      <section class="cv-sec" aria-labelledby="cv-exp"><h3 class="cv-sec__label" id="cv-exp">Experience</h3><div class="cv-sec__rows">
        ${profile.experience.map((e) => `<div class="cv-row"><p class="cv-date">${esc(e.dates)}</p><div class="cv-main"><p class="cv-role">${esc(e.role)}</p>${e.org ? `<p class="cv-org">${esc(e.org)}</p>` : ''}</div>${e.bullets ? `<ul class="cv-pts">${e.bullets.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<div></div>'}</div>`).join('')}
      </div></section>
      <section class="cv-sec" aria-labelledby="cv-edu"><h3 class="cv-sec__label" id="cv-edu">Education</h3><div class="cv-sec__rows">
        ${profile.education.map((e) => `<div class="cv-row"><p class="cv-date">${esc(e.dates)}</p><div class="cv-main"><p class="cv-role">${esc(e.degree)}</p></div><p class="cv-org cv-org--side">${esc(e.school)}</p></div>`).join('')}
      </div></section>
      <section class="cv-sec" aria-labelledby="cv-skl"><h3 class="cv-sec__label" id="cv-skl">Skills</h3><div class="cv-sec__rows">
        ${profile.skills.map((s) => `<div class="cv-row cv-row--skill"><p class="cv-date">${esc(s.label.replace(/:$/, ''))}</p><div class="cv-tags">${s.text.split(' · ').map((x) => `<span class="cv-tag">${esc(x)}</span>`).join('')}</div></div>`).join('')}
      </div></section>
    </div>
  </div>
</section>`;

const card = (p) => `<a class="pcard" href="work/${p.id}.html" data-categories="${p.cat.join(',')}" aria-label="Open case study: ${esc(p.title)}">
  <span class="pcard__img">${picture(p.card.slot, '', { alt: '', sizes: '(max-width:800px) 100vw, 50vw' })}</span>
  <span class="pcard__meta"><span class="pcard__num">${p.num}</span><span class="pcard__title">${esc(p.title)}</span><span class="pcard__cta" aria-hidden="true">View case study ↗</span></span></a>`;

const jsonld = { '@context': 'https://schema.org', '@type': 'Person', name: P.site.name, url: P.site.url, email: c.email, telephone: c.phone, sameAs: [c.linkedinHref, c.instagram] };
const logo = (alt, eager) => picture('brand-logo', '', { alt, sizes: '120px', eager });

const home = head('', 'Sakthi', P.site.description, P.site.url) + `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
</head>
<body>
<a class="skip" href="#work">Skip to work</a>
<nav class="nav" aria-label="Primary">
  <a class="nav__logo" href="#cover" aria-label="Sakthi AK, back to top">${logo('', true)}</a>
  <div class="nav__links"><a href="#work">Work</a><a href="#about">Profile</a><a href="#contact">Contact</a><a href="Sakthi_Resume.pdf" target="_blank" rel="noopener">Resume</a>${themeBtn}</div>
</nav>
<main id="main">
${cover}
<section id="work" aria-label="Work">
  <div class="work-bar"><h2>Work</h2><div class="pills" role="group" aria-label="Filter projects">${P.filters.map((f, i) => `<button type="button" class="pill" data-filter="${f.id}" aria-pressed="${i === 0}">${esc(f.label)}</button>`).join('')}</div></div>
  <div class="pcards">${projects.map(card).join('\n')}</div>
</section>
<section class="archive-cta" id="archive" data-categories="archive" aria-label="Visual Archive">
  <div class="archive-cta__in"><p class="archive-cta__label">Visual Archive</p><p class="archive-cta__text">${esc(P.archive.blurb)}</p><button type="button" class="btn" data-open-archive aria-haspopup="dialog">Explore Visual Archive</button></div>
</section>
${aboutCv}
</main>
<footer id="contact" class="closing" aria-label="Contact">
  <div class="closing__inner">
    <p class="closing__wordmark" aria-hidden="true">${picture('brand-logo', '', { alt: '', sizes: '(max-width:900px) 70vw, 24vw' })}</p>
    <div class="closing__cta"><span>Have a project in mind?</span><span class="magnetic"><a class="btn" href="mailto:${c.email}">Let's Talk</a></span></div>
    <ul class="closing__links"><li><a href="mailto:${c.email}">${c.email}</a></li><li><a href="tel:${c.phoneHref}">${c.phone}</a></li><li><a href="${c.linkedinHref}" target="_blank" rel="noopener">LinkedIn</a></li><li><a href="${c.instagram}" target="_blank" rel="noopener">Instagram</a></li></ul>
    <p class="closing__fine">© Sakthi AK 2026</p>
  </div>
</footer>
<div class="drawer" id="archive-drawer" role="dialog" aria-modal="true" aria-label="Visual Archive" inert>
  <div class="drawer__bar"><a href="#cover" data-close-archive aria-label="Close archive">${logo('Sakthi AK', false)}</a><button type="button" class="drawer__close" data-close-archive>Close</button></div>
  <div class="arch">
    <div class="arch__head">
      <div><h2 class="arch__title">Visual Archive</h2><p class="arch__blurb">${esc(P.archive.blurb)}</p></div>
      <div class="arch__tools" role="group" aria-label="Filter archive">
        <button type="button" class="pill" data-arch="all" aria-pressed="true">All</button>
        <button type="button" class="pill" data-arch="left" aria-pressed="false">${esc(P.archive.leftTitle)}</button>
        <button type="button" class="pill" data-arch="right" aria-pressed="false">${esc(P.archive.rightTitle)}</button>
        <button type="button" class="pill arch__shuffle" id="arch-shuffle">Shuffle ↻</button>
      </div>
    </div>
    <section class="reel-feature" id="arch-reel" data-cat="right" aria-label="Cinematography showreel">
      <video id="reel-video" playsinline preload="none" poster="assets/img/showreel-poster.webp" data-reel="${esc(P.archive.reel)}" aria-label="Cinematography showreel"></video>
      <div class="reel-feature__bar"><div><p class="reel-feature__label">Showreel</p><h3 class="reel-feature__title">Cinematography Showreel</h3></div><button type="button" class="btn reel-feature__btn" id="reel-play">Watch the reel</button></div>
    </section>
    <div class="board" id="archive-board"></div>
  </div>
</div>
<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Expanded image"><button type="button" class="lightbox__close" id="lightbox-close">Close</button><img id="lightbox-img" alt="" width="1920" height="1080"></div>
<script src="assets/js/content.js"></script>
<script src="assets/js/images.js"></script>
<script src="assets/js/components.js"></script>
<script src="assets/js/main.js" defer></script>
<script src="assets/js/deck.js" defer></script>
</body>
</html>
`;

fs.mkdirSync(path.join(ROOT, 'work'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'index.html'), home);
projects.forEach((p, i) => fs.writeFileSync(path.join(ROOT, 'work', p.id + '.html'), casePage(p, i)));
console.log(`index.html + ${projects.length} case-study pages (${projects.map((p) => p.slides.length).join('/')} slides)`);
