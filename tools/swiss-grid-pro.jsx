/*
  ==================================================================
  SWISS GRID SYSTEM  v3
  Adobe Illustrator grid constructor (ExtendScript / ScriptUI)
  ------------------------------------------------------------------
  Install:  File > Scripts > Other Script...
            or place in  Illustrator/Presets/<lang>/Scripts/  and
            restart to get it in the Scripts menu.

  ------------------------------------------------------------------
  WHAT IS DIFFERENT FROM A GENERIC GRID SCRIPT
  ------------------------------------------------------------------
  This is built on the actual Swiss / International Typographic
  Style construction sequence, not on arbitrary division:

  1. The TYPE AREA is set first, from a margin canon
     (Van de Graaf, Rosarivo ninths, Tschichold 1:1:2:3, a
     proportional canon, line-counted margins, etc).

  2. The type area height is then resolved into a WHOLE NUMBER OF
     LINES of the chosen leading, so the last baseline sits exactly
     on the bottom margin.  Leading can be adjusted to fit, or the
     type area trimmed to the nearest line.

  3. ROWS ("fields") are solved in LINES, not in millimetres:
        N  = total lines in the type area
        L  = lines per field
        G  = gutter in lines  (1, 2 or more lines of text)
        r  = number of rows
        N  = r*L + (r-1)*G  + spare
     Müller-Brockmann: "The fields correspond in depth to a specific
     number of lines of text and the width of the fields is
     identical with the width of the columns. The vertical distance
     between the fields is 1, 2 or more lines of text."

  4. COLUMNS use the standard column arithmetic
        w = (content width - (c-1)*g) / c
        span of n columns = n*w + (n-1)*g
     with the column gutter optionally locked to the leading.

  5. The script reports the arithmetic (lines per field, gutter in
     lines, spare lines, module size, span table) and can write it
     on the artboard as a specification block.

  ------------------------------------------------------------------
  CONTENTS
  ------------------------------------------------------------------
  Grid types     Modular field grid (8/20/32 field canon), Column,
                 Hybrid, Baseline, Manuscript, Rule of thirds,
                 Golden section, Proportional harmonics, Square,
                 Dot, Isometric, Angled raster, Radial, Compound,
                 Diagonal construction.
  Margin canons  Custom, none, equal fractions, Swiss, Van de Graaf,
                 Rosarivo ninths, Tschichold 1:1:2:3, 2:3:4:6,
                 golden, proportional (coverage + split), line-
                 counted, optical, safe-area.
  Formats        ISO A/B/C, RA/SRA, US, books, posters, cards,
                 screens, social, video, packaging - recognised and
                 settable on the artboard.
  Work types     22 work types with reasoned grid proposals.
  Output         fills, outlines, lines, baselines, dots, margin
                 box, centre cross, diagonals, bleed/trim/safe,
                 field numbers, column letters, span table,
                 placeholder layouts, native guides, spec block.
  ==================================================================
*/

#target illustrator

