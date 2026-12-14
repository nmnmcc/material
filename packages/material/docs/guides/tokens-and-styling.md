---
title: Tokens and styling
description: Use the system tokens in your own styles, adjust components through their public hooks, and lay them out without breaking them.
order: 3
---

# Tokens and styling

Every component reads its colors, type, corners, shadows, state opacities and
motion from the Material 3 system tokens, which `styles.css` defines as custom
properties. Use the same properties in your own CSS and your surfaces follow
the theme, the mode and the contrast level exactly as the components do.

::Example{id="guides-tokens-and-styling/own-surface"}

## The system tokens

| Group     | Custom properties                                                                                                                                       |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Color     | `--md-sys-color-<role>`: `primary`, `on-primary`, `surface-container-high`, `outline-variant`, ...                                                      |
| Type      | `--md-sys-typescale-<role>-font`, `-weight`, `-weight-emphasized`, `-size`, `-line-height`, `-tracking`                                                 |
| Shape     | `--md-sys-shape-corner-none` ... `-extra-small` (4px) ... `-extra-large` (28px) ... `-full`                                                             |
| Elevation | `--md-sys-elevation-level0` to `-level5`: whole `box-shadow` values, tinted by the `shadow` role                                                        |
| State     | `--md-sys-state-hover-state-layer-opacity` (0.08), `focus` and `pressed` (0.1), `dragged` (0.16), `disabled-*`                                          |
| Motion    | `--md-motion-{fast,default,slow}-{spatial,effects}` (the pair of `--md-sys-motion-spring-*` and `-duration`), `--md-sys-motion-easing-*`, `-duration-*` |

Type roles have classes as well: `md-typescale-body-large`, or
`md-typescale-body-large-emphasized` for the emphasized weight. Get the name
from `Typography.className(role, emphasized)` rather than writing it out.

The foundation modules give the same names in TypeScript, typed by role:

```ts
import { cssVariable as colorVariable } from "@nmnmcc/material/Color"
import { toBoxShadow } from "@nmnmcc/material/Elevation"
import { cssVariable as cornerVariable } from "@nmnmcc/material/Shape"
import { className } from "@nmnmcc/material/Typography"

colorVariable("onSurfaceVariant") // "--md-sys-color-on-surface-variant"
cornerVariable("largeIncreased") // "--md-sys-shape-corner-large-increased"
toBoxShadow(2) // the level 2 shadow, colored by var(--md-sys-color-shadow)
className("titleMedium") // "md-typescale-title-medium"
```

Pair roles as Material intends: text on `surface-container-*` is `on-surface`
or `on-surface-variant`, text on `primary-container` is
`on-primary-container`. A role read from a custom property is always the
current theme's; a hex value copied from a scheme is not.

## Public hooks

Some components expose custom properties for adjustments the spec allows.
Their defaults are the spec's values, so leave them unset unless you need
the change.

| Property                                                                                            | Component         | Effect                                                                                             |
| --------------------------------------------------------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------- |
| `--md-button-padding-delta`                                                                         | Button            | Adds to the side padding, widening or narrowing the button                                         |
| `--md-icon-button-width-delta`                                                                      | IconButton        | Adds to the width                                                                                  |
| `--md-tabs-container-color`, `--md-tabs-container-shape`                                            | Tabs              | The bar's background and corners                                                                   |
| `--md-tabs-height`, `--md-tabs-divider-color`                                                       | Tabs              | The tab height and the line under the bar                                                          |
| `--md-tabs-active-color`                                                                            | Tabs              | The selected tab's content color                                                                   |
| `--md-tabs-indicator-color`, `-height`, `-shape`                                                    | Tabs              | The indicator; its shape also clips the state layers and focus ring                                |
| `--md-divider-inset`                                                                                | Divider           | The inset of an inset or middle-inset divider (16px)                                               |
| `--md-progress-size`, `--md-progress-color`                                                         | Progress          | A circular indicator's size (24 to 240px); the active indicator color                              |
| `--md-loading-indicator-size`                                                                       | LoadingIndicator  | The size (48px; 24 to 240px)                                                                       |
| `--md-snackbar-bottom`                                                                              | Snackbar          | The distance from the bottom, to clear a FAB or a bottom bar                                       |
| `--md-scroll-field-width`, `--md-scroll-field-height`                                               | ScrollField       | A custom field size                                                                                |
| `--md-carousel-caption-color`                                                                       | Carousel          | The caption color over the image                                                                   |
| `--md-chart-surface`                                                                                | Charts (Extended) | The surface color cut into point rings, slice gaps and radial ticks (`Card` sets it automatically) |
| `--md-chart-color-1` … `--md-chart-color-8`                                                         | Charts (Extended) | Repaint any slot of the eight-role chart palette                                                   |
| `--md-icon-size`, `--md-icon-fill`, `--md-icon-weight`, `--md-icon-grade`, `--md-icon-optical-size` | Icon              | The size and the Material Symbols axes                                                             |
| `--md-icon-font`                                                                                    | Icon              | The symbol font, such as `"Material Symbols Rounded"`                                              |
| `--md-ripple-color`, `--md-ripple-pressed-color`                                                    | Your controls     | The state layer tint, and the pressed ripple's alone                                               |
| `--md-focus-ring-color`, `--md-focus-ring-offset`                                                   | Focus indicator   | The outline color (`secondary`) and its distance from the shape (2px)                              |

