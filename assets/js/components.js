/* ============================================================================
   COMPONENTS - pure functions (data -> HTML string). No DOM access, so the same
   code runs in the Node pre-render (scripts/build.mjs) and in the browser
   (hero-variant switching). Page types: HeroPage, FullBleed, TextPage,
   DetailPage, MotionPage. Their order per project is set in content.js.
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./content.js'), require('./images.js'));
  else root.Components = factory(root.PORTFOLIO, root.IMAGES);
})(typeof self !== 'undefined' ? self : this, function (P, IMG) {
  const IMG_DIR = 'assets/img/';
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const nl2br = (s) => esc(s).replace(/\n/g, '<br>');

  /* <picture> with AVIF + WebP at every generated width. width/height are always set. */
  function picture(slot, o) {
    o = o || {};
    const m = IMG.slots[slot];
    if (!m) throw new Error('Unknown image slot: ' + slot);
    const ws = m.widths, top = ws[ws.length - 1];
    const set = (fmt) => ws.map((w) => `${IMG_DIR}${slot}-${w}.${fmt} ${w}w`).join(', ');
    const mid = ws.includes(1280) ? 1280 : top;
    const h = Math.round((m.h * top) / m.w);
    const sizes = o.sizes || '100vw';
    return `<picture${o.pictureClass ? ` class="${o.pictureClass}"` : ''}>` +
      `<source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">` +
      `<source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">` +
      `<img src="${IMG_DIR}${slot}-${mid}.webp" width="${top}" height="${h}" alt="${esc(o.alt || '')}"` +
      ` loading="${o.eager ? 'eager' : 'lazy'}" decoding="async"${o.eager ? ' fetchpriority="high"' : ''}` +
      `${o.cls ? ` class="${o.cls}"` : ''}${o.style ? ` style="${o.style}"` : ''}></picture>`;
  }
  const lightboxSrc = (slot) => { const ws = IMG.slots[slot].widths; return `${IMG_DIR}${slot}-${ws[ws.length - 1]}.webp`; };
  const zoomable = (slot, inner, alt) =>
    `<button type="button" class="zoom" data-lightbox="${lightboxSrc(slot)}" data-alt="${esc(alt)}" aria-label="Enlarge image: ${esc(alt)}">${inner}</button>`;
  const link = (l) => `<a class="textlink" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}<span aria-hidden="true"> ↗</span></a>`;
  const paras = (arr) => arr.map((t) => `<p>${esc(t)}</p>`).join('');

  /* ─────────────── HeroPage: full-bleed image, label TL, huge title BL, line, italic tag BR ─────────────── */
  function HeroPage(proj, idp) {
    const h = proj.hero; idp = idp || '';
    return `<article class="page page--hero" aria-labelledby="${idp}${proj.id}-title">
  <div class="page__inner">
    ${picture(h.image, { alt: h.alt, sizes: '100vw', cls: 'page__img', pictureClass: 'page__bg' })}
    <p class="hero__label">${esc(h.label)}</p>
    <h2 class="hero__title" id="${idp}${proj.id}-title">${nl2br(h.title)}</h2>
    <p class="hero__line">${esc(h.line)}</p>
    <p class="hero__tag">${esc(h.tag)}</p>
  </div>
</article>`;
  }

  /* ─────────────── FullBleed: image edge to edge + caption chip bottom-left ─────────────── */
  function FullBleed(fig) {
    return `<figure class="page page--fullbleed">
  <div class="page__inner">
    ${picture(fig.image, { alt: fig.alt, sizes: '100vw', cls: 'page__img', pictureClass: 'page__bg' })}
    <figcaption class="chip"><span>${esc(fig.caption)}</span>${fig.link ? ` <a class="chip__link" href="${esc(fig.link.href)}" target="_blank" rel="noopener">${esc(fig.link.label)} ↗</a>` : ''}</figcaption>
  </div>
</figure>`;
  }

  /* Desktop: elements sit at explicit coordinates measured on the 1456x819 reference page (units scale
     fluidly with the page width). Mobile CSS ignores them and stacks everything in one column. */
  const atVars = (a) => `--x:${a.x};--y:${a.y};--w:${a.w}${a.h != null ? `;--h:${a.h}` : ''}`;
  const absCls = (a) => 'abs' + (a.h != null ? ' abs--h' : '');

  /* ─────────────── TextPage: image strip on top, name column, CONTEXT / IDEA, DELIVERABLES ─────────────── */
  function TextPage(proj) {
    const t = proj.text, layout = t.layout || 'indent';
    const imgs = t.strip.images.map((s) =>
      `<div class="${absCls(s.at)} strip__item" style="${atVars(s.at)}">${zoomable(s.image, picture(s.image, { alt: s.alt, sizes: '(max-width:700px) 100vw, ' + Math.max(10, Math.round((s.at.w / 1456) * 100)) + 'vw' }), s.alt)}</div>`).join('');
    return `<article class="page page--text" data-layout="${layout}" aria-labelledby="${proj.id}-name">
  <div class="page__inner">
    <div class="strip">${imgs}</div>
    <div class="cols">
      <div class="col col--name"><h3 id="${proj.id}-name">${esc(t.name)}</h3></div>
      <div class="col col--body">
        ${t.note ? `<p class="note">${esc(t.note)}</p>` : ''}
        <h4>CONTEXT</h4>${paras(t.context)}
        <h4>IDEA</h4>${paras(t.idea)}
      </div>
      <div class="col col--deliv"${t.deliverCols ? ` data-cols="${t.deliverCols}"` : ''}>
        <h4>DELIVERABLES</h4>
        <ul class="dash">${t.deliverables.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
      </div>
    </div>
  </div>
</article>`;
  }

  /* ─────────────── DetailPage / contact sheet: small images + heading + short paragraphs ─────────────── */
  function DetailGroup(g) {
    const posters = g.images.length >= 5;
    const imgs = g.images.map((s) =>
      `<div class="${absCls(s.at)} dp__img" style="${atVars(s.at)}">${zoomable(s.image, picture(s.image, { alt: s.alt, sizes: '(max-width:700px) ' + (posters ? '30vw' : '48vw') + ', ' + Math.max(10, Math.round((s.at.w / 1456) * 100)) + 'vw' }), s.alt)}</div>`).join('');
    const ha = g.headAt;
    const head = `<h3 class="${absCls(ha)} dp__head" style="${atVars(ha)}${ha.align ? ';text-align:' + ha.align : ''}">${esc(g.heading)}</h3>`;
    const blocks = g.text.map((b, i) => {
      const arr = Array.isArray(b) ? b : [b];
      const links = (g.links || []).filter((l) => (l.block == null ? 0 : l.block) === i).map(link).join('');
      const ta = g.textAt[i];
      return `<div class="${absCls(ta)} dp__text" style="${atVars(ta)}">${paras(arr)}${links ? `<p class="dp__links">${links}</p>` : ''}</div>`;
    }).join('');
    return `<section class="dp__group" aria-label="${esc(g.heading)}">${imgs}${head}${blocks}</section>`;
  }
  function DetailPage(detail) {
    return `<article class="page page--detail"><div class="page__inner">${detail.groups.map(DetailGroup).join('')}</div></article>`;
  }

  /* ─────────────── ProcessPage: write-ups from the previous site, in the page grid (name / title / two text columns) ─────────────── */
  function ProcessPage(proj, pr) {
    const dim = (src) => (IMG.archive && IMG.archive[src]) || {};
    const imgs = (pr.images || []).map((s) => {
      const d = dim(s.src), alt = s.alt;
      return `<div class="pp__img">${`<button type="button" class="zoom" data-lightbox="${esc(s.src)}" data-alt="${esc(alt)}" aria-label="Enlarge image: ${esc(alt)}"><img src="${esc(s.src)}"${d.w ? ` width="${d.w}" height="${d.h}"` : ''} alt="${esc(alt)}" loading="lazy" decoding="async"></button>`}</div>`;
    }).join('');
    const body = (pr.html || []).map((h) => `<p>${esc(h)}</p>`).join('');
    const hid = `pr-${proj.id}-${pr.id}`;
    return `<article class="page page--process${imgs ? ' pp--img' : ''}" aria-labelledby="${hid}">
  <div class="page__inner">
    ${imgs ? `<div class="pp__imgs" data-count="${pr.images.length}">${imgs}</div>` : ''}
    <div class="pp__grid">
      <h3 class="pp__title" id="${hid}">${esc(pr.title)}</h3>
      <div class="pp__body">${body}</div>
    </div>
  </div>
</article>`;
  }

  /* ─────────────── VideoPage: looping screen recording as a full-bleed page, caption chip bottom-left ─────────────── */
  function VideoPage(v) {
    return `<figure class="page page--video">
  <div class="page__inner">
    <video muted loop playsinline preload="none" data-src="${esc(v.src)}" aria-label="${esc(v.caption)} (looping screen recording)"></video>
    <figcaption class="chip chip--multi"><span>${esc('FIG - ' + v.caption)}</span>${v.desc ? `<small>${esc(v.desc)}</small>` : ''}</figcaption>
  </div>
</figure>`;
  }

  /* ─────────────── MotionPage: flipbook embed and the thanks quote (extras from the previous site) ─────────────── */
  function MotionPage(proj) {
    const m = proj.motion;
    const embed = m.embed ? `<div class="reel__embed"><iframe title="${esc(m.embed.title)}" src="${esc(m.embed.src)}" loading="lazy" allowfullscreen allow="clipboard-write"></iframe><p>${link({ label: 'Open the flipbook', href: m.embed.href })}</p></div>` : '';
    const thanks = m.thanks ? `<blockquote class="reel__thanks"><p>“${esc(m.thanks)}”</p><footer>Special thanks</footer></blockquote>` : '';
    return `<article class="page page--motion" aria-label="${esc(m.heading || proj.title + ' notes')}"><div class="page__inner">${m.heading ? `<h3 class="reel__head">${esc(m.heading)}</h3>` : ''}${embed}${thanks}</div></article>`;
  }

  /* ─────────────── Project: renders pages in the order given by project.pages ─────────────── */
  function Project(proj, i, all) {
    const out = proj.pages.map((ref) => {
      const [type, id] = ref.split(':');
      if (type === 'hero') return HeroPage(proj, 'view-');
      if (type === 'text') return TextPage(proj);
      if (type === 'motion') return proj.motion ? MotionPage(proj) : '';
      if (type === 'process') { const x = (proj.process || []).find((q) => q.id === id); if (!x) throw new Error(`${proj.id}: no process "${id}"`); return ProcessPage(proj, x); }
      if (type === 'video') { const x = (proj.videos || []).find((q) => q.id === id); if (!x) throw new Error(`${proj.id}: no video "${id}"`); return VideoPage(x); }
      if (type === 'fig') { const f = proj.figs.find((x) => x.id === id); if (!f) throw new Error(`${proj.id}: no fig "${id}"`); return FullBleed(f); }
      if (type === 'detail') { const d = proj.details.find((x) => x.id === id); if (!d) throw new Error(`${proj.id}: no detail "${id}"`); return DetailPage(d); }
      throw new Error(`${proj.id}: unknown page ref "${ref}"`);
    }).join('\n');
    const nx = all[(i + 1) % all.length], pv = all[(i - 1 + all.length) % all.length];
    return `<section class="project" id="${proj.id}" data-view aria-label="${proj.num} ${esc(proj.title)}">
<div class="pv-bar"><a class="pv-back" href="#work">\u2190 All work</a><span class="pv-count">${proj.num} / ${String(all.length).padStart(2, '0')} \u00B7 ${esc(proj.title)}</span><span class="pv-nav"><a href="#/${pv.id}" aria-label="Previous project: ${esc(pv.title)}">\u2190 Prev</a><a href="#/${nx.id}" aria-label="Next project: ${esc(nx.title)}">Next \u2192</a></span></div>
${out}
<div class="pv-end"><a class="btn" href="#/${nx.id}">Next: ${esc(nx.title)} \u2192</a><a class="textlink" href="#work">Back to all work</a></div>
</section>`;
  }

  /* Home index card: the project's hero page, linking to the full project view */
  function ProjectCard(proj) {
    return `<a class="card" href="#/${proj.id}" data-categories="${proj.categories.join(',')}" aria-label="Open project: ${esc(proj.title)}">${HeroPage(proj, 'card-')}<span class="card__cta" aria-hidden="true">View project \u2197</span></a>`;
  }

  /* ─────────────── Site hero: five switchable cover layouts (a-e) ─────────────── */
  function contactList(c, cls) {
    return `<ul class="${cls}">
      <li><a href="mailto:${c.email}">${c.email}</a></li>
      <li><a href="tel:${c.phoneHref}">${c.phone}</a></li>
      <li><a href="${c.webHref}" target="_blank" rel="noopener">${c.web}</a></li>
      <li><a href="${c.linkedinHref}" target="_blank" rel="noopener">${c.linkedin}</a></li>
    </ul>`;
  }
  function SiteHero(key) {
    const L = P.heroLayouts[key] || P.heroLayouts.a;
    const k = P.heroLayouts[key] ? key : 'a';
    const tiles = L.order.map((id, i) => {
      const t = P.heroTiles[id], c = L.crops[id] || {};
      const slot = c.image || t.image;
      return `<a class="hero-tile" href="${t.href}" style="--i:${i};--pos:${c.pos || '50% 50%'};--zoom:${c.zoom || 1}" aria-label="${esc(t.label)} — view project">` +
        picture(slot, { alt: t.alt, sizes: '(max-width:700px) 50vw, 25vw', eager: true, cls: 'hero-tile__img' }) + `</a>`;
    }).join('');
    return `<header class="site-hero" id="top" data-hero="${k}">
  <div class="site-hero__inner">
    <div class="hero-tiles">${tiles}</div>
    <h1 class="hero-wordmark">${picture('brand-logo', { alt: P.site.name + ', graphic designer', sizes: '(max-width:900px) 80vw, 40vw', eager: true })}</h1>
  </div>
</header>`;
  }

  return { picture, SiteHero, HeroPage, FullBleed, TextPage, DetailPage, ProcessPage, VideoPage, MotionPage, Project, ProjectCard, contactList, esc };
});
