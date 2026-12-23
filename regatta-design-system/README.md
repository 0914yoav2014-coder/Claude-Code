# Regatta

Regatta is one look for three jobs: school presentations, presentations for family and friends, and websites that have to look official. It works in English and in Hebrew.

It borrows from a printed sailing race programme: a cream page, big flat navy fields, one coral sun, and a set of small flags that tell you what you are looking at. It should feel classic, trustworthy and warm. If a page looks like pale beige with small text, it isn't Regatta yet: add a navy field, a picture or a larger headline.

## The five things that make it Regatta

1. **Cream page, navy fields.** The page is `cream`. Weight comes from whole blocks of `tide` navy: a title slide, a hero, one card in a group, the footer.
2. **One sun.** The sun on the sea appears once per screen, on the hero, the cover, or a title or closing slide.
3. **One highlighted word.** A coral stripe sits behind the single most important word of the headline.
4. **A pennant.** Every deck, card or page section carries the flag of its subject.
5. **Big serif, plain text.** Headlines in DM Serif Display, everything else in Assistant.

## How to use it

The components are plain HTML with `rg-` classes. Load the tokens and `components/bundle.css`, then copy the markup from a component's preview. `components/bundle.js` is optional: it draws the scene and makes tabs work. For a chat, copy the Prompt section instead.

## Voice

Say it the way you would say it to one person across a table: clear, warm, no showing off.

- **Lead with the point.** "Most fresh water is locked in ice", not "Fresh water: an overview".
- **Short sentences, everyday words.** One idea in each.
- **Real facts only.** Every number, date and quote has a source, or it stays out.
- **Sentence case** in English. No ALL CAPS, no exclamation marks in interfaces. "Thank you!" on a last slide is fine.
- **Buttons start with a verb** and name the result: "Send the invitation".
- **Errors say what happened and what to do**, with no apology and no blame.

| Write | Not |
|---|---|
| Rain equals rivers plus evaporation. | In this presentation we will discuss the water cycle. |
| Say you are coming | Submit |
| You are offline. Connect and press Send again. | Oops! Something went wrong |
| Grandma turns eighty | Birthday event 2027 |

### Hebrew

- Speak in the plural: "כתבו", "בחרו". For buttons use the noun form: "שליחה", "יצירת מצגת".
- Write in Hebrew, don't translate. "מה נלמד היום" beats "תוכן עניינים".
- Use a maqaf (־) for "כ־9 ימים" and proper gershayim (״) in "תנ״ך", "דו״ח".
- No nikud, except in Bible verses, poems, and a word that would be misread.
- Keep names, web addresses and formulas in their own language with `dir="ltr"`.

## Colour

Cream carries the page, navy carries the meaning, coral marks one thing. Name tokens, never hex values.

| Token | Cream (light) | Night (dark) | Use |
|---|---|---|---|
| `cream` | #F6F0E4 | #0E1424 | Page and slide ground |
| `cream-raised` | #FBF7EF | #161D31 | Cards, inputs, nav, table rows |
| `cream-deep` | #EADFCB | #1F2740 | Small panels: tab tracks, neutral badges |
| `line` | #DCCDB4 | #2E3753 | Hairlines and card outlines |
| `line-strong` | #857660 | #717B98 | Borders of things you can press or fill in |
| `ink` | #141C33 | #F6F0E4 | Headings and text |
| `ink-muted` | #4A5068 | #C9CEDD | Leads, descriptions |
| `ink-subtle` | #585D71 | #A3AAC0 | Hints, sources, dates |
| `navy` | #1B2A4E | #9DB2EC | Primary buttons, links, focus, big numbers |
| `navy-hover` | #12203F | #BFCDF3 | Hover of navy |
| `navy-soft` | #DFE4EF | #24335A | The key row, info banners |
| `on-navy` | #FFFFFF | #0E1424 | Text on `navy` |
| `tide` | #1B2A4E | #1B2A4E | Navy fields. The same in both themes |
| `on-tide` / `on-tide-muted` | #F6F0E4 / #C5CBDB | the same | Text on `tide` |
| `navy-bright` | #AFC0EA | #AFC0EA | Links and focus on `tide` |
| `coral` | #F26B5B | #FF8A7A | The sun, dots, flags. Never behind white text |
| `coral-ink` | #A63A2A | #FF9D8F | Coral as small text |
| `coral-soft` | #FCDCD7 | #3A1F25 | Selected text |
| `highlight` | #F26B5B | #C8483A | The stripe behind the key word |
| `highlight-on-tide` | #C8483A | #C8483A | The stripe on navy |
| `success` / `success-soft` | #2F6B4A / #DCEDE2 | #7FD3A0 / #14291F | A state, always with a word |
| `warning` / `warning-soft` | #855600 / #F6E7C8 | #E9B54A / #2E2209 | A state, always with a word |
| `danger` / `danger-soft` | #B3261E / #F8DCD8 | #FF8A80 / #3A1618 | Errors, deleting |
| `sea` | #2C6E8F | #2C6E8F | Drawings and flags. Never buttons or links |