Set a hook on the component or on an element around it: custom properties
inherit, so a wrapper reaches every instance inside. The ripple colors are the
exception: every component sets its own, so they only apply to controls you
draw yourself (below).

::Example{id="guides-tokens-and-styling/tabs-hooks"}

Properties written as `--_name` are private to a stylesheet, and others such
as `--md-search-bar-top` or `--md-carousel-item-expansion` are written by the
component at run time. Neither is an API: setting them has no lasting effect,
or a wrong one.

## Your own controls

A control you draw yourself gets the Material state layer, ripple and focus
indicator from three pieces of the foundation:

```ts
import { Ripple, TouchTarget } from "@nmnmcc/material/Ripple"

h.button
  .class("color-swatch", "md-interactive")
  .attrs({ type: "button", "aria-label": "Teal" })
  .on("click", Message.PickedColor({ color: "teal" }))
  .children(Ripple(h), TouchTarget(h))
```

- `md-interactive` positions the element for its layers and draws the focus
  indicator on `:focus-visible`.
- `Ripple(h)`, as the first child, is the hover and focus layer and the
  pressed ripple, tinted by `--md-ripple-color` (the text color by default).
- `TouchTarget(h)` extends the hit area to 48 × 48 around a smaller control.

Use `md-focus-ring` for the indicator alone, and `md-focus-ring-within` on a
wrapper whose native control inside takes focus. Disabled elements
(`:disabled` or `aria-disabled="true"`) lose the hover layer and the pointer.

## Styling around components

Components size themselves from the spec: a button's height, an icon button's
width, a switch's track. Style the space around them, not their insides.

- **Place them from outside.** Margins, grid and flex placement, alignment and
  width (for components that fill their container, such as text fields and
  tabs) are yours to set, on the component or on a wrapper.
- **Use a wrapper for inline style.** `.style(...)` replaces an element's
  whole inline style, and some components draw inline style of their own
  (`Theme`, `TopAppBar` and `Progress` among them). Put yours on an element around the component, or use a class.
- **Leave the parts alone.** The `md-<component>__<part>` classes and the
  `data-*` and ARIA attributes they are styled by can change between
  versions; overriding a part's size or padding breaks the spec's measurements
  and the touch target.
- **Read state from attributes.** Selected, disabled, open and pressed states
  are written as `aria-*` and `data-*` attributes. Select on those for your
  own decorations, such as `[aria-pressed="true"]`.
- **Load your CSS after the library's.** The component rules are single-class
  selectors without `@layer`, so a rule of yours with the same specificity
  wins when it comes later.

## Best practices

- Never hard-code a color: a role adapts to dark mode, contrast and dynamic
  color; a hex value does not.
- Prefer a type role class over setting font properties one by one.
- Reach for a public hook before a selector into a component.
- Keep the spec's sizes: change density with the component's own options
  (`size`, `variant`), not with CSS.
