# @nmnmcc/material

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
