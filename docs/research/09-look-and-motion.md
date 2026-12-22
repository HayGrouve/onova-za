# 09 Look and motion: getting out of the template

Date: 2026-12-22. Method: opened the sources and sites, parsed the GSUB of all 296 Google Fonts families that list Cyrillic, rendered 20, and mocked the three directions with our real screenshots. Contrast is WCAG 2.x, computed.

## 1. Tells to avoid

Banning the first set of clichés produced a second set [1][2].

| Wave | Tells | Do we have it now? |
|---|---|---|
| 1, default | Purple gradient, centred hero, three equal cards, one radius and one soft shadow everywhere, cards in cards, pill badges, fade-up on every section [1][3] | **Yes**: equal cards with a well inside, one radius family, pills, a status dot on every card |
| 2, "tasteful" | Cream near `#F4F1EA` with a high-contrast serif and terracotta near `#D97757`; near-black with one acid or vermilion accent; hairline broadsheet with zero radius [1] | No, but these are the traps next door |
| Chrome | Tracked eyebrow labels, mono for small text, 01/02/03 on things that are not a sequence, an arrow on every link [1] | Partly: "онова за" above each noun, mono domains, an arrow on "Отвори" |
| Status theatre | A badge that is always "fine" [2] | **Yes**: "На живо" on 9 of 10 projects |
| Motion | Cursor glow, blinking dots, bouncing buttons, repeated scroll reveals [3] | Cursor glow in the drawer |

Test: if it would fit any other developer's site unchanged, it is not ours.

## 2. Sites with a point of view, and the mechanism

| Site | What makes it stick |
|---|---|
| teenage.engineering | December calendar: every door is a white embossed object in one grey material. Shape identifies, colour is withheld |
| play.date | One flat yellow field is both the page and the product's body; the device comes apart into layers beside the text |
| rauno.me | The page is a horizontal strip of posters with a ruler-like minimap; type is cropped by the frame |
| mschf.com | The whole portfolio is one numbered list in huge type. It ends in rows of question marks |
| robinrendle.com | The site is a file browser: folders left, photos right |
| 100r.co | Navigation is six drawn characters, not words in a bar |
| constraint.systems | 38 small tools in one gapless grid, each shown by its own output |
| goodenough.us | A small-app studio as one indented poem with links inside |
| poolsuite.net | A fake desktop with windows and a dock, on flat pink |
| wattenberger.com | The name in fat, tightly stacked letters is the hero; a badge is stuck beside it |

Pattern: each commits to **one** governing object and lets it replace the card grid.

## 3. Bulgarian and object-world references

| Reference | Verdict |
|---|---|
| **Matchbox labels, 1970s** [4]. Of 18 viewed, most use one or two inks and a silhouette (bottle, key, cyclist) knocked out of a flat field. The sports series is one system with a new ink per label. Several have squarish rounded letters | **Use.** |
| **Shadow board** (табло с контури): an outline painted where each tool lives, so an empty outline shows what is missing [5] | **Use.** It is the idiom as an object: the shape is known, the name is not |
| Kanchev marks [6]: solid one-colour marks, filed by form and by industry | Use the rigour (one mass, no thin lines), not the marks |
| Drawer of odds and ends | Already ours as an interaction; no wood texture |
| Instruction leaflets | Project pages only, where steps are real steps |
| Stamped tickets | Avoid: our bill app already owns the torn receipt |
| Sign painting | Letter width fitted to the board translates, brush texture does not. No good Bulgarian source found |
| Pegboard holes, hooks, wood grain, aged paper | Kitsch. Flat paint only |

## 4. Typefaces with real Bulgarian forms

GSUB alone misleads: Dela Gothic One and Pliant swap glyph IDs under BGR yet look the same as Russian at display size. All fonts below were checked in both GSUB and render, and are OFL per their google/fonts metadata. Sizes are Cyrillic plus Latin woff2.

