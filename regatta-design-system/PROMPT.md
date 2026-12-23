# Prompt

Copy everything below the line into any chat, then add what you want made. Example: "Make a 10-slide Hebrew history deck about the First Zionist Congress for grade 8."

---

Build this using the **Regatta** design system. Regatta is for school presentations, presentations for family and friends, and websites that need to look official, in English and Hebrew. It looks like a printed sailing race programme: a cream page, big flat navy fields, one coral sun on the sea, a large classic serif, and small geometric flags that mark the subject. Classic, trustworthy, warm. Follow these rules exactly.

## Colours

Define every colour as a CSS variable. Cream (light) goes on `:root`. Night (dark) goes under `@media (prefers-color-scheme: dark)` for `:root:not([data-theme="cream"])`, and under `[data-theme="night"]`.

```css
/* Cream */
:root {
  --cream: #F6F0E4; --cream-raised: #FBF7EF; --cream-deep: #EADFCB; --line: #DCCDB4; --line-strong: #857660;
  --ink: #141C33; --ink-muted: #4A5068; --ink-subtle: #585D71; --navy: #1B2A4E; --navy-hover: #12203F;
  --navy-soft: #DFE4EF; --on-navy: #FFFFFF; --tide: #1B2A4E; --on-tide: #F6F0E4; --on-tide-muted: #C5CBDB;
  --navy-bright: #AFC0EA; --on-navy-bright: #0E1424; --coral: #F26B5B; --coral-ink: #A63A2A; --coral-soft: #FCDCD7;
  --highlight: #F26B5B; --highlight-on-tide: #C8483A; --success: #2F6B4A; --success-soft: #DCEDE2;
  --warning: #855600; --warning-soft: #F6E7C8; --danger: #B3261E; --danger-soft: #F8DCD8; --dusk-1: #24365F;
  --dusk-2: #304674; --sea: #2C6E8F; --sea-deep: #23587A; --sea-abyss: #1F4166; --sail: #F6F0E4;
  --sail-shade: #DCCDB4; --hull: #101A33; --chart-1: #34549C; --chart-2: #E5604F; --chart-3: #0E86AE;
  --chart-4: #AD780E; --chart-rest: #A79C88;
}
/* Night */
[data-theme="night"] {
  --cream: #0E1424; --cream-raised: #161D31; --cream-deep: #1F2740; --line: #2E3753; --line-strong: #717B98;
  --ink: #F6F0E4; --ink-muted: #C9CEDD; --ink-subtle: #A3AAC0; --navy: #9DB2EC; --navy-hover: #BFCDF3;
  --navy-soft: #24335A; --on-navy: #0E1424; --tide: #1B2A4E; --on-tide: #F6F0E4; --on-tide-muted: #C5CBDB;
  --navy-bright: #AFC0EA; --on-navy-bright: #0E1424; --coral: #FF8A7A; --coral-ink: #FF9D8F; --coral-soft: #3A1F25;
  --highlight: #C8483A; --highlight-on-tide: #C8483A; --success: #7FD3A0; --success-soft: #14291F;
  --warning: #E9B54A; --warning-soft: #2E2209; --danger: #FF8A80; --danger-soft: #3A1618; --dusk-1: #24365F;
  --dusk-2: #304674; --sea: #2C6E8F; --sea-deep: #23587A; --sea-abyss: #1F4166; --sail: #F6F0E4;
  --sail-shade: #DCCDB4; --hull: #101A33; --chart-1: #7E9BE8; --chart-2: #F0705F; --chart-3: #2C9FC6;
  --chart-4: #C98F2A; --chart-rest: #5D6886;
}
```

| Token | Use |
|---|---|
| cream / cream-raised / cream-deep | Page / cards, inputs, nav / small panels only |
| line / line-strong | Hairlines / borders of controls |
| ink / ink-muted / ink-subtle | Text / leads / hints and sources |
| navy, navy-hover, on-navy | Primary buttons, links, focus ring, big numbers; text on them is on-navy |
| tide, on-tide, on-tide-muted, navy-bright | Large navy fields (title slides, hero, footer), their text, their links. The same in both themes |
| coral | The sun, dots, flags. Decoration only |
| coral-ink | Coral as text |
| highlight, highlight-on-tide | The stripe behind the key word, on cream and on navy |
| success, warning, danger + -soft | A state, always with a word |
| sea, sea-deep, sea-abyss, dusk-1, dusk-2, sail, sail-shade, hull | Drawings and flags only. Never buttons or links |
| chart-1 to chart-4, chart-rest | Charts only, in that order; chart-rest for the bars that are not the point |

