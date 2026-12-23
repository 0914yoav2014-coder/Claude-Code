# Recipes

Ready structures. Copy the order, change the subject.

## School deck, 10 slides

For a 5 to 8 minute talk. Pick the subject's pennant and keep it on every slide.

| # | Slide | What goes on it |
|---|---|---|
| 1 | Title | The question your talk answers, with one striped word. Class and names in the footer |
| 2 | Agenda | 3 or 4 parts with minutes |
| 3 | Text and picture | The background: who, where, when. 3 points |
| 4 | Timeline | 3 to 5 dates, the key one in coral |
| 5 | Section opener | "Part two" and its name |
| 6 | Steps, or Comparison | How it happened, or the two sides |
| 7 | Big number, or Chart | One fact with a source |
| 8 | Quote, or Statement | The words to remember |
| 9 | Quiz | One question. Copy the slide and mark the answer on the second one |
| 10 | Closing | "Thank you. Questions?" and the sources |

**Other subjects**
- **Bible (תנ״ך):** use Quote for the verse with its exact place (בראשית לז, ג), and Comparison for two characters.
- **Literature:** Comparison for round and flat characters, Timeline for the plot from exposition to resolution.
- **Maths:** Steps for the solution, Table for values, equations with `dir="ltr"`.
- **Working in a group:** put the speaker's name in the kicker.

**Before you present**
- Can the back row read it? Nothing under 18 on a 1280 board.
- One idea per slide. If you say "and also", make another slide.
- Say the heading aloud. If it isn't a sentence someone could disagree with, rewrite it.
- Check every name, date and number once more.

## Test-prep page (סיכום למבחן)

One page to learn from, on the phone too.

1. `rg-head`: pennant with the subject and grade, the topic as the title, the test date in the lead.
2. **Tabs:** סיכום, מושגים, תרגול.
3. **Summary:** short sections with a `rg-title` each and 3 to 5 sentences. One Timeline or Chart, whichever fits.
4. **Terms:** Definition cards in a grid. Term, meaning, example.
5. **Practice:** 5 to 10 Quiz questions, then an Accordion of open questions with the answers inside.
6. **Banner** at the end: what to read again tonight.

Don't put a footer with links on it. It is for studying.

## Family event

**The invitation page:** a navy hero with the scene, then one Event block, the plan for the evening, a short form (name, how many people, what you are bringing), and a "how to get there" line.

**The deck for the evening, 8 slides**

| # | Slide | What goes on it |
|---|---|---|
| 1 | Title | Their name and the occasion |
| 2 | Text and picture | Where it began: one photo, 3 lines |
| 3 | Timeline | 5 moments of their life |
| 4 | Photos | An album slide: one large print, up to four small |
| 5 | Big number | 80 years, or grandchildren, or countries |
| 6 | Quote | Something they always say. Ask the family for the exact words |
| 7 | Quiz | "How well do you know…?" |
| 8 | Closing | A blessing or thank you |

Use the Family pennant. Photos lead here, and text stays under 15 words a slide.

## Official website

For a school council, a club, a small organisation.

1. **Nav** with the name and one button.
2. **Hero**: what you do for the visitor, in 8 words, and one action.
3. **What's on**: 2 or 3 Event blocks or Cards. This is what people come for.
4. **About**, short: who runs it, since when, how to reach them. Photo in a print frame.
5. **Stats** only if the numbers are real and have a source.
6. **Questions**: Accordion, 4 to 6 rows.
7. **Contact**: 3 fields and a button.
8. **Footer** with a real contact address and the year.

**What makes it look official:** a real name and address, dates that are up to date, no typing mistakes, the same button words everywhere, and an accessibility note. Not a crest.

## Claude Slides stylesheet

Claude Slides uses a fixed 1920 x 1080 board. Save this as `deck.css`. Each slide is a `<section>`; add `class="tide"` for navy, and `dir="rtl" lang="he"` for Hebrew. In `deck.json` list the fonts DM Serif Display, Frank Ruhl Libre, Assistant and DM Mono.

