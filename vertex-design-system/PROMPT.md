Build this using the **Vertex** design system. Vertex is for developer tools, SaaS and modern tech product sites. It is precise and quiet: a cool neutral background, one electric-blue accent, mono type for anything a machine would print, and a 4px grid under everything. Follow these rules exactly.

## Colours (light / dark)
Define every colour as a CSS variable. Light values go on `:root`. Dark values go under `@media (prefers-color-scheme: dark)` and `[data-theme="dark"]`.

| Token | Light | Dark | Use |
|---|---|---|---|
| canvas | #f6f7f9 | #0a0c11 | Page background |
| surface | #ffffff | #11141b | Cards, nav, inputs, menus |
| surface-sunken | #edeff3 | #07080c | Code blocks, table headers, tab tracks |
| line | #d9dde5 | #232834 | Hairline dividers, card borders |
| line-strong | #7d8698 | #5f687b | Input and checkbox borders |
| ink | #0d1017 | #eceff4 | Headings and body text |
| ink-muted | #4f5868 | #a3abba | Leads, descriptions |
| ink-subtle | #646d7f | #8a93a5 | Timestamps, hints, placeholders only |
| ion | #2b50f5 | #7d96ff | The brand accent: primary buttons, links, active states, focus ring |
| ion-hover | #1e3cd0 | #9db0ff | Hover state of ion |
| ion-soft | #e6ebff | #1a2350 | Tinted backgrounds (info badges, selected rows) |
| on-ion | #ffffff | #0a0c11 | Text on an ion fill |
| flux | #f2600c | #ff7a2e | Orange spice: one "New" badge or one highlight per screen |
| flux-ink | #b84300 | #ff9a5c | Orange as text |
| on-flux | #0d1017 | #0a0c11 | Text on a flux fill |
| success / success-soft | #0e7c53 / #e2f4ec | #3ccb8b / #0f2a20 | Status only, always with a word |
| warning / warning-soft | #9a5200 / #fdf0dc | #f2b347 / #2e2108 | Status only, always with a word |
| danger / danger-soft | #c8281c / #fde6e3 | #ff6b5e / #341311 | Errors, destructive actions |
| inverse / inverse-ink / inverse-muted / inverse-line | #0d1017 / #f6f7f9 / #a3abba / #2a303c | #eceff4 / #0a0c11 / #4f5868 / #c4c9d3 | Dark bands (footer, announcement bar), which flip in dark mode |

Rules: ion is the only brand colour in the UI. Never put hard-coded white text on ion; use on-ion. No gradients in the UI. Every text pair must pass WCAG AA (4.5:1).

## Typography (Google Fonts)
`Bricolage Grotesque` (display), `Instrument Sans` (UI and body), `JetBrains Mono` (labels, data, code).

| Style | Font | Size / line height | Weight | Tracking |
|---|---|---|---|---|
| display-xl | Bricolage | 72/72 (44/48 on phones) | 700 | -0.035em (hero, once per page) |
| display-l | Bricolage | 56/60 | 700 | -0.03em |
| heading-1 | Bricolage | 40/44 | 650 | -0.025em |
| heading-2 | Bricolage | 30/36 | 650 | -0.02em |
| heading-3 | Instrument Sans | 22/28 | 600 | -0.01em |
| body-l | Instrument Sans | 18/28 | 400 | Leads, max 60ch, ink-muted |
| body | Instrument Sans | 16/26 | 400 | |
| body-s | Instrument Sans | 14/22 | 400 | |
| label | Instrument Sans | 14/20 | 600 | Buttons, tabs, nav |
| eyebrow | JetBrains Mono | 12/16 | 500 | 0.08em, UPPERCASE, ion, with a 6px dot before it |
| code | JetBrains Mono | 14/22 | 400 | |
| data | JetBrains Mono | 13/20 | 500 | Always `tabular-nums` |

Headings use `text-wrap: balance` and sentence case. Never set paragraphs in the display font or headlines in mono.

