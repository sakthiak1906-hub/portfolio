/* ============================================================================
   CONTENT - the single data file that drives the whole site.
   Plain script (UMD) so it works from file://, on any static host, and in the
   Node pre-render (scripts/build.mjs).

   HOW TO EDIT
   - Hero layout: set `heroLayout` ('a'..'e'). Preview any of them with ?hero=a..e.
   - Re-order a project: re-order the strings in that project's `pages` array.
       'hero'          -> HeroPage    (project.hero)
       'fig:<id>'      -> FullBleed   (project.figs[].id)
       'text'          -> TextPage    (project.text)
       'detail:<id>'   -> DetailPage  (project.details[].id)
       'process:<id>'  -> ProcessPage (project.process[].id)  write-ups from the previous site
       'video:<id>'    -> VideoPage   (project.videos[].id)   looping screen recordings
       'motion'        -> flipbook embed / thanks quote (project.motion)
   - Images are referenced by slot name (see scripts/build-images.mjs SLOTS).
   - Copy comes verbatim from reference/portfolio-current.pdf.
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PORTFOLIO = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const contact = {
    email: 'sakthishriak@gmail.com',
    phone: '+44 7818 003283',
    phoneHref: '+447818003283',
    web: 'sakthiak.com',
    webHref: 'https://sakthiak.com',
    linkedin: 'linkedin.com/in/sakthi-ak/',
    linkedinHref: 'https://www.linkedin.com/in/sakthi-ak/',
    instagram: 'https://www.instagram.com/sakthi.a.k_designs/',
  };

  // Hero tiles, in the order given in the brief. Every tile links to its project section.
  const heroTiles = {
    misunderstood: { href: '#/misunderstood', label: 'Misunderstood', image: 'misunderstood-07-wall-posters', alt: 'Misunderstood posters Butter Fly and Brain Wash on a street wall' },
    tamil:         { href: '#/tamil',         label: 'Tamil Material Archive', image: 'tamil-07-letterform-poster', alt: 'Tamil letterform poster resting on an inscribed stone' },
    glasgow:       { href: '#/glasgow',       label: 'IN5NITE Expressions',    image: 'glasgow-04-badges', alt: 'Glasgow district badges set into dark stone' },
    mml:           { href: '#/mml',           label: 'Marx Memorial Library',  image: 'mml-02-logo-banner', alt: 'MML logo banner hung on the library building' },
  };

  // Five alternative covers (PDF pp.1-5). `tiles` = order of tiles in that layout (as in the PDF);
  // `image` overrides the default tile image (c and e use the wider billboard shot);
  // `pos` = object-position crop, `zoom` = extra crop scale. Change `order` freely.
  const heroLayouts = {
    a: { order: ['misunderstood', 'tamil', 'glasgow', 'mml'], crops: {
      misunderstood: { pos: '10% 40%', zoom: 1.0 }, tamil: { pos: '52% 50%', zoom: 1.3 },
      glasgow: { pos: '45% 50%', zoom: 1.0 }, mml: { pos: '50% 35%', zoom: 1.0 } } },
    b: { order: ['misunderstood', 'tamil', 'mml', 'glasgow'], crops: {
      misunderstood: { pos: '8% 45%', zoom: 1.0 }, tamil: { pos: '52% 50%', zoom: 1.3 },
      mml: { pos: '50% 40%', zoom: 1.0 }, glasgow: { pos: '35% 50%', zoom: 1.0 } } },
    c: { order: ['misunderstood', 'tamil', 'mml', 'glasgow'], crops: {
      misunderstood: { pos: '50% 50%', zoom: 1.0, image: 'misunderstood-02-brain-wash' }, tamil: { pos: '52% 50%', zoom: 1.3 },
      mml: { pos: '50% 40%', zoom: 1.0 }, glasgow: { pos: '50% 50%', zoom: 1.0 } } },
    d: { order: ['misunderstood', 'tamil', 'glasgow', 'mml'], crops: {
      misunderstood: { pos: '10% 40%', zoom: 1.0 }, tamil: { pos: '52% 50%', zoom: 1.3 },
      glasgow: { pos: '30% 50%', zoom: 1.0 }, mml: { pos: '50% 35%', zoom: 1.0 } } },
    e: { order: ['mml', 'glasgow', 'misunderstood', 'tamil'], crops: {
      mml: { pos: '50% 40%', zoom: 1.0 }, glasgow: { pos: '45% 50%', zoom: 1.0 },
      misunderstood: { pos: '50% 50%', zoom: 1.0, image: 'misunderstood-02-brain-wash' }, tamil: { pos: '52% 50%', zoom: 1.3 } } },
  };

  const projects = [
    /* ───────────── 01 MISUNDERSTOOD ───────────── */
    {
      id: 'misunderstood', num: '01', title: 'Misunderstood',
      categories: ['campaign', 'branding'],
      hero: {
        label: '01 / CAMPAIGN · POSTER SERIES', title: 'MISUNDERSTOOD',
        line: 'Words that betray their own meaning.', tag: 'POSTERS · CAMPAIGN SYSTEM',
        image: 'misunderstood-01-hero',
        alt: 'Five Misunderstood posters (Butter Fly, Brain Wash, Dead Line, Book Worm, Copy Cat) on a fence in a forest',
      },
      pages: ['hero', 'process:urban', 'fig:brain-wash', 'fig:butter-fly', 'fig:book-worm', 'fig:dead-line', 'text', 'process:logo', 'process:typo', 'process:poster-system', 'process:posters'],
      figs: [
        { id: 'brain-wash', image: 'misunderstood-02-brain-wash', caption: 'FIG - BRAIN WASH, ROADSIDE BILLBOARD', alt: 'Brain Wash poster on a roadside billboard against a blue sky' },
        { id: 'butter-fly', image: 'misunderstood-03-butter-fly', caption: 'FIG - BUTTER FLY, TRANSIT SCREEN', alt: 'Butter Fly poster on a transit screen' },
        { id: 'book-worm', image: 'misunderstood-04-book-worm', caption: 'FIG - BOOK WORM, LAMP POST BANNER', alt: 'Book Worm banner on a lamp post under trees' },
        { id: 'dead-line', image: 'misunderstood-05-dead-line', caption: 'FIG - DEAD LINE, WALL BILLBOARD', alt: 'Dead Line poster on an ivy-covered wall billboard' },
      ],
      text: {
        strip: { images: [{ image: 'misunderstood-06-logo', alt: 'Misunderstood logotype on a purple curling sheet', at: { x: 75, y: 75, w: 1306, h: 369 } }] },
        name: 'MISUNDERSTOOD',
        context: ['Compound words get read in a blink and almost never looked at.'],
        idea: ['Take them literally. Two images collide until the word means something it shouldn’t.'],
        deliverables: [
          'Five-poster series: Butter Fly, Brain Wash, Dead Line, Book Worm, Copy Cat',
          'Campaign system and typographic treatment',
        ],
      },
      details: [],
      // Process write-ups and looping videos from the previous site, re-laid in the new page style.
      process: [
        {
          "id": "urban",
          "label": "",
          "title": "Urban rollout",
          "html": [
            "Fly-posted in high contrast, the series repeats down the street. The grid holds it together."
          ]
        },
        {
          "id": "logo",
          "label": "",
          "title": "Logo",
          "html": [
            "\"MIS\" is scaled up over \"UNDER/STOOD\", so the word gets read the wrong way round.",
            "Heavy industrial sans, nothing decorative."
          ]
        },
        {
          "id": "typo",
          "label": "",
          "title": "Type construction",
          "html": [
            "The word is broken into a tight, uneven stack. Scaling \"MIS\" over the root makes the distortion visible."
          ],
          "images": [
            {
              "src": "assets/process/Misunderstood-Mis.webp",
              "alt": "Process image 1 for Typographic Construction"
            }
          ]
        },
        {
          "id": "poster-system",
          "label": "",
          "title": "Poster system",
          "html": [
            "Each poster sets the literal reading against what the word usually means. Colour blocking and dark, cinematic lighting hold the series together."
          ]
        },
        {
          "id": "posters",
          "label": "",
          "title": "The five posters",
          "html": [
            "Butter Fly: a slab of butter with wings, the word broken across the grid.",
            "Brain Wash: a brain inside a washing machine drum.",
            "Dead Line: a glowing red line cutting across empty space.",
            "Book Worm: a worm eating through classic library books, in stark green.",
            "Copy Cat: a cat looping out of a glass scanner, again and again."
          ]
        }
      ],
      videos: [],
      links: [],
    },

    /* ───────────── 02 TAMIL MATERIAL ARCHIVE ───────────── */
    {
      id: 'tamil', num: '02', title: 'Tamil Material Archive',
      categories: ['web', 'branding'],
      hero: {
        label: '02 / ARCHIVE · PUBLICATION · WEB', title: 'TAMIL\nMATERIAL\nARCHIVE',
        line: 'Language is often treated as stable, but its form is shaped by what it’s written on.',
        tag: 'PUBLICATION · 3D WEB ARCHIVE · UYIR MEI LP SLEEVE',
        image: 'tamil-01-hero',
        alt: 'Desktop computer showing the Tamil archive, resting on a stone slab against a red wall',
      },
      pages: ['hero', 'text', 'process:pub-intro', 'fig:lp-cover', 'fig:letterform-poster', 'detail:lp-sleeve', 'fig:book-cover', 'fig:spreads', 'process:codex', 'video:book', 'process:print', 'motion', 'detail:publication', 'process:digital-intro', 'fig:interaction', 'video:immersive', 'video:codex-nav', 'video:stone', 'video:palm', 'video:print', 'video:digital', 'fig:morphology', 'video:morpho', 'video:sound', 'fig:matrix', 'video:table'],
      figs: [
        { id: 'lp-cover', image: 'tamil-06-lp-cover', caption: 'FIG - UYIR MEI LP COVER', alt: 'Uyir Mei LP sleeve on a record player beside a shelf of vinyl' },
        { id: 'letterform-poster', image: 'tamil-07-letterform-poster', caption: 'FIG - LETTERFORM POSTER', alt: 'Black letterform poster with red Tamil glyphs resting on inscribed stone' },
        { id: 'book-cover', image: 'tamil-11-book-cover', caption: 'FIG - BOOK COVER', alt: 'Black book covers with large white Tamil letterforms laid out in a diagonal grid' },
        { id: 'spreads', image: 'tamil-12-spreads', caption: 'FIG - PUBLICATION SPREADS', alt: 'Open spreads of the publication showing specimen pages' },
        { id: 'interaction', image: 'tamil-16-interaction', caption: 'FIG - INTERACTION PART WITH THE PUBLICATION', alt: 'A laptop on stone beside the printed publication, a hand on the trackpad' },
        { id: 'morphology', image: 'tamil-17-morphology', caption: 'FIG - MORPHOLOGY: ONE LETTERFORM, FOUR ERAS', alt: 'Laptop on stone showing one Tamil letterform across four eras' },
        { id: 'matrix', image: 'tamil-18-matrix', caption: 'FIG - UYIRMEI MATRIX: 216 COMBINATIONS', alt: 'Laptop showing the Uyir Mei matrix of vowel and consonant combinations' },
      ],
      text: {
        strip: { images: [
          { image: 'tamil-02-stone', alt: 'Tamil letters carved into stone', at: { x: 75, y: 157, w: 327, h: 265 } },
          { image: 'tamil-03-palm-leaf', alt: 'Stack of Tamil palm-leaf manuscripts', at: { x: 413, y: 157, w: 267, h: 246 } },
          { image: 'tamil-04-print', alt: 'A page of printed Tamil text', at: { x: 692, y: 157, w: 309, h: 286 } },
          { image: 'tamil-05-digital', alt: 'Early web search results in Tamil', at: { x: 1013, y: 157, w: 368, h: 288 } },
        ] },
        name: 'TAMIL MATERIAL ARCHIVE',
        context: ['Tamil has been cut in stone, scratched on palm leaf, set in metal and now runs as code. Its history is usually told as text. This project tells it as material.'],
        idea: ['Four eras, each with its own visual rules: epigraphic, manuscript, mechanical, algorithmic.'],
        deliverables: [
          'Script-history publication',
          'Four-era visual system',
          '3D web environment (Three.js)',
          'Uyir Mei LP sleeve: screen-printed, 12 vowels and 18 consonants as waveforms',
        ],
      },
      details: [
        { id: 'lp-sleeve', groups: [
          { heading: 'LP SLEEVE',
            images: [
              { image: 'tamil-08-lp-sleeve-front', alt: 'A hand holding the Uyir Mei LP sleeve', at: { x: 75, y: 222, w: 217, h: 223 } },
              { image: 'tamil-09-lp-sleeve-waveform', alt: 'A hand holding a sleeve printed with blue waveforms', at: { x: 345, y: 222, w: 218, h: 223 } } ],
            headAt: { x: 75, y: 516, w: 200 },
            text: [[
              'The sound of Tamil has barely changed. A native speaker recorded 12 vowels and 18 consonants, and each sound became a waveform on the sleeve.',
              'Two screen-printed layers overprint: red for history, blue for sound, violet where they meet.' ]],
            textAt: [{ x: 345, y: 516, w: 240 }] },
          { heading: 'POSTER',
            images: [{ image: 'tamil-10-poster-wall', alt: 'The black letterform poster pinned to a studio wall', at: { x: 722, y: 222, w: 340, h: 483 } }],
            headAt: { x: 1134, y: 590, w: 248 },
            text: ['One letter, \u0B95 (ka), is traced through four material eras (stone, palm leaf, print, screen) on a strict 12-column grid, so the change reads step by step.'],
            textAt: [{ x: 1134, y: 614, w: 248 }] },
        ] },
        { id: 'publication', groups: [
          { heading: 'PUBLICATION AND WEBSITE',
            images: [
              { image: 'tamil-14-publication-b', alt: 'Two photographs of the printed publication', at: { x: 75, y: 88, w: 270, h: 198 } },
              { image: 'tamil-13-publication-a', alt: 'A hand holding the printed publication', at: { x: 420, y: 88, w: 270, h: 358 } },
              { image: 'tamil-15-publication-c', alt: 'The archive website on a laptop beside the open publication', at: { x: 766, y: 88, w: 270, h: 358 } } ],
            headAt: { x: 75, y: 516, w: 300 },
            text: [
              'The publication reads like a specimen book: stone, palm, print and digital, four pages each. Every letterform has a codex ID (material, type, number), so STN-U-01 is the first vowel in stone.',
              'The website uses the same IDs. You carve, scratch or stamp each letter and hear its sound.' ],
            textAt: [{ x: 420, y: 516, w: 270 }, { x: 766, y: 516, w: 270 }],
            links: [{ label: 'tamil-archival.netlify.app', href: 'https://tamil-archival.netlify.app/', block: 1 }] },
        ] },
      ],
      // Not in the PDF: kept from the previous site (interaction loops + flipbook). Rendered after the PDF sequence.
      motion: {
        heading: 'PUBLICATION FLIPBOOK',
        embed: { title: 'Tamil Material Archive, publication flipbook', src: 'https://heyzine.com/flip-book/7598306783.html', href: 'https://heyzine.com/flip-book/7598306783.html' },
      },
      // Process write-ups and looping videos from the previous site, re-laid in the new page style.
      process: [
        {
          "id": "pub-intro",
          "label": "",
          "title": "Publication",
          "html": [
            "A printed codex that sorts letterforms by material: stone, palm leaf, print, digital. It works like a specimen book, not a story."
          ]
        },
        {
          "id": "codex",
          "label": "",
          "title": "Codex system",
          "html": [
            "Letters are grouped by material, not by date. Each stage gets a four-page spread: Constraint, Analysis, Index, Evidence."
          ],
          "images": [
            {
              "src": "assets/process/tamil-image.webp",
              "alt": "Process image 1 for Codex Index System & Architecture"
            },
            {
              "src": "assets/process/tamil-image02.webp",
              "alt": "Process image 2 for Codex Index System & Architecture"
            }
          ]
        },
        {
          "id": "print",
          "label": "",
          "title": "Print",
          "html": [
            "Printed on 160gsm A4 matte paper. After peer feedback, the book now opens entirely in Tamil, before any explanation."
          ],
          "images": [
            {
              "src": "assets/process/tamil-image04.webp",
              "alt": "Process image 1 for Print Materiality & Tamil-First Sequence"
            },
            {
              "src": "assets/process/tamil-image03.webp",
              "alt": "Process image 2 for Print Materiality & Tamil-First Sequence"
            }
          ]
        },
        {
          "id": "digital-intro",
          "label": "",
          "title": "Digital archive",
          "html": [
            "A web platform that extends the publication. Materials are simulated on screen so you can feel how the script changed."
          ]
        }
      ],
      videos: [
        {
          "id": "book",
          "src": "tamil/Book.mp4",
          "caption": "Publication"
        },
        {
          "id": "immersive",
          "src": "tamil/video01.mp4",
          "caption": "Immersive Entry",
          "desc": "A scroll-triggered Tamil poem establishes immediate cultural immersion, pacing the user's entry into the archive before introducing the academic framework."
        },
        {
          "id": "codex-nav",
          "src": "tamil/video02.mp4",
          "caption": "Codex Navigation",
          "desc": "An integrated dropdown system utilising the Codex Index, allowing users to precisely filter and retrieve letterforms based on their publication coordinates."
        },
        {
          "id": "stone",
          "src": "tamil/stone.mp4",
          "caption": "Material Simulation: Stone",
          "desc": "Sustained user interaction mimics the physical resistance and heavy labour of carving glyphs into rock."
        },
        {
          "id": "palm",
          "src": "tamil/palm.mp4",
          "caption": "Material Simulation: Palm Leaf",
          "desc": "Lighter, continuous cursor movements reflect the delicate scratching technique required to write on dried leaves without tearing them."
        },
        {
          "id": "print",
          "src": "tamil/print.mp4",
          "caption": "Material Simulation: Print",
          "desc": "A rigid, stamping interaction replicates the mechanical uniformity, precision, and repetition of the printing press."
        },
        {
          "id": "digital",
          "src": "tamil/digital.mp4",
          "caption": "Material Simulation: Digital",
          "desc": "Instantaneous, fluid responsiveness highlights the scalability and complete lack of physical friction in pixel-based rendering."
        },
        {
          "id": "morpho",
          "src": "tamil/morpho.mp4",
          "caption": "Morphology & Phonetics",
          "desc": "An analytical view tracking the structural deformation of the glyph across eras, paired with its native audio pronunciation."
        },
        {
          "id": "sound",
          "src": "tamil/sound.mp4",
          "caption": "Phonetics: native audio pronunciation"
        },
        {
          "id": "table",
          "src": "tamil/table.mp4",
          "caption": "Table Matrix",
          "desc": "An interactive grid that visually maps the intersections between vowels and consonants, revealing the underlying mathematical logic of the Tamil script."
        }
      ],
      links: [{ label: 'tamil-archival.netlify.app', href: 'https://tamil-archival.netlify.app/' }],
    },

    /* ───────────── 03 GLASGOW / IN5NITE EXPRESSIONS ───────────── */
    {
      id: 'glasgow', num: '03', title: 'IN5NITE Expressions',
      categories: ['branding', 'web'],
      hero: {
        label: '03 / CITY IDENTITY · GENERATIVE SYSTEM', title: 'IN5NITE EXPRESSIONS',
        line: 'A city logo that speaks.', tag: 'GENERATIVE IDENTITY · DISTRICT BADGES · TYPEFACE · WEBSITE',
        image: 'glasgow-01-hero',
        alt: 'Five Glasgow district posters in street display cases on a night-time brick wall',
      },
      pages: ['hero', 'text', 'process:overview', 'process:core-idea', 'fig:motion-film', 'detail:how-it-works', 'process:layers', 'process:research', 'fig:badges', 'process:city-centre', 'process:fvs', 'detail:fvs-tool', 'fig:public-site', 'fig:mack-display', 'detail:type-posters', 'fig:merch', 'fig:brand-book', 'detail:merch-brand-book'],
      figs: [
        { id: 'motion-film', image: 'glasgow-03-motion-film', caption: 'FIG - WHAT IF ONE CITY COULD HAVE IN5NITE EXPRESSIONS: THE MOTION FILM', alt: 'Laptop held in a hand showing the motion film title “What if one city could have infinite expressions”' },
        { id: 'badges', image: 'glasgow-04-badges', caption: 'FIG - THE FIVE DISTRICT BADGES', alt: 'Glasgow district badges set into dark stone' },
        // TODO: the Glasgow public site URL is not in the PDF or the old site; add it as `link` when known.
        { id: 'public-site', image: 'glasgow-06-public-site', caption: 'FIG - THE PUBLIC SITE: FIVE DISTRICTS, TOOLKIT AND GENERATOR', alt: 'The Glasgow public site open on a laptop in front of a green backdrop' },
        { id: 'mack-display', image: 'glasgow-07-mack-display', caption: 'FIG - MACK DISPLAY, SPECIMEN', alt: 'Mack Display alphabet specimen on a sheet of paper' },
        { id: 'merch', image: 'glasgow-13-merch', caption: 'FIG - MERCH: TEES, CAPS, TOTES', alt: 'Five people wearing district-coloured tees and caps and carrying totes' },
        { id: 'brand-book', image: 'glasgow-14-brand-book', caption: 'FIG - BRAND GUIDELINES', alt: 'Brand guidelines booklet showing the five district badges' },
      ],
      text: {
        layout: 'left', deliverCols: 2,
        strip: { images: [{ image: 'glasgow-02-kelvingrove', alt: 'Red sandstone building in Glasgow', at: { x: 75, y: 74, w: 616, h: 372 } }] },
        name: 'IN5NITE EXPRESSIONS',
        context: ['Cities usually get one fixed mark.'],
        idea: ['Glasgow’s identity is generated, not drawn. Five districts share one flexible visual system and shift with time of day and crowd density, so the mark is never the same twice.'],
        deliverables: [
          'Generative identity system (vessel, time of day, crowd density)',
          'Five district badges',
          'FVS generator: a custom tool that builds each district’s vessel',
          'Mack Display typeface, built from Mackintosh architecture',
          'Poster system',
          'Motion film',
          'Public website with embedded generator',
          'Brand book',
        ],
      },
      details: [
        { id: 'how-it-works', groups: [
          { heading: 'HOW IT WORKS', images: [],
            headAt: { x: 689, y: 366, w: 240 },
            text: ['Every district badge runs on one engine: a fixed architectural vessel, a colour that shifts with the time of day, and a layer driven by crowd density.'],
            textAt: [{ x: 937, y: 366, w: 243 }] } ] },
        { id: 'fvs-tool', groups: [
          { heading: 'FVS TOOL',
            images: [{ image: 'glasgow-05-fvs-tool', alt: 'The FVS generator interface with module shapes and a matrix of badge fragments', at: { x: 75, y: 222, w: 792, h: 518 } }],
            headAt: { x: 940, y: 554, w: 200 },
            text: [[
              'I built the Flexible Visual System (FVS) generator to derive each district\u2019s vessel from fieldwork photography.',
              'Import a shape, assign fragments, expand it into a matrix, export as SVG or PNG.' ]],
            textAt: [{ x: 940, y: 600, w: 262 }],
            links: [{ label: 'myfvs.netlify.app', href: 'https://myfvs.netlify.app/', block: 0 }] } ] },
        { id: 'type-posters', groups: [
          { heading: 'TYPE AND POSTERS',
            images: [
              { image: 'glasgow-08-poster-stone-circle', alt: 'Eighthill Stone Circle poster in purple', at: { x: 75, y: 125, w: 207, h: 293 } },
              { image: 'glasgow-09-poster-museum', alt: 'Riverside Museum poster in orange', at: { x: 350, y: 125, w: 207, h: 293 } },
              { image: 'glasgow-10-poster-goma', alt: 'Gallery of Modern Art poster in blue', at: { x: 625, y: 125, w: 207, h: 293 } },
              { image: 'glasgow-11-poster-langside', alt: 'Langside Hall poster in red', at: { x: 900, y: 125, w: 207, h: 293 } },
              { image: 'glasgow-12-poster-cathedral', alt: 'Glasgow Cathedral poster in green', at: { x: 1175, y: 125, w: 207, h: 293 } } ],
            headAt: { x: 420, y: 516, w: 270, align: 'right' },
            text: [
              'Mack Display is a typeface built from Mackintosh architecture found across Glasgow.',
              'It sets the poster series, one landmark per district (Eighthill Stone Circle, Riverside Museum, Gallery of Modern Art, Glasgow Cathedral, Langside Hall), each in its district\u2019s colour.' ],
            textAt: [{ x: 765, y: 516, w: 272 }, { x: 1108, y: 516, w: 272 }] } ] },
        { id: 'merch-brand-book', groups: [
          { heading: 'MERCH AND BRAND BOOK',
            images: [
              { image: 'glasgow-15-merch-caps', alt: 'Caps in the five district colours on a plinth', at: { x: 75, y: 148, w: 616, h: 372 } },
              { image: 'glasgow-16-merch-totes', alt: 'Tote bags in the five district colours on a wooden stool and crate', at: { x: 758, y: 148, w: 624, h: 372 } } ],
            headAt: { x: 420, y: 592, w: 270, align: 'right' },
            text: [
              'The system leaves the screen on tees, caps and totes. Worn together, the five districts still read as five places, not one system blurring into sameness.',
              'Brand guidelines hold the rules for the badges, colour and type.' ],
            textAt: [{ x: 765, y: 592, w: 270 }, { x: 1108, y: 592, w: 270 }] } ] },
      ],
      // Process write-ups and looping videos from the previous site, re-laid in the new page style.
      process: [
        {
          "id": "overview",
          "label": "",
          "title": "Overview",
          "html": [
            "A city identity that is generated, not fixed. Each district gets its own version of the mark, all built from one structural language."
          ]
        },
        {
          "id": "core-idea",
          "label": "",
          "title": "Core idea",
          "html": [
            "A city is not one image. The identity has three parts: a fixed Mackintosh-based skeleton, fieldwork data, and behaviour that responds to time, crowds and weather."
          ]
        },
        {
          "id": "layers",
          "label": "",
          "title": "System design",
          "html": [
            "Three layers: a skeleton built from Mackintosh geometry, district patterns from the FVS tool, and behaviour that shifts with time of day, crowds and environment."
          ]
        },
        {
          "id": "research",
          "label": "",
          "title": "Research",
          "html": [
            "Lynch’s five urban elements map the city. Mackintosh’s geometry is reduced to bars, grids and circles. Fieldwork photos of stone, grids and light feed the FVS tool."
          ],
          "images": [
            {
              "src": "assets/process/city1.webp",
              "alt": "Process image 1 for Foundation Research"
            }
          ]
        },
        {
          "id": "city-centre",
          "label": "",
          "title": "City Centre logo",
          "html": [
            "The name is set in the Mackintosh typeface. The FVS tool turns City Centre photos (rigid grids, narrow wynds, heavy stone) into pattern. Early tests then change density and contrast with the environment."
          ]
        },
        {
          "id": "fvs",
          "label": "",
          "title": "FVS tool",
          "html": [
            "A browser tool that turns research-trip photos into patterns, using grid logic, rotation, scale and colour on SVG modules."
          ]
        }
      ],
      videos: [],
      links: [{ label: 'myfvs.netlify.app', href: 'https://myfvs.netlify.app/' }],
    },

    /* ───────────── 04 MML ───────────── */
    {
      id: 'mml', num: '04', title: 'MML',
      categories: ['branding', 'web'],
      hero: {
        label: '04 / REBRAND', title: 'MML',
        line: 'Noise, turned into harmony.', tag: 'LOGO · VISUAL SYSTEM · POSTERS · BROCHURE',
        image: 'mml-01-hero',
        alt: 'The orange-red stepped MML waveform logo on deep navy',
      },
      pages: ['hero', 'fig:logo-banner', 'text', 'process:radio', 'video:old-new', 'process:research', 'process:mark', 'process:logo-process', 'process:typography', 'fig:poster-case', 'fig:poster-wall', 'process:visual-language', 'fig:brochure', 'process:brochure', 'process:fold', 'detail:noise-to-harmony', 'process:digital', 'fig:immersive', 'video:v1', 'video:v2', 'video:v3', 'process:ui-clutter', 'process:generative', 'video:v4', 'video:v6', 'motion'],
      figs: [
        { id: 'logo-banner', image: 'mml-02-logo-banner', caption: 'FIG - LOGO BANNER ON THE BUILDING', alt: 'MML logo banner hung across the library building facade' },
        { id: 'poster-case', image: 'mml-04-poster-case', caption: 'FIG - POSTER SERIES, STREET DISPLAY CASE', alt: 'MML posters in a street bus-shelter display case' },
        { id: 'poster-wall', image: 'mml-05-poster-wall', caption: 'FIG - 1933–43 POSTER ON THE CONCRETE WALL', alt: 'Large 1933–43 MML poster mounted on a concrete wall' },
        { id: 'brochure', image: 'mml-06-brochure', caption: 'FIG - TRI-FOLD BROCHURE AND 2026 CALENDAR', alt: 'Tri-fold MML brochure and a 2026 calendar on navy' },
        { id: 'immersive', image: 'mml-08-immersive', caption: 'FIG - IMMERSIVE WEBPAGE', alt: 'The immersive MML web page open on a laptop', link: { label: 'VIEW LIVE', href: 'https://portfolio-mml02.netlify.app' } },
      ],
      text: {
        strip: { images: [{ image: 'mml-03-building', alt: 'An MML banner hung between the columns of the library building', at: { x: 75, y: 74, w: 616, h: 372 } }] },
        name: 'MARX MEMORIAL LIBRARY',
        note: 'Voted “MOST INNOVATIVE PROJECT”',
        context: ['An archive isn’t neutral. How it’s arranged decides what gets seen.'],
        idea: ['MML becomes the Archive of Collective Action: a radio tuning in a century of voices. The logo steps like a waveform. Orange-red, navy, cream.'],
        deliverables: [
          'Identity system: logo, typography, colour',
          'Poster series',
          'Tri-fold brochure',
          'Exhibition display and projection',
          'Immersive 3D web page and generative waveform tool',
        ],
      },
      details: [
        { id: 'noise-to-harmony', groups: [
          { heading: 'NOISE TO HARMONY',
            images: [{ image: 'mml-07-portraits', alt: 'Two portraits side by side, one photographic and one rendered as a waveform pattern', at: { x: 208, y: 258, w: 442, h: 313 } }],
            headAt: { x: 764, y: 366, w: 200 },
            text: ['The logo steps like a waveform: noise settling into harmony. The same orange-red, navy and cream carry it across the poster series, a tri-fold brochure with the 2026 calendar on the reverse, and the library\u2019s own building.'],
            textAt: [{ x: 986, y: 366, w: 270 }],
            links: [{ label: 'MML Generative Tool', href: 'https://mml-imgconverter.netlify.app/', block: 0 }] } ] },
      ],
      motion: {
        thanks: 'This project exists because of a shared effort. My teammate Sarah brought a level of craft and care that quietly holds everything together, shaping the outcome in ways that go far beyond the surface.',
      },
      // Process write-ups and looping videos from the previous site, re-laid in the new page style.
      process: [
        {
          "id": "radio",
          "label": "",
          "title": "The radio idea",
          "html": [
            "A group brainstorm led to radio. Noise and harmony turned the chaotic shelves into signal, and the identity is the moment of tuning in."
          ]
        },
        {
          "id": "research",
          "label": "",
          "title": "Research",
          "html": [
            "The archive is dense and hard to enter, so the idea is to show without showing: boil it down to a few clear signals. Following the V&A, the name is shortened to MML, which puts some distance between the library’s political history and its new public face."
          ],
          "images": [
            {
              "src": "assets/process/mml-P001.webp",
              "alt": "Process image 1 for Archival Research & Strategy"
            },
            {
              "src": "assets/process/mml-P002.webp",
              "alt": "Process image 2 for Archival Research & Strategy"
            }
          ]
        },
        {
          "id": "mark",
          "label": "",
          "title": "The mark",
          "html": [
            "Two Ms and an L fuse into one stepped block. It reads as dominoes, a printing press and a radio waveform at once."
          ]
        },
        {
          "id": "logo-process",
          "label": "",
          "title": "Logo process",
          "html": [
            "The three letters were iterated into a single stepped block. The final mark reads as a waveform and nods to the building’s printing-press history."
          ],
          "images": [
            {
              "src": "assets/process/mml-P003.webp",
              "alt": "Process image 1 for Logo Design Process"
            }
          ]
        },
        {
          "id": "typography",
          "label": "",
          "title": "Typography",
          "html": [
            "Poppins for clarity, Crimson Pro for printed pieces to bring some archival warmth. The pairing comes from looking at MoMA and The Met."
          ],
          "images": [
            {
              "src": "assets/process/mml-typo01.webp",
              "alt": "Process image 1 for Typography Selection"
            },
            {
              "src": "assets/process/mml-typo02.webp",
              "alt": "Process image 2 for Typography Selection"
            },
            {
              "src": "assets/process/mml-typo03.webp",
              "alt": "Process image 3 for Typography Selection"
            }
          ]
        },
        {
          "id": "visual-language",
          "label": "",
          "title": "Visual language",
          "html": [
            "Archival photographs are abstracted in Photoshop into sound-frequency patterns. Grunge texture, bold type and a tight palette nod to the printing heritage without looking like a music brand."
          ],
          "images": [
            {
              "src": "assets/process/mml-14.webp",
              "alt": "Process image 1 for Visual Language Generation"
            },
            {
              "src": "assets/process/mml-15.webp",
              "alt": "Process image 2 for Visual Language Generation"
            }
          ]
        },
        {
          "id": "brochure",
          "label": "",
          "title": "Brochure",
          "html": [
            "A cropped \"L\" opens like a doorway. Waveform lines of the building and an orange stroke link the collection details."
          ]
        },
        {
          "id": "fold",
          "label": "",
          "title": "Folded brochure",
          "html": [
            "A doorway into the archive for first-time visitors. The back is a reusable events calendar."
          ],
          "images": [
            {
              "src": "assets/process/mml-Brochure4.webp",
              "alt": "Process image 1 for Brochure Fold Failures"
            },
            {
              "src": "assets/process/mml-Brochure2.webp",
              "alt": "Process image 2 for Brochure Fold Failures"
            },
            {
              "src": "assets/process/mml-Brochure3.webp",
              "alt": "Process image 3 for Brochure Fold Failures"
            },
            {
              "src": "assets/process/mml-Brochure1.webp",
              "alt": "Process image 4 for Brochure Fold Failures"
            }
          ]
        },
        {
          "id": "digital",
          "label": "",
          "title": "Immersive web page",
          "html": [
            "A coded 3D page built around draggable frequency lines. Each collection is a channel, meant to pull in new audiences before they visit."
          ]
        },
        {
          "id": "ui-clutter",
          "label": "",
          "title": "Early UI",
          "html": [
            "The first version leaned too hard on the radio idea and got cluttered, with posters floating everywhere. The frequency bar survived and became the final interface."
          ],
          "images": [
            {
              "src": "assets/process/mml-ui1.webp",
              "alt": "Process image 1 for Early UI Clutter & Iteration"
            },
            {
              "src": "assets/process/mml-ui2.webp",
              "alt": "Process image 2 for Early UI Clutter & Iteration"
            }
          ]
        },
        {
          "id": "generative",
          "label": "",
          "title": "Generative tool",
          "html": [
            "A browser tool that turns any uploaded image into MML-style waveform output: the Photoshop method as code, so the library can make its own on-brand assets."
          ]
        }
      ],
      videos: [
        {
          "id": "old-new",
          "src": "mml/Old-new.mp4",
          "caption": "From Noise to Frequency"
        },
        {
          "id": "v1",
          "src": "mml/video1.mp4",
          "caption": "Digital Ecosystem: WebGL Immersive Page"
        },
        {
          "id": "v2",
          "src": "mml/video02.mp4",
          "caption": "Digital Ecosystem: WebGL Immersive Page"
        },
        {
          "id": "v3",
          "src": "mml/video03.mp4",
          "caption": "Digital Ecosystem: WebGL Immersive Page"
        },
        {
          "id": "v4",
          "src": "mml/video04.mp4",
          "caption": "Generative Visual Tool"
        },
        {
          "id": "v6",
          "src": "mml/video06.mp4",
          "caption": "Generative Visual Tool"
        }
      ],
      links: [
        { label: 'MML Digital Hub', href: 'https://portfolio-mml02.netlify.app' },
        { label: 'MML Generative Tool', href: 'https://mml-imgconverter.netlify.app/' },
      ],
    },
  ];

  // ───────────── Kept from the previous site (not in the PDF) ─────────────
  // Profile: copied from the current CV (reference CV.jpg).
  const profile = {
    title: 'Profile',
    availability: 'Available for permanent UK roles from September 2026 · PSW visa · No sponsorship required',
    bio: [
      'Graphic designer specialising in branding and brand identity. I start from research and context, then build visual systems that work across print, screen and the street. Previously six months at OPN Advertising, Chennai, delivering brand and campaign work to live deadlines.',
      'Seeking a junior graphic design role in a creative studio or agency.',
    ],
    experience: [
      { role: 'Graphic Designer', org: 'OPN Advertising Agency, Chennai, India', dates: 'Feb - Aug 2025', bullets: [
        'Designed campaign posters and digital assets for 6+ corporate and cultural clients across print, digital and video.',
        'Took briefs to final artwork on live agency deadlines.',
        'Kept brands consistent across concepts and formats.' ] },
      { role: 'President', org: 'Media & Production Team, Loyola College, Chennai, India', dates: 'June 2024 - April 2025', bullets: [
        'Led a student creative team across video, photography, live streaming and design for events of 10,000+ visitors',
        'Directed visual identity, communications and media coverage in print and digital',
        'Concept to publication across concurrent projects' ] },
      { role: 'Freelance Graphic Designer', org: '', dates: '2022 - 2025', bullets: [
        'Designed brand identities, posters and event collateral for film, fashion and cultural clients.',
        'Managed clients end to end, from brief to production-ready artwork.' ] },
      { role: 'Retail Assistant', org: 'Sainsbury’s, M&S Food, Waitrose, Farnham, UK', dates: 'Nov 2025 - present', plain: true },
    ],
    education: [
      { degree: 'MA Graphic Design', school: 'University for the Creative Arts (UCA), Farnham', dates: '2025 - 2026' },
      { degree: 'BSc Visual Communication', school: 'Loyola College (Madras University), Chennai', dates: '2022 - 2025' },
    ],
    skills: [
      { label: 'Design:', text: 'Brand Identity · Campaign Design · Typography · Visual Systems · Editorial Design · Art Direction · Motion Graphics' },
      { label: 'Software:', text: 'Adobe CC (Illustrator, InDesign, Photoshop, After Effects, Premiere Pro) · DaVinci Resolve · Figma' },
      { label: 'Generative Coding:', text: 'p5.js · Three.js · GSAP (AI-assisted)' },
      { label: 'Languages:', text: 'English (fluent) · Tamil (native)' },
    ],
  };

  // Visual Archive (existing media, not in reference/). Paths use the real on-disk case (Pb/, not pb/).
  const archive = {
    blurb: 'Film and music posters, photography and a cinematography showreel.',
    reel: 'Dop.mp4',
    leftTitle: 'Publicity Design',
    rightTitle: 'Photography',
    left: [
      'Pb/Poster-1.webp',
      'Pb/Poster-2.webp',
      'Pb/Poster-3.webp',
      'Pb/Poster-4.webp',
      'Pb/Poster-5.webp',
      'Pb/Poster-6.webp',
      'Pb/Poster-7.webp',
      'Pb/Poster-9.webp',
      'Pb/Poster-10.webp',
      'Pb/Poster-11.webp',
      'Pb/Poster-13.webp',
      'Pb/Poster-12.webp',
      'Pb/Poster-23.webp',
      'Pb/Poster-24.webp',
      'Pb/Poster-25.webp',
      'Pb/Poster-26.webp',
      'Pb/Poster-27.webp',
      'Pb/Poster-28.webp',
      'Pb/Poster-29.webp',
      'Pb/Poster-30.webp',
      'Pb/Poster-31.webp',
      'Pb/Poster-32.webp',
      'Pb/Poster-33.webp',
      'Pb/Poster-34.webp',
      'Pb/Poster-35.webp',
      'Pb/Poster-36.webp',
      'Pb/Poster-37.webp',
      'Pb/Poster-38.webp',
      'Pb/Poster-39.webp',
      'Pb/Poster-40.webp',
      'Pb/Poster-41.webp',
      'Pb/Poster-42.webp',
      'Pb/Poster-43.webp',
      'Pb/Poster-44.webp',
      'Pb/Poster-45.webp',
      'Pb/Poster-46.webp',
      'Pb/Poster-47.webp',
      'Pb/Poster-48.webp',
      'Pb/Poster-49.webp',
      'Pb/Poster-50.webp',
      'Pb/Poster-51.webp',
      'Pb/Poster-52.webp',
      'Pb/Poster-53.webp',
      'Pb/Poster-54.webp',
      'Pb/Poster-55.webp',
      'Pb/Poster-56.webp',
      'Pb/Poster-57.webp',
    ],
    right: [
      'Photo-2.webp',
      'Photo-1.webp',
      'Photo-3.webp',
      'Photo-4.webp',
      'Photo-5.webp',
      'Photo-6.webp',
      'Photo-7.webp',
      'Photo-9.webp',
      'Photo-10.webp',
      'Photo-11.webp',
      'Photo-12.webp',
      'Photo-13.webp',
      'Photo-14.webp',
    ],
  };

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'branding', label: 'Branding' },
    { id: 'web', label: 'Web & Interactive' },
    { id: 'campaign', label: 'Campaigns' },
    { id: 'archive', label: 'Archive' },
  ];

  return {
    heroLayout: 'c', // 'a' | 'b' | 'c' | 'd' | 'e'  (override per visit with ?hero=a..e)
    site: {
      name: 'Sakthi AK', wordmark: 'sakthi',
      title: 'Sakthi AK — Graphic Designer',
      description: 'Portfolio of Sakthi AK: Misunderstood, Tamil Material Archive, IN5NITE Expressions (Glasgow) and the Marx Memorial Library rebrand.',
      url: 'https://sakthiak.com/',
      // TODO: add an absolute og:image URL once the production domain serves /assets/img/.
    },
    contact, heroTiles, heroLayouts, projects, profile, archive, filters,
    nav: [
      { label: 'Work', href: '#work' }, { label: 'Profile', href: '#about' },
      { label: 'Contact', href: '#contact' }, { label: 'Resume', href: 'Sakthi_Resume.pdf', newTab: true },
    ],
  };
});
