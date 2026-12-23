# Tabs

Two to four views of the same thing, one at a time.

Track in `cream-deep`, padding 4, radius 6. Each tab 40 tall, 16 side padding, 16 / 600, radius 4. The open tab is a navy fill with `on-navy` text.

- One or two words, nouns: "Summary", "Terms", "Practice" / "סיכום", "מושגים", "תרגול".
- The first tab is the one most people want.
- Behaviour: `role="tablist"`, `role="tab"`, `aria-selected`, and arrow keys move between tabs (left and right swap in Hebrew). `Regatta.tabs()` in bundle.js does this; give each tab `aria-controls` with the id of its `rg-tabpanel`.
- On phones the track scrolls sideways inside itself.
- Don't hide something everyone needs behind a tab. Don't use tabs as page navigation.