`dusk-1`, `dusk-2`, `sea-deep`, `sea-abyss`, `sail`, `sail-shade` and `hull` belong to the drawings. `chart-1` to `chart-4` and `chart-rest` belong to charts.

### Rules

- **White on coral is 3:1. Never do it.** Text on coral is `tide` navy (4.7:1). Coral words are `coral-ink`.
- Text is at least 4.5:1 on its ground in both themes. Borders of controls and focus rings are at least 3:1.
- The stripe is for headlines of 24px and up only, because cream on `highlight-on-tide` is 4.2:1.
- One coral moment per screen besides small dots and flags: the sun, or the stripe, or a "New" badge.
- Keep `cream-deep` small. A full-width beige section looks dull; use `tide` or nothing.
- Status colours mean a status. Red and green never decorate.
- No gradients, no transparency over photos, no colour outside this table.

## Themes

**Cream** is the main theme: slides, print, daytime. **Night** is for dark rooms and dark-mode readers.

- `navy` changes role: dark on cream, light blue on Night, with dark text on it. Use `on-navy` for the text and it always works.
- `tide` stays navy in both, so title slides, heroes and footers look the same everywhere. Inside a navy field use `on-tide` colours, or wrap it in `rg-on-tide`.
- Set `data-theme="cream"` or `data-theme="night"` on any element. A deck uses one theme from start to end.
- Drawings keep their colours in both themes. Never invert them.

## Type

| Style | Font | Size / line | Weight | Use |
|---|---|---|---|---|
| `display-xl` | DM Serif Display | 80/84, 44 on phones | 400 | The hero headline, once |
| `display-l` | DM Serif Display | 58/64 | 400 | A big page opening |
| `heading-1` | DM Serif Display | 42/48, 32 on phones | 400 | Section titles |
| `heading-2` | DM Serif Display | 30/36 | 400 | Sub-sections, terms, quiz questions |
| `heading-3` | Assistant | 21/28 | 700 | Card and list titles |
| `body-l` | Assistant | 20/31 | 400 | Leads, 60 characters a line |
| `body` | Assistant | 17/27 | 400 | Text, 64 characters a line |
| `body-s` | Assistant | 15/23 | 400 | Meta, hints |
| `label` | Assistant | 16/20 | 600 | Buttons, links in the nav, form labels |
| `eyebrow` | DM Mono | 14/20 | 500 | The line beside a pennant |
| `data` | DM Mono | 14/20 | 400 | Times, codes, columns of numbers |
| `slide-title` | DM Serif Display | 72/78 | 400 | Title, statement and closing slides |
| `slide-heading` | DM Serif Display | 48/56 | 400 | Slide headings |
| `slide-body` | Assistant | 26/38 | 400 | Slide text |
| `slide-caption` | Assistant | 18/26 | 600 | Slide footer and sources |

Slide sizes are for a 1280 x 720 board. On 1920 x 1080 multiply by 1.5: 108, 72, 39, 27.

### Hebrew type

- **Headlines** fall back to **Frank Ruhl Libre**, which shares the contrast of DM Serif Display. Load weights 500 and 700 only, so a headline at 400 picks the 500 cut instead of a thin one.
- **Text** needs nothing: Assistant was drawn for both scripts.
- **DM Mono has no Hebrew letters.** Hebrew eyebrows, dates and table numbers use Assistant 700. The classes do this by themselves when `lang="he"` is set.
- No negative letter-spacing and no italics in Hebrew. For emphasis use weight.
- Always set both `dir="rtl"` and `lang="he"`: one mirrors the layout, the other picks the font.

### Rules

- Headlines balance their lines (`text-wrap: balance`) and never go over three.
- Never set paragraphs in the serif. Never set headlines in Assistant above 24px.
- One size jump at a time is a mistake: a headline should be at least twice its text.

## The signature

