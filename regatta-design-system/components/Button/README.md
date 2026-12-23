# Button

Something the reader can do.

| Size | Class | Height | Side padding | Text |
|---|---|---|---|---|
| Large | `--lg` | 56 | 28 | 18 / 600 |
| Default | | 48 | 22 | 16 / 600 |
| Small | `--sm` | 36 | 14 | 15 / 600 |

Radius 4, border 1.5. Never a pill. Gap to an icon 8, icon 20.

## Variants
- **Primary** `--primary`: navy fill, `on-navy` text. One per section.
- **Default**: `cream-raised` with a `line-strong` border.
- **Ghost** `--ghost`: no box. For Cancel and for nav.
- **Danger** `--danger`: outlined in `danger`. Never a filled red.
- On navy (inside `rg-on-tide`): primary turns cream with navy text, default turns into an outline.

## States
- Hover: primary goes to `navy-hover`; default darkens its border to `ink`; an arrow moves 3px forward.
- Pressed: moves down 1px. Focus: 2px navy outline, 2px away.
- Disabled: 45% opacity. If it is busy, say so in the label ("Saving…").
- Phones: buttons in a hero go full width only when there are two or more.
- Hebrew: `rg-btn__arrow` flips by itself.

## What to write
Verb first, then the result, 4 words at most: "Create a presentation", "Send the invitation", "יצירת מצגת". In Hebrew use the noun form (שליחה, פתיחה), which speaks to everyone.

Not: "Submit", "Click here", "OK", "לחצו כאן". No coral buttons: white on coral is 3:1.