| Font | Character | Size |
|---|---|---|
| **Science Gothic** (co-designed by Vassil Kateliev, Varna [7]) | Square, heavy, close to the matchbox lettering. Width axis 50 to 200 | 55 KB (width axis, weight 800); 23 KB static |
| Moderustic | Sturdy, slightly odd grotesque | 42 KB variable |
| Akt | Compact, neutral, very black at 900 | 42 KB variable |
| Commissioner, FLAR and VOLM at 100 | Flared, almost sign-painted | 47 KB, one style |
| Geologica, SHRP 100 | Sharp cuts in round letters | 23 KB static, without the SHRP axis |

Also real, less suited: Finlandica Headline, Tektur, Oi, Playfair, Bona Nova, Shantell Sans.

**Key finding:** Science Gothic lets phrases of different length fill one blank at one height. Measured at 72px in a 460px blank: кафето 144%, кухнята 130%, сметката 88%, приказките 61%. "Кейк попсовете" and "детската градина" overflow even at 50% and need two lines or a smaller size.

All need `lang="bg"`. OG images need Sofia Sans or outlined paths, because Satori reportedly ignores `locl` (see 03).

## 5. Motion

| Technique | Chrome / Firefox / Safari [8] | Cost and use |
|---|---|---|
| Same-document View Transitions | 111 / 144 / 18 | Snapshot based. Already wired via `<ViewTransition>` |
| Scroll-driven animations | 115 / 159 / 26, Baseline since 2026-10-27 | Cheap with transform and opacity; gate with `@supports` |
| `linear()` springs | 113 / 112 / 17.2 | Free. The same spring everywhere |
| `@property` | 85 / 128 / 16.4 | Lets one ink colour interpolate; repaints, so short and rare |
| Font width animation | 60 / 9 / 11 (`font-stretch`) | Relayout each frame: 16.7ms median, 33ms p95 for one word (headless desktop). Never on scroll |
| SVG `d` in CSS | 52 / 97 / none | Avoid. Move whole shapes instead |

**Deserves motion:** a project leaving for its page and coming back, the blank being filled, opening the drawer, pressing a control. **Does not:** section reveals, status, header, footer, legal, Акаунт, text, anything looping, including the self-advancing hero.

Reduced motion: final state at once; colour may keep a short fade.

## 6. Three directions

### A. Табло (shadow board), not typographic

*"The name is missing. The shape is not."*

- **Palette:** one painted board; silhouettes are the same paint, darker. Project hues appear only inside screenshots and drawer icons.
  - Light: board `#62B27A`, silhouette `#4C9A64`, ink `#0F1A13` (6.9 on board, 5.2 on silhouette), reading plate `#F7FAF7` (ink 17.0, muted `#3F5A49` 7.2).
  - Dark: board `#123323`, silhouette `#1D4B34`, ink `#EAF5EC` (12.3 and 8.9), plate `#0B2016` (15.2), muted `#A3BFAD` (7.0 on board).
  - White on the light board is 2.6: never text. Silhouette on board is about 1.35, so the noun always sits beside it.
- **Type:** Science Gothic 800 for nouns and headings, Sofia Sans for everything else.
- **Shape language:** the silhouette of the noun (pot, cup, tent, receipt, armchair) replaces the card. No boxes, borders or wells. Buttons are solid ink with small corners; long text sits on one full-width plate.
- **Homepage:** headline top left, the bill's silhouette top right, then all ten hung at different sizes across one continuous board. Client work gets its own part. Phone: one per row, alternating sides.
- **Screenshots:** the real screen hangs on its silhouette in true proportions (780x1688 or 1440x900), tilted 3 degrees at most, one hard shadow. It covers under half of the silhouette. Dictum has no screenshot, so its outline stays empty.
- **Drawer:** frosted glass over the paint; lit icon tiles stay, each in its own hue.
- **Signature motion:** press a project and the screen lifts off and becomes the project page's cover. The empty outline stays behind; on return by a link the screen drops back with one small spring. The browser's Back button does not animate (Next guide [8]).
- **Main risk:** ten silhouettes must be drawn as one family, or it turns into clip art. In the mock (stock icons) pot, cup and tent read at once; receipt and people did not.