(function () {

    // --------------------------------------------------------------
    //  0.  GUARD
    // --------------------------------------------------------------
    if (app.documents.length === 0) {
        alert("Open a document first, then run Swiss Grid System.");
        return;
    }

    var doc = app.activeDocument;
    var TITLE = "Swiss Grid System  v3";
    var PREVIEW_LAYER = "__SGS_preview__";
    var GROUP_PREFIX = "Grid - ";
    var PHI = 1.6180339887498948;
    var RT2 = 1.4142135623730951;
    var A4W = 595.275590551181;   // 210 mm in points
    var A4H = 841.889763779528;   // 297 mm in points

    var prevCoord = null;
    try {
        prevCoord = app.coordinateSystem;
        app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
    } catch (eCo) {}
    var prevUndoName = null;
    var origLayer = doc.activeLayer;

    // --------------------------------------------------------------
    //  1.  UNITS
    // --------------------------------------------------------------
    var UNITS = [
        { n: "mm",   f: 72 / 25.4 },
        { n: "pt",   f: 1 },
        { n: "cm",   f: 72 / 2.54 },
        { n: "in",   f: 72 },
        { n: "px",   f: 1 },
        { n: "pica", f: 12 },
        { n: "cicero", f: 12.7872 }
    ];
    var U_MM = 0, U_PT = 1;

    // --------------------------------------------------------------
    //  2.  FORMAT LIBRARY   (width x height in mm, portrait)
    // --------------------------------------------------------------
    var FORMATS = [
        { g: "ISO A",      n: "A0",  w: 841,   h: 1189 },
        { g: "ISO A",      n: "A1",  w: 594,   h: 841 },
        { g: "ISO A",      n: "A2",  w: 420,   h: 594 },
        { g: "ISO A",      n: "A3",  w: 297,   h: 420 },
        { g: "ISO A",      n: "A4",  w: 210,   h: 297 },
        { g: "ISO A",      n: "A5",  w: 148,   h: 210 },
        { g: "ISO A",      n: "A6",  w: 105,   h: 148 },
        { g: "ISO A",      n: "A7",  w: 74,    h: 105 },
        { g: "ISO B",      n: "B0",  w: 1000,  h: 1414 },
        { g: "ISO B",      n: "B1",  w: 707,   h: 1000 },
        { g: "ISO B",      n: "B2",  w: 500,   h: 707 },
        { g: "ISO B",      n: "B3",  w: 353,   h: 500 },
        { g: "ISO B",      n: "B4",  w: 250,   h: 353 },
        { g: "ISO B",      n: "B5",  w: 176,   h: 250 },
        { g: "ISO C",      n: "C4 envelope", w: 229, h: 324 },
        { g: "ISO C",      n: "C5 envelope", w: 162, h: 229 },
        { g: "ISO C",      n: "C6 envelope", w: 114, h: 162 },
        { g: "ISO C",      n: "DL envelope", w: 110, h: 220 },
        { g: "Press",      n: "RA0", w: 860,   h: 1220 },
        { g: "Press",      n: "RA1", w: 610,   h: 860 },
        { g: "Press",      n: "RA2", w: 430,   h: 610 },
        { g: "Press",      n: "SRA0", w: 900,  h: 1280 },
        { g: "Press",      n: "SRA1", w: 640,  h: 900 },
        { g: "Press",      n: "SRA2", w: 450,  h: 640 },
        { g: "Press",      n: "SRA3", w: 320,  h: 450 },
        { g: "Swiss poster", n: "World format F4", w: 895, h: 1280 },
        { g: "Swiss poster", n: "World format F12 (4x F4)", w: 2685, h: 1280 },
        { g: "Swiss poster", n: "World format F200", w: 1280, h: 895 },
        { g: "Swiss poster", n: "Swiss narrow 90x128", w: 900, h: 1280 },
        { g: "US",         n: "US Letter", w: 215.9, h: 279.4 },
        { g: "US",         n: "US Legal",  w: 215.9, h: 355.6 },
        { g: "US",         n: "US Ledger / Tabloid", w: 279.4, h: 431.8 },
        { g: "US",         n: "US Half Letter", w: 139.7, h: 215.9 },
        { g: "US",         n: "US Executive", w: 184.15, h: 266.7 },
        { g: "US",         n: "ANSI C", w: 431.8, h: 558.8 },
        { g: "Book",       n: "Crown octavo 126x191", w: 126, h: 191 },
        { g: "Book",       n: "Demy octavo 138x216", w: 138, h: 216 },
        { g: "Book",       n: "Royal octavo 156x234", w: 156, h: 234 },
        { g: "Book",       n: "Trade paperback 135x216", w: 135, h: 216 },
        { g: "Book",       n: "US Trade 152x229 (6x9in)", w: 152.4, h: 228.6 },
        { g: "Book",       n: "Pocket 110x178", w: 110, h: 178 },
        { g: "Book",       n: "Square 210x210", w: 210, h: 210 },
        { g: "Book",       n: "Landscape 240x170", w: 240, h: 170 },
        { g: "Book",       n: "Tschichold 2:3 (160x240)", w: 160, h: 240 },
        { g: "Book",       n: "Golden section (148x239)", w: 148, h: 239.4 },
        { g: "Card",       n: "Business card EU 85x55", w: 85, h: 55 },
        { g: "Card",       n: "Business card US 89x51", w: 88.9, h: 50.8 },
        { g: "Card",       n: "Business card square 55x55", w: 55, h: 55 },
        { g: "Card",       n: "Postcard A6 105x148", w: 105, h: 148 },
        { g: "Card",       n: "Compliment slip 210x99", w: 210, h: 99 },
        { g: "Screen",     n: "1280 x 720 px",  w: 1280 / 72 * 25.4,  h: 720 / 72 * 25.4,  px: true },
        { g: "Screen",     n: "1366 x 768 px",  w: 1366 / 72 * 25.4,  h: 768 / 72 * 25.4,  px: true },
        { g: "Screen",     n: "1440 x 900 px",  w: 1440 / 72 * 25.4,  h: 900 / 72 * 25.4,  px: true },
        { g: "Screen",     n: "1920 x 1080 px", w: 1920 / 72 * 25.4,  h: 1080 / 72 * 25.4, px: true },
        { g: "Screen",     n: "2560 x 1440 px", w: 2560 / 72 * 25.4,  h: 1440 / 72 * 25.4, px: true },
        { g: "Screen",     n: "Desktop 1440 wide", w: 1440 / 72 * 25.4, h: 1024 / 72 * 25.4, px: true },
        { g: "Screen",     n: "Tablet 834 x 1194", w: 834 / 72 * 25.4, h: 1194 / 72 * 25.4, px: true },
        { g: "Screen",     n: "Mobile 390 x 844",  w: 390 / 72 * 25.4, h: 844 / 72 * 25.4,  px: true },
        { g: "Screen",     n: "Mobile 430 x 932",  w: 430 / 72 * 25.4, h: 932 / 72 * 25.4,  px: true },
        { g: "Social",     n: "Square 1080 x 1080",  w: 1080 / 72 * 25.4, h: 1080 / 72 * 25.4, px: true },
        { g: "Social",     n: "Portrait 1080 x 1350", w: 1080 / 72 * 25.4, h: 1350 / 72 * 25.4, px: true },
        { g: "Social",     n: "Story 1080 x 1920",    w: 1080 / 72 * 25.4, h: 1920 / 72 * 25.4, px: true },
        { g: "Social",     n: "Landscape 1200 x 630", w: 1200 / 72 * 25.4, h: 630 / 72 * 25.4,  px: true },
        { g: "Social",     n: "Banner 1500 x 500",    w: 1500 / 72 * 25.4, h: 500 / 72 * 25.4,  px: true },
        { g: "Video",      n: "16:9  1920 x 1080", w: 1920 / 72 * 25.4, h: 1080 / 72 * 25.4, px: true },
        { g: "Video",      n: "9:16  1080 x 1920", w: 1080 / 72 * 25.4, h: 1920 / 72 * 25.4, px: true },
        { g: "Video",      n: "4:3   1024 x 768",  w: 1024 / 72 * 25.4, h: 768 / 72 * 25.4,  px: true },
        { g: "Video",      n: "2.39:1 2048 x 858", w: 2048 / 72 * 25.4, h: 858 / 72 * 25.4,  px: true },
        { g: "Slide",      n: "16:9 slide 338x190", w: 338.667, h: 190.5 },
        { g: "Slide",      n: "4:3 slide 254x190",  w: 254, h: 190.5 },
        { g: "Large",      n: "Roll-up 850x2000",  w: 850, h: 2000 },
        { g: "Large",      n: "Billboard 6-sheet 1200x1800", w: 1200, h: 1800 },
        { g: "Large",      n: "Billboard 48-sheet 6096x3048", w: 6096, h: 3048 },
        { g: "Packaging",  n: "Label 100x60", w: 100, h: 60 },
        { g: "Packaging",  n: "Can wrap 200x115", w: 200, h: 115 },
        { g: "Packaging",  n: "Carton panel 150x220", w: 150, h: 220 },
        { g: "Proportion", n: "Golden 1:1.618 (200 wide)", w: 200, h: 323.607 },
        { g: "Proportion", n: "Root-2 1:1.414 (200 wide)", w: 200, h: 282.843 },
        { g: "Proportion", n: "2:3 (200 wide)", w: 200, h: 300 },
        { g: "Proportion", n: "3:4 (200 wide)", w: 200, h: 266.667 },
        { g: "Proportion", n: "1:2 (200 wide)", w: 200, h: 400 },
        { g: "Proportion", n: "5:8 (200 wide)", w: 200, h: 320 },
        { g: "Proportion", n: "Square (200)", w: 200, h: 200 }
    ];

    // --------------------------------------------------------------
    //  3.  GRID TYPES
    // --------------------------------------------------------------
    var TYPES = [
        "Modular field grid  (columns x rows, line-solved)",
        "Column grid",
        "Hybrid  (columns + baseline)",
        "Baseline grid only",
        "Manuscript  (single type block)",
        "Rule of thirds",
        "Golden section",
        "Proportional harmonics  (diagonals + reciprocals)",
        "Square / graph grid",
        "Dot grid",
        "Isometric grid",
        "Angled raster  (rotated grid)",
        "Radial / concentric",
        "Compound  (two column systems overlaid)",
        "Diagonal page construction  (canon drawing)"
    ];
    var T = {
        MOD: 0, COL: 1, HYB: 2, BASE: 3, MAN: 4, THIRDS: 5, GOLD: 6,
        HARM: 7, SQ: 8, DOT: 9, ISO: 10, ANG: 11, RAD: 12, CMP: 13, DIAG: 14
    };

    // --------------------------------------------------------------
    //  4.  MARGIN CANONS
    // --------------------------------------------------------------
    var CANONS = [
        "Custom  (use the four fields)",
        "None  (grid to artboard edge)",
        "Equal - 5% of short side",
        "Equal - 8% of short side",
        "Equal - 10% of short side",
        "Equal - 12% of short side",
        "Equal - 15% of short side",
        "Swiss - narrow top/sides, deep foot (1:1:1:2)",
        "Swiss - generous (1:1:1:1.5, 8%)",
        "Van de Graaf canon  (1/9, 2/9)",
        "Rosarivo ninths  (identical numbers)",
        "Tschichold golden canon  2:3:4:6",
        "Tschichold manuscript  1:1:2:3",
        "True margin ratio  (exact four-term, absolute)",
        "Proportional canon  (coverage % + splits)",
        "Golden section type area",
        "Line-counted  (top/bottom in lines)",
        "Optical centre  (foot = 1.5 x head)",
        "Safe area - social story (13% / 6%)",
        "Safe area - video title safe (10%)",
        "Safe area - video action safe (5%)",
        "Screen UI  (margin = gutter)",
        "Screen UI  (margin = 2 x gutter)"
    ];
    //  index into CANONS - named so the switch and the proposal engine
    //  can never drift apart when an entry is inserted
    var C_CUSTOM = 0,  C_NONE = 1,
        C_EQ5   = 2,   C_EQ8  = 3,  C_EQ10 = 4,  C_EQ12 = 5,  C_EQ15 = 6,
        C_SWISS = 7,   C_SWISSG = 8,
        C_VDG   = 9,   C_ROSA = 10, C_T2346 = 11, C_T1123 = 12,
        C_TRUE  = 13,  C_PROP = 14, C_GOLD = 15,  C_LINES = 16,
        C_OPT   = 17,  C_STORY = 18, C_TITLE = 19, C_ACTION = 20,
        C_UI1   = 21,  C_UI2 = 22;

    // Margin ratio presets used by the proportional canon, inner:top:outer:bottom
    var MRATIOS = [
        "1:1:2:3   Tschichold manuscript",
        "2:3:4:6   Tschichold golden canon",
        "1:1:2:2   Van de Graaf",
        "1:1:1:1   equal",
        "1:1:1:1.5 optical",
        "1:1:1:2   Swiss deep foot",
        "3:4:6:7   Rosarivo variant",
        "Custom ratio field"
    ];

    // --------------------------------------------------------------
    //  5.  ROW / FIELD SOLVING MODES
    // --------------------------------------------------------------
    var ROWMODES = [
        "Lines per field  (set lines, solve rows)",
        "Row count  (set rows, solve lines per field)",
        "Field count canon  (8 / 20 / 32 ...)",
        "Equal rows  (ignore baseline)",
        "Square modules",
        "Module ratio  (w:h)",
        "Fixed row height",
        "Custom row ratios  (1:3:3:1)"
    ];
    var RM = { LINES: 0, ROWS: 1, FIELDS: 2, EQUAL: 3, SQUARE: 4, ASPECT: 5, FIXED: 6, RATIOS: 7 };

    var FIELDCOUNTS = [
        "8 fields   (2 x 4)",
        "8 fields   (4 x 2)",
        "12 fields  (3 x 4)",
        "16 fields  (4 x 4)",
        "20 fields  (4 x 5)",
        "20 fields  (5 x 4)",
        "24 fields  (4 x 6)",
        "32 fields  (4 x 8)",
        "32 fields  (8 x 4)",
        "40 fields  (5 x 8)",
        "48 fields  (6 x 8)",
        "64 fields  (8 x 8)",
        "96 fields  (12 x 8)"
    ];
    var FIELDDEFS = [
        { c: 2, r: 4 }, { c: 4, r: 2 }, { c: 3, r: 4 }, { c: 4, r: 4 },
        { c: 4, r: 5 }, { c: 5, r: 4 }, { c: 4, r: 6 }, { c: 4, r: 8 },
        { c: 8, r: 4 }, { c: 5, r: 8 }, { c: 6, r: 8 }, { c: 8, r: 8 },
        { c: 12, r: 8 }
    ];

    var ALIGNS = ["Top  (spare lines at foot)", "Centre", "Bottom  (spare lines at head)"];
    var LEADMODES = [
        "Adjust leading to fit the type area exactly",
        "Keep leading, trim type area to whole lines",
        "Keep leading, leave the remainder loose"
    ];
    var GUTMODES = [
        "Column gutter = 1 x leading",
        "Column gutter = 2 x leading",
        "Column gutter = half leading",
        "Column gutter set in units"
    ];

    // --------------------------------------------------------------
    //  6.  WORK TYPES  (used by the proposal engine)
    // --------------------------------------------------------------
    var WORKS = [
        "Poster  (cultural / Swiss)",
        "Poster  (information heavy)",
        "Magazine / editorial page",
        "Magazine / editorial spread",
        "Newspaper",
        "Book  (continuous text)",
        "Book  (illustrated / art)",
        "Brochure / flyer",
        "Annual report / data heavy",
        "Catalogue / price list",
        "Portfolio page  (16:9)",
        "Portfolio page  (A4 / A3)",
        "Social post  (square / portrait)",
        "Social story / vertical video",
        "Website / app  (desktop)",
        "Website / app  (mobile)",
        "Presentation slide",
        "Business card / stationery",
        "Logo / brand construction",
        "Infographic / data sheet",
        "Packaging / label",
        "Signage / wayfinding",
        "Exhibition panel",
        "Album / record sleeve"
    ];

    // --------------------------------------------------------------
    //  7.  PLACEHOLDER LAYOUTS  (defined on a 12 x 8 field, scaled)
    // --------------------------------------------------------------
    var LAYOUTS = [
        { n: "None", f: [] },
        { n: "Swiss poster - headline over image", f: [
            { k: "title", c1: 1, c2: 8,  r1: 1, r2: 2 },
            { k: "img",   c1: 1, c2: 12, r1: 3, r2: 7 },
            { k: "txt",   c1: 1, c2: 4,  r1: 8, r2: 8 },
            { k: "lbl",   c1: 10, c2: 12, r1: 8, r2: 8 } ] },
        { n: "Swiss poster - type only, stepped", f: [
            { k: "title", c1: 1, c2: 9,  r1: 2, r2: 3 },
            { k: "title", c1: 3, c2: 11, r1: 4, r2: 5 },
            { k: "txt",   c1: 5, c2: 9,  r1: 7, r2: 8 } ] },
        { n: "Editorial - 3 col text + image", f: [
            { k: "title", c1: 1, c2: 8,  r1: 1, r2: 2 },
            { k: "img",   c1: 1, c2: 12, r1: 3, r2: 5 },
            { k: "txt",   c1: 1, c2: 4,  r1: 6, r2: 8 },
            { k: "txt",   c1: 5, c2: 8,  r1: 6, r2: 8 },
            { k: "txt",   c1: 9, c2: 12, r1: 6, r2: 8 } ] },
        { n: "Editorial - image left, text right", f: [
            { k: "img",   c1: 1, c2: 6,  r1: 1, r2: 8 },
            { k: "title", c1: 7, c2: 12, r1: 1, r2: 2 },
            { k: "txt",   c1: 7, c2: 9,  r1: 4, r2: 8 },
            { k: "txt",   c1: 10, c2: 12, r1: 4, r2: 8 } ] },
        { n: "Cover - wordmark + hero", f: [
            { k: "img",   c1: 4, c2: 12, r1: 1, r2: 5 },
            { k: "title", c1: 1, c2: 8,  r1: 6, r2: 8 },
            { k: "lbl",   c1: 10, c2: 12, r1: 8, r2: 8 } ] },
        { n: "Hero - full bleed image + label", f: [
            { k: "img",   c1: 1, c2: 12, r1: 1, r2: 8 },
            { k: "lbl",   c1: 1, c2: 3,  r1: 1, r2: 1 },
            { k: "title", c1: 1, c2: 6,  r1: 7, r2: 8 } ] },
        { n: "Split 1/3 text + 2/3 image", f: [
            { k: "title", c1: 1, c2: 4,  r1: 1, r2: 2 },
            { k: "txt",   c1: 1, c2: 4,  r1: 6, r2: 8 },
            { k: "img",   c1: 5, c2: 12, r1: 1, r2: 8 } ] },
        { n: "Split 50 / 50", f: [
            { k: "img",   c1: 1, c2: 6,  r1: 1, r2: 8 },
            { k: "title", c1: 7, c2: 12, r1: 1, r2: 3 },
            { k: "txt",   c1: 7, c2: 10, r1: 6, r2: 8 } ] },
        { n: "Gallery 3 x 2", f: [
            { k: "img", c1: 1, c2: 4,  r1: 1, r2: 4 }, { k: "img", c1: 5, c2: 8,  r1: 1, r2: 4 },
            { k: "img", c1: 9, c2: 12, r1: 1, r2: 4 }, { k: "img", c1: 1, c2: 4,  r1: 5, r2: 8 },
            { k: "img", c1: 5, c2: 8,  r1: 5, r2: 8 }, { k: "img", c1: 9, c2: 12, r1: 5, r2: 8 } ] },
        { n: "Gallery 4 x 2 + caption row", f: [
            { k: "img", c1: 1, c2: 3,  r1: 1, r2: 3 }, { k: "img", c1: 4, c2: 6,  r1: 1, r2: 3 },
            { k: "img", c1: 7, c2: 9,  r1: 1, r2: 3 }, { k: "img", c1: 10, c2: 12, r1: 1, r2: 3 },
            { k: "img", c1: 1, c2: 3,  r1: 4, r2: 6 }, { k: "img", c1: 4, c2: 6,  r1: 4, r2: 6 },
            { k: "img", c1: 7, c2: 9,  r1: 4, r2: 6 }, { k: "img", c1: 10, c2: 12, r1: 4, r2: 6 },
            { k: "lbl", c1: 1, c2: 12, r1: 8, r2: 8 } ] },
        { n: "Contact page - 2x2 images + name block", f: [
            { k: "title", c1: 1, c2: 4, r1: 6, r2: 7 }, { k: "txt", c1: 1, c2: 4, r1: 8, r2: 8 },
            { k: "img", c1: 5, c2: 8,  r1: 1, r2: 4 }, { k: "img", c1: 9, c2: 12, r1: 1, r2: 4 },
            { k: "img", c1: 5, c2: 8,  r1: 5, r2: 8 }, { k: "img", c1: 9, c2: 12, r1: 5, r2: 8 } ] },
        { n: "Asymmetric - 3 images + note", f: [
            { k: "img", c1: 1, c2: 6,  r1: 1, r2: 8 }, { k: "img", c1: 7, c2: 12, r1: 1, r2: 4 },
            { k: "img", c1: 7, c2: 9,  r1: 5, r2: 8 }, { k: "txt", c1: 10, c2: 12, r1: 5, r2: 8 } ] },
        { n: "Process strip - 4 steps + intro", f: [
            { k: "title", c1: 1, c2: 6,  r1: 1, r2: 2 }, { k: "txt", c1: 7, c2: 12, r1: 1, r2: 2 },
            { k: "img", c1: 1, c2: 3,  r1: 4, r2: 7 }, { k: "img", c1: 4, c2: 6,  r1: 4, r2: 7 },
            { k: "img", c1: 7, c2: 9,  r1: 4, r2: 7 }, { k: "img", c1: 10, c2: 12, r1: 4, r2: 7 },
            { k: "lbl", c1: 1, c2: 12, r1: 8, r2: 8 } ] },
        { n: "Feature image + caption strip", f: [
            { k: "img", c1: 1, c2: 12, r1: 1, r2: 7 }, { k: "lbl", c1: 1, c2: 4, r1: 8, r2: 8 },
            { k: "txt", c1: 5, c2: 8,  r1: 8, r2: 8 }, { k: "lbl", c1: 11, c2: 12, r1: 8, r2: 8 } ] },
        { n: "Data sheet - chart row + table", f: [
            { k: "title", c1: 1, c2: 8, r1: 1, r2: 1 },
            { k: "img", c1: 1, c2: 4,  r1: 2, r2: 4 }, { k: "img", c1: 5, c2: 8,  r1: 2, r2: 4 },
            { k: "img", c1: 9, c2: 12, r1: 2, r2: 4 },
            { k: "txt", c1: 1, c2: 12, r1: 5, r2: 7 }, { k: "lbl", c1: 1, c2: 12, r1: 8, r2: 8 } ] },
        { n: "Slide - title + two panels", f: [
            { k: "title", c1: 1, c2: 10, r1: 1, r2: 2 },
            { k: "img", c1: 1, c2: 6,  r1: 3, r2: 7 }, { k: "txt", c1: 7, c2: 12, r1: 3, r2: 7 },
            { k: "lbl", c1: 1, c2: 3,  r1: 8, r2: 8 } ] },
        { n: "Manuscript - running text + folio", f: [
            { k: "txt", c1: 1, c2: 12, r1: 1, r2: 7 }, { k: "lbl", c1: 6, c2: 7, r1: 8, r2: 8 } ] },
        { n: "Card - name + details", f: [
            { k: "title", c1: 1, c2: 6, r1: 2, r2: 3 }, { k: "txt", c1: 1, c2: 5, r1: 5, r2: 7 },
            { k: "lbl", c1: 9, c2: 12, r1: 7, r2: 8 } ] }
    ];

    // --------------------------------------------------------------
    //  8.  COLOUR SCHEMES
    // --------------------------------------------------------------
    var SCHEMES = [
        { n: "Swiss red",      fill: "E3001B", line: "E3001B", base: "0096D6", marg: "7A7A7A", fo: 14 },
        { n: "Magenta / cyan", fill: "FF2D78", line: "FF2D78", base: "19B5FE", marg: "8A8A8A", fo: 16 },
        { n: "Cyan only",      fill: "00AEEF", line: "00AEEF", base: "7FD4F5", marg: "9A9A9A", fo: 12 },
        { n: "Black / grey",   fill: "000000", line: "000000", base: "9B9B9B", marg: "C8C8C8", fo: 8 },
        { n: "Warm (ochre)",   fill: "E08A1E", line: "C8741A", base: "7FA8C9", marg: "A09080", fo: 14 },
        { n: "Green / violet", fill: "00A05A", line: "00A05A", base: "8A4FD6", marg: "8A8A8A", fo: 12 },
        { n: "Custom (hex fields)" }
    ];

    // --------------------------------------------------------------
    //  9.  DEFAULTS
    // --------------------------------------------------------------
    var DEF = {
        // target / units
        target: 0, unit: U_MM, fmtPick: 4,
        // grid
        type: T.MOD, work: 0, layout: 0,
        // columns
        cols: 4, colRatio: "", gutMode: 0, colGut: 5,
        // rows / fields
        rowMode: RM.LINES, rows: 8, linesPerField: 4, gutLines: 1, fieldPick: 7,
        rowAspect: "1:1", rowH: 20, rowRatios: "", rowAlign: 0,
        // baseline
        baseOn: true, typeSize: 10, lead: 12, leadUnit: U_PT, leadMode: 0,
        offset: 0, baseHalf: false,
        // cells
        cell: 10, dot: 1.2, angle: 30, radRings: 8, radSpokes: 12,
        cmpA: 2, cmpB: 3,
        // margins
        canon: C_VDG, mT: 15, mR: 15, mB: 20, mL: 15, linkM: false, mirror: false,
        mRatio: 0, mRatioCustom: "1:1:2:3", coverage: 44.4,
        mTopLines: 4, mBotLines: 8, mSideU: 15,
        // bleed / safe
        bleed: 3, bleedOn: false, trimOn: false, safeOn: false, safeIn: 5,
        // appearance
        scheme: 0, cFill: "E3001B", cLine: "E3001B", cBase: "0096D6", cMargin: "7A7A7A",
        fillOp: 14, strokeW: 0.5, baseW: 0.25, dashed: true,
        // output
        shapes: true, guides: false, fills: true, outline: true,
        marginBox: true, center: false, extend: false, diagonals: false,
        numbers: false, letters: false, specBlock: false,
        layerName: "Grid", replace: true, place: 0, lock: true, nonPrint: true,
        preview: true
    };

    var settingsFile = new File(Folder.userData + "/SwissGridSystem_v3.txt");

    function copyObj(src) {
        var o = {}, k;
        for (k in src) { if (src.hasOwnProperty(k)) o[k] = src[k]; }
        return o;
    }

    function loadSettings() {
        var s = copyObj(DEF);
        try {
            if (settingsFile.exists) {
                settingsFile.open("r");
                var txt = settingsFile.read();
                settingsFile.close();
                var lines = txt.split("\n"), i;
                for (i = 0; i < lines.length; i++) {
                    var line = lines[i].replace(/\r/g, "");
                    var p = line.indexOf("=");
                    if (p < 1) continue;
                    var key = line.substr(0, p), val = line.substr(p + 1);
                    if (!DEF.hasOwnProperty(key)) continue;
                    var ty = typeof DEF[key];
                    if (ty === "number") { var v = parseFloat(val); if (!isNaN(v)) s[key] = v; }
                    else if (ty === "boolean") { s[key] = (val === "true"); }
                    else { s[key] = val; }
                }
            }
        } catch (e) {}
        s.target = 0;
        s.unit     = clampIdx(s.unit, UNITS.length, U_MM);
        s.leadUnit = clampIdx(s.leadUnit, UNITS.length, U_PT);
        s.type     = clampIdx(s.type, TYPES.length, 0);
        s.canon    = clampIdx(s.canon, CANONS.length, C_VDG);
        s.rowMode  = clampIdx(s.rowMode, ROWMODES.length, RM.LINES);
        s.work     = clampIdx(s.work, WORKS.length, 0);
        s.layout   = clampIdx(s.layout, LAYOUTS.length, 0);
        s.fieldPick = clampIdx(s.fieldPick, FIELDDEFS.length, 7);
        s.mRatio   = clampIdx(s.mRatio, MRATIOS.length, 0);
        s.scheme   = clampIdx(s.scheme, SCHEMES.length, 0);
        s.leadMode = clampIdx(s.leadMode, LEADMODES.length, 0);
        s.gutMode  = clampIdx(s.gutMode, GUTMODES.length, 0);
        s.rowAlign = clampIdx(s.rowAlign, 3, 0);
        s.fmtPick  = clampIdx(s.fmtPick, FORMATS.length, 4);
        return s;
    }
    function clampIdx(v, n, fb) {
        v = Math.round(v);
        return (v >= 0 && v < n) ? v : fb;
    }

    function saveSettings() {
        try {
            var out = [], k;
            for (k in S) {
                if (S.hasOwnProperty(k) && DEF.hasOwnProperty(k) && k !== "target") out.push(k + "=" + S[k]);
            }
            settingsFile.open("w");
            settingsFile.write(out.join("\n"));
            settingsFile.close();
        } catch (e) {}
    }

    var S = loadSettings();

    // --------------------------------------------------------------
    //  10.  HELPERS
    // --------------------------------------------------------------
    function fmt(v) { return String(Math.round(v * 1000) / 1000); }
    function f2(v)  { return String(Math.round(v * 100) / 100); }
    function f1(v)  { return String(Math.round(v * 10) / 10); }
    function num(et, fb) {
        var v = parseFloat(String(et.text).replace(",", "."));
        return isNaN(v) ? fb : v;
    }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function uf()     { return UNITS[S.unit].f; }
    function uname()  { return UNITS[S.unit].n; }
    function lf()     { return UNITS[S.leadUnit].f; }
    function lname()  { return UNITS[S.leadUnit].n; }

    function cleanHex(str, fb) {
        var h = String(str).replace(/[^0-9a-fA-F]/g, "");
        if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
        if (h.length !== 6) return fb;
        return h.toUpperCase();
    }
    function hexArr(hex) {
        return [parseInt(hex.substr(0, 2), 16) / 255,
                parseInt(hex.substr(2, 2), 16) / 255,
                parseInt(hex.substr(4, 2), 16) / 255];
    }
    function colorFrom(hex) {
        if (doc.documentColorSpace === DocumentColorSpace.CMYK) {
            var r = parseInt(hex.substr(0, 2), 16) / 255,
                g = parseInt(hex.substr(2, 2), 16) / 255,
                b = parseInt(hex.substr(4, 2), 16) / 255;
            var kk = 1 - Math.max(r, Math.max(g, b));
            var cc = new CMYKColor();
            if (kk >= 0.9999) { cc.cyan = 0; cc.magenta = 0; cc.yellow = 0; cc.black = 100; return cc; }
            cc.cyan    = (1 - r - kk) / (1 - kk) * 100;
            cc.magenta = (1 - g - kk) / (1 - kk) * 100;
            cc.yellow  = (1 - b - kk) / (1 - kk) * 100;
            cc.black   = kk * 100;
            return cc;
        }
        var c = new RGBColor();
        c.red   = parseInt(hex.substr(0, 2), 16);
        c.green = parseInt(hex.substr(2, 2), 16);
        c.blue  = parseInt(hex.substr(4, 2), 16);
        return c;
    }
    function abRect(idx) {
        var r = doc.artboards[idx].artboardRect;   // [left, top, right, bottom]
        return { l: r[0], t: r[1], r: r[2], b: r[3], w: r[2] - r[0], h: r[1] - r[3] };
    }
    function getTargets() {
        var n = doc.artboards.length, out = [], i;
        if (S.target === 1) {
            for (i = 0; i < n; i++) out.push(i);
        } else if (S.target === 0) {
            out.push(doc.artboards.getActiveArtboardIndex());
        } else {
            i = S.target - 2;
            if (i >= 0 && i < n) out.push(i); else out.push(doc.artboards.getActiveArtboardIndex());
        }
        return out;
    }
    function parseRatios(str) {
        var out = [], parts = String(str).split(/[:;,\s]+/), i;
        for (i = 0; i < parts.length; i++) {
            var v = parseFloat(parts[i]);
            if (!isNaN(v) && v > 0) out.push(v);
        }
        return out.length > 1 ? out : [];
    }
    function parseAspect(str) {
        var parts = String(str).split(/[:xX\/\s]+/), nums = [], i;
        for (i = 0; i < parts.length; i++) {
            var v = parseFloat(parts[i]);
            if (!isNaN(v) && v > 0) nums.push(v);
        }
        if (nums.length >= 2) return nums[0] / nums[1];
        if (nums.length === 1) return nums[0];
        return 1;
    }

    //  If the gutters are wider than the space, reduce them rather than
    //  refusing to build: each track keeps at least a third of its equal
    //  share. Returns the gutter actually used, so it can be reported.
    function fitGutter(total, n, gut) {
        if (n < 2 || gut <= 0) return gut;
        var minTrack = total / (n * 3);
        var gMax = (total - n * minTrack) / (n - 1);
        if (gMax < 0) gMax = 0;
        return Math.min(gut, gMax);
    }
    function splitAxis(total, n, gut, ratios) {
        var avail = total - (n - 1) * gut;
        if (avail <= 0) return null;
        var res = [], pos = 0, sum = 0, i, useR = (ratios && ratios.length === n);
        if (useR) { for (i = 0; i < n; i++) sum += ratios[i]; }
        for (i = 0; i < n; i++) {
            var sz = useR ? avail * ratios[i] / sum : avail / n;
            res.push({ p: pos, s: sz });
            pos += sz + gut;
        }
        return res;
    }
    // Liang-Barsky clip of a segment to box K
    function clipLine(x1, y1, x2, y2, K, kind) {
        var dx = x2 - x1, dy = y2 - y1, t0 = 0, t1 = 1, i;
        var p = [-dx, dx, -dy, dy];
        var q = [x1 - K.l, K.r - x1, y1 - K.b, K.t - y1];
        for (i = 0; i < 4; i++) {
            if (p[i] === 0) {
                if (q[i] < 0) return null;
            } else {
                var r = q[i] / p[i];
                if (p[i] < 0) { if (r > t1) return null; if (r > t0) t0 = r; }
                else           { if (r < t0) return null; if (r < t1) t1 = r; }
            }
        }
        var o = { x1: x1 + t0 * dx, y1: y1 + t0 * dy,
                  x2: x1 + t1 * dx, y2: y1 + t1 * dy, kind: kind || "grid" };
        if (Math.abs(o.x2 - o.x1) + Math.abs(o.y2 - o.y1) < 0.01) return null;
        return o;
    }
    function colLetter(i) {
        var s = "", n = i;
        do { s = String.fromCharCode(65 + (n % 26)) + s; n = Math.floor(n / 26) - 1; } while (n >= 0);
        return s;
    }

    // --------------------------------------------------------------
    //  11.  MARGIN ENGINE
    // --------------------------------------------------------------
    //  Returns margins in POINTS. Van de Graaf and the proportional
    //  canon are computed geometrically, so they hold for any page
    //  proportion - which is the whole point of the canon.
    // --------------------------------------------------------------
    function marginRatioFor(Sx) {
        var str = (Sx.mRatio === MRATIOS.length - 1) ? Sx.mRatioCustom : MRATIOS[Sx.mRatio];
        var rr = parseRatios(str);
        if (rr.length >= 4) return { i: rr[0], t: rr[1], o: rr[2], b: rr[3] };
        return { i: 1, t: 1, o: 2, b: 3 };
    }


    //  A four-term margin ratio (inner:top:outer:bottom) can only hold
    //  exactly on one page proportion - this is why Tschichold based his
    //  figures on a 2:3 page. Two honest readings are therefore offered:
    //
    //  axisRatio()  normalises each axis against its own pair, so the
    //               horizontal ratio and the vertical ratio each hold on
    //               any page. 2:3:4:6 then gives the ninths on every
    //               format, which is the Van de Graaf behaviour.
    //  trueRatio()  keeps the literal four-term ratio as absolute
    //               lengths, scaled so the type area covers a set share
    //               of the page. On a 2:3 page this reproduces the
    //               canonical numbers exactly.
    function axisRatio(W, H, ri, rt, ro, rb, hFrac, vFrac) {
        var m = { t: 0, r: 0, b: 0, l: 0 };
        var hs = ri + ro, vs = rt + rb;
        var hTot = W * hFrac, vTot = H * vFrac;
        m.l = (hs > 0) ? hTot * ri / hs : 0;
        m.r = (hs > 0) ? hTot * ro / hs : 0;
        m.t = (vs > 0) ? vTot * rt / vs : 0;
        m.b = (vs > 0) ? vTot * rb / vs : 0;
        return m;
    }
    function trueRatio(W, H, ri, rt, ro, rb, coverage) {
        //  margins are ri:rt:ro:rb as real lengths, scaled by k so that
        //  the type area covers `coverage` of the page area
        var m = { t: 0, r: 0, b: 0, l: 0 };
        var cov = clamp(coverage, 5, 99) / 100;
        //  (W - k(ri+ro)) * (H - k(rt+rb)) = cov*W*H   ->  quadratic in k
        var hs = ri + ro, vs = rt + rb;
        if (hs <= 0 && vs <= 0) return m;
        var a = hs * vs, b = -(W * vs + H * hs), c = W * H * (1 - cov), k;
        if (a > 1e-12) {
            var disc = b * b - 4 * a * c;
            if (disc < 0) disc = 0;
            k = (-b - Math.sqrt(disc)) / (2 * a);
        } else if (hs > 0) { k = c / (H * hs); }
        else { k = c / (W * vs); }
        if (!(k > 0)) k = 0;
        //  keep it inside the page
        if (hs > 0) k = Math.min(k, W * 0.96 / hs);
        if (vs > 0) k = Math.min(k, H * 0.96 / vs);
        m.l = ri * k; m.r = ro * k; m.t = rt * k; m.b = rb * k;
        return m;
    }

    function computeMargins(Sx, A, noMirror) {
        var u = UNITS[Sx.unit].f, W = A.w, H = A.h;
        var shrt = Math.min(W, H);
        var m = { t: 0, r: 0, b: 0, l: 0 }, q, lead, rr, cov, tw, th, hx, vy;

        switch (Sx.canon) {
        case C_CUSTOM:
            m.t = Sx.mT * u; m.r = Sx.mR * u; m.b = Sx.mB * u; m.l = Sx.mL * u;
            break;
        case C_NONE:
            break;
        case C_EQ5:   m.t = m.r = m.b = m.l = shrt * 0.05; break;
        case C_EQ8:   m.t = m.r = m.b = m.l = shrt * 0.08; break;
        case C_EQ10:  m.t = m.r = m.b = m.l = shrt * 0.10; break;
        case C_EQ12:  m.t = m.r = m.b = m.l = shrt * 0.12; break;
        case C_EQ15:  m.t = m.r = m.b = m.l = shrt * 0.15; break;
        case C_SWISS:  // Swiss, deep foot
            q = shrt / 18; m.t = q; m.l = q; m.r = q; m.b = q * 2; break;
        case C_SWISSG: // Swiss generous
            q = shrt * 0.08; m.t = q; m.l = q; m.r = q; m.b = q * 1.5; break;
        case C_VDG:   // Van de Graaf: inner 1/9 W, top 1/9 H, outer 2/9 W, foot 2/9 H
        case C_ROSA:  // Rosarivo's division into ninths gives the same numbers
            m.l = W / 9; m.t = H / 9; m.r = 2 * W / 9; m.b = 2 * H / 9;
            break;
        case C_T2346: // Tschichold golden canon, inner:head:outer:foot = 2:3:4:6
            //  normalised per axis: inner 1/9 W, outer 2/9 W, head 1/9 H, foot 2/9 H.
            //  Identical to Van de Graaf on any page, and to the literal
            //  2:3:4:6 ratio on a 2:3 page, which is the page Tschichold used.
            m = axisRatio(W, H, 2, 3, 4, 6, 1 / 3, 1 / 3);
            break;
        case C_T1123: // Tschichold manuscript framework, 1:1:2:3
            //  horizontally 1:2 (inner 1/9 W, outer 2/9 W),
            //  vertically 1:3 (head 1/12 H, foot 1/4 H): a tighter head and
            //  a deeper foot than Van de Graaf, which suits a hand-held book.
            m = axisRatio(W, H, 1, 1, 2, 3, 1 / 3, 1 / 3);
            break;
        case C_TRUE:  // literal four-term ratio, scaled to the coverage
            rr = marginRatioFor(Sx);
            m = trueRatio(W, H, rr.i, rr.t, rr.o, rr.b, Sx.coverage);
            break;
        case C_PROP:  // generalised canon: type area similar to page, coverage %, split by ratio
            cov = clamp(Sx.coverage, 5, 99) / 100;
            tw = W * Math.sqrt(cov); th = H * Math.sqrt(cov);
            rr = marginRatioFor(Sx);
            hx = W - tw; vy = H - th;
            m.l = hx * rr.i / (rr.i + rr.o);
            m.r = hx * rr.o / (rr.i + rr.o);
            m.t = vy * rr.t / (rr.t + rr.b);
            m.b = vy * rr.b / (rr.t + rr.b);
            break;
        case C_GOLD:  // type area whose width:height is the golden section, optically placed
            tw = W / PHI;
            th = tw * PHI;
            if (th > H / PHI * PHI * 0.95) { th = H / PHI; tw = th / PHI; }
            if (th > H * 0.92) { th = H * 0.92; tw = th / PHI; }
            if (tw > W * 0.92) { tw = W * 0.92; th = tw * PHI; }
            if (th > H * 0.92) { th = H * 0.92; }
            hx = W - tw; vy = H - th;
            m.l = hx / 3; m.r = hx * 2 / 3;
            m.t = vy / 3; m.b = vy * 2 / 3;
            break;
        case C_LINES: // head and foot counted in lines of the baseline, sides in units
            lead = leadPt(Sx);
            m.t = Math.max(0, Sx.mTopLines) * lead;
            m.b = Math.max(0, Sx.mBotLines) * lead;
            m.l = Sx.mSideU * u; m.r = Sx.mSideU * u;
            break;
        case C_OPT:    // optical centre
            q = shrt * 0.09; m.t = q; m.l = q; m.r = q; m.b = q * 1.5; break;
        case C_STORY:  // social story safe
            m.t = H * 0.13; m.b = H * 0.13; m.l = W * 0.06; m.r = W * 0.06; break;
        case C_TITLE:  // title safe
            m.t = m.b = H * 0.10; m.l = m.r = W * 0.10; break;
        case C_ACTION: // action safe
            m.t = m.b = H * 0.05; m.l = m.r = W * 0.05; break;
        case C_UI1:    // screen UI, margin = gutter
            q = colGutPt(Sx); m.t = q; m.b = q; m.l = q; m.r = q; break;
        case C_UI2:    // screen UI, margin = 2 x gutter
            q = colGutPt(Sx) * 2; m.t = q; m.b = q; m.l = q; m.r = q; break;
        }

        // never let the margins swallow the page
        if (m.l + m.r > W * 0.96) { q = W * 0.96 / (m.l + m.r); m.l *= q; m.r *= q; }
        if (m.t + m.b > H * 0.96) { q = H * 0.96 / (m.t + m.b); m.t *= q; m.b *= q; }

        if (Sx.mirror && !noMirror) { q = m.l; m.l = m.r; m.r = q; }
        return m;
    }

    function leadPt(Sx) {
        return Math.max(0.5, Sx.lead * UNITS[Sx.leadUnit].f);
    }
    function colGutPt(Sx) {
        var L = leadPt(Sx);
        switch (Sx.gutMode) {
        case 0: return L;
        case 1: return L * 2;
        case 2: return L / 2;
        default: return Math.max(0, Sx.colGut * UNITS[Sx.unit].f);
        }
    }

    // --------------------------------------------------------------
    //  12.  LINE ENGINE
    // --------------------------------------------------------------
    //  Resolves the type area height into a whole number of lines.
    //  Returns { lead, n, used, spare, y0 } all in points, y0 being
    //  the first baseline's y after alignment.
    // --------------------------------------------------------------
    function resolveLines(Sx, CH, offset) {
        var lead = leadPt(Sx);
        var avail = CH - offset;
        if (avail <= lead * 0.5) return null;
        var n, used, spare, shift = 0;
        if (Sx.leadMode === 0) {
            // adjust leading so the lines divide the area exactly
            n = Math.max(1, Math.round(avail / lead));
            lead = avail / n;
            used = avail; spare = 0;
        } else {
            n = Math.max(1, Math.floor(avail / lead + 1e-7));
            used = n * lead;
            spare = avail - used;
            if (Sx.leadMode === 1) {
                // trim the type area: the spare goes to the foot (or per alignment)
                shift = spare * (Sx.rowAlign === 1 ? 0.5 : (Sx.rowAlign === 2 ? 1 : 0));
            } else {
                shift = 0;
            }
        }
        if (n > 4000) return null;
        return { lead: lead, n: n, used: used, spare: spare, shift: shift };
    }

    // Solve the field arithmetic:  N = r*L + (r-1)*G + spare
    function solveFields(Sx, N) {
        var G = Math.max(0, Math.round(Sx.gutLines));
        var L, r, used, spare;
        if (Sx.rowMode === RM.LINES) {
            L = Math.max(1, Math.round(Sx.linesPerField));
            r = Math.floor((N + G) / (L + G));
            if (r < 1) { r = 1; L = N; }
        } else if (Sx.rowMode === RM.FIELDS) {
            r = Math.max(1, FIELDDEFS[Sx.fieldPick].r);
            L = Math.floor((N - (r - 1) * G) / r);
            if (L < 1) { L = 1; G = Math.max(0, Math.floor((N - r) / Math.max(1, r - 1))); }
        } else {
            r = Math.max(1, Math.round(Sx.rows));
            L = Math.floor((N - (r - 1) * G) / r);
            if (L < 1) {
                L = 1;
                G = (r > 1) ? Math.max(0, Math.floor((N - r) / (r - 1))) : 0;
                if (r * L + (r - 1) * G > N) { r = Math.max(1, Math.floor((N + G) / (L + G))); }
            }
        }
        used = r * L + (r - 1) * G;
        spare = N - used;
        return { r: r, L: L, G: G, used: used, spare: spare };
    }

    // --------------------------------------------------------------
    //  13.  GRID MODEL   (pure geometry, no drawing)
    // --------------------------------------------------------------
    function computeModel(Sx, A) {
        var u = UNITS[Sx.unit].f, un = UNITS[Sx.unit].n;
        var M = computeMargins(Sx, A, false);
        var X0 = A.l + M.l, X1 = A.r - M.r;
        var Y0 = A.t - M.t, Y1 = A.b + M.b;
        var CW = X1 - X0, CH = Y0 - Y1;

        var model = {
            rects: [], lines: [], dots: [], info: [], spec: [], err: null,
            A: A, M: M, box: { x0: X0, x1: X1, y0: Y0, y1: Y1 },
            cols: null, rows: null, lead: 0, nLines: 0
        };
        if (CW < 2 || CH < 2) { model.err = "The margins are larger than the artboard."; return model; }

        var type = Sx.type;
        var K = Sx.extend ? { l: A.l, r: A.r, t: A.t, b: A.b }
                          : { l: X0, r: X1, t: Y0, b: Y1 };
        var i, j, k, x, y, c, r;

        var colRatios = parseRatios(Sx.colRatio);
        var nCols = Math.max(1, Math.round(Sx.cols));
        if (Sx.rowMode === RM.FIELDS && (type === T.MOD)) nCols = FIELDDEFS[Sx.fieldPick].c;
        if (colRatios.length > 1 && type !== T.MAN) nCols = colRatios.length;

        var colTypes = (type === T.MOD || type === T.COL || type === T.HYB);
        var wantBase = (type === T.BASE || type === T.HYB ||
                       (Sx.baseOn && (type === T.MOD || type === T.COL || type === T.MAN)));
        var colGut = colGutPt(Sx);
        var offset = Math.max(0, Sx.offset * u);
        var LN = null;

        model.info.push("Artboard: " + f2(A.w / u) + " x " + f2(A.h / u) + " " + un +
                        "   (" + sizeName(A) + ")");
        model.info.push("Type area: " + f2(CW / u) + " x " + f2(CH / u) + " " + un +
                        "   margins T " + f1(M.t / u) + "  R " + f1(M.r / u) +
                        "  B " + f1(M.b / u) + "  L " + f1(M.l / u));

        // ---------------- baseline ----------------
        if (wantBase) {
            LN = resolveLines(Sx, CH, offset);
            if (!LN) { model.err = "The leading does not fit the type area - check leading and offset."; return model; }
            model.lead = LN.lead; model.nLines = LN.n;
            var half = Sx.baseHalf;
            for (k = 0; k <= LN.n; k++) {
                y = Y0 - offset - LN.shift - k * LN.lead;
                if (y < Y1 - 0.01 || y > Y0 + 0.01) { if (!Sx.extend) continue; }
                model.lines.push({ x1: K.l, y1: y, x2: K.r, y2: y, kind: "base" });
                if (half && k < LN.n) {
                    model.lines.push({ x1: K.l, y1: y - LN.lead / 2, x2: K.r, y2: y - LN.lead / 2, kind: "halfbase" });
                }
            }
            model.info.push("Baseline: " + f2(LN.lead / lf()) + " " + lname() +
                            " leading, " + LN.n + " lines" +
                            (LN.spare > 0.01 && Sx.leadMode !== 0 ? "  (" + f2(LN.spare / u) + " " + un + " loose)" : "") +
                            (Sx.leadMode === 0 ? "  (leading adjusted to fit)" : ""));
            model.spec.push("leading " + f2(LN.lead / lf()) + lname() + " x " + LN.n + " lines");
        }

        // ---------------- columns, rows, fields ----------------
        if (colTypes || type === T.MAN) {
            var colGutUsed = fitGutter(CW, nCols, colGut);
            if (colGutUsed < colGut - 1e-6) {
                model.info.push("Column gutter reduced to " + f2(colGutUsed / u) + " " + un +
                                " - " + nCols + " columns at " + f2(colGut / u) + " " + un +
                                " would not fit this type area.");
                colGut = colGutUsed;
            }
            var colsArr = (type === T.MAN) ? [{ p: 0, s: CW }]
                                           : splitAxis(CW, nCols, colGut, colRatios);
            if (!colsArr) {
                model.err = "Too many columns for this type area - reduce the column count.";
                return model;
            }
            var rowsArr = null, FS = null;
            var aln = (Sx.rowAlign === 1) ? 0.5 : (Sx.rowAlign === 2 ? 1 : 0);

            if (type === T.MOD) {
                var rm = Sx.rowMode;

                // -- A. true Swiss field solving, in lines --
                if ((rm === RM.LINES || rm === RM.ROWS || rm === RM.FIELDS) && LN) {
                    FS = solveFields(Sx, LN.n);
                    rowsArr = [];
                    var lshift = Math.floor(FS.spare * aln) * LN.lead;
                    for (i = 0; i < FS.r; i++) {
                        rowsArr.push({ p: offset + LN.shift + lshift + i * (FS.L + FS.G) * LN.lead,
                                       s: FS.L * LN.lead });
                    }
                    model.info.push("Fields: " + FS.r + " rows of " + FS.L + " lines, " +
                                    FS.G + "-line gutter" +
                                    (FS.spare > 0 ? ", " + FS.spare + " spare line" + (FS.spare === 1 ? "" : "s") : ", exact fit"));
                    model.spec.push(FS.r + " rows x " + FS.L + " lines + " + FS.G + " line gutter");
                } else if (rm === RM.LINES || rm === RM.ROWS || rm === RM.FIELDS) {
                    // baseline off: fall back to equal rows of the requested count
                    var nr0 = (rm === RM.FIELDS) ? FIELDDEFS[Sx.fieldPick].r : Math.max(1, Math.round(Sx.rows));
                    rowsArr = splitAxis(CH, nr0, fitGutter(CH, nr0, colGut), null);
                    if (!rowsArr) { model.err = "Too many rows for this type area."; return model; }
                    model.info.push("Rows: " + nr0 + " equal (switch the baseline on to solve in lines)");
                }

                // -- B. geometric row modes --
                if (!rowsArr) {
                    var rowGut = colGut, rr2 = [], nr = Math.max(1, Math.round(Sx.rows)), th = 0;
                    var cw0 = colsArr[0].s;
                    if (rm === RM.RATIOS) {
                        rr2 = parseRatios(Sx.rowRatios);
                        if (rr2.length > 1) {
                            nr = rr2.length;
                            rowsArr = splitAxis(CH, nr, fitGutter(CH, nr, rowGut), rr2);
                            if (!rowsArr) { model.err = "Too many row ratios for this type area."; return model; }
                            model.info.push("Rows: ratio " + rr2.join(":"));
                        } else {
                            model.info.push("Row ratios need two or more numbers - using equal rows.");
                        }
                    }
                    if (!rowsArr && (rm === RM.SQUARE || rm === RM.ASPECT || rm === RM.FIXED)) {
                        if (rm === RM.SQUARE) th = cw0;
                        else if (rm === RM.ASPECT) th = cw0 / parseAspect(Sx.rowAspect);
                        else th = Math.max(0.5, Sx.rowH * u);
                        th = clamp(th, 2, CH);
                        nr = Math.max(1, Math.floor((CH + rowGut) / (th + rowGut) + 1e-7));
                        if (nr > 200) { model.err = "Too many rows - increase the row height."; return model; }
                        rowsArr = [];
                        var spare2 = CH - (nr * th + (nr - 1) * rowGut);
                        for (i = 0; i < nr; i++) rowsArr.push({ p: spare2 * aln + i * (th + rowGut), s: th });
                        model.info.push("Rows: " + nr + " x " + f2(th / u) + " " + un +
                                        (spare2 > 0.01 ? "   (" + f2(spare2 / u) + " " + un + " spare)" : ""));
                    }
                    if (!rowsArr) {
                        rowsArr = splitAxis(CH, nr, fitGutter(CH, nr, rowGut), null);
                        if (!rowsArr) { model.err = "Too many rows for this type area."; return model; }
                        model.info.push("Rows: " + nr + " equal");
                    }
                }
            } else {
                rowsArr = [{ p: 0, s: CH }];
            }

            if (colsArr.length * rowsArr.length > 8000) { model.err = "Too many modules."; return model; }
            model.cols = colsArr; model.rows = rowsArr;

            for (r = 0; r < rowsArr.length; r++) {
                for (c = 0; c < colsArr.length; c++) {
                    model.rects.push({
                        x: X0 + colsArr[c].p, y: Y0 - rowsArr[r].p,
                        w: colsArr[c].s, h: rowsArr[r].s,
                        kind: "module", ci: c, ri: r
                    });
                }
            }

            var cwTxt = (colRatios.length > 1 && type !== T.MAN)
                        ? "ratio " + colRatios.join(":") + ", first " + f2(colsArr[0].s / u) + " " + un
                        : f2(colsArr[0].s / u) + " " + un;
            model.info.push("Columns: " + colsArr.length + " x " + cwTxt +
                            ",  gutter " + f2(colGut / u) + " " + un);
            model.spec.push(colsArr.length + " cols @ " + f2(colsArr[0].s / u) + un +
                            " + " + f2(colGut / u) + un + " gutter");
            if (type === T.MOD) {
                model.info.push("Module: " + f2(colsArr[0].s / u) + " x " + f2(rowsArr[0].s / u) + " " + un +
                                "   (" + colsArr.length * rowsArr.length + " fields)");
                model.spec.push("module " + f2(colsArr[0].s / u) + " x " + f2(rowsArr[0].s / u) + un);
            }
            // column span table
            if (colsArr.length > 1 && colsArr.length <= 16) {
                var spans = [], maxs = Math.min(colsArr.length, 6);
                for (i = 1; i <= maxs; i++) {
                    spans.push(i + ":" + f1((i * colsArr[0].s + (i - 1) * colGut) / u));
                }
                model.info.push("Spans (" + un + "): " + spans.join("  "));
            }

            // placeholder layout frames
            if (type === T.MOD && Sx.layout > 0 && LAYOUTS[Sx.layout]) {
                var LF = LAYOUTS[Sx.layout].f, nC = colsArr.length, nR = rowsArr.length, q2;
                model.frames = [];
                for (q2 = 0; q2 < LF.length; q2++) {
                    var fr0 = LF[q2];
                    var a1 = clamp(Math.floor((fr0.c1 - 1) * nC / 12) + 1, 1, nC);
                    var a2 = clamp(Math.ceil(fr0.c2 * nC / 12), 1, nC);
                    var b1 = clamp(Math.floor((fr0.r1 - 1) * nR / 8) + 1, 1, nR);
                    var b2 = clamp(Math.ceil(fr0.r2 * nR / 8), 1, nR);
                    if (a2 < a1) a2 = a1;
                    if (b2 < b1) b2 = b1;
                    var fx  = X0 + colsArr[a1 - 1].p;
                    var fxe = X0 + colsArr[a2 - 1].p + colsArr[a2 - 1].s;
                    var fy  = Y0 - rowsArr[b1 - 1].p;
                    var fye = Y0 - rowsArr[b2 - 1].p - rowsArr[b2 - 1].s;
                    model.frames.push({ k: fr0.k, x: fx, y: fy, w: fxe - fx, h: fy - fye });
                }
            }
        }

        // ---------------- thirds / golden ----------------
        if (type === T.THIRDS || type === T.GOLD) {
            var frs = (type === T.THIRDS) ? [1 / 3, 2 / 3] : [1 - 1 / PHI, 1 / PHI];
            var xs = [], ys = [];
            for (i = 0; i < frs.length; i++) {
                x = X0 + CW * frs[i]; y = Y0 - CH * frs[i];
                xs.push(x); ys.push(y);
                model.lines.push({ x1: x, y1: K.t, x2: x, y2: K.b, kind: "grid" });
                model.lines.push({ x1: K.l, y1: y, x2: K.r, y2: y, kind: "grid" });
            }
            for (i = 0; i < xs.length; i++) { for (j = 0; j < ys.length; j++) model.dots.push({ x: xs[i], y: ys[j] }); }
            model.info.push(type === T.THIRDS ? "Divisions at 1/3 and 2/3"
                                              : "Divisions at 38.2% and 61.8%  (phi = 1.618)");
        }

        // ---------------- proportional harmonics ----------------
        if (type === T.HARM) {
            // page diagonals, reciprocals, and the harmonic armature
            model.lines.push({ x1: X0, y1: Y0, x2: X1, y2: Y1, kind: "diag" });
            model.lines.push({ x1: X1, y1: Y0, x2: X0, y2: Y1, kind: "diag" });
            // reciprocal diagonals from each corner to the midpoints
            var mx = (X0 + X1) / 2, my = (Y0 + Y1) / 2;
            model.lines.push({ x1: X0, y1: Y0, x2: mx, y2: Y1, kind: "diag" });
            model.lines.push({ x1: X1, y1: Y0, x2: mx, y2: Y1, kind: "diag" });
            model.lines.push({ x1: X0, y1: Y1, x2: mx, y2: Y0, kind: "diag" });
            model.lines.push({ x1: X1, y1: Y1, x2: mx, y2: Y0, kind: "diag" });
            model.lines.push({ x1: X0, y1: Y0, x2: X1, y2: my, kind: "diag" });
            model.lines.push({ x1: X0, y1: Y1, x2: X1, y2: my, kind: "diag" });
            // the rabatment squares (square on the short side from each end)
            var sq = Math.min(CW, CH);
            if (CW > CH) {
                model.rects.push({ x: X0, y: Y0, w: sq, h: sq, kind: "harm" });
                model.rects.push({ x: X1 - sq, y: Y0, w: sq, h: sq, kind: "harm" });
            } else {
                model.rects.push({ x: X0, y: Y0, w: sq, h: sq, kind: "harm" });
                model.rects.push({ x: X0, y: Y1 + sq, w: sq, h: sq, kind: "harm" });
            }
            // thirds and phi lines as the armature
            var hf = [1 / 3, 1 / 2, 2 / 3, 1 - 1 / PHI, 1 / PHI];
            for (i = 0; i < hf.length; i++) {
                model.lines.push({ x1: X0 + CW * hf[i], y1: K.t, x2: X0 + CW * hf[i], y2: K.b, kind: "grid" });
                model.lines.push({ x1: K.l, y1: Y0 - CH * hf[i], x2: K.r, y2: Y0 - CH * hf[i], kind: "grid" });
            }
            model.info.push("Harmonic armature: diagonals, reciprocals, rabatment squares, thirds and phi. " +
                            "Type area ratio 1:" + f2(CH / CW));
        }

        // ---------------- square / dot ----------------
        if (type === T.SQ || type === T.DOT) {
            var cs = Math.max(0.5, Sx.cell * u);
            var nx = Math.floor(CW / cs + 1e-6), ny = Math.floor(CH / cs + 1e-6);
            if (type === T.SQ) {
                if (nx + ny > 8000) {
                    model.err = "Too many grid lines. Set the cell to at least " +
                                f2((CW + CH) / 8000 / u) + " " + un + ".";
                    return model;
                }
                for (i = 0; i <= nx; i++) { x = X0 + i * cs; model.lines.push({ x1: x, y1: K.t, x2: x, y2: K.b, kind: "grid" }); }
                for (j = 0; j <= ny; j++) { y = Y0 - j * cs; model.lines.push({ x1: K.l, y1: y, x2: K.r, y2: y, kind: "grid" }); }
            } else {
                if ((nx + 1) * (ny + 1) > 40000) {
                    model.err = "Too many nodes. Set the spacing to at least " +
                                f2(Math.sqrt(CW * CH / 40000) / u) + " " + un + ".";
                    return model;
                }
                for (i = 0; i <= nx; i++) { for (j = 0; j <= ny; j++) model.dots.push({ x: X0 + i * cs, y: Y0 - j * cs }); }
            }
            model.info.push("Cell: " + f2(cs / u) + " " + un + "   (" + (nx + 1) + " x " + (ny + 1) + " nodes)");
        }

        // ---------------- isometric ----------------
        if (type === T.ISO) {
            var e = Math.max(1, Sx.cell * u), dd = e * Math.cos(Math.PI / 6), tt = Math.tan(Math.PI / 6);
            var iMin = Math.ceil((K.l - X0) / dd), iMax = Math.floor((K.r - X0) / dd);
            var jA = Math.floor((K.b - Y1 - tt * (K.r - X0)) / e) - 1;
            var jB = Math.ceil((K.t - Y1 - tt * (K.l - X0)) / e) + 1;
            var jC = Math.floor((K.b - Y1 + tt * (K.l - X0)) / e) - 1;
            var jD = Math.ceil((K.t - Y1 + tt * (K.r - X0)) / e) + 1;
            if ((iMax - iMin) + (jB - jA) + (jD - jC) > 8000) {
                model.err = "Too many grid lines. Set the edge to at least " +
                            f2(e * ((iMax - iMin) + (jB - jA) + (jD - jC)) / 8000 / u) + " " + un + ".";
                return model;
            }
            for (i = iMin; i <= iMax; i++) { x = X0 + i * dd; model.lines.push({ x1: x, y1: K.t, x2: x, y2: K.b, kind: "grid" }); }
            for (j = jA; j <= jB; j++) {
                var l1 = clipLine(K.l, Y1 + tt * (K.l - X0) + j * e, K.r, Y1 + tt * (K.r - X0) + j * e, K);
                if (l1) model.lines.push(l1);
            }
            for (j = jC; j <= jD; j++) {
                var l2 = clipLine(K.l, Y1 - tt * (K.l - X0) + j * e, K.r, Y1 - tt * (K.r - X0) + j * e, K);
                if (l2) model.lines.push(l2);
            }
            model.info.push("Isometric edge: " + f2(e / u) + " " + un + "   axes at 30 degrees");
        }

        // ---------------- angled raster ----------------
        if (type === T.ANG) {
            var ce = Math.max(0.5, Sx.cell * u);
            var th2 = Sx.angle * Math.PI / 180;
            var ca = Math.cos(th2), sa = Math.sin(th2);
            var cx0 = (X0 + X1) / 2, cy0 = (Y0 + Y1) / 2;
            var diag = Math.sqrt(CW * CW + CH * CH) / 2 + ce;
            var steps = Math.ceil(diag / ce);
            if (steps > 1500) {
                model.err = "Too many grid lines. Set the cell to at least " +
                            f2(diag / 1500 / u) + " " + un + ".";
                return model;
            }
            for (i = -steps; i <= steps; i++) {
                var off1 = i * ce;
                // family 1: direction (ca, sa), offset along normal (-sa, ca)
                var px = cx0 - sa * off1, py = cy0 + ca * off1;
                var ln1 = clipLine(px - ca * diag * 2, py - sa * diag * 2,
                                   px + ca * diag * 2, py + sa * diag * 2, K);
                if (ln1) model.lines.push(ln1);
                // family 2: perpendicular
                var qx = cx0 + ca * off1, qy = cy0 + sa * off1;
                var ln2 = clipLine(qx + sa * diag * 2, qy - ca * diag * 2,
                                   qx - sa * diag * 2, qy + ca * diag * 2, K);
                if (ln2) model.lines.push(ln2);
            }
            model.info.push("Angled raster: " + f2(ce / u) + " " + un + " at " + f1(Sx.angle) + " degrees");
        }

        // ---------------- radial / concentric ----------------
        if (type === T.RAD) {
            var rc = Math.max(1, Math.round(Sx.radRings));
            var sp = Math.max(2, Math.round(Sx.radSpokes));
            var cxr = (X0 + X1) / 2, cyr = (Y0 + Y1) / 2;
            var rmax = Math.min(CW, CH) / 2;
            for (i = 1; i <= rc; i++) {
                model.rects.push({ x: cxr - rmax * i / rc, y: cyr + rmax * i / rc,
                                   w: rmax * 2 * i / rc, h: rmax * 2 * i / rc, kind: "ring" });
            }
            for (i = 0; i < sp; i++) {
                var ang = Math.PI * 2 * i / sp;
                var ln3 = clipLine(cxr, cyr,
                                   cxr + Math.cos(ang) * rmax * 2,
                                   cyr + Math.sin(ang) * rmax * 2, K);
                if (ln3) model.lines.push(ln3);
            }
            model.info.push("Radial: " + rc + " rings, " + sp + " spokes, outer radius " + f2(rmax / u) + " " + un);
        }

        // ---------------- compound ----------------
        if (type === T.CMP) {
            var ca2 = Math.max(1, Math.round(Sx.cmpA)), cb2 = Math.max(1, Math.round(Sx.cmpB));
            var A1 = splitAxis(CW, ca2, fitGutter(CW, ca2, colGut), null);
            var B1 = splitAxis(CW, cb2, fitGutter(CW, cb2, colGut), null);
            if (!A1 || !B1) { model.err = "Too many compound columns for this type area."; return model; }
            for (i = 0; i < A1.length; i++) {
                model.rects.push({ x: X0 + A1[i].p, y: Y0, w: A1[i].s, h: CH, kind: "cmpA" });
            }
            for (i = 0; i < B1.length; i++) {
                model.rects.push({ x: X0 + B1[i].p, y: Y0, w: B1[i].s, h: CH, kind: "cmpB" });
            }
            var lcm = ca2 * cb2 / gcd(ca2, cb2);
            model.info.push("Compound: " + ca2 + " over " + cb2 + " columns, common division " + lcm);
        }

        // ---------------- diagonal page construction ----------------
        if (type === T.DIAG) {
            // the Van de Graaf construction drawn on the artboard
            model.lines.push({ x1: A.l, y1: A.t, x2: A.r, y2: A.b, kind: "diag" });
            model.lines.push({ x1: A.r, y1: A.t, x2: A.l, y2: A.b, kind: "diag" });
            model.lines.push({ x1: A.l, y1: A.b, x2: A.r, y2: A.t, kind: "diag" });
            var hm = (A.l + A.r) / 2;
            model.lines.push({ x1: A.l, y1: A.t, x2: hm, y2: A.b, kind: "diag" });
            model.lines.push({ x1: hm, y1: A.t, x2: A.r, y2: A.b, kind: "diag" });
            model.lines.push({ x1: A.r, y1: A.t, x2: hm, y2: A.b, kind: "diag" });
            model.lines.push({ x1: hm, y1: A.t, x2: A.l, y2: A.b, kind: "diag" });
            // ninths
            for (i = 1; i < 9; i++) {
                model.lines.push({ x1: A.l + A.w * i / 9, y1: A.t, x2: A.l + A.w * i / 9, y2: A.b, kind: "ninth" });
                model.lines.push({ x1: A.l, y1: A.t - A.h * i / 9, x2: A.r, y2: A.t - A.h * i / 9, kind: "ninth" });
            }
            model.rects.push({ x: A.l + A.w / 9, y: A.t - A.h / 9,
                               w: A.w * 6 / 9, h: A.h * 6 / 9, kind: "canonblock" });
            model.info.push("Van de Graaf construction: ninths, diagonals, and the resulting 6/9 x 6/9 type area. " +
                            "Page ratio 1:" + f2(A.h / A.w));
        }

        // ---------------- margin box, centre, diagonals, bleed ----------------
        if (Sx.marginBox && (M.t + M.r + M.b + M.l) > 0.01) {
            model.rects.push({ x: X0, y: Y0, w: CW, h: CH, kind: "margin" });
        }
        if (Sx.center) {
            var ccx = (A.l + A.r) / 2, ccy = (A.t + A.b) / 2;
            model.lines.push({ x1: ccx, y1: A.t, x2: ccx, y2: A.b, kind: "center" });
            model.lines.push({ x1: A.l, y1: ccy, x2: A.r, y2: ccy, kind: "center" });
        }
        if (Sx.diagonals && type !== T.DIAG && type !== T.HARM) {
            model.lines.push({ x1: A.l, y1: A.t, x2: A.r, y2: A.b, kind: "diag" });
            model.lines.push({ x1: A.r, y1: A.t, x2: A.l, y2: A.b, kind: "diag" });
        }
        if (Sx.bleedOn) {
            var bl = Math.max(0, Sx.bleed * u);
            model.rects.push({ x: A.l - bl, y: A.t + bl, w: A.w + bl * 2, h: A.h + bl * 2, kind: "bleed" });
        }
        if (Sx.trimOn) {
            model.rects.push({ x: A.l, y: A.t, w: A.w, h: A.h, kind: "trim" });
        }
        if (Sx.safeOn) {
            var sfi = Math.max(0, Sx.safeIn) / 100;
            model.rects.push({ x: A.l + A.w * sfi, y: A.t - A.h * sfi,
                               w: A.w * (1 - sfi * 2), h: A.h * (1 - sfi * 2), kind: "safe" });
        }
        return model;
    }

    function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }

    // --------------------------------------------------------------
    //  14.  DRAWING
    // --------------------------------------------------------------
    function styleLine(p, hex, w, dash) {
        p.filled = false;
        p.stroked = true;
        p.strokeWidth = Math.max(0.01, w);
        p.strokeColor = colorFrom(hex);
        try { p.strokeDashes = dash ? [4, 3] : []; } catch (e) {}
    }
    function addGuide(layer, x1, y1, x2, y2) {
        try {
            var p = layer.pathItems.add();
            p.setEntirePath([[x1, y1], [x2, y2]]);
            p.guides = true;
        } catch (e) {}
    }
    function label(grp, x, y, txt, hex, size) {
        try {
            var tf = grp.textFrames.pointText([x, y]);
            tf.contents = txt;
            tf.textRange.characterAttributes.size = Math.max(3, size);
            tf.textRange.characterAttributes.fillColor = colorFrom(hex);
            try { tf.textRange.characterAttributes.textFont = app.textFonts.getByName("Helvetica"); } catch (eF) {}
            return tf;
        } catch (e) { return null; }
    }

    function draw(Sx, model, abName, shapeLayer, guideLayer) {
        var i, p, ru, ln, A = model.A, B = model.box;
        var u = UNITS[Sx.unit].f;

        if (Sx.shapes && shapeLayer) {
            var g = shapeLayer.groupItems.add();
            g.name = GROUP_PREFIX + abName;
            var gF = g.groupItems.add(); gF.name = "1 Field fills";
            var gO = g.groupItems.add(); gO.name = "2 Field outlines";
            var gL = g.groupItems.add(); gL.name = "3 Grid lines";
            var gB = g.groupItems.add(); gB.name = "4 Baseline";
            var gD = g.groupItems.add(); gD.name = "5 Nodes";
            var gM = g.groupItems.add(); gM.name = "6 Margins, centre, diagonals";
            var gP = g.groupItems.add(); gP.name = "7 Page marks";
            var gR = g.groupItems.add(); gR.name = "8 Placeholder frames";
            var gN = g.groupItems.add(); gN.name = "9 Numbering and spec";
            var dia = Math.max(0.2, Sx.dot * u);

            // --- rects ---
            for (i = 0; i < model.rects.length; i++) {
                ru = model.rects[i];
                if (ru.w <= 0 || ru.h <= 0) continue;
                switch (ru.kind) {
                case "module":
                    if (Sx.fills) {
                        p = gF.pathItems.rectangle(ru.y, ru.x, ru.w, ru.h);
                        p.stroked = false; p.filled = true;
                        p.fillColor = colorFrom(Sx.cFill);
                        p.opacity = clamp(Sx.fillOp, 0, 100);
                        p.name = "Field " + (ru.ri + 1) + "-" + (ru.ci + 1);
                    }
                    if (Sx.outline) {
                        p = gO.pathItems.rectangle(ru.y, ru.x, ru.w, ru.h);
                        styleLine(p, Sx.cLine, Sx.strokeW, false);
                        p.name = "Field outline " + (ru.ri + 1) + "-" + (ru.ci + 1);
                    }
                    break;
                case "margin":
                    p = gM.pathItems.rectangle(ru.y, ru.x, ru.w, ru.h);
                    styleLine(p, Sx.cMargin, Sx.strokeW, Sx.dashed);
                    p.name = "Type area";
                    break;
                case "harm":
                    p = gM.pathItems.rectangle(ru.y, ru.x, ru.w, ru.h);
                    styleLine(p, Sx.cMargin, Sx.strokeW, true);
                    p.name = "Rabatment square";
                    break;
                case "ring":
                    p = gL.pathItems.ellipse(ru.y, ru.x, ru.w, ru.h);
                    styleLine(p, Sx.cLine, Sx.strokeW, false);
                    p.name = "Ring";
                    break;
                case "cmpA":
                    p = gF.pathItems.rectangle(ru.y, ru.x, ru.w, ru.h);
                    p.stroked = false; p.filled = true;
                    p.fillColor = colorFrom(Sx.cFill);
                    p.opacity = clamp(Sx.fillOp, 0, 100);
                    p.name = "Compound A";
                    break;
                case "cmpB":
                    p = gO.pathItems.rectangle(ru.y, ru.x, ru.w, ru.h);
                    styleLine(p, Sx.cBase, Sx.strokeW, true);
                    p.name = "Compound B";
                    break;
                case "canonblock":
                    p = gM.pathItems.rectangle(ru.y, ru.x, ru.w, ru.h);
                    styleLine(p, Sx.cFill, Sx.strokeW * 2, false);
                    p.name = "Canon type area";
                    break;
                case "bleed":
                    p = gP.pathItems.rectangle(ru.y, ru.x, ru.w, ru.h);
                    styleLine(p, Sx.cFill, Sx.strokeW, true);
                    p.name = "Bleed";
                    break;
                case "trim":
                    p = gP.pathItems.rectangle(ru.y, ru.x, ru.w, ru.h);
                    styleLine(p, Sx.cMargin, Sx.strokeW, false);
                    p.name = "Trim";
                    break;
                case "safe":
                    p = gP.pathItems.rectangle(ru.y, ru.x, ru.w, ru.h);
                    styleLine(p, Sx.cBase, Sx.strokeW, true);
                    p.name = "Safe area";
                    break;
                default:
                    p = gM.pathItems.rectangle(ru.y, ru.x, ru.w, ru.h);
                    styleLine(p, Sx.cMargin, Sx.strokeW, true);
                }
            }

            // --- lines ---
            for (i = 0; i < model.lines.length; i++) {
                ln = model.lines[i];
                var tgt, hex, wt, dsh;
                if (ln.kind === "base")          { tgt = gB; hex = Sx.cBase;   wt = Sx.baseW;        dsh = false; }
                else if (ln.kind === "halfbase") { tgt = gB; hex = Sx.cBase;   wt = Sx.baseW * 0.6;  dsh = true;  }
                else if (ln.kind === "center")   { tgt = gM; hex = Sx.cMargin; wt = Sx.strokeW;      dsh = true;  }
                else if (ln.kind === "diag")     { tgt = gM; hex = Sx.cMargin; wt = Sx.strokeW;      dsh = false; }
                else if (ln.kind === "ninth")    { tgt = gL; hex = Sx.cMargin; wt = Sx.strokeW * 0.6;dsh = true;  }
                else                              { tgt = gL; hex = Sx.cLine;   wt = Sx.strokeW;      dsh = false; }
                p = tgt.pathItems.add();
                p.setEntirePath([[ln.x1, ln.y1], [ln.x2, ln.y2]]);
                styleLine(p, hex, wt, dsh);
                p.name = ln.kind;
            }

            // --- nodes ---
            for (i = 0; i < model.dots.length; i++) {
                p = gD.pathItems.ellipse(model.dots[i].y + dia / 2, model.dots[i].x - dia / 2, dia, dia);
                p.stroked = false; p.filled = true;
                p.fillColor = colorFrom(Sx.cLine);
                p.name = "Node";
            }

            // --- placeholder frames ---
            if (model.frames) {
                var kinds = { img: "IMAGE", txt: "TEXT", title: "TITLE", lbl: "LABEL" };
                var tints = { img: "9A9A9A", txt: "FFFFFF", title: "2A2A2A", lbl: "FFFFFF" };
                for (i = 0; i < model.frames.length; i++) {
                    var fm = model.frames[i];
                    if (fm.w <= 0 || fm.h <= 0) continue;
                    p = gR.pathItems.rectangle(fm.y, fm.x, fm.w, fm.h);
                    p.name = kinds[fm.k] + " frame";
                    if (fm.k === "img" || fm.k === "title") {
                        p.filled = true; p.fillColor = colorFrom(tints[fm.k]);
                        p.opacity = (fm.k === "img") ? 40 : 12;
                        p.stroked = false;
                    } else {
                        styleLine(p, Sx.cLine, Sx.strokeW, true);
                    }
                    if (fm.k === "img") {
                        var dl1 = gR.pathItems.add();
                        dl1.setEntirePath([[fm.x, fm.y], [fm.x + fm.w, fm.y - fm.h]]);
                        styleLine(dl1, Sx.cLine, Sx.strokeW * 0.7, false);
                        var dl2 = gR.pathItems.add();
                        dl2.setEntirePath([[fm.x + fm.w, fm.y], [fm.x, fm.y - fm.h]]);
                        styleLine(dl2, Sx.cLine, Sx.strokeW * 0.7, false);
                    }
                    label(gR, fm.x + Math.min(6, fm.w * 0.08), fm.y - Math.min(14, fm.h * 0.28),
                          kinds[fm.k], Sx.cLine, clamp(fm.h * 0.1, 5, 13));
                }
            }

            // --- field numbering / column letters ---
            if (Sx.numbers && model.cols && model.rows) {
                var sz = clamp(Math.min(model.cols[0].s, model.rows[0].s) * 0.16, 4, 16);
                for (i = 0; i < model.rects.length; i++) {
                    ru = model.rects[i];
                    if (ru.kind !== "module") continue;
                    label(gN, ru.x + sz * 0.35, ru.y - sz * 1.1,
                          String(ru.ri * model.cols.length + ru.ci + 1), Sx.cLine, sz);
                }
            }
            if (Sx.letters && model.cols) {
                var sz2 = clamp(model.cols[0].s * 0.2, 4, 16);
                for (i = 0; i < model.cols.length; i++) {
                    label(gN, B.x0 + model.cols[i].p + model.cols[i].s / 2 - sz2 * 0.3,
                          B.y0 + sz2 * 1.4, colLetter(i), Sx.cLine, sz2);
                }
                if (model.rows) {
                    for (i = 0; i < model.rows.length; i++) {
                        label(gN, B.x0 - sz2 * 2.2,
                              B.y0 - model.rows[i].p - model.rows[i].s / 2 + sz2 * 0.35,
                              String(i + 1), Sx.cLine, sz2);
                    }
                }
            }

            // --- spec block ---
            if (Sx.specBlock) {
                var txt = TYPES[Sx.type].replace(/\s*\(.*$/, "") + "\n" + model.info.join("\n");
                var szs = clamp(Math.min(A.w, A.h) * 0.014, 5, 11);
                var tf = label(gN, A.l, A.b - szs * 2, txt, Sx.cMargin, szs);
                if (tf) { try { tf.textRange.paragraphAttributes.leading = szs * 1.45; } catch (eL) {} }
            }

            // --- tidy empty groups ---
            for (i = g.groupItems.length - 1; i >= 0; i--) {
                if (g.groupItems[i].pageItems.length === 0) { try { g.groupItems[i].remove(); } catch (e1) {} }
            }
        }

        // --- native guides ---
        if (Sx.guides && guideLayer) {
            var seenV = {}, seenH = {}, key, ee, xx, yy;
            var vy1 = Sx.extend ? A.t : B.y0, vy2 = Sx.extend ? A.b : B.y1;
            var hx1 = Sx.extend ? A.l : B.x0, hx2 = Sx.extend ? A.r : B.x1;
            for (i = 0; i < model.rects.length; i++) {
                ru = model.rects[i];
                if (ru.kind === "bleed" || ru.kind === "ring") continue;
                for (ee = 0; ee < 2; ee++) {
                    xx = ru.x + (ee ? ru.w : 0);
                    key = String(Math.round(xx * 100));
                    if (!seenV[key]) { seenV[key] = true; addGuide(guideLayer, xx, vy1, xx, vy2); }
                    yy = ru.y - (ee ? ru.h : 0);
                    key = String(Math.round(yy * 100));
                    if (!seenH[key]) { seenH[key] = true; addGuide(guideLayer, hx1, yy, hx2, yy); }
                }
            }
            for (i = 0; i < model.lines.length; i++) {
                ln = model.lines[i];
                addGuide(guideLayer, ln.x1, ln.y1, ln.x2, ln.y2);
            }
        }
    }

    // --------------------------------------------------------------
    //  15.  FORMAT RECOGNITION
    // --------------------------------------------------------------
    function sizeName(A) {
        var wmm = A.w / 72 * 25.4, hmm = A.h / 72 * 25.4, i, f;
        for (i = 0; i < FORMATS.length; i++) {
            f = FORMATS[i];
            if ((Math.abs(wmm - f.w) < 1.5 && Math.abs(hmm - f.h) < 1.5) ||
                (Math.abs(wmm - f.h) < 1.5 && Math.abs(hmm - f.w) < 1.5)) {
                return f.n + (f.g === "Proportion" ? "" : "");
            }
        }
        var ratio = A.w / A.h;
        var rname = "";
        if (Math.abs(ratio - 1) < 0.01) rname = "square";
        else if (Math.abs(ratio - 2 / 3) < 0.008 || Math.abs(ratio - 1.5) < 0.012) rname = "2:3";
        else if (Math.abs(ratio - 1 / RT2) < 0.008 || Math.abs(ratio - RT2) < 0.012) rname = "root-2";
        else if (Math.abs(ratio - 1 / PHI) < 0.008 || Math.abs(ratio - PHI) < 0.012) rname = "golden";
        else if (Math.abs(ratio - 16 / 9) < 0.012 || Math.abs(ratio - 9 / 16) < 0.008) rname = "16:9";
        else if (Math.abs(ratio - 4 / 3) < 0.012 || Math.abs(ratio - 3 / 4) < 0.008) rname = "3:4";
        return f2(wmm) + " x " + f2(hmm) + " mm" + (rname ? ", " + rname : ", 1:" + f2(1 / Math.min(ratio, 1 / ratio)));
    }

    // --------------------------------------------------------------
    //  16.  PROPOSAL ENGINE
    // --------------------------------------------------------------
    //  Reads the work type and the real artboard, and proposes grids
    //  with the Swiss reasoning behind each one. Every proposal is
    //  expressed in the script's own parameters, so it can be
    //  applied and then edited by hand.
    // --------------------------------------------------------------
    function baseTypeLead(A) {
        // body-text leading that suits the format, in points
        var shrt = Math.min(A.w, A.h);
        var s = shrt / A4W;                 // 1.0 at A4 width
        var lead;
        if (s < 0.5)       lead = 9;        // cards, small labels
        else if (s < 0.78) lead = 11;       // A5, pocket book
        else if (s < 1.15) lead = 12;       // A4, letter
        else if (s < 1.6)  lead = 14;       // A3
        else if (s < 2.3)  lead = 18;       // A2
        else if (s < 3.2)  lead = 24;       // A1
        else               lead = 32;       // A0 and bigger
        return lead;
    }
    function screenBaseline(A) {
        var shrt = Math.min(A.w, A.h);
        return (shrt < 500) ? 8 : 8;        // 8 px rhythm is the robust screen default
    }

    function proposalsFor(work, A) {
        var W = A.w, H = A.h, mn = Math.min(W, H);
        var port = (W / H) < 0.95, land = (W / H) > 1.05, sq = !port && !land;
        var out = [];
        var LD = baseTypeLead(A);           // pt
        var SB = screenBaseline(A);         // px

        function add(title, why, o) {
            o.title = title; o.why = why;
            if (o.lead === undefined) o.lead = LD;
            if (o.leadUnit === undefined) o.leadUnit = U_PT;
            if (o.gutMode === undefined) o.gutMode = 0;
            if (o.gl === undefined) o.gl = 1;
            if (o.lpf === undefined) o.lpf = 4;
            if (o.rm === undefined) o.rm = RM.LINES;
            if (o.baseOn === undefined) o.baseOn = true;
            if (o.leadMode === undefined) o.leadMode = 0;
            out.push(o);
        }
        function pick(a, b) { return land ? { c: b, r: a } : { c: a, r: b }; }

        switch (work) {

        case 0: // Poster, cultural / Swiss
            add("4 x 8 field grid, 32 fields",
                "Muller-Brockmann's 32-field canon. Four columns give one headline measure and two image widths; eight rows of equal lines let a single word, a date block and a credit line all sit on the same rhythm.",
                { t: T.MOD, c: 4, rm: RM.FIELDS, fieldPick: 7, gl: 1, canon: C_SWISS, lead: LD });
            add("5 x 8 field grid, 40 fields",
                "An odd column count breaks symmetry on purpose: a 2+3 or 1+4 split reads as a deliberate asymmetry rather than a centred poster.",
                { t: T.MOD, c: 5, rm: RM.FIELDS, fieldPick: 9, gl: 1, canon: C_SWISS, lead: LD });
            add("4 x 5 field grid, 20 fields",
                "The 20-field canon. Fewer, larger fields for a poster carried by one image and one line of type.",
                { t: T.MOD, c: 4, rm: RM.FIELDS, fieldPick: 4, gl: 1, canon: C_SWISS, lead: LD });
            add("2 x 4 field grid, 8 fields",
                "The 8-field canon, the coarsest Muller-Brockmann publishes. For a poster that is essentially a single statement.",
                { t: T.MOD, c: 2, rm: RM.FIELDS, fieldPick: 0, gl: 1, canon: C_SWISS, lead: LD });
            add("Rule of thirds",
                "No field system at all: an armature for one dominant image or word. Use it when the grid would only get in the way.",
                { t: T.THIRDS, c: 3, canon: C_EQ8, baseOn: false });
            break;

        case 1: // Poster, information heavy
            add("6 x 10 field grid",
                "Timetable and programme posters need many small fields: six columns carry a tabular measure, ten rows let each entry occupy exactly two lines plus a one-line gutter.",
                { t: T.MOD, c: 6, rm: RM.LINES, lpf: 2, gl: 1, canon: C_SWISS, lead: LD });
            add("8 columns + baseline",
                "Columns without rows, so entries of different depth can run on without breaking the field. The baseline still holds everything.",
                { t: T.HYB, c: 8, canon: C_SWISS, lead: LD });
            add("12 x 8 field grid",
                "Maximum flexibility: spans of 2, 3, 4 and 6 columns all resolve, so headings, tables and captions share one system.",
                { t: T.MOD, c: 12, rm: RM.FIELDS, fieldPick: 12, gl: 1, canon: C_SWISS, lead: LD });
            break;

        case 2: // Magazine / editorial page
            add("3 columns + baseline",
                "The classic editorial measure. At this format three columns put roughly 55 to 65 characters on a line, which is the readable range.",
                { t: T.HYB, c: 3, canon: C_SWISSG, lead: LD });
            add("4 x 6 field grid",
                "Image-led pages. Four columns, six rows of equal lines, one line of gutter between fields, so every photograph snaps to the same rhythm as the text.",
                { t: T.MOD, c: 4, rm: RM.LINES, lpf: 5, gl: 1, canon: C_SWISSG, lead: LD });
            add("6 columns + baseline",
                "Six columns is three columns with an option: text sets across two, images across three, pull quotes across four.",
                { t: T.HYB, c: 6, canon: C_SWISSG, lead: LD });
            add("2 columns, asymmetric canon",
                "A wide text column with a narrow sidebar for captions and notes. Set the column ratio to 3:1 after applying.",
                { t: T.HYB, c: 2, colRatio: "3:1", canon: C_VDG, lead: LD });
            break;

        case 3: // Magazine spread
            add("12 columns across the spread",
                "Twelve divides into 2, 3, 4 and 6, so each page of the spread can run a different column count without leaving the system.",
                { t: T.HYB, c: 12, canon: C_SWISSG, lead: LD });
            add("8 columns + baseline",
                "Four columns per page. Simpler than twelve and still allows a half-page image to land on a column edge.",
                { t: T.HYB, c: 8, canon: C_SWISSG, lead: LD });
            add("6 x 8 field grid",
                "Forty-eight fields across the spread. Use when the pages are built from photographs rather than running text.",
                { t: T.MOD, c: 6, rm: RM.FIELDS, fieldPick: 10, gl: 1, canon: C_SWISSG, lead: LD });
            break;

        case 4: // Newspaper
            add("6 columns + baseline",
                "A broadsheet measure. Narrow columns, one-line gutters, everything locked to a single short leading.",
                { t: T.HYB, c: 6, canon: C_EQ5, lead: Math.max(9, LD - 2) });
            add("12 columns + baseline",
                "Twelve narrow columns for a tabloid or a supplement, so adverts and editorial can share widths.",
                { t: T.HYB, c: 12, canon: C_EQ5, lead: Math.max(9, LD - 2) });
            break;

        case 5: // Book, continuous text
            add("Manuscript block, Van de Graaf canon",
                "The secret canon: inner margin one ninth of the page width, head one ninth of the height, outer two ninths, foot two ninths. The type area ends up in the same proportion as the page and its height equals the page width.",
                { t: T.MAN, c: 1, canon: C_VDG, lead: LD, baseOn: true, leadMode: 0 });
            add("Manuscript block, Tschichold 1:1:2:3",
                "Tschichold's manuscript framework. A tighter head than Van de Graaf and a deeper foot, which suits a book held in one hand.",
                { t: T.MAN, c: 1, canon: C_T1123, lead: LD, baseOn: true });
            add("Manuscript block, proportional canon 44%",
                "The generalised canon: the type area keeps the page proportion and covers a set share of the page. Adjust the coverage and the margin ratio to taste.",
                { t: T.MAN, c: 1, canon: C_PROP, coverage: 44.4, mRatio: 0, lead: LD });
            add("2 columns + baseline",
                "For a glossary, a bilingual text, a critical edition with notes.",
                { t: T.HYB, c: 2, canon: C_VDG, lead: LD });
            break;

        case 6: // Book, illustrated / art
            add("4 x 6 field grid, Van de Graaf margins",
                "Fields let plates and captions share one measure. Van de Graaf margins keep the generous outer and foot that an art book needs.",
                { t: T.MOD, c: 4, rm: RM.LINES, lpf: 5, gl: 1, canon: C_VDG, lead: LD });
            add("6 x 8 field grid",
                "Finer fields for a book of many small plates: a plate can occupy one field, two, or a whole row.",
                { t: T.MOD, c: 6, rm: RM.FIELDS, fieldPick: 10, gl: 1, canon: C_VDG, lead: LD });
            add("3 columns + baseline, deep foot",
                "Running text with a deep foot the captions can hang into.",
                { t: T.HYB, c: 3, canon: C_SWISS, lead: LD });
            break;

        case 7: // Brochure / flyer
            add((land ? "4" : "3") + " columns + baseline",
                "The all-round leaflet grid: enough columns for text and images without the measure getting too narrow at this size.",
                { t: T.HYB, c: land ? 4 : 3, canon: C_EQ8, lead: LD });
            add("4 x 4 field grid, 16 fields",
                "Bold square-ish fields for a more graphic leaflet.",
                { t: T.MOD, c: 4, rm: RM.FIELDS, fieldPick: 3, gl: 1, canon: C_EQ8, lead: LD });
            add("6 columns + baseline",
                "For a denser, information-heavy leaflet where two-column and three-column passages alternate.",
                { t: T.HYB, c: 6, canon: C_EQ8, lead: LD });
            break;

        case 8: // Annual report / data heavy
            add("12 columns + baseline",
                "Charts, tables and text all need different widths. Twelve columns resolves 2, 3, 4 and 6 so nothing has to be eyeballed.",
                { t: T.HYB, c: 12, canon: C_EQ8, lead: LD });
            add("6 x 8 field grid",
                "When the report is built from repeated data cards, fields are better than columns: each card occupies a fixed number of lines.",
                { t: T.MOD, c: 6, rm: RM.LINES, lpf: 4, gl: 1, canon: C_EQ8, lead: LD });
            add("8 columns + baseline",
                "A middle setting: four chart widths, two text measures, one tabular rhythm.",
                { t: T.HYB, c: 8, canon: C_EQ8, lead: LD });
            break;

        case 9: // Catalogue / price list
            add("4 columns, 2 lines per field",
                "Each entry is exactly two lines deep with a one-line gutter, so a long list stays even down the page and across spreads.",
                { t: T.MOD, c: 4, rm: RM.LINES, lpf: 2, gl: 1, canon: C_EQ8, lead: Math.max(9, LD - 1) });
            add("3 columns, 3 lines per field",
                "Entries that need a name, a description and a price.",
                { t: T.MOD, c: 3, rm: RM.LINES, lpf: 3, gl: 1, canon: C_EQ8, lead: Math.max(9, LD - 1) });
            add("6 columns + baseline",
                "For a catalogue mixing images with tabular matter.",
                { t: T.HYB, c: 6, canon: C_EQ8, lead: LD });
            break;

        case 10: // Portfolio page 16:9
            add("12 x 8 field grid",
                "A 16:9 page on twelve columns and eight rows: a 4x4 span gives a 3 x 2 image wall, a 6-column span gives a clean 50/50, and the foot row holds the project label and page number.",
                { t: T.MOD, c: 12, rm: RM.FIELDS, fieldPick: 12, gl: 1,
                  canon: C_CUSTOM, mT: H * 0.06 / uf(), mB: H * 0.12 / uf(),
                  mL: W * 0.04 / uf(), mR: W * 0.04 / uf(), lead: LD });
            add("6 x 4 field grid",
                "The same margins with larger fields, for project covers and full-bleed hero pages.",
                { t: T.MOD, c: 6, rm: RM.ROWS, rows: 4, gl: 1,
                  canon: C_CUSTOM, mT: H * 0.06 / uf(), mB: H * 0.12 / uf(),
                  mL: W * 0.04 / uf(), mR: W * 0.04 / uf(), lead: LD });
            add("12 columns + baseline",
                "Case-study pages with captions and body copy: the columns stay, the rows give way to a continuous baseline.",
                { t: T.HYB, c: 12,
                  canon: C_CUSTOM, mT: H * 0.06 / uf(), mB: H * 0.12 / uf(),
                  mL: W * 0.04 / uf(), mR: W * 0.04 / uf(), lead: LD });
            add("3 x 2 field grid",
                "The simplest contact or gallery page: a name block in the first column and images across the rest.",
                { t: T.MOD, c: 3, rm: RM.ROWS, rows: 2, gl: 1,
                  canon: C_CUSTOM, mT: H * 0.06 / uf(), mB: H * 0.12 / uf(),
                  mL: W * 0.04 / uf(), mR: W * 0.04 / uf(), lead: LD });
            break;

        case 11: // Portfolio page A4 / A3
            add("4 x 8 field grid",
                "Thirty-two fields on a portrait page: a full-width plate, a half-width pair, or a 2 x 4 contact sheet all resolve on the same system.",
                { t: T.MOD, c: 4, rm: RM.FIELDS, fieldPick: 7, gl: 1, canon: C_SWISSG, lead: LD });
            add("6 columns + baseline",
                "Project write-ups: images across three or six columns, captions across two.",
                { t: T.HYB, c: 6, canon: C_SWISSG, lead: LD });
            add("12 x 8 field grid",
                "When a portfolio page has to hold many small process images alongside text.",
                { t: T.MOD, c: 12, rm: RM.FIELDS, fieldPick: 12, gl: 1, canon: C_SWISSG, lead: LD });
            break;

        case 12: // Social post
            if (port) {
                add("4 columns, square modules",
                    "A feed-friendly portrait post. Square modules keep type blocks and image crops consistent as the post is reused.",
                    { t: T.MOD, c: 4, rm: RM.SQUARE, canon: C_EQ10, lead: LD, baseOn: false });
                add("4 x 6 field grid",
                    "Six rows let a headline take two, an image three and a handle one.",
                    { t: T.MOD, c: 4, rm: RM.ROWS, rows: 6, gl: 1, canon: C_EQ10, lead: LD });
            } else {
                add("4 x 4 field grid",
                    "A square post split four ways in both directions: the simplest system that still allows asymmetry.",
                    { t: T.MOD, c: 4, rm: RM.FIELDS, fieldPick: 3, gl: 1, canon: C_EQ10, lead: LD });
                add("3 x 3 field grid",
                    "Fewer, larger fields for a punchy quote or a single graphic.",
                    { t: T.MOD, c: 3, rm: RM.ROWS, rows: 3, gl: 1, canon: C_EQ10, lead: LD });
            }
            add("6 columns, square modules",
                "A tighter system for carousels and repeating templates, where every slide must line up with the last.",
                { t: T.MOD, c: 6, rm: RM.SQUARE, canon: C_EQ10, lead: LD, baseOn: false });
            break;

        case 13: // Story / vertical video
            add("4 columns, square modules, safe area",
                "Platform chrome eats roughly the top and bottom 13%. The margin canon reserves it so nothing important lands under a UI overlay. Check the current safe areas per platform.",
                { t: T.MOD, c: 4, rm: RM.SQUARE, canon: C_STORY, lead: LD, baseOn: false, safeOn: true, safeIn: 8 });
            add("3 x 6 field grid, safe area",
                "Large stacked blocks for big type, inside the same safe margins.",
                { t: T.MOD, c: 3, rm: RM.ROWS, rows: 6, gl: 1, canon: C_STORY, lead: LD, safeOn: true, safeIn: 8 });
            add("6 columns + 8 px baseline, safe area",
                "When the story carries real text: an 8 px rhythm keeps captions and subtitles even.",
                { t: T.HYB, c: 6, canon: C_STORY, lead: SB, leadUnit: U_PT });
            break;

        case 14: // Website / app desktop
            add("12 columns + 8 px baseline",
                "The desktop standard. Twelve columns resolves 2, 3, 4 and 6; an 8 px vertical rhythm makes every line-height, margin and padding a whole multiple of one unit.",
                { t: T.HYB, c: 12, gutMode: 3, colGut: 24 / uf(), canon: C_UI2,
                  lead: 8, leadUnit: U_PT, leadMode: 1 });
            add("8 columns + 8 px baseline",
                "A tighter content-led layout. Eight columns with a 24 px gutter suits a documentation or article site.",
                { t: T.HYB, c: 8, gutMode: 3, colGut: 24 / uf(), canon: C_UI2,
                  lead: 8, leadUnit: U_PT, leadMode: 1 });
            add("12 x 8 field grid, 8 px rhythm",
                "When the page is a dashboard of cards rather than a document, fields beat columns.",
                { t: T.MOD, c: 12, rm: RM.FIELDS, fieldPick: 12, gl: 3,
                  gutMode: 3, colGut: 24 / uf(), canon: C_UI2, lead: 8, leadUnit: U_PT, leadMode: 1 });
            add("6 columns + 4 px baseline",
                "A finer rhythm for dense interface work where 8 px steps are too coarse.",
                { t: T.HYB, c: 6, gutMode: 3, colGut: 16 / uf(), canon: C_UI1,
                  lead: 4, leadUnit: U_PT, leadMode: 1 });
            break;

        case 15: // Website / app mobile
            add("4 columns + 8 px baseline",
                "The mobile standard: four columns, a 16 px gutter, and edge margins equal to the gutter so the content never touches the screen edge.",
                { t: T.HYB, c: 4, gutMode: 3, colGut: 16 / uf(), canon: C_UI1,
                  lead: 8, leadUnit: U_PT, leadMode: 1 });
            add("6 columns + 8 px baseline",
                "Six columns gives a half, a third and a two-thirds split on a narrow screen.",
                { t: T.HYB, c: 6, gutMode: 3, colGut: 12 / uf(), canon: C_UI1,
                  lead: 8, leadUnit: U_PT, leadMode: 1 });
            add("4 x 8 field grid, 8 px rhythm",
                "For a card-based app screen where each card is a fixed number of rhythm units deep.",
                { t: T.MOD, c: 4, rm: RM.FIELDS, fieldPick: 7, gl: 2,
                  gutMode: 3, colGut: 16 / uf(), canon: C_UI1, lead: 8, leadUnit: U_PT, leadMode: 1 });
            break;

        case 16: // Presentation slide
            add((land ? "12 x 6" : "6 x 8") + " field grid",
                "Fine enough for a diagram, coarse enough to stay legible when projected. The foot row holds the slide number and section label.",
                { t: T.MOD, c: land ? 12 : 6, rm: RM.ROWS, rows: land ? 6 : 8, gl: 1,
                  canon: C_EQ10, lead: LD });
            add((land ? "6 x 4" : "4 x 6") + " field grid",
                "A bolder structure for slides carrying few, large elements.",
                { t: T.MOD, c: land ? 6 : 4, rm: RM.ROWS, rows: land ? 4 : 6, gl: 1,
                  canon: C_EQ10, lead: LD });
            add("Rule of thirds",
                "One image or one statement per slide, placed on an armature rather than a grid.",
                { t: T.THIRDS, canon: C_EQ10, baseOn: false });
            break;

        case 17: // Business card / stationery
            var cg = Math.max(2, mn * 0.03) / uf();
            add((land ? "3 x 2" : "2 x 3") + " field grid",
                "Small formats need few, generous fields. Two or three divisions is all a card can carry before it reads as clutter.",
                { t: T.MOD, c: land ? 3 : 2, rm: RM.ROWS, rows: land ? 2 : 3, gl: 1,
                  gutMode: 3, colGut: cg, canon: C_EQ10, lead: Math.max(8, LD), baseOn: false });
            add("2 columns + baseline",
                "A text-led card: name on one measure, contact lines on the baseline below.",
                { t: T.HYB, c: 2, gutMode: 3, colGut: cg, canon: C_EQ10, lead: Math.max(8, LD) });
            add("Manuscript block, optical centre",
                "One block, optically centred with a slightly deeper foot. For letterheads and compliment slips.",
                { t: T.MAN, c: 1, canon: C_OPT, lead: Math.max(8, LD) });
            break;

        case 18: // Logo / brand construction
            add("Square construction grid",
                "An even construction grid for proportions, spacing and clear space. Set the cell to a sixteenth of the short side.",
                { t: T.SQ, cell: mn / 16 / uf(), canon: C_EQ5, baseOn: false });
            add("8 x 8 field grid, no gutters",
                "Modular construction with the gutters set to zero, so the mark is built on touching fields.",
                { t: T.MOD, c: 8, rm: RM.ROWS, rows: 8, gl: 0, gutMode: 3, colGut: 0,
                  canon: C_EQ5, baseOn: false });
            add("Proportional harmonics",
                "Diagonals, reciprocals and rabatment squares, for checking a lock-up against the proportions of its own bounding box.",
                { t: T.HARM, canon: C_EQ5, baseOn: false });
            add("Golden section",
                "A proportion check for marks and lock-ups built on phi.",
                { t: T.GOLD, canon: C_EQ5, baseOn: false });
            break;

        case 19: // Infographic / data sheet
            add("4 columns, square modules",
                "Consistent square blocks for repeatable data cards: every statistic occupies the same footprint.",
                { t: T.MOD, c: 4, rm: RM.SQUARE, canon: C_EQ8, lead: LD, baseOn: false });
            add("6 columns + baseline",
                "Flexible spans for charts, captions and labels while the type stays on one rhythm.",
                { t: T.HYB, c: 6, canon: C_EQ8, lead: LD });
            add("12 x 8 field grid",
                "When the sheet has to hold many charts at different sizes, twelve columns keeps every chart width on the system.",
                { t: T.MOD, c: 12, rm: RM.FIELDS, fieldPick: 12, gl: 1, canon: C_EQ8, lead: LD });
            break;

        case 20: // Packaging / label
            var pg = Math.max(2, mn * 0.025) / uf();
            add(pick(3, 4).c + " x " + pick(3, 4).r + " field grid",
                "Panel zones for the mark, the claim and the mandatory information, with the gutters tight enough to suit a small printed area.",
                { t: T.MOD, c: pick(3, 4).c, rm: RM.ROWS, rows: pick(3, 4).r, gl: 1,
                  gutMode: 3, colGut: pg, canon: C_EQ8, lead: Math.max(7, LD - 2) });
            add("2 columns + baseline",
                "A text-led label: ingredients and legal copy on a single short rhythm.",
                { t: T.HYB, c: 2, gutMode: 3, colGut: pg, canon: C_EQ8, lead: Math.max(7, LD - 2) });
            add(pick(4, 6).c + " x " + pick(4, 6).r + " field grid",
                "A finer system for dense information panels.",
                { t: T.MOD, c: pick(4, 6).c, rm: RM.ROWS, rows: pick(4, 6).r, gl: 1,
                  gutMode: 3, colGut: Math.max(1.5, mn * 0.02) / uf(), canon: C_EQ8, lead: Math.max(7, LD - 2) });
            break;

        case 21: // Signage / wayfinding
            add("Manuscript block, generous margins",
                "Signage is read at distance: one block, large margins, and nothing competing with the message.",
                { t: T.MAN, c: 1, canon: C_EQ12, lead: LD * 2 });
            add("3 x 4 field grid",
                "Directional panels with a fixed slot for the arrow, the destination and the distance.",
                { t: T.MOD, c: 3, rm: RM.ROWS, rows: 4, gl: 1, canon: C_EQ12, lead: LD * 1.5 });
            add("Square construction grid",
                "For setting out pictograms and arrows against a consistent unit.",
                { t: T.SQ, cell: mn / 12 / uf(), canon: C_EQ12, baseOn: false });
            break;

        case 22: // Exhibition panel
            add("6 x 8 field grid",
                "A panel is a poster read at two distances: coarse fields for the headline band, fine rows for the caption rhythm underneath.",
                { t: T.MOD, c: 6, rm: RM.FIELDS, fieldPick: 10, gl: 1, canon: C_SWISS, lead: LD });
            add("4 columns + baseline, deep foot",
                "Running interpretation text with a deep foot for credits and lenders.",
                { t: T.HYB, c: 4, canon: C_SWISS, lead: LD });
            add("12 x 8 field grid",
                "For a panel holding a timeline, several images and three levels of text.",
                { t: T.MOD, c: 12, rm: RM.FIELDS, fieldPick: 12, gl: 1, canon: C_SWISS, lead: LD });
            break;

        default: // Album / record sleeve
            add("4 x 4 field grid",
                "A square format wants a square system. Four by four allows a quartered sleeve, a centred block, or a single corner mark.",
                { t: T.MOD, c: 4, rm: RM.FIELDS, fieldPick: 3, gl: 1, canon: C_EQ8, lead: LD });
            add("Proportional harmonics",
                "Diagonals and rabatment squares, for a sleeve composed by eye but checked against the square.",
                { t: T.HARM, canon: C_EQ5, baseOn: false });
            add("6 x 6 field grid",
                "A finer square system for a sleeve carrying a track list and credits.",
                { t: T.MOD, c: 6, rm: RM.ROWS, rows: 6, gl: 1, canon: C_EQ8, lead: LD });
        }
        return out;
    }

    function applyProposal(o) {
        S.type = o.t;
        if (o.c !== undefined)  S.cols = o.c;
        if (o.rm !== undefined) S.rowMode = o.rm;
        if (o.rows !== undefined) S.rows = o.rows;
        if (o.fieldPick !== undefined) S.fieldPick = o.fieldPick;
        if (o.lpf !== undefined) S.linesPerField = o.lpf;
        if (o.gl !== undefined) S.gutLines = o.gl;
        if (o.gutMode !== undefined) S.gutMode = o.gutMode;
        if (o.colGut !== undefined) S.colGut = o.colGut;
        if (o.lead !== undefined) S.lead = o.lead;
        if (o.leadUnit !== undefined) S.leadUnit = o.leadUnit;
        if (o.leadMode !== undefined) S.leadMode = o.leadMode;
        if (o.baseOn !== undefined) S.baseOn = o.baseOn;
        if (o.cell !== undefined) S.cell = o.cell;
        if (o.canon !== undefined) S.canon = o.canon;
        if (o.coverage !== undefined) S.coverage = o.coverage;
        if (o.mRatio !== undefined) S.mRatio = o.mRatio;
        if (o.mT !== undefined) S.mT = o.mT;
        if (o.mR !== undefined) S.mR = o.mR;
        if (o.mB !== undefined) S.mB = o.mB;
        if (o.mL !== undefined) S.mL = o.mL;
        if (o.colRatio !== undefined) S.colRatio = o.colRatio;
        if (o.safeOn !== undefined) S.safeOn = o.safeOn;
        if (o.safeIn !== undefined) S.safeIn = o.safeIn;
        S.offset = 0;
        S.rowRatios = "";
        S.layout = 0;
    }

    // --------------------------------------------------------------
    //  17.  LAYERS, PREVIEW, APPLY
    // --------------------------------------------------------------
    function getLayer(name) {
        try { return doc.layers.getByName(name); }
        catch (e) { var l = doc.layers.add(); l.name = name; return l; }
    }
    function safeRedraw() { try { app.redraw(); } catch (e) {} }
    function clearPreview() {
        try {
            var l = doc.layers.getByName(PREVIEW_LAYER);
            l.locked = false; l.visible = true;
            l.remove();
        } catch (e) {}
    }

    var info = null;

    function runPreview() {
        clearPreview();
        if (!S.preview) { if (info) info.text = "Preview is off."; safeRedraw(); return; }
        var targets = getTargets(), i, msgs = [], infoTxt = "", first = true;
        var lyr = doc.layers.add();
        lyr.name = PREVIEW_LAYER;
        var Sp = copyObj(S);
        Sp.specBlock = false;            // keep the spec text out of the preview
        for (i = 0; i < targets.length; i++) {
            var A = abRect(targets[i]);
            var model = computeModel(Sp, A);
            if (model.err) { msgs.push(model.err); continue; }
            try { draw(Sp, model, doc.artboards[targets[i]].name, lyr, lyr); }
            catch (e) { msgs.push("Draw error: " + e); }
            if (first) { infoTxt = model.info.join("\n"); first = false; }
        }
        try { doc.activeLayer = origLayer; } catch (e2) {}
        if (info) {
            if (msgs.length && !infoTxt) info.text = msgs[0];
            else info.text = infoTxt + (msgs.length ? "\n" + msgs[0] : "") +
                             (targets.length > 1 ? "\n(" + targets.length + " artboards)" : "");
        }
        safeRedraw();
    }

    function removeExisting(shapeLayer, guideLayer, abName, A) {
        var i;
        if (shapeLayer) {
            for (i = shapeLayer.groupItems.length - 1; i >= 0; i--) {
                var g = shapeLayer.groupItems[i];
                if (g.name === GROUP_PREFIX + abName) { try { g.remove(); } catch (e) {} }
            }
        }
        if (guideLayer) {
            for (i = guideLayer.pathItems.length - 1; i >= 0; i--) {
                var p = guideLayer.pathItems[i];
                try {
                    if (p.guides) {
                        var b = p.geometricBounds;   // l, t, r, b
                        if (b[0] >= A.l - 1 && b[2] <= A.r + 1 && b[1] <= A.t + 1 && b[3] >= A.b - 1) p.remove();
                    }
                } catch (e2) {}
            }
        }
    }

    function applyGrid() {
        clearPreview();
        var lname2 = (S.layerName && String(S.layerName).length) ? S.layerName : "Grid";
        var targets = getTargets(), i, errs = [];
        var shapeLayer = null, guideLayer = null;
        if (!S.shapes && !S.guides) {
            alert("Nothing to create: switch on 'Shapes on a layer' and/or 'Native Illustrator guides'.");
            return;
        }
        if (S.shapes) { shapeLayer = getLayer(lname2); shapeLayer.locked = false; shapeLayer.visible = true; }
        if (S.guides) { guideLayer = getLayer(lname2 + " Guides"); guideLayer.locked = false; guideLayer.visible = true; }
        for (i = 0; i < targets.length; i++) {
            var ab = doc.artboards[targets[i]];
            var A = abRect(targets[i]);
            var model = computeModel(S, A);
            if (model.err) { errs.push(ab.name + ": " + model.err); continue; }
            if (S.replace) removeExisting(shapeLayer, guideLayer, ab.name, A);
            try { draw(S, model, ab.name, shapeLayer, guideLayer); }
            catch (e) { errs.push(ab.name + ": " + e); }
        }
        try {
            if (shapeLayer) {
                shapeLayer.printable = !S.nonPrint;
                if (S.place === 0) shapeLayer.zOrder(ZOrderMethod.BRINGTOFRONT);
                else shapeLayer.zOrder(ZOrderMethod.SENDTOBACK);
                shapeLayer.locked = S.lock;
            }
            if (guideLayer) {
                if (S.place === 0) guideLayer.zOrder(ZOrderMethod.BRINGTOFRONT);
                else guideLayer.zOrder(ZOrderMethod.SENDTOBACK);
            }
        } catch (e) {}
        try { doc.activeLayer = origLayer; } catch (e3) {}
        safeRedraw();
        if (errs.length) alert("Some artboards were skipped:\n\n" + errs.join("\n"));
    }

    function setArtboardFormat(idx, fi, landscape) {
        try {
            var f = FORMATS[fi];
            var wpt = f.w / 25.4 * 72, hpt = f.h / 25.4 * 72, t;
            if (landscape) { t = wpt; wpt = hpt; hpt = t; }
            var ab = doc.artboards[idx];
            var r = ab.artboardRect;
            ab.artboardRect = [r[0], r[1], r[0] + wpt, r[1] - hpt];
            return true;
        } catch (e) { return false; }
    }

    // --------------------------------------------------------------
    //  18.  UI
    // --------------------------------------------------------------
    var busy = false;
    var unitLabels = [], leadLabels = [];
    var propList = [], propIdx = 0;
    var propText = null;

    var w = new Window("dialog", TITLE);
    w.orientation = "column";
    w.alignChildren = "fill";
    w.spacing = 8;
    w.margins = 14;

    // ---- proposal bar ----
    var pProp = w.add("panel", undefined, "Proposal  -  reasoned from the work and the real artboard");
    pProp.orientation = "column"; pProp.alignChildren = "fill";
    pProp.margins = [10, 16, 10, 10]; pProp.spacing = 6;
    var propRow = pProp.add("group");
    propRow.orientation = "row"; propRow.alignChildren = ["left", "center"]; propRow.spacing = 8;
    propRow.add("statictext", undefined, "I am designing a");
    var ddWork = propRow.add("dropdownlist", undefined, WORKS);
    ddWork.preferredSize.width = 250;
    var btnProp = propRow.add("button", undefined, "Propose a grid");
    btnProp.preferredSize.width = 120;
    var btnNext = propRow.add("button", undefined, "Next proposal");
    btnNext.preferredSize.width = 110;
    propText = pProp.add("statictext", undefined,
        "Choose the kind of work and click Propose a grid. Each proposal sets every field below, with the reasoning shown here. Next proposal cycles the alternatives.",
        { multiline: true });
    propText.preferredSize = [860, 42];

    // ---- tabs ----
    var tabs = w.add("tabbedpanel");
    tabs.alignChildren = "fill";
    tabs.preferredSize = [880, 430];
    var tStruct = tabs.add("tab", undefined, "Structure");
    var tBase   = tabs.add("tab", undefined, "Baseline and fields");
    var tMarg   = tabs.add("tab", undefined, "Margins and format");
    var tStyle  = tabs.add("tab", undefined, "Appearance");
    var tOut    = tabs.add("tab", undefined, "Output");
    var ii;
    var allTabs = [tStruct, tBase, tMarg, tStyle, tOut];
    for (ii = 0; ii < allTabs.length; ii++) {
        allTabs[ii].orientation = "row";
        allTabs[ii].alignChildren = ["fill", "top"];
        allTabs[ii].spacing = 12;
        allTabs[ii].margins = 12;
    }

    function col(parent) {
        var g = parent.add("group");
        g.orientation = "column"; g.alignChildren = "fill"; g.spacing = 8;
        return g;
    }
    function panel(parent, title) {
        var p = parent.add("panel", undefined, title);
        p.orientation = "column"; p.alignChildren = "left";
        p.margins = [10, 16, 10, 10]; p.spacing = 5;
        return p;
    }
    function addField(parent, lab, chars, unitKind) {
        var g = parent.add("group");
        g.orientation = "row"; g.alignChildren = ["left", "center"]; g.spacing = 6;
        var st = g.add("statictext", undefined, lab);
        st.preferredSize.width = 150;
        var et = g.add("edittext", undefined, "");
        et.characters = chars || 7;
        if (unitKind === 1) { var u1 = g.add("statictext", undefined, "mm"); u1.preferredSize.width = 38; unitLabels.push(u1); }
        if (unitKind === 2) { var u2 = g.add("statictext", undefined, "pt"); u2.preferredSize.width = 38; leadLabels.push(u2); }
        if (unitKind === 3) { g.add("statictext", undefined, "lines").preferredSize.width = 38; }
        if (unitKind === 4) { g.add("statictext", undefined, "%").preferredSize.width = 38; }
        if (unitKind === 5) { g.add("statictext", undefined, "deg").preferredSize.width = 38; }
        et.sgsLabel = st;
        return et;
    }
    function addDD(parent, lab, items, width) {
        var g = parent.add("group");
        g.orientation = "row"; g.alignChildren = ["left", "center"]; g.spacing = 6;
        var st = null;
        if (lab) { st = g.add("statictext", undefined, lab); st.preferredSize.width = 150; }
        var dd = g.add("dropdownlist", undefined, items);
        dd.preferredSize.width = width || 250;
        dd.sgsLabel = st;
        return dd;
    }
    function addCheck(parent, lab) { return parent.add("checkbox", undefined, lab); }
    function addColorField(parent, lab) {
        var g = parent.add("group");
        g.orientation = "row"; g.alignChildren = ["left", "center"]; g.spacing = 6;
        var st = g.add("statictext", undefined, lab);
        st.preferredSize.width = 150;
        var et = g.add("edittext", undefined, "FFFFFF");
        et.characters = 8;
        var sw = g.add("group");
        sw.preferredSize = [26, 16];
        var o = { et: et, sw: sw };
        o.paint = function () {
            try {
                var c = hexArr(cleanHex(et.text, "888888"));
                sw.graphics.backgroundColor = sw.graphics.newBrush(sw.graphics.BrushType.SOLID_COLOR, [c[0], c[1], c[2], 1]);
            } catch (e) {}
        };
        et.onChange = function () { o.paint(); onUI(); };
        return o;
    }
    function note(parent, txt, width) {
        var st = parent.add("statictext", undefined, txt, { multiline: true });
        st.preferredSize = [width || 262, 46];
        return st;
    }

    // ==============================================================
    //  TAB 1   STRUCTURE
    // ==============================================================
    var s1 = col(tStruct), s2 = col(tStruct), s3 = col(tStruct);

    var pTarget = panel(s1, "Target");
    var targetItems = ["Active artboard", "All artboards"], ai;
    for (ai = 0; ai < doc.artboards.length; ai++) {
        targetItems.push((ai + 1) + ":  " + doc.artboards[ai].name);
    }
    var ddTarget = addDD(pTarget, "Apply to", targetItems, 230);
    var ddUnit   = addDD(pTarget, "Working units", (function () {
        var a = [], i; for (i = 0; i < UNITS.length; i++) a.push(UNITS[i].n); return a;
    })(), 100);

    var pType = panel(s1, "Grid type");
    var ddType = addDD(pType, "", TYPES, 300);
    note(pType,
        "Modular is the Muller-Brockmann field grid: rows are solved in whole lines of text. Hybrid keeps the columns and lets the baseline run continuously.", 300);

    var pCols = panel(s2, "Columns");
    var eCols     = addField(pCols, "Columns", 5, 0);
    var eColRatio = addField(pCols, "Column ratios", 12, 0);
    var ddGutMode = addDD(pCols, "Gutter", GUTMODES, 250);
    var eColGut   = addField(pCols, "Gutter size", 7, 1);
    note(pCols,
        "Locking the gutter to the leading is the Swiss default: the horizontal and vertical rhythms then share one unit. Column ratios such as 1:2:1 or 3:1 override the column count.", 262);

    var pCell = panel(s2, "Cells, angles, compound");
    var eCell    = addField(pCell, "Cell / edge size", 7, 1);
    var eDot     = addField(pCell, "Node size", 7, 1);
    var eAngle   = addField(pCell, "Raster angle", 6, 5);
    var eRings   = addField(pCell, "Radial rings", 5, 0);
    var eSpokes  = addField(pCell, "Radial spokes", 5, 0);
    var eCmpA    = addField(pCell, "Compound columns A", 5, 0);
    var eCmpB    = addField(pCell, "Compound columns B", 5, 0);

    var pLay = panel(s3, "Placeholder layout  (modular grid only)");
    var layNames = []; (function () { var i; for (i = 0; i < LAYOUTS.length; i++) layNames.push(LAYOUTS[i].n); })();
    var ddLayout = addDD(pLay, "", layNames, 280);
    note(pLay,
        "Draws labelled image, title, text and label frames snapped to the fields. Defined on a 12 x 8 field and rescaled to whatever column and row count you are using.", 280);

    var pInfo = panel(s3, "Computed");
    var cbPreview = addCheck(pInfo, "Live preview on the artboard");
    info = pInfo.add("statictext", undefined, "", { multiline: true });
    info.preferredSize = [290, 150];

    // ==============================================================
    //  TAB 2   BASELINE AND FIELDS
    // ==============================================================
    var b1 = col(tBase), b2 = col(tBase), b3 = col(tBase);

    var pB = panel(b1, "Baseline grid");
    var cbBase    = addCheck(pB, "Show the baseline grid");
    var eTypeSize = addField(pB, "Type size", 6, 2);
    var eLead     = addField(pB, "Leading", 6, 2);
    var ddLeadUnit = addDD(pB, "Leading units", (function () {
        var a = [], i; for (i = 0; i < UNITS.length; i++) a.push(UNITS[i].n); return a;
    })(), 100);
    var ddLeadMode = addDD(pB, "Fitting", LEADMODES, 250);
    var eOffset   = addField(pB, "First baseline offset", 6, 1);
    var cbHalf    = addCheck(pB, "Show half-leading lines");
    note(pB,
        "The type area height is resolved into a whole number of lines so the last baseline lands exactly on the foot margin. Adjusting the leading to fit is the usual choice; keeping the leading and trimming the area is the alternative.", 262);

    var pF = panel(b2, "Field arithmetic");
    var ddRowMode = addDD(pF, "Row mode", ROWMODES, 250);
    var eLinesPF  = addField(pF, "Lines per field", 5, 3);
    var eGutLines = addField(pF, "Field gutter", 5, 3);
    var eRows     = addField(pF, "Rows", 5, 0);
    var ddFields  = addDD(pF, "Field canon", FIELDCOUNTS, 200);
    var eRowAspect = addField(pF, "Module ratio w:h", 8, 0);
    var eRowH     = addField(pF, "Row height", 7, 1);
    var eRowRatios = addField(pF, "Row ratios", 12, 0);
    var ddRowAlign = addDD(pF, "Spare lines", ALIGNS, 230);

    var pFnote = panel(b3, "The arithmetic");
    note(pFnote,
        "N = r x L + (r - 1) x G\n\n" +
        "N   lines in the type area\n" +
        "r   number of rows (fields down the page)\n" +
        "L   lines per field\n" +
        "G   gutter between fields, in lines\n\n" +
        "Muller-Brockmann: the fields correspond in depth to a specific number of lines of text, the width of the fields is identical with the width of the columns, and the vertical distance between the fields is one, two or more lines of text.\n\n" +
        "Set the lines per field and the script solves the row count; set the row count and it solves the lines per field; or choose one of the published field canons (8, 20 and 32 fields are the ones Muller-Brockmann documents). Any lines that do not divide evenly are reported as spare and placed according to the Spare lines setting.", 290);
    pFnote.children[0].preferredSize = [290, 330];

    // ==============================================================
    //  TAB 3   MARGINS AND FORMAT
    // ==============================================================
    var m1 = col(tMarg), m2 = col(tMarg), m3 = col(tMarg);

    var pM = panel(m1, "Margin canon");
    var ddCanon = addDD(pM, "", CANONS, 300);
    var eT = addField(pM, "Head / top", 7, 1);
    var eB = addField(pM, "Foot / bottom", 7, 1);
    var eL = addField(pM, "Inside / left", 7, 1);
    var eR = addField(pM, "Outside / right", 7, 1);
    var cbLinkM  = addCheck(pM, "Link all four margins");
    var cbMirror = addCheck(pM, "Mirror inside / outside  (verso page)");

    var pMP = panel(m2, "Canon parameters");
    var ddMRatio  = addDD(pMP, "Margin ratio", MRATIOS, 230);
    var eMRatioC  = addField(pMP, "Custom ratio i:t:o:b", 12, 0);
    var eCoverage = addField(pMP, "Type area coverage", 6, 4);
    var eTopLines = addField(pMP, "Head in lines", 5, 3);
    var eBotLines = addField(pMP, "Foot in lines", 5, 3);
    var eSideU    = addField(pMP, "Sides", 7, 1);
    note(pMP,
        "Van de Graaf and Rosarivo are computed geometrically, so they hold for any page proportion: inside one ninth of the width, head one ninth of the height, outside two ninths, foot two ninths.\n\n" +
        "A four-term margin ratio can only hold exactly on one page proportion, which is why Tschichold based his figures on a 2:3 page. The named Tschichold canons therefore normalise each axis against its own pair, so they hold anywhere. True margin ratio keeps the literal four-term ratio instead, scaled to the coverage, and reproduces the canonical numbers on a 2:3 page.\n\n" +
        "The proportional canon keeps the type area in the page proportion, covering the share you set, and splits the leftover by the ratio.", 262);
    pMP.children[pMP.children.length - 1].preferredSize = [262, 190];

    var pFmt = panel(m3, "Format");
    var fmtNames = []; (function () {
        var i; for (i = 0; i < FORMATS.length; i++) fmtNames.push(FORMATS[i].g + "  -  " + FORMATS[i].n);
    })();
    var ddFmt = addDD(pFmt, "", fmtNames, 280);
    var fmtRow = pFmt.add("group");
    fmtRow.orientation = "row"; fmtRow.spacing = 8;
    var btnFmtP = fmtRow.add("button", undefined, "Set artboard portrait");
    var btnFmtL = fmtRow.add("button", undefined, "Set artboard landscape");
    note(pFmt,
        "Optional. The grid works on whatever the artboard already is; this only resizes the artboard to a standard format first. The recognised format of the current artboard is shown in the Computed panel.", 280);

    var pBleed = panel(m3, "Page marks");
    var cbBleedOn = addCheck(pBleed, "Draw the bleed box");
    var eBleed    = addField(pBleed, "Bleed", 6, 1);
    var cbTrimOn  = addCheck(pBleed, "Draw the trim box");
    var cbSafeOn  = addCheck(pBleed, "Draw a safe area");
    var eSafeIn   = addField(pBleed, "Safe inset", 6, 4);

    // ==============================================================
    //  TAB 4   APPEARANCE
    // ==============================================================
    var a1 = col(tStyle), a2 = col(tStyle), a3 = col(tStyle);

    var pSch = panel(a1, "Colour scheme");
    var schNames = []; (function () { var i; for (i = 0; i < SCHEMES.length; i++) schNames.push(SCHEMES[i].n); })();
    var ddScheme = addDD(pSch, "", schNames, 250);
    var cFill   = addColorField(pSch, "Field fill");
    var cLine   = addColorField(pSch, "Lines and outlines");
    var cBase   = addColorField(pSch, "Baseline");
    var cMargin = addColorField(pSch, "Margins and marks");

    var pW = panel(a2, "Weights");
    var eFillOp  = addField(pW, "Field fill opacity", 5, 4);
    var eStrokeW = addField(pW, "Line weight", 5, 2);
    var eBaseW   = addField(pW, "Baseline weight", 5, 2);
    var cbDashed = addCheck(pW, "Dash the type area box");
    note(pW,
        "Keep the baseline lighter than the field outlines so the two systems stay legible on top of each other. 0.25 pt against 0.5 pt works on screen and in print.", 262);

    var pDraw = panel(a3, "What to draw");
    var cbFills     = addCheck(pDraw, "Fill the fields / columns");
    var cbOutline   = addCheck(pDraw, "Outline the fields / columns");
    var cbMarginBox = addCheck(pDraw, "Draw the type area box");
    var cbCenter    = addCheck(pDraw, "Draw the artboard centre cross");
    var cbDiag      = addCheck(pDraw, "Draw the page diagonals");
    var cbExtend    = addCheck(pDraw, "Extend the lines to the artboard edge");
    var cbNumbers   = addCheck(pDraw, "Number the fields");
    var cbLetters   = addCheck(pDraw, "Letter the columns, number the rows");
    var cbSpec      = addCheck(pDraw, "Write the specification on the artboard");

    // ==============================================================
    //  TAB 5   OUTPUT
    // ==============================================================
    var o1 = col(tOut), o2 = col(tOut), o3 = col(tOut);

    var pO = panel(o1, "Where it goes");
    var cbShapes = addCheck(pO, "Shapes on a layer");
    var cbGuides = addCheck(pO, "Native Illustrator guides");
    var eLayer   = addField(pO, "Layer name", 18, 0);
    var ddPlace  = addDD(pO, "Layer position", ["Top of the stack", "Bottom, behind the artwork"], 220);
    var cbReplace  = addCheck(pO, "Replace an existing grid on that artboard");
    var cbLock     = addCheck(pO, "Lock the grid layer");
    var cbNonPrint = addCheck(pO, "Make the layer non-printing");

    var pOn = panel(o2, "Notes");
    note(pOn,
        "Shapes are grouped per artboard and named, so a grid can be replaced without touching the artwork. Native guides are produced from the same geometry, de-duplicated, and can be toggled with Illustrator's own guide controls.\n\n" +
        "A non-printing locked layer at the top of the stack is the usual working setting. Put it at the bottom instead if you want to see the grid through transparent artwork.\n\n" +
        "Settings are remembered between runs.", 262);
    pOn.children[0].preferredSize = [262, 210];

    var pOn2 = panel(o3, "Reading");
    note(pOn2,
        "Josef Muller-Brockmann, Grid Systems in Graphic Design, Niggli 1981. The 8, 20 and 32 field canons and the line-based field construction.\n\n" +
        "Karl Gerstner, Designing Programmes, 1964. The grid as a programme rather than a template.\n\n" +
        "Jan Tschichold, The Form of the Book. The golden canon and the 1:1:2:3 manuscript framework.\n\n" +
        "J. A. van de Graaf, Nieuwe berekening voor de vormgeving, 1946. The ninths construction.\n\n" +
        "Emil Ruder, Typographie. The rhythm argument for the baseline.", 268);
    pOn2.children[0].preferredSize = [268, 260];

    // ---- buttons ----
    var btns = w.add("group");
    btns.orientation = "row"; btns.alignment = "right"; btns.spacing = 8;
    var btnReset  = btns.add("button", undefined, "Reset");
    var btnCancel = btns.add("button", undefined, "Cancel", { name: "cancel" });
    var btnApply  = btns.add("button", undefined, "Apply grid", { name: "ok" });
    btnApply.preferredSize.width = 120;

    // length fields that must convert when the working unit changes
    var lengthFields = [eColGut, eCell, eDot, eOffset, eRowH, eT, eR, eB, eL, eSideU];
    var leadFields   = [eTypeSize, eLead];

    // --------------------------------------------------------------
    //  19.  UI SYNC
    // --------------------------------------------------------------
    function syncUI() {
        busy = true;
        ddTarget.selection = (S.target < targetItems.length) ? S.target : 0;
        ddUnit.selection   = S.unit;
        ddType.selection   = S.type;
        ddWork.selection   = S.work;
        ddLayout.selection = S.layout;

        eCols.text     = fmt(S.cols);
        eColRatio.text = S.colRatio;
        ddGutMode.selection = S.gutMode;
        eColGut.text   = fmt(S.colGut);

        eCell.text   = fmt(S.cell);
        eDot.text    = fmt(S.dot);
        eAngle.text  = fmt(S.angle);
        eRings.text  = fmt(S.radRings);
        eSpokes.text = fmt(S.radSpokes);
        eCmpA.text   = fmt(S.cmpA);
        eCmpB.text   = fmt(S.cmpB);

        cbBase.value     = S.baseOn;
        eTypeSize.text   = fmt(S.typeSize);
        eLead.text       = fmt(S.lead);
        ddLeadUnit.selection = S.leadUnit;
        ddLeadMode.selection = S.leadMode;
        eOffset.text     = fmt(S.offset);
        cbHalf.value     = S.baseHalf;

        ddRowMode.selection = S.rowMode;
        eLinesPF.text   = fmt(S.linesPerField);
        eGutLines.text  = fmt(S.gutLines);
        eRows.text      = fmt(S.rows);
        ddFields.selection = S.fieldPick;
        eRowAspect.text = S.rowAspect;
        eRowH.text      = fmt(S.rowH);
        eRowRatios.text = S.rowRatios;
        ddRowAlign.selection = S.rowAlign;

        ddCanon.selection = S.canon;
        eT.text = fmt(S.mT); eR.text = fmt(S.mR); eB.text = fmt(S.mB); eL.text = fmt(S.mL);
        cbLinkM.value  = S.linkM;
        cbMirror.value = S.mirror;
        ddMRatio.selection = S.mRatio;
        eMRatioC.text  = S.mRatioCustom;
        eCoverage.text = fmt(S.coverage);
        eTopLines.text = fmt(S.mTopLines);
        eBotLines.text = fmt(S.mBotLines);
        eSideU.text    = fmt(S.mSideU);

        ddFmt.selection = S.fmtPick;
        cbBleedOn.value = S.bleedOn;
        eBleed.text     = fmt(S.bleed);
        cbTrimOn.value  = S.trimOn;
        cbSafeOn.value  = S.safeOn;
        eSafeIn.text    = fmt(S.safeIn);

        ddScheme.selection = S.scheme;
        cFill.et.text = S.cFill; cLine.et.text = S.cLine;
        cBase.et.text = S.cBase; cMargin.et.text = S.cMargin;
        cFill.paint(); cLine.paint(); cBase.paint(); cMargin.paint();
        eFillOp.text  = fmt(S.fillOp);
        eStrokeW.text = fmt(S.strokeW);
        eBaseW.text   = fmt(S.baseW);
        cbDashed.value = S.dashed;

        cbFills.value = S.fills; cbOutline.value = S.outline;
        cbMarginBox.value = S.marginBox; cbCenter.value = S.center;
        cbDiag.value = S.diagonals; cbExtend.value = S.extend;
        cbNumbers.value = S.numbers; cbLetters.value = S.letters;
        cbSpec.value = S.specBlock;

        cbShapes.value = S.shapes; cbGuides.value = S.guides;
        eLayer.text = S.layerName; ddPlace.selection = S.place;
        cbReplace.value = S.replace; cbLock.value = S.lock; cbNonPrint.value = S.nonPrint;
        cbPreview.value = S.preview;

        var i;
        for (i = 0; i < unitLabels.length; i++) unitLabels[i].text = UNITS[S.unit].n;
        for (i = 0; i < leadLabels.length; i++) leadLabels[i].text = UNITS[S.leadUnit].n;
        busy = false;
    }

    function readUI() {
        S.target = ddTarget.selection ? ddTarget.selection.index : 0;
        S.unit   = ddUnit.selection ? ddUnit.selection.index : S.unit;
        S.type   = ddType.selection ? ddType.selection.index : 0;
        S.work   = ddWork.selection ? ddWork.selection.index : 0;
        S.layout = ddLayout.selection ? ddLayout.selection.index : 0;

        S.cols     = clamp(Math.round(num(eCols, S.cols)), 1, 120);
        S.colRatio = eColRatio.text;
        S.gutMode  = ddGutMode.selection ? ddGutMode.selection.index : 0;
        S.colGut   = Math.max(0, num(eColGut, S.colGut));

        S.cell      = Math.max(0.01, num(eCell, S.cell));
        S.dot       = Math.max(0.01, num(eDot, S.dot));
        S.angle     = num(eAngle, S.angle);
        S.radRings  = clamp(Math.round(num(eRings, S.radRings)), 1, 200);
        S.radSpokes = clamp(Math.round(num(eSpokes, S.radSpokes)), 2, 360);
        S.cmpA      = clamp(Math.round(num(eCmpA, S.cmpA)), 1, 60);
        S.cmpB      = clamp(Math.round(num(eCmpB, S.cmpB)), 1, 60);

        if (!forcedBase()) S.baseOn = cbBase.value;
        S.typeSize = Math.max(0.5, num(eTypeSize, S.typeSize));
        S.lead     = Math.max(0.05, num(eLead, S.lead));
        S.leadUnit = ddLeadUnit.selection ? ddLeadUnit.selection.index : S.leadUnit;
        S.leadMode = ddLeadMode.selection ? ddLeadMode.selection.index : 0;
        S.offset   = Math.max(0, num(eOffset, S.offset));
        S.baseHalf = cbHalf.value;

        S.rowMode       = ddRowMode.selection ? ddRowMode.selection.index : 0;
        S.linesPerField = clamp(Math.round(num(eLinesPF, S.linesPerField)), 1, 400);
        S.gutLines      = clamp(Math.round(num(eGutLines, S.gutLines)), 0, 40);
        S.rows          = clamp(Math.round(num(eRows, S.rows)), 1, 200);
        S.fieldPick     = ddFields.selection ? ddFields.selection.index : 0;
        S.rowAspect     = eRowAspect.text;
        S.rowH          = Math.max(0.01, num(eRowH, S.rowH));
        S.rowRatios     = eRowRatios.text;
        S.rowAlign      = ddRowAlign.selection ? ddRowAlign.selection.index : 0;

        S.canon  = ddCanon.selection ? ddCanon.selection.index : 0;
        S.mT = Math.max(0, num(eT, S.mT)); S.mR = Math.max(0, num(eR, S.mR));
        S.mB = Math.max(0, num(eB, S.mB)); S.mL = Math.max(0, num(eL, S.mL));
        S.linkM  = cbLinkM.value;
        S.mirror = cbMirror.value;
        S.mRatio = ddMRatio.selection ? ddMRatio.selection.index : 0;
        S.mRatioCustom = eMRatioC.text;
        S.coverage  = clamp(num(eCoverage, S.coverage), 5, 99);
        S.mTopLines = clamp(Math.round(num(eTopLines, S.mTopLines)), 0, 400);
        S.mBotLines = clamp(Math.round(num(eBotLines, S.mBotLines)), 0, 400);
        S.mSideU    = Math.max(0, num(eSideU, S.mSideU));

        S.fmtPick = ddFmt.selection ? ddFmt.selection.index : 0;
        S.bleedOn = cbBleedOn.value;
        S.bleed   = Math.max(0, num(eBleed, S.bleed));
        S.trimOn  = cbTrimOn.value;
        S.safeOn  = cbSafeOn.value;
        S.safeIn  = clamp(num(eSafeIn, S.safeIn), 0, 45);

        S.scheme  = ddScheme.selection ? ddScheme.selection.index : 0;
        S.cFill   = cleanHex(cFill.et.text, S.cFill);
        S.cLine   = cleanHex(cLine.et.text, S.cLine);
        S.cBase   = cleanHex(cBase.et.text, S.cBase);
        S.cMargin = cleanHex(cMargin.et.text, S.cMargin);
        S.fillOp  = clamp(num(eFillOp, S.fillOp), 0, 100);
        S.strokeW = Math.max(0.01, num(eStrokeW, S.strokeW));
        S.baseW   = Math.max(0.01, num(eBaseW, S.baseW));
        S.dashed  = cbDashed.value;

        S.fills = cbFills.value; S.outline = cbOutline.value;
        S.marginBox = cbMarginBox.value; S.center = cbCenter.value;
        S.diagonals = cbDiag.value; S.extend = cbExtend.value;
        S.numbers = cbNumbers.value; S.letters = cbLetters.value;
        S.specBlock = cbSpec.value;

        S.shapes = cbShapes.value; S.guides = cbGuides.value;
        S.layerName = eLayer.text;
        S.place = ddPlace.selection ? ddPlace.selection.index : 0;
        S.replace = cbReplace.value; S.lock = cbLock.value; S.nonPrint = cbNonPrint.value;
        S.preview = cbPreview.value;
    }

    function forcedBase() { return (S.type === T.BASE || S.type === T.HYB); }

    function setEn(ctl, on) {
        try {
            ctl.enabled = on;
            if (ctl.sgsLabel) ctl.sgsLabel.enabled = on;
        } catch (e) {}
    }

    function updateEnabled() {
        var ty = S.type, rm = S.rowMode;
        var colT  = (ty === T.MOD || ty === T.COL || ty === T.HYB);
        var rectT = (colT || ty === T.MAN || ty === T.CMP);
        var isMod = (ty === T.MOD);
        var baseOK = (ty === T.MOD || ty === T.COL || ty === T.MAN || ty === T.HYB || ty === T.BASE);
        var wantBase = forcedBase() || (S.baseOn && baseOK);
        var cellT = (ty === T.SQ || ty === T.DOT || ty === T.ISO || ty === T.ANG);

        setEn(eCols, colT || ty === T.CMP);
        setEn(eColRatio, colT);
        setEn(ddGutMode, colT || isMod || ty === T.CMP);
        setEn(eColGut, (colT || ty === T.CMP) && S.gutMode === 3);

        setEn(eCell, cellT || ty === T.SQ);
        setEn(eDot, ty === T.DOT || ty === T.THIRDS || ty === T.GOLD);
        setEn(eAngle, ty === T.ANG);
        setEn(eRings, ty === T.RAD);
        setEn(eSpokes, ty === T.RAD);
        setEn(eCmpA, ty === T.CMP);
        setEn(eCmpB, ty === T.CMP);

        cbBase.enabled = (baseOK && !forcedBase());
        busy = true; cbBase.value = forcedBase() ? true : S.baseOn; busy = false;
        setEn(eTypeSize, wantBase);
        setEn(eLead, wantBase);
        setEn(ddLeadUnit, wantBase);
        setEn(ddLeadMode, wantBase);
        setEn(eOffset, wantBase);
        cbHalf.enabled = wantBase;

        setEn(ddRowMode, isMod);
        var lineModes = (rm === RM.LINES || rm === RM.ROWS || rm === RM.FIELDS);
        setEn(eLinesPF,  isMod && rm === RM.LINES && wantBase);
        setEn(eGutLines, isMod && lineModes && wantBase);
        setEn(eRows,     isMod && (rm === RM.ROWS || rm === RM.EQUAL || (!wantBase && lineModes)));
        setEn(ddFields,  isMod && rm === RM.FIELDS);
        setEn(eRowAspect, isMod && rm === RM.ASPECT);
        setEn(eRowH,      isMod && rm === RM.FIXED);
        setEn(eRowRatios, isMod && rm === RM.RATIOS);
        setEn(ddRowAlign, isMod);

        var cst = (S.canon === C_CUSTOM);
        setEn(eT, cst); setEn(eR, cst); setEn(eB, cst); setEn(eL, cst);
        cbLinkM.enabled = cst;
        var ratioCanon = (S.canon === C_PROP || S.canon === C_TRUE);
        setEn(ddMRatio,  ratioCanon);
        setEn(eMRatioC,  ratioCanon && S.mRatio === MRATIOS.length - 1);
        setEn(eCoverage, ratioCanon);
        setEn(eTopLines, S.canon === C_LINES);
        setEn(eBotLines, S.canon === C_LINES);
        setEn(eSideU,    S.canon === C_LINES);

        setEn(eBleed, S.bleedOn);
        setEn(eSafeIn, S.safeOn);

        var custom = (S.scheme === SCHEMES.length - 1);
        cFill.et.enabled = custom; cLine.et.enabled = custom;
        cBase.et.enabled = custom; cMargin.et.enabled = custom;

        cbFills.enabled = rectT; cbOutline.enabled = rectT;
        setEn(ddLayout, isMod);
        setEn(eFillOp, rectT && S.fills);
        cbNumbers.enabled = isMod;
        cbLetters.enabled = colT;
    }

    function updateMarginFields() {
        if (S.canon !== C_CUSTOM) {
            var A = abRect(getTargets()[0]);
            var m = computeMargins(S, A, true);
            var u = uf();
            busy = true;
            eT.text = fmt(m.t / u); eR.text = fmt(m.r / u);
            eB.text = fmt(m.b / u); eL.text = fmt(m.l / u);
            busy = false;
        }
    }
    function updateGutField() {
        if (S.gutMode !== 3) {
            busy = true;
            eColGut.text = fmt(colGutPt(S) / uf());
            busy = false;
        }
    }
    function applyScheme() {
        var sc = SCHEMES[S.scheme];
        if (!sc || sc.fill === undefined) return;
        S.cFill = sc.fill; S.cLine = sc.line; S.cBase = sc.base; S.cMargin = sc.marg;
        S.fillOp = sc.fo;
    }

    function refresh() {
        updateMarginFields();
        updateGutField();
        updateEnabled();
        runPreview();
    }
    function onUI() {
        if (busy) return;
        readUI();
        refresh();
    }

    // --------------------------------------------------------------
    //  20.  EVENTS
    // --------------------------------------------------------------
    function runProposal(next) {
        readUI();
        var A = abRect(getTargets()[0]);
        if (!propList.length || !next) {
            propList = proposalsFor(S.work, A);
            propIdx = 0;
        } else {
            propIdx = (propIdx + 1) % propList.length;
        }
        if (!propList.length) return;
        applyProposal(propList[propIdx]);
        applyScheme();
        syncUI();
        refresh();
        showProposal(A);
    }
    function showProposal(A) {
        var o = propList[propIdx];
        var ori = (A.w / A.h) < 0.95 ? "portrait" : ((A.w / A.h) > 1.05 ? "landscape" : "square");
        propText.text = sizeName(A) + ", " + ori + "   |   " + WORKS[S.work] +
                        "   |   proposal " + (propIdx + 1) + " of " + propList.length +
                        "\n" + o.title + "  -  " + o.why;
    }

    btnProp.onClick = function () { runProposal(false); };
    btnNext.onClick = function () { runProposal(propList.length > 0); };
    ddWork.onChange = function () { if (busy) return; propList = []; propIdx = 0; onUI(); };

    ddTarget.onChange   = function () { propList = []; onUI(); };
    ddType.onChange     = onUI;
    ddLayout.onChange   = onUI;
    ddGutMode.onChange  = onUI;
    ddRowMode.onChange  = onUI;
    ddFields.onChange   = onUI;
    ddRowAlign.onChange = onUI;
    ddLeadMode.onChange = onUI;
    ddMRatio.onChange   = onUI;
    ddPlace.onChange    = onUI;
    ddCanon.onChange    = onUI;
    ddScheme.onChange   = function () {
        if (busy) return;
        readUI();
        applyScheme();
        syncUI();
        refresh();
    };

    var checks = [cbBase, cbHalf, cbLinkM, cbMirror, cbBleedOn, cbTrimOn, cbSafeOn,
                  cbDashed, cbFills, cbOutline, cbMarginBox, cbCenter, cbDiag, cbExtend,
                  cbNumbers, cbLetters, cbSpec, cbShapes, cbGuides, cbReplace, cbLock,
                  cbNonPrint, cbPreview];
    (function () { var i; for (i = 0; i < checks.length; i++) checks[i].onClick = onUI; })();

    var plainFields = [eCols, eColRatio, eColGut, eCell, eDot, eAngle, eRings, eSpokes,
                       eCmpA, eCmpB, eTypeSize, eLead, eOffset, eLinesPF, eGutLines, eRows,
                       eRowAspect, eRowH, eRowRatios, eMRatioC, eCoverage, eTopLines,
                       eBotLines, eSideU, eBleed, eSafeIn, eFillOp, eStrokeW, eBaseW, eLayer];
    (function () { var i; for (i = 0; i < plainFields.length; i++) plainFields[i].onChange = onUI; })();

    function marginEdited(src) {
        if (busy) return;
        busy = true;
        if (cbLinkM.value) { var t = src.text; eT.text = t; eR.text = t; eB.text = t; eL.text = t; }
        ddCanon.selection = C_CUSTOM;
        busy = false;
        onUI();
    }
    eT.onChange = function () { marginEdited(eT); };
    eR.onChange = function () { marginEdited(eR); };
    eB.onChange = function () { marginEdited(eB); };
    eL.onChange = function () { marginEdited(eL); };
    cbLinkM.onClick = function () {
        if (busy) return;
        if (cbLinkM.value) {
            busy = true;
            var t = eT.text; eR.text = t; eB.text = t; eL.text = t;
            ddCanon.selection = C_CUSTOM;
            busy = false;
        }
        onUI();
    };

    // unit conversion
    ddUnit.onChange = function () {
        if (busy || !ddUnit.selection) return;
        var oldF = UNITS[S.unit].f, newIdx = ddUnit.selection.index, newF = UNITS[newIdx].f, i;
        busy = true;
        for (i = 0; i < lengthFields.length; i++) {
            lengthFields[i].text = fmt(num(lengthFields[i], 0) * oldF / newF);
        }
        for (i = 0; i < unitLabels.length; i++) unitLabels[i].text = UNITS[newIdx].n;
        busy = false;
        S.unit = newIdx;
        onUI();
    };
    ddLeadUnit.onChange = function () {
        if (busy || !ddLeadUnit.selection) return;
        var oldF = UNITS[S.leadUnit].f, newIdx = ddLeadUnit.selection.index, newF = UNITS[newIdx].f, i;
        busy = true;
        for (i = 0; i < leadFields.length; i++) {
            leadFields[i].text = fmt(num(leadFields[i], 0) * oldF / newF);
        }
        for (i = 0; i < leadLabels.length; i++) leadLabels[i].text = UNITS[newIdx].n;
        busy = false;
        S.leadUnit = newIdx;
        onUI();
    };

    btnFmtP.onClick = function () {
        readUI();
        var tg = getTargets();
        if (setArtboardFormat(tg[0], S.fmtPick, false)) { propList = []; refresh(); }
    };
    btnFmtL.onClick = function () {
        readUI();
        var tg = getTargets();
        if (setArtboardFormat(tg[0], S.fmtPick, true)) { propList = []; refresh(); }
    };

    btnReset.onClick = function () {
        var keepT = S.target;
        S = loadDefaults();
        S.target = keepT;
        propList = [];
        syncUI();
        refresh();
    };
    function loadDefaults() { return copyObj(DEF); }

    btnCancel.onClick = function () { w.close(0); };
    btnApply.onClick  = function () { readUI(); w.close(1); };

    w.onShow = function () { refresh(); };

    // --------------------------------------------------------------
    //  21.  RUN
    // --------------------------------------------------------------
    try {
        syncUI();
        var result = w.show();
        clearPreview();
        try { doc.activeLayer = origLayer; } catch (e5) {}
        if (result === 1) {
            saveSettings();
            applyGrid();
        } else {
            safeRedraw();
        }
    } finally {
        try { if (prevCoord !== null) app.coordinateSystem = prevCoord; } catch (e6) {}
    }
})();
