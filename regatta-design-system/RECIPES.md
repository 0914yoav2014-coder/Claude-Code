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

Claude Slides uses a fixed 1920 x 1080 board and ignores some ordinary CSS, so this sheet uses only what it keeps. It comes from a finished Hebrew deck. Save it as `deck.css`. Each slide is one `<section>`; add `class="tide"` for navy, and `dir="rtl" lang="he"` for Hebrew. In `deck.json` list the fonts Frank Ruhl Libre (500, 700), Assistant (400, 600, 700) and DM Serif Display.

```css
:root {
  --cream: #F6F0E4; --cream-raised: #FBF7EF; --line: #DCCDB4; --ink: #141C33; --ink-muted: #4A5068; --ink-subtle: #585D71;
  --tide: #1B2A4E; --on-tide: #F6F0E4; --on-tide-muted: #C5CBDB; --coral: #F26B5B; --coral-ink: #A63A2A; --stripe-on-tide: #C8483A;
}
section { padding: 128px; background: var(--cream); color: var(--ink); font-family: 'Assistant', Arial, sans-serif; font-size: 38px; line-height: 1.5; }
section.tide { background: var(--tide); color: var(--on-tide); }
h1, h2, p { margin: 0; }
h1, h2 { font-family: 'Frank Ruhl Libre', Georgia, serif; font-weight: 700; }
h1 { font-size: 168px; line-height: 1.1; }
h2 { font-size: 80px; line-height: 1.15; }
h3 { margin: 0; font-size: 38px; font-weight: 700; line-height: 1.4; }
.art { position: absolute; left: 0; top: 0; }
.stripe { position: absolute; background: var(--coral); }
.tide .stripe { background: var(--stripe-on-tide); }
.kicker { display: flex; align-items: center; gap: 18px; margin-bottom: 20px; }
.kicker p { font-size: 28px; font-weight: 700; line-height: 1.4; }
.col { position: absolute; top: 128px; box-sizing: border-box; }
.lead { font-size: 46px; line-height: 1.45; }
.ref { font-size: 28px; font-weight: 600; color: var(--ink-subtle); }
.tide .ref { color: var(--on-tide-muted); }
.stop { position: absolute; top: 742px; width: 316px; text-align: center; color: var(--on-tide); }
.stop h3 { font-size: 40px; }
.stop p { font-size: 30px; line-height: 1.4; color: var(--on-tide-muted); }
.stop.peak h3 { color: var(--coral); }
.figure { font-family: 'DM Serif Display', Georgia, serif; font-size: 370px; line-height: 1; color: var(--tide); }
.panel { position: absolute; left: 0; top: 0; width: 700px; height: 1080px; box-sizing: border-box; padding: 128px 72px; background: var(--tide); color: var(--on-tide); display: flex; flex-direction: column; justify-content: space-between; }
.panel h3 { font-size: 30px; color: var(--coral); }
.panel .say { font-size: 44px; font-weight: 600; line-height: 1.35; }
.panel .more { font-size: 32px; color: var(--on-tide-muted); }
.verse { font-family: 'Frank Ruhl Libre', Georgia, serif; font-weight: 500; font-size: 132px; line-height: 1.35; }
.band { position: absolute; left: 1600px; top: 0; width: 320px; height: 1080px; background: var(--coral); }
.mark { position: absolute; left: 0; top: 96px; width: 320px; text-align: center; font-family: 'DM Serif Display', Georgia, serif; font-size: 420px; line-height: 1; color: var(--tide); }
.sides { display: flex; gap: 64px; margin-top: 72px; }
.side { width: 620px; box-sizing: border-box; padding-top: 28px; border-top: 4px solid #717B98; }
.side.after { border-top: 4px solid var(--coral); }
.side p { color: var(--on-tide-muted); }
.points { margin: 0; padding: 0 44px 0 0; font-size: 46px; line-height: 1.4; }
.points li { margin-bottom: 38px; }
.points li::marker { color: var(--coral-ink); }
@keyframes rise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
.rise { animation: rise 500ms ease-out both; animation-delay: calc(var(--i, 0) * 110ms); }
```

