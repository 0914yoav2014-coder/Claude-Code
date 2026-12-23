# Card

One thing you can open or read, in a box of its own.

Padding 24, gap 12, radius 6, 1px `line` border, no shadow at rest. Title 21 / 700, text 17 / 27 in `ink-muted`, meta row 15 pinned to the bottom above a hairline.

## Parts, in order
1. `rg-card__media`: a 16:9 picture that runs to the edges. A photo, a drawing or a real slide.
2. `rg-eyebrow` with a pennant.
3. `rg-card__title`, 6 words.
4. `rg-card__text`, 1 or 2 sentences.
5. `rg-card__meta`: two short facts.

## Variants and states
- `--tide`: navy, for the one featured card in a group.
- `a.rg-card`: the whole card is the link. On hover it lifts 2px, gains `shadow-md` and a darker border. A plain `article` does not move.
- `rg-grid` fits as many 260px columns as there is room for, 24 apart. One column on phones.

## Don't
No coloured stripe down one side, no card inside a card, no centred text, no icon in a tinted square as the only picture.