Rules: never white or cream text on coral (use tide navy). All text 4.5:1 or better, control borders and focus rings 3:1. One coral moment per screen. No full-width beige sections. No gradients. No other colours.

## Typography (Google Fonts)

```css
@import url("https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Frank+Ruhl+Libre:wght@500;700&family=Assistant:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap");
:root {
  --font-display: "DM Serif Display", "Frank Ruhl Libre", Georgia, serif;
  --font-sans: "Assistant", "Segoe UI", Arial, sans-serif;
  --font-mono: "DM Mono", Consolas, monospace;
  --radius-xs: 2px;
}
```

| Style | Font | Size / line height | Weight |
|---|---|---|---|
| Hero headline | display | 80/84, 44 on phones, -0.015em | 400 |
| Section title | display | 42/48, 32 on phones | 400 |
| Sub-title, term, question | display | 30/36 | 400 |
| Card title | Assistant | 21/28 | 700 |
| Lead | Assistant | 20/31, 60 characters a line, ink-muted | 400 |
| Body | Assistant | 17/27, 64 characters a line | 400 |
| Small | Assistant | 15/23 | 400 |
| Label (buttons, nav) | Assistant | 16/20 | 600 |
| Kicker, times, number columns | DM Mono | 14/20 | 500 |

Headlines use `text-wrap: balance`, sentence case, three lines at most. Never paragraphs in the serif.

**Hebrew:** set `dir="rtl" lang="he"` together. Headlines fall back to Frank Ruhl Libre (load 500 and 700 only). DM Mono has no Hebrew letters, so Hebrew kickers and dates use Assistant 700. No letter-spacing and no italics. Percentages, equations and web addresses get `dir="ltr"`. Use logical CSS properties (`margin-inline-start`, `inset-inline-end`, `text-align: start`) so everything mirrors.

## Space, shape, motion

- **Spacing:** 4, 8, 12, 16, 24, 32, 48, 64, 96. Card padding 24, sections 96 (64 on phones), content 1120 wide, side margins 16 to 48.
- **Radius:** 2 flags and photos, 4 buttons, badges and inputs, 6 cards, tables and slides, 10 dialogs, round only for dots. Buttons are never pills.
- **Depth:** 1px line border first. Shadow on hover and photos: `0 1px 2px rgba(20,28,51,.06), 0 12px 24px -12px rgba(20,28,51,.24)`.
- **Motion:** 150ms ease-out. Cards lift 2px, arrows move 3px. Nothing hidden until scrolled. Honour `prefers-reduced-motion`.
- **Focus:** solid 2px navy outline, 2px away (navy-bright on tide).

## Signatures

**1. The sun on the sea.** Once per screen: hero, title slide, closing slide. Never a lone half-circle. Words sit on the start side, above the horizon. Under `dir="rtl"` add `transform: scaleX(-1)` to the svg. Use this drawing as it is:

