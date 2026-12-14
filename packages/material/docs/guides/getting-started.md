---
title: Getting started
description: Install the library, load its styles and fonts, and draw a first component in an Effect UI app.
order: 1
---

# Getting started

`@nmnmcc/material` is a set of Material 3 Expressive components for
`effect/ui`. Components are view functions and Effect UI components: you call
them in your own `view`, pass them values from your Model, and receive their
presses and changes as your own messages.

## Install

The library has one peer dependency, `effect`, at the version it was built
against (4.2.1).

```sh
pnpm add @nmnmcc/material effect
```

## Styles and fonts

Import the stylesheet once, in your entry module. It holds the system tokens
(color, type, shape, elevation, motion, state) and the style of every
component, in cascade order.

```ts
import "@nmnmcc/material/styles.css"
import "@nmnmcc/material/fonts.css"
```

If you use components from `@nmnmcc/material/extended/*` (such as charts),
import their stylesheet after `styles.css`:

```ts
import "@nmnmcc/material/extended/styles.css"
```

`fonts.css` bundles the faces the library uses: Roboto, Google Sans Flex,
Google Sans, and Material Symbols (outlined and rounded), from Fontsource
and the `material-symbols` package. Leave it out if you serve those fonts
yourself. Without them, text falls back to `system-ui`, and icons show their
ligature names (`settings`, `close`) instead of glyphs.

The stylesheet alone is enough to start: it applies the baseline color scheme
to the page and follows the system's dark mode and contrast preference.

## The Theme element

`Theme` from `@nmnmcc/material/Theme` wraps a subtree and sets its colors,
mode, motion scheme and typeface. It also paints the surface color and the
text color, so place your app inside it.

```ts
import { defaultConfig, Theme } from "@nmnmcc/material/Theme"

view: (h, model) => Theme(h, defaultConfig).children(/* your app */)
```

`defaultConfig` is the baseline scheme at standard contrast, following the
system's light or dark mode, with expressive motion and Roboto. Keep the
`ThemeConfig` in your root Model when people can change it: see
[Theming](./theming.md).

## A first component

Import each component from its module, `@nmnmcc/material/<Name>`. Every module
is also a namespace of the root entry (`import { Button } from
"@nmnmcc/material"` gives `Button.Button`), but the per-module entries keep
your bundle to what you use.

::Example{id="guides-getting-started/first-app"}

`Button` keeps no state: the count lives in your Model and the press arrives
as `ClickedAdd`. Most components work this way. Those with internal state of
their own (a menu's focus, a picker's draft) are Effect UI components that
report back through events. [Effect UI patterns](./effect-ui-patterns.md)
explains both kinds.

## Mounting the app

Mount the root component with `BrowserHost` from `effect/ui/html`, as for any
Effect UI app:

```ts
import "@nmnmcc/material/styles.css"
import "@nmnmcc/material/fonts.css"
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"
import { App } from "./App.ts"

BrowserHost.mount(App, {}, document.getElementById("app")!).pipe(Layer.launch, Effect.runFork)
```

## Building for the browser floor

The stylesheets use `light-dark()` for every color role, and the components
rely on the Popover API and `CSS.registerProperty`. Build with a target no
lower than the support floor (Chrome and Edge 123, Firefox 128, Safari 17.5):
a lower CSS target makes the minifier rewrite `light-dark()` into media
queries, and switching the mode with `Theme` stops working.

```ts
// vite.config.ts
import { defineConfig } from "vite"

export default defineConfig({
  build: { target: ["chrome123", "edge123", "firefox128", "safari17.5", "ios17.5"] }
})
```

The package ships TypeScript sources and compiled modules built for the same
floor, and its CSS unprocessed, so your bundler applies your own targets.
[Browser support](./browser-support.md) lists the tiers.

## The upgrade notice

Below the floor the app may not work at all. `@nmnmcc/material/upgrade-notice.js`
shows a banner in those browsers, and nothing elsewhere. It tests for the
features the floor depends on, never the user agent, and is written so that
old browsers can run it: load it as a classic script, not a module.

```html
<script src="/upgrade-notice.js"></script>
```

With Vite, copy the file to `public/`, or inline it in `index.html` with a
small plugin, as this site does:

```ts
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import type { Plugin } from "vite"

const upgradeNotice = (): Plugin => ({
  name: "upgrade-notice",
  transformIndexHtml: () => [
    {
      tag: "script",
      injectTo: "body",
      children: readFileSync(createRequire(import.meta.url).resolve("@nmnmcc/material/upgrade-notice.js"), "utf8")
    }
  ]
})
```

The banner is an `alert` in English, or in Chinese when the browser's
language is Chinese.

## Documentation offline

This documentation ships in the package. The Markdown is in
`node_modules/@nmnmcc/material/docs/`, and the built site in `dist/docs`,
which Vite serves:

```sh
npx vite preview --outDir node_modules/@nmnmcc/material/dist/docs
```

[For AI agents](./ai-agents.md) says what is where.

## Next steps

- [Theming](./theming.md): brand colors, dark mode, contrast and typefaces.
- [Tokens and styling](./tokens-and-styling.md): style your own surfaces to match.
- [Accessibility](./accessibility.md): what the components do for you, and what
  remains yours.
