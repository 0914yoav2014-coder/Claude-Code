# Slide

A 16:9 presentation slide, drawn on a 1280 x 720 board that scales to any width.

There are 14 kinds. Pick by the job, not by the look.

| Kind | Class | Its one job | Limit |
|---|---|---|---|
| Title | `--title rg-slide--tide` | Ask the question the talk answers | 8 words, 1 line under it |
| Agenda | `--agenda` | Show the parts and where we are | 3 to 5 rows |
| Section opener | `--section` | Announce a part | 1 numeral, 5 words |
| Text and picture | `--picture` | Explain one idea | 3 points, 15 words each |
| Steps | `--steps` | A process in order | 3 or 4 panels |
| Statement | `--statement rg-slide--tide` | The sentence to remember | 12 words, once a deck |
| Big number | `--number` | One figure and what it means | 1 number, 1 sentence, a source |
| Comparison | `--comparison` | Two things side by side | 2 points each side |
| Chart | `--chart` | A finding, proved | 6 bars at most, a source |
| Table | `--table` | Exact values to look up | 5 rows, 3 columns |
| Timeline | `--timeline` | What happened when | 3 to 5 dates |
| Quote | `--quote` | Someone else's exact words | 25 words, always the source |
| Quiz | `--quiz` | Check the class is with you | 4 options, then a second slide with the answer |
| Closing | `--closing rg-slide--tide` | Thanks, questions, sources | 5 words |

## Sizes

| Part | On 1280 x 720 | On 1920 x 1080 |
|---|---|---|
| Side margins | 72 | 108 |
| Top margin / bottom margin | 56 / 84 | 84 / 126 |
| Title | 72 | 108 |
| Heading | 48 | 72 |
| Body and bullets | 26 | 39 |
| Text inside a step or timeline column | 24 | 36 |
| Kicker, footer, source | 18 | 27 |
| Pennant in the kicker | 42 x 28 | 63 x 42 |

Nothing is smaller than 18. If it does not fit, make two slides.

## Rules

- Headings state the finding: "Most fresh water is locked in ice", not "Fresh water".
- The kicker, heading and footer never move between slides.
- One sun and one highlighted word per slide. The sun belongs to the title and closing slides.
- Alternate grounds: never more than four cream slides in a row without a navy or split one.
- Numbers come from a source, and the source sits in the footer.
- Hebrew: put `dir="rtl" lang="he"` on the slide. Everything mirrors, the scene too. Numbers and percentages get `dir="ltr"`.

## Markup

```html
<section class="rg-slide rg-slide--picture" dir="rtl" lang="he">
  <div class="rg-slide__in">
    <div class="rg-slide__top">
      <p class="rg-slide__kicker"><span class="rg-pennant rg-pennant--science"></span>המסע של טיפה</p>
      <h2 class="rg-slide__heading">השמש מרימה מים מהים</h2>
    </div>
    <ul class="rg-slide__list"><li>…</li></ul>
  </div>
  <figure class="rg-slide__pic"><img src="…" alt="…"></figure>
  <p class="rg-slide__foot"><span>מחזור המים</span><span dir="ltr">4</span></p>
</section>
```

Every size inside is `calc(N * var(--u))`, where `--u` is 1/1280 of the slide's width. Never put such a size on `.rg-slide` itself: it is the container, so the value would follow the page instead.

For Claude Slides, use the ready stylesheet in Recipes.