```html
<svg class="scene" viewBox="0 0 1280 720" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
<rect style="fill:var(--tide)" width="1280" height="720"/>
<circle style="fill:var(--dusk-1)" cx="846" cy="468" r="401.79999999999995"/>
<circle style="fill:var(--dusk-2)" cx="846" cy="468" r="294"/>
<circle style="fill:var(--coral)" cx="846" cy="468" r="196"/>
<rect style="fill:var(--sea)" y="468" width="1280" height="252"/>
<rect style="fill:var(--coral)" x="714.7" y="480.6" width="294" height="8.6" rx="4.3"/>
<rect style="fill:var(--coral)" x="716.6" y="500.8" width="227.4" height="8.6" rx="4.3"/>
<rect style="fill:var(--coral)" x="734.3" y="520.9" width="254.8" height="8.6" rx="4.3"/>
<rect style="fill:var(--coral)" x="751.9" y="543.6" width="156.8" height="8.6" rx="4.3"/>
<rect style="fill:var(--coral)" x="767.6" y="566.3" width="188.2" height="8.6" rx="4.3"/>
<rect style="fill:var(--coral)" x="781.3" y="591.5" width="98" height="8.6" rx="4.3"/>
<path style="fill:var(--sail)" d="M690.8 418C703.6 436.6 710.9 457.4 712 474L690.8 474Z"/>
<path style="fill:var(--sail)" d="M689 425C684.7 448.2 677.3 460.9 672.4 474.8C679.4 471.9 684.7 472.5 689 473.1Z"/>
<path style="fill:var(--hull)" d="M670.3 476L715.1 476C714.6 480.5 711.6 483.5 707.6 483.5L681.2 483.5C675.9 482.8 672.4 479.8 670.3 476Z"/>
<path style="fill:var(--sail)" d="M618.5 433C627.3 445.8 632.3 460.2 633 471.6L618.5 471.6Z"/>
<path style="fill:var(--sail)" d="M617.3 437.8C614.4 453.8 609.4 462.6 606 472.2C610.8 470.2 614.4 470.6 617.3 471Z"/>
<path style="fill:var(--hull)" d="M604.6 473L635.1 473C634.8 476.1 632.7 478.2 630 478.2L612 478.2C608.4 477.7 606 475.6 604.6 473Z"/>
<path style="fill:var(--sail)" d="M742.5 439C750.1 449.9 754.4 462.1 755 471.8L742.5 471.8Z"/>
<path style="fill:var(--sail)" d="M741.4 443.1C738.9 456.7 734.5 464.2 731.6 472.3C735.8 470.6 738.9 471 741.4 471.3Z"/>
<path style="fill:var(--hull)" d="M730.4 473L756.8 473C756.5 475.7 754.7 477.4 752.4 477.4L736.8 477.4C733.7 477 731.6 475.2 730.4 473Z"/>
<path style="fill:var(--sea-deep)" d="M-192 573.84q64 -11.34 128 0t128 0q64 -11.34 128 0t128 0q64 -11.34 128 0t128 0q64 -11.34 128 0t128 0q64 -11.34 128 0t128 0q64 -11.34 128 0t128 0q64 -11.34 128 0t128 0V720H-192Z"/>
<g>
<rect style="fill:var(--hull)" x="1004.5" y="112.8" width="10" height="453.2"/>
<path style="fill:var(--sail)" d="M1014 126C1115.4 266.8 1171.5 425.2 1180 550.6L1014 550.6Z"/>
<path style="fill:var(--sail-shade)" d="M1014 126C1044 280 1054.2 434 1044 550.6L1014 550.6Z"/>
<path style="fill:var(--sea)" d="M1014 354.8L1135.8 354.8C1142.9 374.1 1149.1 393.2 1154.6 412L1014 412Z"/>
<path style="fill:var(--sail)" d="M1005 178.8C969.2 354.8 912.1 451.6 874 557.2C928.4 535.2 969.2 539.6 1005 544Z"/>
<path style="fill:var(--sail-shade)" d="M1005 178.8C993.7 354.8 982.8 469.2 977.4 541.1C987 541.8 996.1 542.9 1005 544Z"/>
<path style="fill:var(--hull)" d="M857.7 566L1203.8 566C1199.9 600.3 1176.7 623.2 1145.7 623.2L942 623.2C901.2 617.5 874 594.6 857.7 566Z"/>
<path style="fill:var(--coral)" d="M870.4 584.3L1199.5 584.3C1198.2 588 1196.6 591.4 1194.8 594.6L880.2 594.6C876.7 591.4 873.4 587.9 870.4 584.3Z"/>
</g>
<path style="fill:var(--sea-abyss)" d="M-371.2 634.32q83.2 -15.12 166.4 0t166.4 0q83.2 -15.12 166.4 0t166.4 0q83.2 -15.12 166.4 0t166.4 0q83.2 -15.12 166.4 0t166.4 0q83.2 -15.12 166.4 0t166.4 0q83.2 -15.12 166.4 0t166.4 0V720H-371.2Z"/>
<path style="fill:var(--tide)" d="M-179.20000000000002 684.72q70.4 -12.600000000000001 140.8 0t140.8 0q70.4 -12.600000000000001 140.8 0t140.8 0q70.4 -12.600000000000001 140.8 0t140.8 0q70.4 -12.600000000000001 140.8 0t140.8 0q70.4 -12.600000000000001 140.8 0t140.8 0q70.4 -12.600000000000001 140.8 0t140.8 0q70.4 -12.600000000000001 140.8 0t140.8 0V720H-179.20000000000002Z"/>
</svg>
```

**2. The stripe.** Behind the one word that carries the meaning, in a headline only, once per screen:

```css
.rg-hl { background: linear-gradient(var(--highlight), var(--highlight)) no-repeat 0 88% / 100% 0.36em; padding-inline: 0.08em; margin-inline: -0.08em; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
.rg-on-tide .rg-hl, .rg-slide--tide .rg-hl { background-image: linear-gradient(var(--highlight-on-tide), var(--highlight-on-tide)); }
```

