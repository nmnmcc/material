# @nmnmcc/material

## 0.4.0

### Minor Changes

- [`840245f`](https://github.com/nmnmcc/material/commit/840245f10d4a7c58ccab8ae15dcec0e0ccbb8287) Thanks [@nmnmcc](https://github.com/nmnmcc)! - Add `@nmnmcc/material/adaptive`: wrappers that draw the standard components in the form each window calls for, so a layout is written once and adapts as https://m3.material.io/foundations/layout asks. The components they wrap are used unchanged. Import their styles from `@nmnmcc/material/adaptive/styles.css`, and read the new "Adaptive layouts" guide.

  - `Breakpoint` has the five breakpoints with their margins, spacer, fixed pane widths and pane counts, the three height classes, a foldable's posture (its hinges, and whether it is in the tabletop posture) from Viewport Segments and Device Posture, `paneScaffoldDirective` with `HingePolicy` as Compose computes them, and `MediumPanes`, one choice of one or two panes in medium windows that the navigation and the panes share. `Adaptive` is a headless component that follows the window and reads it before the first paint.
  - `PaneExpansion` has the drag handle between two panes: the widths it snaps to, how a release, a fling, a tap and the keys choose one, and its `separator` semantics.
  - `NavigationSuiteScaffold` draws three to five destinations as a navigation bar in compact windows and as a collapsed rail from medium up, or as a bar under two medium panes. Windows under 480dp high and the tabletop posture take a bar too. It expands the rail over the page or beside it, can open it expanded from a given breakpoint, and places the FAB. It also takes a rail footer, a FAB color, a rail that does not expand, hidden navigation for secondary pages, and either the content or the whole page scrolling. The documentation site's frame is built with it.
  - `ListDetailPaneScaffold`, `SupportingPaneScaffold` and `FeedLayout` lay out the three canonical layouts. List-detail moves focus to the pane that replaces the other, and the browser's back, the back gesture and Escape leave its detail in a single-pane window. Both pane scaffolds split at a foldable's hinge, take a drag handle (persistent resizing for list-detail, temporary for the supporting pane) and a third pane, a standard side sheet in extra-large windows. The supporting pane takes the lower part of a tall single-pane window, or of one in the tabletop posture.
  - `AdaptiveDialog` is full-screen in windows of compact width or height and basic otherwise. `AdaptiveMenu` is a bottom sheet in compact windows and a menu from medium up.

- [`840245f`](https://github.com/nmnmcc/material/commit/840245f10d4a7c58ccab8ae15dcec0e0ccbb8287) Thanks [@nmnmcc](https://github.com/nmnmcc)! - The full-screen `Dialog` gains its bottom action bar: buttons in the new `actionBar` slot sit at the end of a 56dp bar across the dialog, on surface, which rises to level 2 while content scrolls under it. `DockedDatePicker` and `DatePicker` buttons with a keyboard shortcut now show it in a plain tooltip, such as "Previous year (Shift+Page up)", which screen readers also read as the button's description. Shift+Y opens the modal `DatePicker`'s year list, and Shift+M and Shift+Y now work from a focused day in `DockedDatePicker`, where focus lands when the calendar opens.

- [`840245f`](https://github.com/nmnmcc/material/commit/840245f10d4a7c58ccab8ae15dcec0e0ccbb8287) Thanks [@nmnmcc](https://github.com/nmnmcc)! - Add `Chat` and `TreeView` to `@nmnmcc/material/extended`, each built to its own spec in the style of m3.material.io (`spec/extended/chat`, `spec/extended/tree-view`). `Chat` shows a conversation, or a chat with an assistant: message bubbles grouped by author and day, delivery status and retry, typing, Jump to latest, the reader's place kept while reading back, and a composer that grows to six lines. `TreeView` shows a hierarchy whose items act, are selected or are checked, with checks that reach everything under a parent, children that load when a parent opens, density, right to left, and the WAI-ARIA tree view keys.

- [`840245f`](https://github.com/nmnmcc/material/commit/840245f10d4a7c58ccab8ae15dcec0e0ccbb8287) Thanks [@nmnmcc](https://github.com/nmnmcc)! - `Menu` takes `orientation: "horizontal"`: items in a row inside a fully rounded container, with icon-only items (`iconOnly` on `MenuItem`), groups, upright dividers and Right/Left keys, measured to the `md.comp.menus.horizontal` tokens. It scales up from its anchor and fades, as Compose's `DropdownMenu` does, so its round ends are never cut flat. A selected item's full corners are half its height, so its morph to and from medium corners never flashes a square. Menus that scroll keep a scrollbar on screen even where the system's scrollbars are overlays, and vibrant menu items turn their icons tertiary when hovered, focused or pressed.

- [`840245f`](https://github.com/nmnmcc/material/commit/840245f10d4a7c58ccab8ae15dcec0e0ccbb8287) Thanks [@nmnmcc](https://github.com/nmnmcc)! - `ScrollField` now draws the caret the specs show in its text field: a 2dp primary bar, 48dp tall, at the selection, blinking 500ms on and 500ms off as Compose's cursor does, steady under reduced motion, hidden while a range is selected and drawn in CanvasText in forced colors. It replaces the thinner native caret. The new `PlaceScrollFieldCaret` mount draws it.

  A swipe, a mouse drag, a wheel or a trackpad now ends as Compose Material 3's scroll field does: a fling carries on along Android's spline decay at the release speed and then snaps onto a value on Compose's pager spring, where it used to be the browser's momentum and CSS snapping. A fast fling crosses many values, so long lists stay quick to scroll, and a press on a moving list stops it. Looping lists now repeat enough to cover the fastest fling.

- [`840245f`](https://github.com/nmnmcc/material/commit/840245f10d4a7c58ccab8ae15dcec0e0ccbb8287) Thanks [@nmnmcc](https://github.com/nmnmcc)! - `TimePickerDialog` lays out its dial to fit the window, as the time picker guidelines ask: without an `orientation` it is horizontal in a landscape window and vertical in a portrait one, as Compose's `TimePickerDefaults.layoutType()` does. A short window no longer cuts off or scrolls the vertical dial. Pass `orientation` to keep a fixed layout.

### Patch Changes

- [`840245f`](https://github.com/nmnmcc/material/commit/840245f10d4a7c58ccab8ae15dcec0e0ccbb8287) Thanks [@nmnmcc](https://github.com/nmnmcc)! - A modal `BottomSheet` without `snapPoints` no longer opens over the whole window. When its content is taller than half the window, it opens at half the window, as the bottom sheet guidelines require. The handle, the arrow keys or a swipe then pull it up to its full height, where the content scrolls. Each move is reported with `Snapped`, and the next open starts at half again. A sheet no taller than half the window still opens at its content's height.

- [`840245f`](https://github.com/nmnmcc/material/commit/840245f10d4a7c58ccab8ae15dcec0e0ccbb8287) Thanks [@nmnmcc](https://github.com/nmnmcc)! - `Carousel` items with `onPress` now change shape when pressed, as the carousel's accessibility guidance shows: the pressed item grows 10dp along the carousel on the fast spatial spring, its neighbours give way, and it springs back on release (not under reduced motion). In a horizontal carousel, Up and Down now leave the carousel for the next or previous focusable element on the page, such as a Show all button, where they used to do nothing. A new `disabled` option on an item draws it at 38% (its outline at 12%), marks it `aria-disabled` and leaves it out of Tab, the arrow keys and activation.

- [`840245f`](https://github.com/nmnmcc/material/commit/840245f10d4a7c58ccab8ae15dcec0e0ccbb8287) Thanks [@nmnmcc](https://github.com/nmnmcc)! - `Dialog` now fits windows smaller than its 560dp limits. A basic dialog in a window narrower than 608dp keeps 24dp from each side and wraps its text, where it used to overflow the right edge. In a short window the dialog shrinks to keep 24dp above and below, and its body scrolls with the actions in view, where it used to run off the bottom with the actions out of reach.

- [`840245f`](https://github.com/nmnmcc/material/commit/840245f10d4a7c58ccab8ae15dcec0e0ccbb8287) Thanks [@nmnmcc](https://github.com/nmnmcc)! - `PlainTooltip` now follows the `md.comp.plain-tooltip` size tokens. It is at least 40dp wide and at most 56dp tall, which is three lines of text. Text that runs past the third line ends in an ellipsis instead of growing the tooltip. The trigger's accessible description still carries the whole text.

- [`840245f`](https://github.com/nmnmcc/material/commit/840245f10d4a7c58ccab8ae15dcec0e0ccbb8287) Thanks [@nmnmcc](https://github.com/nmnmcc)! - `DateRangePickerDialog` goes full-screen only in a compact window (narrower than 600dp), as the guidelines' breakpoints are window widths. A medium or expanded window that is too short for the 696dp dialog now keeps the dialog and shortens it, its months scrolling, instead of covering the screen. The range picker's hidden weekday headers no longer stretch the dialog's viewport, so the dialog can no longer be scrolled out of view.

## 0.3.0

### Minor Changes

- [`d6569a1`](https://github.com/nmnmcc/material/commit/d6569a119f89b2a628b6be11fbf7a6f3de808135) Thanks [@nmnmcc](https://github.com/nmnmcc)! - Add `@nmnmcc/material/extended`: components Material 3 has no page for, built on its color, type, shape and motion to specs of their own in `spec/extended/`. The first are eight SVG charts: `LineChart`, `AreaChart`, `BarChart`, `ScatterChart`, `BubbleChart`, `PieChart` (with `DoughnutChart`), `PolarAreaChart` and `RadarChart`, on a shared `Chart` foundation with an eight-role palette, crosshair tooltips, legend toggles, keyboard navigation and a data table for assistive technology. Import their styles from `@nmnmcc/material/extended/styles.css`. Alongside them, `DataTable` (spec in `spec/extended/data-tables/`): sortable columns, row selection, pagination with a page size menu, a footer row and four densities, from rows in hand or a page at a time from an Effect `Query` whose arguments are the table's `DataTableRequest`.

## 0.2.0

### Minor Changes

- [`16ef46c`](https://github.com/nmnmcc/material/commit/16ef46c88e3b88d67fe520e6ff65c2b55a7c2c2c) Thanks [@nmnmcc](https://github.com/nmnmcc)! - Move every component by one set of motion rules.

  - Add `--md-motion-{fast,default,slow}-{spatial,effects}`: each spring's duration and easing in one variable, declared for both motion schemes, so `transition: color var(--md-motion-fast-effects)` names a spring once.
  - A text field's stroke thickens on focus at the same speed in both styles: the outline and the filled active indicator both grow on the fast spatial spring and change color on the fast effects spring, as Compose's text field does. Before, the outline thickened on the effects spring. The 3dp focused stroke follows the spec's diagram where the filled field's tokens disagree (2dp against 3dp).
  - The filled text field's active indicator is now drawn as a border, so it stays visible in forced colors.
  - The date pickers' date inputs (the input modes of the modal pickers and the docked picker's field) are now outlined text fields, drawn by the same markup and stylesheet as `TextField`. They look, move and respond as a text field does, and their calendar button is the text field's trailing icon button. Their `.md-date-picker__field-*` classes give way to the text field's `.md-text-field__*` ones. The root keeps `md-date-picker__field`, and the calendar button keeps `md-date-picker__field-trailing`.
  - The segmented button's checkmark reveals on the same spring that widens it.
  - Movement that must not pass where it stops now follows Compose: its spring, with the progress held within bounds as Compose's `coerceIn` holds it. The bottom app bar and docked toolbar hide on the fast spatial spring and the floating toolbar on the default effects spring, instead of fixed easing curves. The full-screen search view expands on the slow spatial spring and collapses on the default spatial one, and the docked view uses fast spatial both ways, instead of the effects spring. The outlined text field's notch opens on the label's own spring rather than running ahead of it.
  - Reduced motion now stops every spatial spring in both schemes, and only movement: fades and color changes that some components turned off (date and time pickers, search, segmented buttons, cards, lists) keep running, as the spec asks. The text field's notch and the search view, which kept moving under reduced motion, now stop.
  - Add `--md-focus-ring-animation`, the focus indicator's growth, which every component now shares. Chips and navigation rail items no longer play it under reduced motion.

- [`16ef46c`](https://github.com/nmnmcc/material/commit/16ef46c88e3b88d67fe520e6ff65c2b55a7c2c2c) Thanks [@nmnmcc](https://github.com/nmnmcc)! - Date pickers speak 81 languages.

  - With `locale` set, every word of the date pickers comes in the language. 81 languages and regional variants are built in. Most words are the official translations of Compose Material 3 and Material Components for Android. The names of the year and month lists come from the browser's CLDR data. Neither source has Clear, Previous year, Next year or Open calendar, so those are the library's own translations. A locale takes its nearest translation (`zh-SG` simplified Chinese, `es-MX` Latin American Spanish, `pt-AO` European Portuguese). `labels` still overrides any word. Without `locale`, the words follow the browser's language.
  - The error under a typed date now follows Compose and names the date: "Date not allowed: Sep 3, 2025". In `labels.invalidDate`, `%1$s` stands for the date.
  - Days in the calendar and years in the year lists are bare numbers in the locale's digits, as in Compose: Chinese, Japanese and Korean calendars no longer show 21日 or 2025年 in every cell, and Arabic ones use Arabic-Indic digits where the locale does.
  - Dates are always Gregorian, as the grid is, even for a locale whose own calendar is another, such as `th-TH` or `ar-SA`.
  - Typed dates may use the date suffixes of Chinese, Japanese and Korean, such as 2025年8月21日.
  - Each picker sets `lang` to its `locale`, so Han characters take the glyphs of the language and screen readers speak its words.
  - In right-to-left pages, the previous and next month and year buttons point the other way.

### Patch Changes

- [`16ef46c`](https://github.com/nmnmcc/material/commit/16ef46c88e3b88d67fe520e6ff65c2b55a7c2c2c) Thanks [@nmnmcc](https://github.com/nmnmcc)! - The outlined text field's outline is one continuous stroke at any sub-pixel offset or device scale: a single element draws it and a clip-path cuts the notch, which opens by the label's measured width, instead of three pieces whose joints showed hairlines and whose rounded and square parts drew the stroke at different depths. Bottom sheets, side sheets and the modal navigation drawer no longer show a hairline at the window edge while their spring overshoots: the surface's extension now starts 2px under it instead of only touching it.

- [`5c9e086`](https://github.com/nmnmcc/material/commit/5c9e0866538627032d2b4a6093f7b061872a06bc) Thanks [@nmnmcc](https://github.com/nmnmcc)! - The FAB menu's icon no longer jumps up and down as the menu opens and closes. The FAB's icon and the close icon now keep their resting sizes and scale between them, rather than animating their font size, which moved the glyph by whole pixels as the spring started and settled.

- [`2101d7d`](https://github.com/nmnmcc/material/commit/2101d7d046987228c5451d8e814993b989f65559) Thanks [@nmnmcc](https://github.com/nmnmcc)! - `Tabs` no longer flashes both panels when the selected tab changes. The panel being left now goes in the same frame the new one appears. Before, it stayed visible below the new panel for a frame or more while the kit waited for an exit that the spec never gives panels.

## 0.1.1

### Patch Changes

- [`9f06f82`](https://github.com/nmnmcc/material/commit/9f06f8266125599bdf827874f90add39a13dea42) Thanks [@nmnmcc](https://github.com/nmnmcc)! - The package's `exports` point at the built JavaScript and type declarations in `dist/`. In 0.1.0 they pointed at the TypeScript sources in `src/`, which only bundlers that compile dependencies could load.

## 0.1.0

### Minor Changes

- First release: Material 3 Expressive components, foundations (color, type, shape, motion, elevation, theme) and the pinned specification, for `effect/ui`.