```css
@import url("https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Frank+Ruhl+Libre:wght@500;700&family=Assistant:wght@400;600;700&family=DM+Mono:wght@500&display=swap");
:root {
  --cream: #F6F0E4; --cream-raised: #FBF7EF; --line: #DCCDB4; --line-strong: #857660;
  --ink: #141C33; --ink-muted: #4A5068; --ink-subtle: #585D71; --navy-soft: #DFE4EF;
  --tide: #1B2A4E; --on-tide: #F6F0E4; --on-tide-muted: #C5CBDB;
  --coral: #F26B5B; --coral-ink: #A63A2A; --stripe: #F26B5B; --stripe-on-tide: #C8483A;
  --dusk-1: #24365F; --dusk-2: #304674; --sea: #2C6E8F; --sea-deep: #23587A; --sea-abyss: #1F4166;
  --sail: #F6F0E4; --sail-shade: #DCCDB4; --hull: #101A33;
  --display: "DM Serif Display", "Frank Ruhl Libre", Georgia, serif;
  --sans: "Assistant", Arial, sans-serif; --mono: "DM Mono", Consolas, monospace;
}
section { position: relative; box-sizing: border-box; width: 1920px; height: 1080px; overflow: hidden; background: var(--cream); color: var(--ink); font: 400 39px/57px var(--sans); }
section * { box-sizing: border-box; }
section.tide { background: var(--tide); color: var(--on-tide); }
h1, h2, p, ul, ol { margin: 0; }
h1 { font: 400 108px/117px var(--display); }
h2 { font: 400 72px/84px var(--display); }
.hl { background: linear-gradient(var(--stripe), var(--stripe)) no-repeat 0 88% / 100% 0.36em; padding: 0 0.08em; }
.tide .hl { background-image: linear-gradient(var(--stripe-on-tide), var(--stripe-on-tide)); }
.muted { color: var(--ink-muted); } .tide .muted { color: var(--on-tide-muted); }
/* Fixed places: start = left in English, right in Hebrew */
.kicker { position: absolute; top: 84px; inset-inline-start: 108px; font: 500 27px/39px var(--mono); }
section[lang="he"] .kicker { font: 700 27px/39px var(--sans); }
.heading { position: absolute; top: 140px; inset-inline: 108px; }
.main { position: absolute; top: 290px; bottom: 150px; inset-inline: 108px; }
.half { position: absolute; top: 340px; inset-inline-start: 108px; width: 770px; }
.picture { position: absolute; top: 0; bottom: 0; inset-inline-end: 0; width: 960px; height: 1080px; object-fit: cover; }
.opening { position: absolute; top: 250px; inset-inline-start: 108px; width: 900px; }
.foot { position: absolute; bottom: 54px; inset-inline-start: 108px; font: 600 27px/39px var(--sans); color: var(--ink-subtle); }
.page { position: absolute; bottom: 54px; inset-inline-end: 108px; font: 500 27px/39px var(--mono); color: var(--ink-subtle); }
.tide .foot, .tide .page { color: var(--on-tide-muted); }
.scene { position: absolute; inset: 0; width: 1920px; height: 1080px; }
[dir="rtl"] .scene { transform: scaleX(-1); }
/* Blocks */
.cols { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 36px; }
.box { background: var(--cream-raised); border: 2px solid var(--line); border-radius: 12px; padding: 42px 48px; }
.box.navy { background: var(--tide); border-color: var(--tide); color: var(--on-tide); }
.name { font-weight: 700; font-size: 42px; }
.date { font: 400 102px/108px var(--display); }
.big { font: 400 420px/420px var(--display); letter-spacing: -0.02em; color: var(--tide); }
.fig { font: 400 204px/210px var(--display); color: var(--tide); } .navy .fig { color: var(--coral); }
.num { font: 400 72px/78px var(--display); color: var(--coral-ink); }
.quote { font: 400 96px/112px var(--display); }
.band { position: absolute; top: 0; bottom: 0; inset-inline-start: 0; width: 450px; background: var(--coral); }
.beside { position: absolute; top: 340px; inset-inline: 570px 108px; }
.rows > * { padding: 40px 42px; border-top: 2px solid var(--line); font-size: 48px; font-weight: 600; }
.rows > .now { background: var(--tide); color: var(--on-tide); }
table { width: 100%; border-collapse: collapse; background: var(--cream-raised); font-size: 42px; }
th, td { padding: 30px 42px; text-align: start; border-bottom: 2px solid var(--line); }
thead th { background: var(--tide); color: var(--on-tide); font-size: 33px; padding: 21px 42px; }
tr.key td, tr.key th { background: var(--navy-soft); }
```

**A title slide**

```html
<section id="title" class="tide" dir="rtl" lang="he">
  <!-- the scene drawing goes here, class="scene" -->
  <p class="kicker">מדעים, כיתה ח׳</p>
  <div class="opening">
    <h1>מאיפה מגיע <span class="hl">הגשם?</span></h1>
    <p class="muted">מחזור המים: מהים לשמיים ובחזרה.</p>
  </div>
  <p class="foot">שיעור מדעים</p>
</section>
```

**A comparison**

```html
<section id="compare">
  <p class="kicker">Where the water is</p>
  <h2 class="heading">Salt water and fresh water</h2>
  <div class="main cols">
    <div class="box"><p class="name">Salt water</p><p class="fig">97.5%</p><p class="muted">Oceans, seas and salty groundwater</p></div>
    <div class="box navy"><p class="name">Fresh water</p><p class="fig">2.5%</p><p>Mostly frozen in ice and glaciers</p></div>
  </div>
  <p class="foot">Source: U.S. Geological Survey</p>
  <p class="page">8</p>
</section>
```

Also ready: `half` + `picture` (text and picture), `cols` + `date` or `num` (timeline, steps), `big` (number), `band` + `beside` + `quote` (quote), `rows` + `now` (agenda), and a plain `table` with a `key` row.

## The scene

The sun on the sea, ready to paste. It uses the colour variables, so it works with the tokens or with the stylesheet above. In Hebrew it mirrors.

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

## The pennants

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