### B. Кибрит (one ink at a time), not typographic

*"A small label for every small thing."*

- **Palette:** black, paper and **one** ink; the page re-inks for the project in focus, so hues never meet.
  - Light: paper `#FFFFFF`, black `#15161A` (18.1), muted `#55575E` (7.2), ink `oklch(0.64 0.15 h)`: black on it at least 4.9, white graphics at least 3.1 for every allowed hue.
  - Dark: `#101114`, text `#EDEEF0` (16.3), ink `oklch(0.70 0.13 h)` at least 6.6 on the background.
- **Type:** Science Gothic 600 to 800, Sofia Sans.
- **Shape language:** a full-bleed ink field with a white knocked-out object. Thick black bars separate, never hairlines.
- **Homepage:** left half ink and object, right half the phrase and pitch; below, ten black pictograms choose the ink.
- **Screenshots:** full colour inside the knocked-out object, one large at a time.
- **Drawer:** frosted glass picks up the current ink.
- **Signature motion:** two printing plates slide into register as the ink changes, 300ms.
- **Main risk:** closest to the retired label wall, and nine projects are only pictograms at rest. In the mock, hue 38 drifted towards terracotta.

### C. Празното място (the blank), typographic

*"The blank has one width. The word stretches to fit it."*

- **Palette:** two tones, swapped for the open row.
  - Light: `#F7B9D3` with `#3A0A1E` (10.3), muted `#7A2348` (5.9).
  - Dark: `#2B0716` with `#FBC6DB` (12.4), muted `#D98BAC` (7.2).
- **Type:** Science Gothic, width solved per word on the server; Sofia Sans for text.
- **Shape language:** full-width rows, no containers. The open row inverts.
- **Homepage:** "онова за" once, then ten nouns, each filling the full measure.
- **Screenshots:** inside the open row, cropped by its bottom edge; one row is always open.
- **Drawer:** frosted glass, as now, nouns in the new face.
- **Signature motion:** the focused word grows taller while the row opens and the neighbours give way.
- **Main risk:** big-type lists are a known genre, only one product shows at a time, and pink may not suit client work.

## 7. Recommendation

**Build A, with C's stretch-to-fit word as its lettering.** It draws the idiom, removes the card instead of restyling it, keeps all screenshots visible, and its main motion explains navigation.

Green over yellow, because yellow is Playdate's signature. The owner should decide from mocks.

Order of work:
1. Draw three silhouettes (receipt, people, pot). If the first two do not read at 200px without a label, switch to C (B needs the same drawings).
2. Prototype the lift and return on a real Android phone.
3. Replace tokens, cards and hero. Show a status only when it is not live.

Not tested: 360px, animation on a phone, dark-mode screenshots on the dark board, readers' reactions to the square letters.

## Sources

1. https://capitalandcompute.net/blog/fix-ai-slop-design/ (secondary)
2. https://yage.ai/share/llm-ui-smells-two-step-audit-en-20261212.html (first part read)
3. https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design
4. https://socmus.com/en/kibriti/ (years printed on the labels)
5. https://en.wikipedia.org/wiki/Shadow_board
6. https://www.stefankanchev.com/
7. https://github.com/google/fonts/tree/main/ofl/sciencegothic (metadata); Varna from search results on https://fontsource.org/fonts/science-gothic/about
8. MDN browser-compat-data 8.1.14 and web-features: https://unpkg.com/@mdn/browser-compat-data/data.json , https://unpkg.com/web-features/data.json ; Firefox 159: https://infoq.com/news/2026/12/firefox-159-scroll-animations ; animation cost: https://web.dev/articles/animations-guide ; React: `node_modules/next/dist/docs/app/guides/view-transitions.md`

Section 2 sites were opened at their home pages.