### The sun on the sea
Three rings of dusk, a half sun on the horizon, its broken reflection, one big sail, a few far ones, three bands of water. Ready-made: `Regatta.scene()` in bundle.js returns it as an `rg-scene` svg, `Regatta.wideScene()` is the hero version, and the drawing to paste is in Recipes.

- The sun touches the horizon. It is never a full circle floating on its own.
- The sail sits at the end side and overlaps the sun. The words take the start side, above the horizon.
- Under `dir="rtl"` the whole scene mirrors.
- `rg-scene--day` has a warm sky and a navy sail, for cream pages and photo stand-ins.
- Don't add clouds, birds, gradients or shadows. Don't recolour the sun.

### The stripe
`<span class="rg-hl">` behind one word, or two that belong together. It covers the lower third of the letters. Pick the word that carries the meaning: "Where does the **rain** come from?" Once per screen, headlines only.

### The pennants
Ten flags, one per subject or occasion. See Pennant.

## Space and layout

- **Scale:** 4, 8, 12, 16, 24, 32, 48, 64, 96 (`space-1` to `space-9`).
- Cards 24 inside and 24 apart. Sections 64 above and below on phones, 96 from 900px.
- Content is 1120 wide at most, with 16 to 48 of side margin.
- Align to the start side. Centre nothing but a single number, or the text of the thin announcement strip.
- `gap` sets the distance between things, never a margin on a child.
- Use logical properties: `margin-inline-start`, `inset-inline-end`, `text-align: start`. Never `left` or `right`.
- Phones: one column, 44px targets, nothing scrolls sideways except a table inside `rg-scroll`.
- Alternate grounds down a page: cream, cream with a large picture or slide, navy. Not beige, white, beige.

## Shape and depth

| Token | Size | Use |
|---|---|---|
| `radius-xs` | 2 | Pennants, photo prints |
| `radius-sm` | 4 | Buttons, badges, inputs, tabs |
| `radius-md` | 6 | Cards, tables, banners, slides |
| `radius-lg` | 10 | Dialogs |
| `radius-pill` | 999 | Dots and round letter keys only |

Corners are nearly square, like cut paper. Buttons are never pills.

A 1px `line` border comes first. Shadows are for things that lift:
- `shadow-sm` `0 1px 2px rgba(20,28,51,.08)`: a small lift, such as a menu button.
- `shadow-md` `0 1px 2px rgba(20,28,51,.06), 0 12px 24px -12px rgba(20,28,51,.24)`: a hovered card, a photo.
- `shadow-lg` `0 2px 4px rgba(20,28,51,.06), 0 30px 60px -20px rgba(20,28,51,.34)`: a dialog, a slide shown on a page.

## Motion

150ms ease-out for colour and borders. Cards lift 2px, arrows move 3px, a pressed button drops 1px. Nothing moves on its own, nothing waits for scrolling to appear, and slides change with a plain cut. `prefers-reduced-motion` turns the rest off.

## Focus

A solid 2px `navy` outline, 2px away, on everything you can reach with Tab. On navy fields it is `navy-bright`. Never remove it.

## Icons and pictures

- **Icons:** Lucide, outline, 24 grid, 2px stroke, round ends, 20px in buttons and facts, 24 in banners, always `currentColor`. Next to a word, not instead of one. No emoji.
- **Drawings:** flat fields of the palette, no outlines, no gradients. Build them from half discs, long curves and bars.
- **Photos:** real ones, 4:3 in a print frame or 16:9 in a card. No stock people. Always write `alt`.

## The name and mark

The logo is the word **Regatta** in DM Serif Display, in `ink` on cream and `on-tide` on navy, with -0.01em spacing. The mark is a small rectangle (`rg-mark`): a coral half sun over a sea band on navy. Keep clear space around it equal to the height of the "R". The mark sits before the name at the same height as its capitals. Don't stretch it, outline it, or set it in coral.

For your own site, put your name in the place of "Regatta" and keep the mark.

## Avoid

- White or cream text on coral
- Big beige sections, grey text on beige, small text in a large empty slide
- A lone half-circle as decoration, without the sea
- More than one highlighted word, or a stripe under body text
- Coloured stripes down the side of cards
- Pill buttons, glass effects, gradients, glowing shadows
- Emoji, stock photos, tilted pictures
- Tracked-out CAPITALS over headings
- Everything centred
- Invented numbers, invented quotes, "trusted by" rows
- Hebrew in DM Mono, or Hebrew without `dir="rtl"`