## Spacing, layout, shape
- **Spacing (4px base):** 4, 8, 12, 16, 24, 32, 48, 72, 96. Card padding is 24. Section padding is 96 on desktop and 72 on phones.
- **Layout:** max content width 1200px. Side gutter is fluid from 16px to 40px. Use grid or flex with `gap`, never margins between siblings. Left-align; centre only a short CTA band. Nav height is 64px.
- **Radius:** 4 (badges, checkboxes), 6 (buttons, inputs, tabs), 10 (cards, banners, code), 16 (large panels). Use 999 only for status dots. **Buttons are never pills.**
- **Depth:** separate things with a 1px `line` border first.
  - shadow-sm `0 1px 2px rgba(13,16,23,.06)` on inputs.
  - shadow-md `0 1px 2px rgba(13,16,23,.06), 0 8px 24px -8px rgba(13,16,23,.14)` on hover and menus.
  - shadow-lg `0 2px 4px rgba(13,16,23,.06), 0 24px 48px -12px rgba(13,16,23,.22)` on dialogs and the hero product shot.
- **Texture:** the only one is the hero background, a 16px dot grid in `line`.
- **Motion:** 150ms ease-out for colour and border changes. Cards lift 2px on hover and button arrows nudge 2px. No parallax and no invisible-until-scrolled reveals. Honour `prefers-reduced-motion`.
- **Focus:** a solid 2px ion outline with a 2px offset on every interactive element.

## Components (class prefix `vx-`)
- **Button:** 40px tall (48 large, 32 small), radius 6, label style.
  - Primary: ion fill with on-ion text, one per section.
  - Default: surface with a line-strong border.
  - Inverse: ink fill with canvas text.
  - Ghost: transparent.
  - Danger: danger outline, never a filled red.
  - Links that go somewhere can end with an arrow "→" that nudges on hover.
- **Badge:** 22px tall, radius 4, mono 12px. Default is surface-sunken with ink-muted text. Tones: info (ion-soft), new (flux fill), success, warning, danger (soft fills), with an optional status dot.
- **Card:** surface with a 1px line border, radius 10, padding 24. Optional 36px icon square (ion on ion-soft). Title in heading-3, text in body-s ink-muted. A mono meta row is pinned to the bottom above a hairline. Grid uses `repeat(auto-fit, minmax(220px, 1fr))`.
- **Nav:** sticky, surface with a bottom line border. Text wordmark on the left, then 4–6 links, then Log in (ghost) and Sign up (primary small). Links collapse to a Menu button under 640px.
- **Hero:** eyebrow, display-xl headline with one phrase in ion, body-l lead, primary CTA, and a copyable `$ command` chip with a dashed border. Size it to its content, never 100vh.
- **Tabs:** segmented control. Sunken track with a 3px inset; the selected tab sits on surface with shadow-sm.
- **Field:** label above, input below (40px, line-strong border, radius 6), hint underneath. When invalid, the border and hint turn danger and the input gets `aria-invalid`.
- **Timeline / changelog:** a 1px left rail in line with mono dates. The newest entry gets a filled ion dot with an ion-soft halo.
- **Spec table:** mono uppercase header on surface-sunken. Numbers are right-aligned, mono and tabular. At most one ion-highlighted cell per column.
- **Banner:** radius 10 on a soft tone, with a 20px stroke icon and a bold state word ("Deploy failed."). The announcement bar is an inverse strip.
- **Code block:** sunken well, line border, radius 10, title bar with a Copy button. Syntax colours: keywords ion, strings success, numbers flux-ink, comments ink-subtle.
- **Footer:** on inverse. Wordmark plus tagline, 3 link columns with mono uppercase headings, a status line with a green dot, and a mono legal row.

## Icons and imagery
Use Lucide-style outline icons (24px grid, 1.75px stroke, round caps) at 16 or 20px in `currentColor`. No emoji. No stock-photo heroes: the product UI, a code sample or a deploy log is the image.

## Voice
Direct, technical, calm. Use real, checkable numbers ("Cold starts under 5 ms", "38 regions"), no superlatives and no exclamation marks. Write in sentence case and address the reader as "you". Buttons start with a verb and name the result ("Create project", never "Submit"). Errors say what happened and how to fix it, with no apology.

## Avoid
Purple-to-blue gradients, glassmorphism, pill-shaped buttons, rounded-xl on everything, coloured left-border accents on cards, emoji icons, Inter or Space Grotesk, centred-everything layouts, and fake stats.
