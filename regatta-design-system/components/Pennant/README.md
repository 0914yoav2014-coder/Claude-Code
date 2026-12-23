# Pennant

A small flag that says which subject or occasion a thing belongs to.

There are ten. Each differs by pattern as well as colour, so they still work in black and white and for colour-blind readers.

| Pennant | Class | Use for |
|---|---|---|
| History | `--history` | History, citizenship trips, museums |
| Bible | `--bible` | Tanakh and Jewish studies |
| Literature | `--literature` | Hebrew, literature, drama |
| Maths | `--maths` | Maths, logic, computing |
| Science | `--science` | Science, biology, physics, chemistry |
| English | `--english` | English and other languages |
| Geography | `--geography` | Geography, travel, nature |
| Civics | `--civics` | Civics, school council, official pages |
| Family | `--family` | Family and friends (swallowtail) |
| Events | `--event` | Dates, parties, invitations (triangle) |

## Sizes
3:2 always. 20 in a badge, 24 (`--sm`), 30 in a page kicker, 36 by default, 42 on a slide, 72 (`--lg`). Any other width: set `--pennant`.

## Rules
- One pennant per kicker, card or badge. Pick it once per deck or page and keep it.
- It always travels with a word. A flag alone is a riddle.
- `rg-bunting` strings several together. Use it once, on an event or a cover.
- These are Regatta's own shapes, not signal flags or national flags. Don't invent new ones in new colours; combine navy, cream, coral and sea.
- Under `dir="rtl"` they mirror, so the hoist side is always at the start of the line.
