# Nav

The bar at the top of every website page.

Height 72, `cream-raised`, 1px `line` underneath. Content sits in `rg-container`.

- **Name** in the headline font at 28, after the mark (`rg-mark`, 34 x 26: a sun on the sea). It links home.
- **Links**: 3 to 5, one word each if possible, 16 / 600, 14 of side padding. The current page has `aria-current="page"` and a 3px coral line under it.
- **One small primary button**, or none.
- **Sticky** only on pages longer than three screens.
- **Phones (under 760)**: links hide, `rg-nav__menu` shows a Menu button that opens the same links as a list, 48px rows. Set `aria-expanded`.
- **Hebrew**: the name moves to the right by itself.

Don't add a search box, icons beside links, or a second row.