Four things to know:

- **Sides do not mirror.** `left` stays left in Hebrew. The positions here are for Hebrew, with text on the right. For English, put `.col` at `left:128px`, the picture or `.panel` on the right, the `.band` at `left:0`, and use DM Serif Display at weight 400 for `h1` and `h2`.
- **The coral stripe is its own box.** A highlight inside a line is dropped, so place a `stripe` box before the text, about a third of the letter height, over the lower part of the word. Move it if you change the headline.
- **Drawings need plain colours.** Inside an `<svg>` write hex values, not `var(--…)`, and put words over the drawing as `<p>`.
- **Use each box for its job.** `col` holds the text, `art` the full drawing, `panel` a navy side column, `figure` the big number, `verse` a quote with `band` and `mark`, `sides` a before and after, `stop` a point on a timeline or plot curve, `points` a short list.

**A title slide**

```html
<section id="cover" class="tide" dir="rtl" lang="he">
  <!-- the scene drawing below goes here -->
  <div class="stripe" style="left:1424px;top:544px;width:376px;height:48px"></div>
  <div class="col" style="left:1000px;top:200px;width:792px">
    <div class="kicker"><p>מדעים, כיתה ח׳</p></div>
    <h1>מאיפה מגיע הגשם?</h1>
    <p class="lead">מחזור המים: מהים לשמיים ובחזרה</p>
  </div>
</section>
```

**A big number**

```html
<section id="number" dir="rtl" lang="he">
  <div class="col" style="left:780px;width:1012px">
    <div class="kicker"><p>המים בעולם</p></div>
    <h2>רוב כדור הארץ מכוסה מים</h2>
    <p class="figure" dir="ltr" style="text-align:right">71%</p>
    <p class="lead">משטח כדור הארץ</p>
    <p class="ref">USGS</p>
  </div>
  <div class="panel"><div><h3>באוקיינוסים</h3><p class="say">רוב המים, והם מלוחים</p></div></div>
</section>
```

## The scene

The sun on the sea at slide size, with plain colours. For Hebrew change the group to `transform="translate(1920 0) scale(-1.5 1.5)"`, so the boat sits on the left. For websites use the version in the Prompt section, which follows the colour variables.

