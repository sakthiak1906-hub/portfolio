import { JSON27, JSON28 } from "./sheets.mjs";
// V012 deck as data. Every slide lives on a 1920 x 1080 canvas (the PDF's page size); coordinates are PDF coordinates.
// Item kinds: img{slot|deck}, txt, vid, frame (live site), flip (flipbook), chip, grad, html.
export const SITES = {
  tamil: 'https://tamil-archival.netlify.app/',
  in5nite: 'https://in5nite.netlify.app/',
  film: 'https://in5nite.netlify.app/assets/Launch_Film.webm',
  mml: 'https://portfolio-mml02.netlify.app/',
  mmlTool: 'https://mml-imgconverter.netlify.app/',
  fvs: 'https://myfvs.netlify.app/',
  flip: 'https://heyzine.com/flip-book/7598306783.html',
};

const full = (slot, at, caption, extra = {}) => ({ cls: 'dark', items: [{ k: 'img', slot, at, alt: caption }, { k: 'chip', text: caption, ...extra }] });

// Standard "title + context/idea + deliverables" slide
function info(o) {
  const it = [...o.images];
  it.push({ k: 'txt', at: [o.nameX, o.nameY ?? 679, 400], cls: 'name', p: [o.name] });
  const dx = o.durRight, dy = o.durY ?? 876;
  if (o.duration) it.push(o.durLeft != null ? { k: 'txt', at: [o.durLeft, dy, 300], h: 'DURATION', p: [o.duration] } : { k: 'txt', at: [dx - 300, dy, 300], cls: 'r', h: 'DURATION', p: [o.duration] });
  if (o.note) it.push({ k: 'txt', at: [o.nameX, 778, 400], p: [o.note] });
  if (o.role) it.push({ k: 'txt', at: [553, 773, 330], h: 'ROLE', p: o.role }, { k: 'txt', at: [553, 929, 330], h: 'FEATURED WORK', p: [o.featured] });
  it.push({ k: 'txt', at: [o.ctxX, 680, 420], h: 'CONTEXT', p: [o.context] });
  it.push({ k: 'txt', at: [o.ctxX, o.ideaY, 420], h: 'IDEA', p: [o.idea] });
  it.push({ k: 'list', at: [o.delX, 680, 400], h: 'DELIVERABLES', items: o.deliv, pos: o.delPos });
  return { items: it };
}
function evalSlide(o) {
  return { items: [
    { k: 'txt', at: [99, 443, 520], h: 'PROJECT EVALUATION', p: [o.evaluation] },
    { k: 'txt', at: [684, 443, 520], h: 'OUTCOMES & LEARNING', p: [o.outcomes] },
    { k: 'txt', at: [1217, 443, 560], h: 'LIMITATIONS & CHALLENGES', cls: 'lim', p: o.limits.map((l) => '- ' + l) },
  ] };
}
const cover = (o) => ({ cls: 'cover', items: [
  { k: 'img', slot: o.slot, at: o.at, alt: o.alt, fx: o.fx, fy: o.fy },
  { k: 'grad', pos: 'bottom', h: o.gb ?? 381 }, ...(o.gt ? [{ k: 'grad', pos: 'top', h: o.gt }] : []),
  { k: 'html', html: `<p class="cv-label">${o.label}</p><h2 class="cv-title">${o.title}</h2><div class="cv-foot"><p>${o.line}</p><p class="cv-tag">${o.tag}</p></div>` },
] });

