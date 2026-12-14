---
title: The pinned spec
description: The version of m3.material.io the library implements, the copy of it that ships in the package, and how it is used and upgraded.
order: 10
---

# The pinned spec

Material 3 changes over time: m3.material.io is updated, tokens are added and
values move. The library does not follow the live site. It implements one
version of it, pinned, and ships that version's pages and tokens with the
package, so you can always see what a component was built against.

## The version

`specVersion` from the root entry is the version of m3.material.io the
library implements, as the timestamp of the site's content:

```ts
import { specVersion } from "@nmnmcc/material"

specVersion // "2026-12-08_15-50-10"
```

The same value is in `spec/version.json`, beside the address of the site.

## What ships

The `spec/` folder of the package holds the pinned copy, readable at
`node_modules/@nmnmcc/material/spec/` or through the `@nmnmcc/material/spec/*`
export:

| Path                                                                            | Content                                                                                       |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `spec/version.json`                                                             | The site and the content version                                                              |
| `spec/<component>/overview.md`, `specs.md`, `guidelines.md`, `accessibility.md` | Each tab of a component page, as Markdown                                                     |
| `spec/<component>/img/`                                                         | The diagrams of the specs tab, which carry the measurements                                   |
| `spec/styles/`, `spec/foundations/`                                             | The pages on color, type, shape, motion, elevation, layout, interaction and the rest          |
| `spec/tokens/<set>.json`                                                        | The official token sets, such as `md.comp.button.filled` and `md.sys.color`                   |
| `spec/extended/`                                                                | Specs and tokens authored for `@nmnmcc/material/extended/*` (never overwritten by `m3 fetch`) |

Component folders are named after the site's routes: `buttons`,
`icon-buttons`, `navigation-rail`. Each module's documentation links to its
page with `@see`, which tells you the folder.

A token file maps each token to the system token it refers to and its value,
with the values that differ in dark mode and at medium and high contrast:

```json
"md.comp.button.filled.selected.label-text.color": {
  "reference": "md.sys.color.on-primary",
  "value": "#ffffff",
  "dark": "#381e72",
  "darkMediumContrast": "#21005d",
  "darkHighContrast": "#000000"
}
```

## How the library uses it

- **Generated sources.** The system tokens in `styles.css` (color in every
  mode and contrast, type scale, corners, elevation, state, motion) and the
  baseline schemes of `Color` are generated from the pinned token sets. They
  are not written by hand.
- **Translations.** The site has none, so the date pickers' words come from
  Google's translations in Compose Material 3 and Material Components for
  Android, pinned at a commit of each in `spec/strings/date-pickers.json`
  and generated into the library.
- **Tests.** A test checks that `specVersion` is the pinned version and that
  the baseline schemes, the type scale, the corner radii, the state layer
  opacities and the motion springs equal the pinned tokens.
- **Conformance.** The conformance specs measure every component in a
  browser against the numbers of the pinned specs pages (see
  [Testing](./testing#conformance)).
- **The web is a full platform.** Guidance the site writes for Android or
  for some devices, such as height breakpoints, foldable postures or the back
  gesture, is built with the web API that does the same thing. Nothing is
  left out because the web usually does it another way.
- **Deviations.** Where the site is silent or contradicts itself, a module
  says so under **Deviations** in its documentation, with what it follows
  instead (usually Compose Material 3 or material-web). Nothing else is a
  deviation, and a test checks that each one gives a source.

## Upgrading

A new version of the library may move the pin. The repository's `m3` command
does it in steps that keep the change reviewable:

```sh
pnpm m3 fetch --latest   # download the site as it is now into spec/, and move the pin
pnpm m3 strings --latest # move the translations' pins to Compose's and MDC's heads
pnpm m3 generate         # regenerate the tokens, baseline schemes and translations from them
pnpm m3 tokens md.comp.button.filled   # print a token set, to compare values
```

The diff of `spec/` then shows exactly what the site changed, and the
library is brought up to it, test by test. A release that moves the pin
changes `specVersion`; compare the two versions' `spec/` folders to see what
moved.

## For your own components

When you build a component the library lacks, read its page and tokens from
`spec/` rather than from the live site: the values then match the rest of the
library, whatever the site has become since.
