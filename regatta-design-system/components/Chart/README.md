# Chart

A picture of numbers that proves one sentence.

## Which one
- **Bars** (`rg-chart`): compare amounts. The default.
- **Share bar** (`rg-share` + `rg-legend`): parts of one whole, 2 to 4 parts. Use it instead of a pie.
- **Grid of 100** (`rg-waffle`): one percentage on a slide. `--rows` is the tens, `--cells` the ones.

## Sizes
Bars 24 thick on a page, 88 on a slide; 4px round at the far end, square at the baseline. Labels at the start, values at the tip in `ink`, bold. Longest bar: set `--max` to just above the biggest value. Bars always start at zero.

## Colour
- One series: every bar `chart-1`.
- The title is about one bar: add `--focus` and `data-key`. That bar turns `chart-2`, the rest `chart-rest`.
- Several series: `chart-1`, `chart-2`, `chart-3`, `chart-4`, always in that order. A fifth becomes "Other".
- These four were checked for colour-blind readers in both themes. Don't swap in `navy` or `coral`.

## Rules
- The title is the finding: "Most fresh water is locked in ice". The source line says what was measured and by whom.
- Every value is written out, so no axis and no gridlines are needed.
- Never 3D, never two scales in one chart, never invented data.
- Hebrew: bars grow from right to left. Percentages get `dir="ltr"`.
