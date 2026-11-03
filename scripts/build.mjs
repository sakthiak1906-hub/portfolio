#!/usr/bin/env node
// Pre-renders index.html from assets/js/content.js + assets/js/components.js (zero dependencies).
// Run: node scripts/build.mjs   (or `npm run build`)  - fails loudly on any bad slot / page reference.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const P = require(path.join(ROOT, 'assets/js/content.js'));
const IMG = require(path.join(ROOT, 'assets/js/images.js'));
const C = require(path.join(ROOT, 'assets/js/components.js'));
const { esc } = C;

const c = P.contact;
const logo = (alt, eager) => C.picture('brand-logo', { alt, sizes: '120px', eager });

const jsonld = {
  '@context': 'https://schema.org', '@type': 'Person', name: P.site.name,
  url: P.site.url, email: c.email, telephone: c.phone,
  sameAs: [c.linkedinHref, c.instagram],
};

const profile = P.profile;
const exp = (e) => e.plain
  ? `<div class="cvx"><p class="cvx__line"><em>${esc(e.role)}, ${esc(e.org)}</em></p><p class="cvx__dates"><em>${esc(e.dates)}</em></p></div>`
  : `<div class="cvx"><p class="cvx__line"><strong>${esc(e.role)}</strong>${e.org ? `, <em>${esc(e.org)}</em>` : ''}</p><p class="cvx__dates"><em>${esc(e.dates)}</em></p>${e.bullets ? `<ul class="cvx__list">${e.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</div>`;
const about = `<section id="about" class="about" aria-labelledby="about-title">
  <div class="about__grid">
    <div class="about__intro reveal">
      <h2 class="about__label" id="about-title">${esc(profile.title)}</h2>
      <div class="about__bio">${profile.bio.map((b) => `<p>${esc(b)}</p>`).join('')}</div>
      <p class="availability">${esc(profile.availability)}</p>
    </div>
    <div class="about__image reveal">${C.picture('portrait', { alt: 'Portrait of Sakthi AK', sizes: '(max-width:900px) 70vw, 24vw' })}</div>
    <div class="cv reveal">
      <section class="cv-sec" aria-labelledby="cv-exp">
        <h3 class="cv-sec__label" id="cv-exp">Experience</h3>
        <div class="cv-sec__rows">
          ${profile.experience.map((e) => `<div class="cv-row"><p class="cv-date">${esc(e.dates)}</p><div class="cv-main"><p class="cv-role">${esc(e.role)}</p>${e.org ? `<p class="cv-org">${esc(e.org)}</p>` : ''}</div>${e.bullets ? `<ul class="cv-pts">${e.bullets.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<div></div>'}</div>`).join('')}
        </div>
      </section>
      <section class="cv-sec" aria-labelledby="cv-edu">
        <h3 class="cv-sec__label" id="cv-edu">Education</h3>
        <div class="cv-sec__rows">
          ${profile.education.map((e) => `<div class="cv-row"><p class="cv-date">${esc(e.dates)}</p><div class="cv-main"><p class="cv-role">${esc(e.degree)}</p></div><p class="cv-org cv-org--side">${esc(e.school)}</p></div>`).join('')}
        </div>
      </section>
      <section class="cv-sec" aria-labelledby="cv-skl">
        <h3 class="cv-sec__label" id="cv-skl">Skills</h3>
        <div class="cv-sec__rows">
          ${profile.skills.map((s) => `<div class="cv-row cv-row--skill"><p class="cv-date">${esc(s.label.replace(/:$/, ''))}</p><div class="cv-tags">${s.text.split(' · ').map((x) => `<span class="cv-tag">${esc(x)}</span>`).join('')}</div></div>`).join('')}
        </div>
      </section>
    </div>
  </div>
</section>`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sakthi</title>
<meta name="description" content="${esc(P.site.description)}">
<meta name="theme-color" id="theme-color" content="#ffffff">
<meta name="color-scheme" content="light dark">
<link rel="canonical" href="${P.site.url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(P.site.title)}">
<meta property="og:description" content="${esc(P.site.description)}">
<meta property="og:url" content="${P.site.url}">
<script>try{var t=localStorage.getItem('theme')||'light';document.documentElement.setAttribute('data-theme',t)}catch(e){document.documentElement.setAttribute('data-theme','light')}</script>
<link rel="icon" id="favicon" type="image/png" sizes="256x256" href="assets/img/favicon-light.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/styles.css">
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
</head>
<body>
<a class="skip" href="#work">Skip to work</a>

<nav class="nav" aria-label="Primary">
  <a class="nav__logo" href="#top" aria-label="Sakthi AK, back to top">${logo('', true)}</a>
  <div class="nav__links">${P.nav.map((n) => `<a href="${n.href}"${n.newTab ? ' target="_blank" rel="noopener"' : ''}>${esc(n.label)}</a>`).join('')}<button type="button" class="theme-toggle" id="theme-toggle" aria-label="Switch to dark mode" aria-pressed="false"><svg class="ico-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7"/></svg><svg class="ico-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.2 8.2 0 1 0 20 14.2z"/></svg></button></div>
</nav>

<main id="main">
${C.SiteHero(P.heroLayout)}

<section id="work" aria-label="Work">
  <div class="work-bar">
    <h2>Work</h2>
    <div class="pills" role="group" aria-label="Filter projects">${P.filters.map((f, i) => `<button type="button" class="pill" data-filter="${f.id}" aria-pressed="${i === 0}">${esc(f.label)}</button>`).join('')}</div>
  </div>
  <div class="cards">${P.projects.map(C.ProjectCard).join('\n')}</div>
</section>

<div id="projects">
${P.projects.map(C.Project).join('\n')}
</div>

<section class="archive-cta" id="archive" data-categories="archive" aria-label="Visual Archive">
  <div class="archive-cta__in">
    <p class="archive-cta__label">Visual Archive</p>
    <p class="archive-cta__text">${esc(P.archive.blurb)}</p>
    <button type="button" class="btn" data-open-archive aria-haspopup="dialog">Explore Visual Archive</button>
  </div>
</section>

${about}
</main>

<footer id="contact" class="closing" aria-label="Contact">
  <div class="closing__inner">
    <p class="closing__wordmark" aria-hidden="true">${C.picture('brand-logo', { alt: '', sizes: '(max-width:900px) 70vw, 24vw' })}</p>
    <div class="closing__cta"><span>Have a project in mind?</span><span class="magnetic"><a class="btn" href="mailto:${c.email}">Let's Talk</a></span></div>
    <ul class="closing__links">
      <li><a href="mailto:${c.email}">${c.email}</a></li>
      <li><a href="tel:${c.phoneHref}">${c.phone}</a></li>
      <li><a href="${c.linkedinHref}" target="_blank" rel="noopener">LinkedIn</a></li>
      <li><a href="${c.instagram}" target="_blank" rel="noopener">Instagram</a></li>
    </ul>
    <p class="closing__fine">\u00A9 Sakthi AK 2026</p>
  </div>
</footer>

<div class="drawer" id="archive-drawer" role="dialog" aria-modal="true" aria-label="Visual Archive" inert>
  <div class="drawer__bar"><a href="#top" data-close-archive aria-label="Close archive">${logo('Sakthi AK', false)}</a><button type="button" class="drawer__close" data-close-archive>Close</button></div>
  <div class="arch">
    <div class="arch__head">
      <div><h2 class="arch__title">Visual Archive</h2><p class="arch__blurb">${esc(P.archive.blurb)}</p></div>
      <div class="arch__tools" role="group" aria-label="Filter archive">
        <button type="button" class="pill" data-arch="all" aria-pressed="true">All</button>
        <button type="button" class="pill" data-arch="left" aria-pressed="false">${esc(P.archive.leftTitle)}</button>
        <button type="button" class="pill" data-arch="right" aria-pressed="false">${esc(P.archive.rightTitle)}</button>
        <button type="button" class="pill arch__shuffle" id="arch-shuffle">Shuffle \u21BB</button>
      </div>
    </div>
    <section class="reel-feature" id="arch-reel" data-cat="right" aria-label="Cinematography showreel">
      <video id="reel-video" playsinline preload="none" poster="assets/img/showreel-poster.webp" data-reel="${esc(P.archive.reel)}" aria-label="Cinematography showreel"></video>
      <div class="reel-feature__bar">
        <div><p class="reel-feature__label">Showreel</p><h3 class="reel-feature__title">Cinematography Showreel</h3></div>
        <button type="button" class="btn reel-feature__btn" id="reel-play">Watch the reel</button>
      </div>
    </section>
    <div class="board" id="archive-board"></div>
  </div>
</div>
<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Expanded image">
  <button type="button" class="lightbox__close" id="lightbox-close">Close</button>
  <img id="lightbox-img" alt="" width="1920" height="1080">
</div>

<script src="assets/js/content.js"></script>
<script src="assets/js/images.js"></script>
<script src="assets/js/components.js"></script>
<script src="assets/js/main.js" defer></script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'index.html'), html);
console.log(`index.html written (${(html.length / 1024).toFixed(0)} KB), ${P.projects.length} projects, hero '${P.heroLayout}'`);