export const projects = [
  /* ───────── 01 TAMIL MATERIAL ARCHIVE ───────── */
  { id: 'tamil', num: '01', title: 'Tamil Material Archive', cat: ['web', 'branding'], card: { slot: 'tamil-01-hero' },
    slides: [
      cover({ slot: 'tamil-01-hero', at: [-212, -434, 3074, 1729], alt: 'Desktop computer showing the Tamil archive, resting on a stone slab against a red wall', fx: 66,
        label: '01 / ARCHIVE · PUBLICATION · WEB', title: 'TAMIL<br>MATERIAL<br>ARCHIVE', tag: 'PUBLICATION · 3D WEB ARCHIVE · UYIR MEI LP SLEEVE',
        line: 'Language is often treated as stable, but its form is shaped<br>by what it’s written on.' }),
      info({ nameX: 554, durRight: 855, duration: '12 weeks', name: 'TAMIL MATERIAL ARCHIVE', ctxX: 1009, ideaY: 876, delX: 1445, delPos: 'col1',
        context: 'How does a script change its shape when the material under it changes, from stone to palm leaf to metal type to screen?',
        idea: 'Four eras, each with its own visual rules: epigraphic, manuscript, mechanical, algorithmic.',
        deliv: ['Uyir Mei LP sleeve', 'Poster', '3D Letterform Model', 'Script-history publication', 'Four-era visual system', '3D web environment (Three.js)'],
        images: [
          { k: 'img', slot: 'tamil-02-stone', at: [79, 184, 547, 410], alt: 'Tamil letters carved into stone' },
          { k: 'img', slot: 'tamil-03-palm-leaf', at: [460, 48, 520, 520], alt: 'Stack of Tamil palm-leaf manuscripts' },
          { k: 'img', slot: 'tamil-04-print', at: [902, 101, 430, 637], alt: 'A page of printed Tamil text' },
          { k: 'img', slot: 'tamil-05-digital', at: [1328, 201, 551, 399], alt: 'Early web search results in Tamil' }] }),
      full('tamil-06-lp-cover', [-9, -2, 1947, 1087], 'FIG - UYIR MEI LP COVER'),
      full('tamil-07-letterform-poster', [-11, -84, 1958, 1305], 'FIG - LETTERFORM POSTER'),
      { items: [
        { k: 'img', slot: 'tamil-08-lp-sleeve-front', at: [91, 249, 303, 405], alt: 'A hand holding the Uyir Mei LP sleeve' },
        { k: 'img', slot: 'tamil-09-lp-sleeve-waveform', at: [452, 238, 313, 417], alt: 'A hand holding a sleeve printed with blue waveforms' },
        { k: 'img', slot: 'tamil-10-poster-wall', at: [912, 140, 538, 957], alt: 'The black letterform poster pinned to a studio wall' },
        { k: 'txt', at: [99, 680, 300], h: 'LP SLEEVE', p: [] },
        { k: 'txt', at: [455, 680, 330], p: ['The sound of Tamil has barely changed. A native speaker recorded 12 vowels and 18 consonants, and each sound became a waveform on the sleeve.'] },
        { k: 'txt', at: [455, 848, 330], p: ['Two screen-printed layers overprint: red for history, blue for sound, violet where they meet.'] },
        { k: 'txt', at: [1497, 774, 340], h: 'POSTER', p: ['One letter, க (ka), is traced through four material eras (stone, palm leaf, print, screen) on a strict 12-column grid, so the change reads step by step.'] },
      ] },
      { items: [
        { k: 'deck', f: 'p8-0', at: [100, 101, 546, 546], alt: '3D letterform study, stacked stages of the letter ka' },
        { k: 'deck', f: 'p8-1', at: [678, 97, 553, 553], alt: '3D letterform study, solid form' },
        { k: 'deck', f: 'p8-2', at: [1266, 99, 550, 550], alt: '3D letterform study, front view' },
        { k: 'deck', f: 'p8-glyphs', at: [1019, 768, 814, 103], alt: 'The letter ka through its stages' },
        { k: 'txt', at: [105, 761, 340], h: '3D LETTERFORM STUDY', p: [] },
        { k: 'txt', at: [455, 761, 330], p: ['Stacking the stages of the letter “ka” in 3D lets viewers experience its evolution spatially. Language becomes physical, shaped by depth, rotation and material.'] },
      ] },
      full('tamil-11-book-cover', [-125, -220, 2115, 1541], 'FIG - BOOK COVER'),
      { cls: 'dark', items: [ // PDF p10 (contact sheet of spreads) -> the live flipbook from the previous site
        { k: 'flip', at: [160, 70, 1600, 900], src: SITES.flip, title: 'Tamil Material Archive, publication flipbook' },
        { k: 'chip', text: 'FIG - PUBLICATION SPREADS, FLIPBOOK', link: { label: 'Open flipbook', href: SITES.flip } },
      ] },
      { items: [
        { k: 'img', slot: 'tamil-14-publication-b', at: [98, 327, 357, 261], alt: 'Two photographs of the printed publication' },
        { k: 'img', slot: 'tamil-13-publication-a', at: [552, 115, 355, 474], alt: 'A hand holding the printed publication' },
        { k: 'img', slot: 'tamil-15-publication-c', at: [1005, 115, 355, 474], alt: 'The archive website on a laptop beside the open publication' },
        { k: 'img', slot: 'tamil-01-hero', at: [561, -256, 2167, 1219], clip: [1464, 115, 355, 474], alt: 'The 3D stone archive on a screen' },
        { k: 'txt', at: [99, 680, 400], h: 'PUBLICATION AND WEBSITE', p: [] },
        { k: 'txt', at: [555, 680, 360], p: ['The publication reads like a specimen book: stone, palm, print and digital, four pages each. Every letterform has a codex ID (material, type, number), so STN-U-01 is the first vowel in stone.'] },
        { k: 'txt', at: [1011, 680, 360], p: ['The website uses the same IDs. You carve, scratch or stamp each letter and hear its sound.'], link: { label: 'tamil-archival.netlify.app', href: SITES.tamil } },
        { k: 'txt', at: [1464, 680, 360], h: 'WEBPAGE BUILT WITH AI', p: ['3D archive: move through the four eras and watch one letterform change as its surface changes. I designed the navigation and the era rules.'] },
      ] },
      full('tamil-16-interaction', [-20, -12, 1953, 1098], 'FIG - INTERACTION PART WITH THE PUBLICATION'),
      { cls: 'dark', items: [ // the hyperlink, as the live site
        { k: 'frame', at: [110, 70, 1700, 900], src: SITES.tamil, title: 'Tamil Material Archive, live website' },
        { k: 'chip', text: 'LIVE - THE 3D ARCHIVE, RUNNING', link: { label: 'Open here', href: SITES.tamil } },
      ] },
      { items: [
        { k: 'vid', src: 'tamil/stone.mp4', at: [100, 195, 680, 388], label: 'Epigraphic era, stone' },
        { k: 'vid', src: 'tamil/palm.mp4', at: [790, 194, 677, 389], label: 'Manuscript era, palm leaf' },
        { k: 'vid', src: 'tamil/print.mp4', at: [99, 592, 682, 390], label: 'Mechanical era, print' },
        { k: 'vid', src: 'tamil/digital.mp4', at: [791, 592, 679, 390], label: 'Algorithmic era, digital' },
        { k: 'txt', at: [1542, 525, 300], h: 'IDEA', p: ['Coded a 3D archive you move through, not read. One letterform changes as the surface under it changes, so the idea is felt without a paragraph.'] },
        { k: 'txt', at: [1545, 800, 300], h: 'OUTPUT', p: ['A Three.js web environment: jump between the four eras in any order, turn the 3D stone, and open each character as a card.'] },
      ] },
      { cls: 'dark', items: [
        { k: 'vid', src: 'tamil/morpho.mp4', at: [40, 150, 900, 585], ctl: true },
        { k: 'vid', src: 'tamil/table.mp4', at: [980, 150, 900, 585], ctl: true },
        { k: 'cap', at: [40, 755, 900], text: 'FIG - MORPHOLOGY: ONE LETTERFORM, FOUR ERAS' },
        { k: 'cap', at: [980, 755, 900], text: 'UYIR MEI MATRIX: 216 COMBINATIONS' },
        { k: 'chip', text: 'TAMIL MATERIAL ARCHIVE · SCREEN RECORDINGS' },
      ] },
      evalSlide({ evaluation: 'The project’s strength is carrying Tamil across several mediums as one coherent system. The publication explains and the website lets you experience it, so together they make a layered archive.',
        outcomes: 'Research-driven design: structure, system and context, not just aesthetics, joining typography, sound, interaction and material studies in one framework.',
        limits: ['Historical accuracy: Early stone and palm-leaf letterforms are thinly documented.', 'Technical execution: Blender and web prototyping were new to me. AI wrote the website’s code, so I directed, tested and iterated.'] }),
    ] },

  /* ───────── 02 IN5NITE EXPRESSIONS ───────── */
  { id: 'glasgow', num: '02', title: 'IN5NITE Expressions', cat: ['branding', 'web'], card: { slot: 'glasgow-01-hero' },
    slides: [
      cover({ slot: 'glasgow-01-hero', at: [-6, 0, 1932, 1087], alt: 'Five Glasgow district posters in street display cases on a night-time brick wall', gb: 319, gt: 213,
        label: '02 / CITY IDENTITY · GENERATIVE SYSTEM', title: 'IN5NITE EXPRESSIONS', tag: 'GENERATIVE IDENTITY · DISTRICT BADGES · TYPEFACE · WEBSITE', line: 'A city logo that speaks.' }),
      info({ nameX: 97, durRight: 357, duration: '15 weeks', name: 'IN5NITE EXPRESSIONS', ctxX: 555, ideaY: 830, delX: 989, delPos: 'two',
        context: 'How can one city have a mark that belongs to each of its districts, and to the time of day?',
        idea: 'Glasgow’s identity is generated, not drawn. Five districts share one flexible visual system and shift with time of day and crowd density, so the mark is never the same twice.',
        deliv: ['Generative identity system (vessel, time of day, crowd density)', 'Five district badges', 'FVS generator: a custom tool that builds each district’s vessel', 'Mack Display typeface, built from Mackintosh architecture', 'Poster system', 'Motion film', 'Public website with embedded generator', 'Brand book'],
        images: [{ k: 'img', slot: 'glasgow-02-kelvingrove', at: [99, 84, 819, 546], alt: 'Red sandstone building in Glasgow' }] }),
      { cls: 'dark', items: [ // PDF p18 "Watch Here" link -> the film itself
        { k: 'vid', src: 'https://in5nite.netlify.app/assets/Launch_Film.webm', at: [0, 0, 1920, 1080], film: true, poster: 'glasgow-03-motion-film', ctl: true },
        { k: 'chip', text: 'FIG - WHAT IF ONE CITY COULD HAVE IN5NITE EXPRESSIONS: THE MOTION FILM', link: { label: 'Watch here', href: SITES.film }, top: true },
      ] },
      { items: [
        { k: 'txt', at: [173, 184, 300], h: 'HOW IT WORKS', p: [] },
        { k: 'txt', at: [504, 184, 960], p: ['Every district badge runs on one engine: a fixed architectural vessel, a colour that shifts with the time of day, and a layer driven by crowd density.'] },
        { k: 'txt', at: [178, 351, 400], h: 'EXAMPLE: CITY CENTRE', p: [] },
        { k: 'deck', f: 'p19-0', at: [164, 398, 850, 236], alt: 'Architecture traced into shapes, built into a module' },
        { k: 'deck', f: 'p19-1', at: [1149, 420, 196, 196], alt: 'Layer 2 overlay' },
        { k: 'deck', f: 'p19-2', at: [1558, 478, 81, 81], alt: 'Layer 3 dot grid' },
        { k: 'txt', at: [1046, 498, 40], cls: 'plus', p: ['+'] }, { k: 'txt', at: [1405, 498, 40], cls: 'plus', p: ['+'] },
        { k: 'txt', at: [178, 677, 330], h: 'FVS GENERATOR', p: ['Architecture traced into shapes, built into a module.'], gap: 1 },
        { k: 'txt', at: [763, 677, 330], h: 'LAYER 1<br>FIXED VESSEL', p: ['The module repeats into a silhouette in the district colour.', 'Answers where.'], gap: 1 },
        { k: 'txt', at: [1157, 677, 330], h: 'LAYER 2<br>TIME-RESPONSIVE OVERLAY', p: ['Colour and opacity shift with the time of day.', 'Answers when.'], gap: 1 },
        { k: 'txt', at: [1505, 677, 330], h: 'LAYER 3<br>CROWD DENSITY', p: ['A dot grid scaled to simulated crowd data', 'Answers how many.'], gap: 1 },
      ] },
      full('glasgow-04-badges', [-7, -3, 1934, 1088], 'FIG - THE FIVE DISTRICT BADGES'),
      { items: [
        { k: 'frame', at: [232, 259, 995, 571], src: SITES.fvs, title: 'FVS generator, live tool', light: true },
        { k: 'txt', at: [1367, 388, 400], h: 'FVS TOOL BUILT WITH AI', p: ['I built the Flexible Visual System (FVS) generator, following the approach in Flexible Visual Systems by Dr. Martin Lorenz, to derive each district’s vessel from fieldwork photography.', 'Import a shape, assign fragments, expand it into a matrix, export as SVG or PNG.'] },
        { k: 'txt', at: [232, 845, 700], cls: 'hint', p: ['Live tool: try it right here'], link: { label: 'Open the FVS tool', href: SITES.fvs } },
      ] },
      { items: [{ k: 'deck', f: 'p22-0', at: [0, 0, 1920, 1080], alt: 'The five districts and their colour palettes: City Centre, West End, East End, Northside, Southside' }] },
      { cls: 'dark', items: [
        { k: 'frame', at: [90, 60, 1740, 930], src: SITES.in5nite, title: 'IN5NITE Expressions, live public site' },
        { k: 'chip', text: 'FIG - THE PUBLIC SITE: FIVE DISTRICTS, TOOLKIT AND GENERATOR', link: { label: 'Open here', href: SITES.in5nite } },
      ] },
      full('glasgow-07-mack-display', [-5, -4, 1930, 1086], 'FIG - MACK DISPLAY, SPECIMEN'),
      { items: [
        { k: 'img', slot: 'glasgow-08-poster-stone-circle', at: [86, 167, 299, 424], alt: 'Sighthill Stone Circle poster in purple' },
        { k: 'img', slot: 'glasgow-09-poster-museum', at: [448, 167, 299, 424], alt: 'Riverside Museum poster in orange' },
        { k: 'img', slot: 'glasgow-10-poster-goma', at: [811, 167, 299, 424], alt: 'Gallery of Modern Art poster in blue' },
        { k: 'img', slot: 'glasgow-11-poster-langside', at: [1174, 167, 299, 424], alt: 'Langside Hall poster in red' },
        { k: 'img', slot: 'glasgow-12-poster-cathedral', at: [1536, 167, 299, 424], alt: 'Glasgow Cathedral poster in green' },
        { k: 'txt', at: [680, 678, 300], h: 'TYPE AND POSTERS', p: [] },
        { k: 'txt', at: [1009, 678, 360], p: ['Mack Display is a typeface built from Mackintosh architecture found across Glasgow.'] },
        { k: 'txt', at: [1460, 678, 370], p: ['It sets the poster series, one landmark per district (Sighthill Stone Circle, Riverside Museum, Gallery of Modern Art, Glasgow Cathedral, Langside Hall), each in its district’s colour.'] },
      ] },
      full('glasgow-14-brand-book', [-22, -12, 1960, 1094], 'FIG - BRAND GUIDELINES'),
      { cls: 'sheet', items: Array.from({ length: 20 }, (_, i) => ({ k: 'deck', f: `p27-${i}`, at: JSON27[i], alt: 'Brand guidelines page' })) },
      { cls: 'sheet', items: Array.from({ length: 21 }, (_, i) => ({ k: 'deck', f: `p28-${i}`, at: JSON28[i], alt: 'Brand guidelines page' })) },
      full('glasgow-13-merch', [-8, -6, 1935, 1088], 'FIG - MERCH: TEES, CAPS, TOTES'),
      { items: [
        { k: 'img', slot: 'glasgow-15-merch-caps', at: [-6, 144, 991, 547], clip: [90, 195, 810, 492], alt: 'Caps in the five district colours on a plinth' },
        { k: 'img', slot: 'glasgow-16-merch-totes', at: [979, 195, 858, 492], clip: [988, 195, 822, 492], alt: 'Tote bags in the five district colours' },
        { k: 'txt', at: [658, 775, 300], h: 'MERCH AND BRAND BOOK', p: [] },
        { k: 'txt', at: [1009, 775, 370], p: ['The system leaves the screen on tees, caps and totes. Worn together, the five districts still read as five places, not one system blurring into sameness.'] },
        { k: 'txt', at: [1461, 775, 350], p: ['Brand guidelines hold the rules for the badges, colour and type.'] },
      ] },
      evalSlide({ evaluation: 'One generative logic held across five districts. The merch test showed five badges still reading as five different places.',
        outcomes: 'A flexible system’s flexibility has to be actively defended, not assumed.',
        limits: ['Live data: two of three proposed endpoints were dead and the third wasn’t a true footfall proxy, so I kept the simulated crowd.', 'Layer 3: it was described three different ways before I reconciled it into one definition.', 'Legibility: the icons and typeface need to read better at first sight.'] }),
    ] },

  /* ───────── 03 MML ───────── */
  { id: 'mml', num: '03', title: 'MML', cat: ['branding', 'web'], card: { slot: 'mml-02-logo-banner' },
    slides: [
      cover({ slot: 'mml-02-logo-banner', at: [-8, -5, 1936, 1089], alt: 'MML logo banner hung across the library building facade', gb: 352, gt: 216,
        label: '03 / REBRAND', title: 'MML', tag: 'LOGO · VISUAL SYSTEM · POSTERS · BROCHURE', line: 'Noise, turned into harmony.' }),
      info({ nameX: 99, durLeft: 553, durRight: 855, durY: 680, duration: '12 weeks', name: 'MARX MEMORIAL LIBRARY', ctxX: 1009, ideaY: 825, delX: 1446, delPos: 'col1',
        note: 'Voted “MOST INNOVATIVE PROJECT” by the tutors and the client',
        role: ['Conceptualization, Designing, Prototyping, Testing', 'Team: Sarah'], featured: 'My own contribution',
        context: 'How does a library with a heavy political name feel open to people today?',
        idea: 'MML becomes the Archive of Collective Action: a radio tuning in a century of voices. The logo steps like a waveform. Orange-red, navy, cream.',
        deliv: ['Identity system: logo, typography, colour', 'Poster series', 'Tri-fold brochure', 'Immersive 3D web page', 'Generative waveform tool'],
        images: [{ k: 'img', slot: 'mml-03-building', at: [25, 88, 909, 511], alt: 'An MML banner hung between the columns of the library building' }] }),
      { items: [
        { k: 'img', slot: 'mml-01-hero', at: [99, 72, 1268, 713], alt: 'The orange-red stepped MML waveform logo on deep navy' },
        { k: 'txt', at: [99, 862, 600], h: 'KEEP THE HISTORY. SHORTEN THE NAME.', p: [] },
        { k: 'txt', at: [98, 912, 1300], p: ['Shortening the name to “MML” puts distance between a heavy political name and a contemporary identity. The stepped mark echoes the domino effect of movements and the building’s printing press, and reads as a waveform, with the radio concept built into its structure.'] },
        { k: 'deck', f: 'p34-icons', at: [1459, 727, 363, 71], alt: 'Arrow, printing press and waveform icons' },
      ] },
      { items: [
        { k: 'deck', f: 'p35-0', at: [467, 99, 543, 882], alt: 'Paul Robeson 1976 poster in the MML waveform style' },
        { k: 'txt', at: [1072, 725, 300], h: 'VISUAL LANGUAGE', p: [] },
        { k: 'txt', at: [1073, 768, 370], p: ['The visual language draws on labour history, analogue communication and archival materiality. I abstracted archival photos into sound-frequency forms for the radio idea, and used grunge texture and bold type to reflect MML’s printing history while keeping it modern.'] },
      ] },
      full('mml-04-poster-case', [-191, -353, 2311, 1540], 'FIG - POSTER SERIES, STREET DISPLAY CASE'),
      full('mml-05-poster-wall', [-376, -308, 2647, 1765], 'FIG - 1933–43 POSTER ON THE CONCRETE WALL'),
      { items: [
        { k: 'frame', at: [99, 192, 1368, 789], src: SITES.mmlTool, title: 'MML waveform tool, live', light: true },
        { k: 'txt', at: [1525, 464, 330], h: 'MML WAVEFORM TOOL BUILT WITH AI', p: ['I turned that design into a tool. Upload an image, adjust the sliders, export. Anyone gets on-brand waveform artwork in the same style every time, without Photoshop.'] },
        { k: 'txt', at: [1525, 762, 330], h: 'STEP 1:', p: ['Drop in an image'] },
        { k: 'txt', at: [1525, 835, 330], h: 'STEP 2:', p: ['The MML waveform look with sliders to control'] },
        { k: 'txt', at: [1525, 935, 330], h: 'STEP 3:', p: ['Export as PNG or SVG'] },
        { k: 'txt', at: [98, 991, 700], cls: 'hint', p: ['Live tool: use it right here'], link: { label: 'Open full page', href: SITES.mmlTool } },
      ] },
      full('mml-06-brochure', [-67, -37, 2053, 1155], 'FIG - TRI-FOLD BROCHURE AND 2026 CALENDAR'),
      { items: [
        { k: 'deck', f: 'p40-0', at: [499, 97, 417, 888], alt: 'MML brochure front panel' },
        { k: 'txt', at: [1008, 485, 380], h: 'BROCHURE', p: ['A brochure for first-time visitors that folds like a doorway into the archive, revealing collections, visitor information and a QR link to the website. The reverse is a reusable events calendar that keeps the printed piece in use after the visit.'] },
      ] },
      { cls: 'dark', items: [ // PDF p41 "Open Here" -> the recorded walkthrough, then the live page on the next slide
        { k: 'vid', src: 'mml/video1.mp4', at: [0, 0, 1920, 1080], ctl: true, cover: true },
        { k: 'chip', text: 'FIG - IMMERSIVE WEBPAGE', link: { label: 'Open here', href: SITES.mml } },
      ] },
      { items: [
        { k: 'frame', at: [99, 197, 1366, 784], src: SITES.mml, title: 'MML immersive page, live', dark: true },
        { k: 'txt', at: [1514, 826, 340], h: 'IMMERSIVE PAGE BUILT WITH AI', p: ['Built a page where archive items float by collection and you tune between them with a frequency dial. The radio idea works as navigation.'] },
        { k: 'txt', at: [98, 991, 700], cls: 'hint', p: ['Live page: experience it right here'], link: { label: 'Open full page', href: SITES.mml } },
      ] },
      evalSlide({ evaluation: 'The immersive page began cluttered and hard to navigate. After feedback it was restructured into a clear, collection-based interface.',
        outcomes: 'One waveform idea ran through the logo, posters, tool and web page, and I learned to turn a hand-made method into something others can use.',
        limits: ['Immersive page: early versions with floating posters and radio navigation were cluttered and hard to navigate, so the interaction was restructured.', 'Posters: the archival photos raised copyright issues, so they were abstracted into a sound-frequency style.', 'Tool: the waveform look lived in one Photoshop file, so only I could produce it. I translated the method into code with AI and polished the interface.'] }),
    ] },

  /* ───────── 04 MISUNDERSTOOD ───────── */
  { id: 'misunderstood', num: '04', title: 'Misunderstood', cat: ['campaign', 'branding'], card: { slot: 'misunderstood-01-hero' },
    slides: [
      cover({ slot: 'misunderstood-01-hero', at: [-104, -85, 2070, 1165], alt: 'Five Misunderstood posters on a fence in a forest', gb: 506,
        label: '04 / CAMPAIGN · POSTER SERIES', title: 'MISUNDERSTOOD', tag: 'POSTERS · CAMPAIGN SYSTEM', line: 'Words that betray their own meaning.' }),
      full('misunderstood-02-brain-wash', [-112, -86, 2176, 1329], 'FIG - BRAIN WASH, ROADSIDE BILLBOARD'),
      full('misunderstood-03-butter-fly', [-237, -106, 2456, 1321], 'FIG - BUTTER FLY, TRANSIT SCREEN'),
      full('misunderstood-04-book-worm', [-271, -93, 2465, 1282], 'FIG - BOOK WORM, LAMP POST BANNER'),
      full('misunderstood-05-dead-line', [-56, -3, 2051, 1113], 'FIG - DEAD LINE, WALL BILLBOARD'),
      info({ nameX: 680, durRight: 892, duration: '20 hours', name: 'MISUNDERSTOOD', ctxX: 1009, ideaY: 876, delX: 1445, delPos: 'col1', nameY: 679,
        context: 'What happens to a word’s meaning when you take it literally?',
        idea: 'Take them literally. Two images collide until the word means something it shouldn’t.',
        deliv: ['Five-poster series: Butter Fly, Brain Wash, Dead Line, Book Worm, Copy Cat', 'Campaign system and typographic treatment'],
        images: [{ k: 'img', slot: 'misunderstood-06-logo', at: [87, -468, 1792, 1308], clip: [105, 105, 1725, 492], alt: 'Misunderstood logotype on a purple curling sheet' }] }),
    ] },
];

// contact-sheet coordinates (PDF pages 27/28), read straight from the PDF
export const SHEETS = { p27: null, p28: null };