```html
<svg class="art" width="1920" height="1080" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" data-alt="decorative">
<g transform="scale(1.5)">
<rect fill="#1B2A4E" width="1280" height="720"/>
<circle fill="#24365F" cx="846" cy="468" r="401.79999999999995"/>
<circle fill="#304674" cx="846" cy="468" r="294"/>
<circle fill="#F26B5B" cx="846" cy="468" r="196"/>
<rect fill="#2C6E8F" y="468" width="1280" height="252"/>
<rect fill="#F26B5B" x="714.7" y="480.6" width="294" height="8.6" rx="4.3"/>
<rect fill="#F26B5B" x="716.6" y="500.8" width="227.4" height="8.6" rx="4.3"/>
<rect fill="#F26B5B" x="734.3" y="520.9" width="254.8" height="8.6" rx="4.3"/>
<rect fill="#F26B5B" x="751.9" y="543.6" width="156.8" height="8.6" rx="4.3"/>
<rect fill="#F26B5B" x="767.6" y="566.3" width="188.2" height="8.6" rx="4.3"/>
<rect fill="#F26B5B" x="781.3" y="591.5" width="98" height="8.6" rx="4.3"/>
<path fill="#F6F0E4" d="M690.8 418C703.6 436.6 710.9 457.4 712 474L690.8 474Z"/>
<path fill="#F6F0E4" d="M689 425C684.7 448.2 677.3 460.9 672.4 474.8C679.4 471.9 684.7 472.5 689 473.1Z"/>
<path fill="#101A33" d="M670.3 476L715.1 476C714.6 480.5 711.6 483.5 707.6 483.5L681.2 483.5C675.9 482.8 672.4 479.8 670.3 476Z"/>
<path fill="#F6F0E4" d="M618.5 433C627.3 445.8 632.3 460.2 633 471.6L618.5 471.6Z"/>
<path fill="#F6F0E4" d="M617.3 437.8C614.4 453.8 609.4 462.6 606 472.2C610.8 470.2 614.4 470.6 617.3 471Z"/>
<path fill="#101A33" d="M604.6 473L635.1 473C634.8 476.1 632.7 478.2 630 478.2L612 478.2C608.4 477.7 606 475.6 604.6 473Z"/>
<path fill="#F6F0E4" d="M742.5 439C750.1 449.9 754.4 462.1 755 471.8L742.5 471.8Z"/>
<path fill="#F6F0E4" d="M741.4 443.1C738.9 456.7 734.5 464.2 731.6 472.3C735.8 470.6 738.9 471 741.4 471.3Z"/>
<path fill="#101A33" d="M730.4 473L756.8 473C756.5 475.7 754.7 477.4 752.4 477.4L736.8 477.4C733.7 477 731.6 475.2 730.4 473Z"/>
<path fill="#23587A" d="M-192 573.84q64 -11.34 128 0t128 0q64 -11.34 128 0t128 0q64 -11.34 128 0t128 0q64 -11.34 128 0t128 0q64 -11.34 128 0t128 0q64 -11.34 128 0t128 0q64 -11.34 128 0t128 0V720H-192Z"/>
<g>
<rect fill="#101A33" x="1004.5" y="112.8" width="10" height="453.2"/>
<path fill="#F6F0E4" d="M1014 126C1115.4 266.8 1171.5 425.2 1180 550.6L1014 550.6Z"/>
<path fill="#DCCDB4" d="M1014 126C1044 280 1054.2 434 1044 550.6L1014 550.6Z"/>
<path fill="#2C6E8F" d="M1014 354.8L1135.8 354.8C1142.9 374.1 1149.1 393.2 1154.6 412L1014 412Z"/>
<path fill="#F6F0E4" d="M1005 178.8C969.2 354.8 912.1 451.6 874 557.2C928.4 535.2 969.2 539.6 1005 544Z"/>
<path fill="#DCCDB4" d="M1005 178.8C993.7 354.8 982.8 469.2 977.4 541.1C987 541.8 996.1 542.9 1005 544Z"/>
<path fill="#101A33" d="M857.7 566L1203.8 566C1199.9 600.3 1176.7 623.2 1145.7 623.2L942 623.2C901.2 617.5 874 594.6 857.7 566Z"/>
<path fill="#F26B5B" d="M870.4 584.3L1199.5 584.3C1198.2 588 1196.6 591.4 1194.8 594.6L880.2 594.6C876.7 591.4 873.4 587.9 870.4 584.3Z"/>
</g>
<path fill="#1F4166" d="M-371.2 634.32q83.2 -15.12 166.4 0t166.4 0q83.2 -15.12 166.4 0t166.4 0q83.2 -15.12 166.4 0t166.4 0q83.2 -15.12 166.4 0t166.4 0q83.2 -15.12 166.4 0t166.4 0q83.2 -15.12 166.4 0t166.4 0V720H-371.2Z"/>
<path fill="#1B2A4E" d="M-179.20000000000002 684.72q70.4 -12.600000000000001 140.8 0t140.8 0q70.4 -12.600000000000001 140.8 0t140.8 0q70.4 -12.600000000000001 140.8 0t140.8 0q70.4 -12.600000000000001 140.8 0t140.8 0q70.4 -12.600000000000001 140.8 0t140.8 0q70.4 -12.600000000000001 140.8 0t140.8 0q70.4 -12.600000000000001 140.8 0t140.8 0V720H-179.20000000000002Z"/>
</g>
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
