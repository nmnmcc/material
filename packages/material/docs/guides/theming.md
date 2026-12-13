---
title: Theming
description: Set the color scheme, mode, contrast, typeface and motion scheme of the whole app or of one part of it.
order: 2
---

# Theming

A theme is data: a `ThemeConfig` with four fields, which you keep in your
Model like any other value. `Theme(h, config)` draws a `div.md-theme` that
applies it to everything inside, as custom properties on that element.

```ts
import { ColorSource, Theme, type ThemeConfig } from "@nmnmcc/material/Theme"

const brand: ThemeConfig = {
  color: ColorSource.Dynamic({ source: "#006a6a", variant: "tonalSpot", contrast: 0, specVersion: "2025" }),
  mode: "system",
  motion: "expressive",
  typeface: "roboto"
}

view: (h) => Theme(h, brand).children(/* ... */)
```

`ThemeConfig` is a Schema, so a theme decodes from storage or a URL and can be
part of a persisted Model. Without any `Theme`, the stylesheet applies the
baseline scheme at the root.

## Baseline color

`ColorSource.Baseline({ contrast })` is the official Material 3 baseline
scheme (the purple one), at `"standard"`, `"medium"` or `"high"` contrast. The
values are those of the pinned spec, generated from its `md.sys.color` tokens.

`defaultConfig` uses the baseline at standard contrast.

## Dynamic color

`ColorSource.Dynamic` derives every color role from one source color, with the
same algorithm as the Material Theme Builder (`@material/material-color-utilities`).

::Example{id="guides-theming/dynamic"}

- `source`: a `#rrggbb` color, such as your brand color.
- `variant`: how far the scheme strays from the source. `tonalSpot` is the
  Material default; `neutral` and `monochrome` are quieter; `vibrant`,
  `expressive`, `rainbow` and `fruitSalad` are more colorful; `fidelity` and
  `content` keep the source color itself as the primary container, for colors
  taken from an image.
- `contrast`: from `-1` (reduced) through `0` (standard) and `0.5` (medium) to
  `1` (high).
- `specVersion`: `"2025"` follows the Material 3 Expressive revision of the
  color specification; `"2021"` gives the schemes the Theme Builder exported
  before it.

Schemes are computed in the view and cached, so changing the source color on
every input event is fine. `scheme(color, dark)` returns the resolved scheme as
data, one `#rrggbb` per role, if you need the colors in code (a chart, a
`<meta name="theme-color">`).

## Mode

`mode` is `"light"`, `"dark"` or `"system"`. In `"system"` each role is a
`light-dark()` pair and the theme sets `color-scheme: light dark`, so the
subtree follows the operating system's setting as it changes, without a
message or a render. `"light"` and `"dark"` fix it, native controls and
scrollbars included.

A typical settings screen stores the mode the person picked and passes it
through:

```ts
const Message = UiSchema.TaggedEnum({ PickedMode: { mode: Mode } })

update: {
  PickedMode: ($, { mode }) => $.evolve({ theme: (theme) => ({ ...theme, mode }) })
}
```

## Contrast

Without a `Theme`, the root follows the system: `prefers-contrast: more`
switches to the high-contrast baseline. Inside a `Theme`, contrast is what the
config says: the baseline's `contrast` level, or the dynamic scheme's
`contrast` number. To follow the system there too, read the preference with
`HtmlSubscription.onMediaQuery("(prefers-contrast: more)", ...)` and store the
level it implies.

In forced-colors mode (Windows High Contrast) the components switch to the
system colors (`CanvasText`, `Highlight` and so on) on their own, whatever the
theme.

## Typefaces

`typeface` sets both the brand face (display, headline and title large) and the
plain face (everything else):

| Value              | Face                                             |
| ------------------ | ------------------------------------------------ |
| `"roboto"`         | Roboto, the Material default (`md.ref.typeface`) |
| `"googleSansFlex"` | Google Sans Flex, as m3.material.io uses         |
| `"googleSans"`     | Google Sans                                      |

Each falls back to `system-ui`, and `fonts.css` loads all three. To use
another face, set `--md-ref-typeface-brand` and `--md-ref-typeface-plain` on
the `Theme` element itself, where the type scale reads them:

```ts
Theme(h, config, {
  "--md-ref-typeface-brand": `"Fraunces", serif`,
  "--md-ref-typeface-plain": `"Inter", system-ui, sans-serif`
})
```

## Nesting themes

Themes nest: an inner `Theme` sets every color role, the mode, the typeface
and the motion scheme again for its subtree. Use it for a section that keeps its own look, such as a
dark media player in a light app, or a preview of a theme being edited.

::Example{id="guides-theming/nested"}

A `Theme` is a `div` with a background; give it a class for padding and
shape. Its theme is inline style, which `.style(...)` would replace: pass
inline declarations of your own as `Theme`'s third argument, which merges
them, as the example does.

## Motion scheme

`motion` picks the spring set of the subtree. `"expressive"`, the default,
overshoots and settles on spatial changes, as Material 3 Expressive
recommends for most products. `"standard"` barely overshoots, for utilitarian
products. Color and opacity changes are the same in both. See
[Motion](./motion.md).

## Best practices

- Keep one `ThemeConfig` in the root Model and pass it down; do not build a
  theme in several places.
- Start from `defaultConfig` and change the fields you need:
  `{ ...defaultConfig, color: ... }`.
- Prefer `mode: "system"` unless the person picked a mode.
- Use dynamic color for a brand color rather than overriding single roles:
  the roles of a scheme are made to contrast with each other.
