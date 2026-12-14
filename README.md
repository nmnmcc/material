# Material 3 for Effect UI

`@nmnmcc/material` implements [Material Design 3 (Expressive)](https://m3.material.io) for the web with `effect/ui`. State is `Schema` data, behavior is pure `init` / `update` / `view`, and side effects run as Commands, Subscriptions, and Mounts.

**Documentation:** <https://nmnmcc.github.io/material/>. It also ships with the package: the Markdown under `node_modules/@nmnmcc/material/docs/`, and the site, served offline with `npx vite preview --outDir node_modules/@nmnmcc/material/dist/docs`.

## Getting started

Install the package and its peer dependency:

```sh
pnpm add @nmnmcc/material effect
```

Import the stylesheet in your entry point. Add `fonts.css` to bundle Roboto, Google Sans, Google Sans Flex, and Material Symbols, or load those fonts yourself:

```ts
import "@nmnmcc/material/styles.css"
import "@nmnmcc/material/fonts.css"
```

Import components from `@nmnmcc/material/<Name>` (or from `@nmnmcc/material`):

```ts
import { Button } from "@nmnmcc/material/Button"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ ClickedSave: {} })

export const App = Html.component({
  name: "App",
  model: Schema.Struct({ saves: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ saves: 0 }),
  update: {
    ClickedSave: ($) => $.evolve({ saves: (n) => n + 1 })
  },
  view: (h, model) =>
    h.div(
      Button(h, { label: "Save", icon: "save", onPress: Message.ClickedSave() }),
      h.span(`Saved ${model.saves} times`)
    )
})
```

## Theming

Without a `Theme` wrapper, the stylesheet applies the baseline color scheme and follows system dark mode and contrast preferences.

Wrap any subtree in `Theme` from `@nmnmcc/material/Theme` to configure color (`Baseline` or `Dynamic` from a source hex color), mode (`light`, `dark`, `system`), motion scheme (`expressive`, `standard`), and typeface (`roboto`, `googleSansFlex`, `googleSans`). Themes nest.

```ts
import { ColorSource, defaultConfig, Theme } from "@nmnmcc/material/Theme"

Theme(h, {
  ...defaultConfig,
  color: ColorSource.Dynamic({
    source: "#6750a4",
    variant: "tonalSpot",
    contrast: 0,
    specVersion: "2025"
  })
}).children(/* ... */)
```

Foundation modules are exported alongside components: `Color`, `Elevation`, `Icon`, `Motion`, `Ripple`, `Shape`, `Theme`, `Typography`, and `Testing`.

## Components

| Category      | Modules                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------- |
| Actions       | `Button`, `ButtonGroup`, `Fab`, `FabMenu`, `IconButton`, `SegmentedButton`, `SplitButton`                       |
| Communication | `Badge`, `LoadingIndicator`, `Progress`, `Snackbar`, `Tooltip`                                                  |
| Containment   | `BottomSheet`, `Card`, `Carousel`, `Dialog`, `Divider`, `List`, `Shapes`, `SideSheet`                           |
| Navigation    | `BottomAppBar`, `NavigationBar`, `NavigationDrawer`, `NavigationRail`, `Search`, `Tabs`, `Toolbar`, `TopAppBar` |
| Selection     | `Checkbox`, `Chip`, `DatePicker`, `Menu`, `Radio`, `ScrollField`, `Slider`, `Switch`, `TimePicker`              |
| Text inputs   | `TextField`                                                                                                     |

### Extended (`@nmnmcc/material/extended`)

Components Material 3 has no page for, built on its foundations to specs in `spec/extended/`. Import their stylesheet after `styles.css`:

```ts
import "@nmnmcc/material/styles.css"
import "@nmnmcc/material/extended/styles.css"
```

| Category | Modules                                                                                                                  |
| -------- | ------------------------------------------------------------------------------------------------------------------------ |
| Charts   | `Chart`, `LineChart`, `AreaChart`, `BarChart`, `ScatterChart`, `BubbleChart`, `PieChart`, `PolarAreaChart`, `RadarChart` |
| Tables   | `DataTable`                                                                                                              |

## Browser support

Browser support is organized into three tiers (defined in `.browserslistrc`):

| Tier  | Browsers                                                                                          | Guarantee                                                         |
| ----- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **A** | Last 2 major versions of Chrome, Edge, Firefox (and Firefox ESR), and Safari (desktop and mobile) | Full visual and behavioral fidelity.                              |
| **B** | Chrome / Edge 123+, Firefox 128+, Safari 17.5+                                                    | Full functionality; newer visual enhancements degrade gracefully. |
| **C** | Older browsers missing `light-dark()`, `CSS.registerProperty`, or the Popover API                 | Unsupported.                                                      |

## Specification

This library implements a pinned version of [m3.material.io](https://m3.material.io) (`specVersion` in `@nmnmcc/material`). The reference pages and official design tokens ship with the package under `@nmnmcc/material/spec/*`.