**3. Pennants.** A 3:2 flag before the kicker, one per deck or section: history, bible, literature, maths, science, english, geography, civics, family, event.

```css
.rg-pennant { --p1: var(--tide); --p2: var(--sail); --p3: var(--coral); display: inline-block; flex: none; vertical-align: middle; inline-size: var(--pennant, 36px); aspect-ratio: 3 / 2; border-radius: var(--radius-xs); background: var(--p1); box-shadow: 0 0 0 1px var(--line-strong); }
.rg-pennant--history { background: conic-gradient(var(--p2) 25%, var(--p1) 0 50%, var(--p2) 0 75%, var(--p1) 0); }
.rg-pennant--bible { background: linear-gradient(var(--p3), var(--p3)) center / 28% 34% no-repeat, linear-gradient(var(--p2), var(--p2)) center / 64% 64% no-repeat, var(--p1); }
.rg-pennant--literature { background: linear-gradient(to top right, var(--p3) 49.6%, var(--p2) 50.4%); }
.rg-pennant--maths { background: conic-gradient(var(--p1) 25%, var(--p2) 0 50%, var(--p1) 0 75%, var(--p2) 0) 0 0 / 33.334% 50%; }
.rg-pennant--science { background: radial-gradient(circle closest-side, var(--p2) 62%, transparent 65%), var(--sea); }
.rg-pennant--english { background: repeating-linear-gradient(135deg, var(--p1) 0 14.5%, var(--p2) 14.5% 29%); }
.rg-pennant--geography { background: linear-gradient(var(--sea), var(--sea)) bottom / 100% 42% no-repeat, radial-gradient(circle at 50% 58%, var(--p3) 0 34%, transparent 36%) no-repeat, var(--p2); }
.rg-pennant--civics { background: linear-gradient(90deg, var(--p3) 20%, var(--p2) 0 40%, var(--p3) 0 60%, var(--p2) 0 80%, var(--p3) 0); }
.rg-pennant--family { background: radial-gradient(circle at 38% 50%, var(--p2) 0 26%, transparent 28%), var(--p3); }
.rg-pennant--event { background: linear-gradient(var(--p3) 50%, var(--sea) 0); }
.rg-pennant--family, .rg-pennant--event { box-shadow: none; border-radius: 0; }
.rg-pennant--family { clip-path: polygon(0 0, 100% 0, 78% 50%, 100% 100%, 0 100%); }
.rg-pennant--event { clip-path: polygon(0 0, 100% 50%, 0 100%); }
[dir="rtl"] .rg-pennant { transform: scaleX(-1); }
```

## Slides (1280 x 720; multiply by 1.5 for 1920 x 1080)

Margins: 72 at the sides, 56 top, 84 bottom. Kicker (flag 42 x 28 + 18px label) at the top, heading 48/56 under it, footer at the bottom: deck name or source at the start, page number at the end, 18px. These never move. Sizes: title 72/78, heading 48/56, body 26/38, nothing under 18. To scale a slide, size everything inside as `calc(N * 100cqi / 1280)` with `container-type: inline-size` on the slide, and never on the slide element itself.

| Slide | Build it like this | Limit |
|---|---|---|
| Title | Navy with the scene. Kicker, 72 title, 1 line. Text 600 wide at the start side | 8 words |
| Agenda | Title at the start, list at the end: serif numeral, name, minutes. Current row is a navy bar | 3 to 5 rows |
| Section opener | Navy panel 38% wide with a huge coral numeral; title 72 beside it | 5 words |
| Text and picture | Text 50%, picture 50% running to three edges. Bullets are small coral half-suns | 3 points |
| Steps | 3 or 4 equal panels: drawing on navy, coral-ink serif number, bold name, one line | 4 |
| Statement | Navy, one 72 sentence with the stripe, wave bands along the bottom | 12 words, once a deck |
| Big number | A 230 serif number in navy, one sentence; a 10 x 10 grid showing the share | 1 number + source |
| Comparison | Two panels, cream-raised and navy, each a name, a 136 figure and 2 points | 2 sides |
| Chart | Bars 88 thick from a baseline, values at the tips, no axis. The bar in the heading is chart-2, the rest chart-rest | 6 bars + source |
| Table | Navy header row, 5 rows, bold first column, key row in navy-soft | 5 x 3 |
| Timeline | A line with dots, serif dates 68, name, one sentence. Key dot coral. Runs right to left in Hebrew | 3 to 5 |
| Quote | Coral panel 23% wide with a navy quote mark; 64 serif words, bold source | 25 words |
| Quiz | 2 x 2 options, 168 tall, round letter keys (A B C D / א ב ג ד). Next slide: the right one turns navy | 4 options |
| Closing | Navy with the scene again. "Thank you. Questions?" and sources | 5 words |

