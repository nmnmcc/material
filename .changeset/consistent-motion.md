---
"@nmnmcc/material": minor
---

Move every component by one set of motion rules.

- Add `--md-motion-{fast,default,slow}-{spatial,effects}`: each spring's duration and easing in one variable, declared for both motion schemes, so `transition: color var(--md-motion-fast-effects)` names a spring once.
- A text field's stroke thickens on focus at the same speed in both styles: the outline and the filled active indicator both grow on the fast spatial spring and change color on the fast effects spring, as Compose's text field does. Before, the outline thickened on the effects spring. The 3dp focused stroke follows the spec's diagram where the filled field's tokens disagree (2dp against 3dp).
- The filled text field's active indicator is now drawn as a border, so it stays visible in forced colors.
- The date pickers' date inputs (the input modes of the modal pickers and the docked picker's field) are now outlined text fields, drawn by the same markup and stylesheet as `TextField`. They look, move and respond as a text field does, and their calendar button is the text field's trailing icon button. Their `.md-date-picker__field-*` classes give way to the text field's `.md-text-field__*` ones. The root keeps `md-date-picker__field`, and the calendar button keeps `md-date-picker__field-trailing`.
- The segmented button's checkmark reveals on the same spring that widens it.
- Movement that must not pass where it stops now follows Compose: its spring, with the progress held within bounds as Compose's `coerceIn` holds it. The bottom app bar and docked toolbar hide on the fast spatial spring and the floating toolbar on the default effects spring, instead of fixed easing curves. The full-screen search view expands on the slow spatial spring and collapses on the default spatial one, and the docked view uses fast spatial both ways, instead of the effects spring. The outlined text field's notch opens on the label's own spring rather than running ahead of it.
- Reduced motion now stops every spatial spring in both schemes, and only movement: fades and color changes that some components turned off (date and time pickers, search, segmented buttons, cards, lists) keep running, as the spec asks. The text field's notch and the search view, which kept moving under reduced motion, now stop.
- Add `--md-focus-ring-animation`, the focus indicator's growth, which every component now shares. Chips and navigation rail items no longer play it under reduced motion.
