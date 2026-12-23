# Field

A label, a box to write in, and a hint.

Label 16 / 600 above, 6 apart. Box 48 tall, 14 side padding, 1.5 `line-strong` border, radius 4, text 17. Hint 15 below in `ink-subtle`. Text areas start at 112. Checkbox and radio 22, in a 44 row.

## States
- Hover: border to `ink-muted`. Focus: navy border and 2px navy outline.
- Error: `rg-field--invalid` on the wrapper, `aria-invalid="true"` on the box, and the hint turns into the fix, in `danger`.
- Disabled: 55% opacity, and say why nearby.

## Rules
- The label is always visible. A placeholder is an example, never the label.
- One column, in the order people think: name, then how to reach them, then details.
- Ask only for what you will use. Mark optional ones "(optional)" / "(לא חובה)".
- Errors name the fix: "Add the ending, for example .com", not "Invalid email".
- Email, phone and links stay `dir="ltr"` inside Hebrew forms.