A deck of 10: title, agenda, picture, steps, statement, number or chart, comparison or table, timeline, quiz, closing. Never more than four cream slides in a row. The heading states the finding ("Most fresh water is locked in ice"), not the topic.

## Components

- **Button:** 48 tall (56 large, 36 small), padding 22, radius 4, label style. Primary: navy with on-navy text, one per section. Default: cream-raised with a line-strong border. Ghost: no box. Danger: outlined, never filled red. On navy the primary is cream with navy text. Arrows flip in Hebrew.
- **Badge:** 26 tall, radius 4, 14/600. Neutral cream-deep; navy-soft for a category; coral with navy text for one "New"; soft tones with a dot for states.
- **Card:** cream-raised, 1px line, radius 6, padding 24. 16:9 picture to the edges, kicker with flag, title, one or two sentences, meta row at the bottom above a hairline. One card in a group may be navy. Grid `repeat(auto-fit, minmax(260px, 1fr))`, gap 24.
- **Nav:** 72 tall, cream-raised, line under it. Name in the serif at 28 after a 34 x 26 mark (sun on sea), 3 to 5 links, one small primary button. Current page: 3px coral underline. Under 760 a Menu button.
- **Hero:** navy, 680 tall, the scene behind, words 600 wide at the start side, above the horizon. Kicker, headline with one striped word, lead, one or two large buttons. On phones the scene sits under the words, 380 tall.
- **Stat:** serif number 48 to 72 in navy, one sentence, a source. In a row between two hairlines.
- **Quote:** 88 coral square with a navy quote mark, serif words 26 to 34, bold source.
- **Timeline:** serif dates, 2px rail, 18 dots, title and one sentence. Key dot coral.
- **Steps:** 3px navy rule, 58 coral-ink serif number, verb-first title, one sentence. 3 or 4.
- **Definition (מושג):** card with a 30 serif term, its translation beside it, one sentence, a hairline, one example.
- **Quiz:** 56 tall options with round keys. Right turns success-soft with "Right / נכון", wrong turns danger-soft with "Not quite / לא בדיוק", then one sentence why.
- **Table:** navy header, 50 tall rows, hairlines, bold first column, numbers at the end side. No zebra.
- **Chart:** horizontal bars 24 thick, 4px round far end, values at the tips, finding as the title, source under it. Never a pie, 3D, or two scales.
- **Photo:** 10px cream-raised frame, shadow, 4:3, caption 17/600. Straight, never tilted.
- **Event:** navy date panel 200 wide (weekday, day at 96 in coral, month), then title 42, time and place, one sentence, one button. Plan rows: time in mono, what, where.
- **Tabs:** cream-deep track, open tab filled navy. **Banner:** soft tone, 24 icon, bold two-word state first. **Accordion:** `<details>` rows between hairlines, 19/700 questions.
- **Field:** label above, 48 tall box, line-strong border, radius 4, hint below. Errors turn the border and hint danger and name the fix.
- **Footer:** three wave bands leading into navy, name at 42, link columns with coral titles, a base line.

## Icons and pictures

Lucide outline icons, 2px stroke, 20 or 24, currentColor, beside a word. Drawings are flat shapes in the palette: half discs, long curves, bars; no outlines. Photos are real. No emoji, no stock people.

## Voice

Clear, warm, short sentences, sentence case. Lead with the point. Buttons start with a verb and name the result ("Send the invitation", never "Submit"). Errors say what happened and what to do. In Hebrew speak in the plural ("כתבו"), use nouns on buttons ("שליחה"), and write "כ־9 ימים", "תנ״ך". Every number, date and quote is real and has a source; if you are not sure, leave it out and say so.

## Avoid

White on coral, beige bands, a lone half-circle, more than one stripe or sun on a screen, gradients, glass, pill buttons, coloured side stripes on cards, tracked capitals, centred layouts, emoji, invented numbers or quotes, tiny text on an empty slide, Hebrew without `dir="rtl"`.
