---
title: Browser support
description: The three tiers of browser support, what sets the floor, and what degrades between the tiers.
order: 9
---

# Browser support

Support is organized in three tiers. The repository's `.browserslistrc`
defines them, and the build, the stylesheet lint and the upgrade notice all
follow it.

| Tier       | Browsers                                                                                          | Guarantee                                                         |
| ---------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **Tier A** | Last 2 major versions of Chrome, Edge, Firefox (and Firefox ESR), and Safari (desktop and mobile) | Full visual and behavioral fidelity.                              |
| **Tier B** | Chrome / Edge 123+, Firefox 128+, Safari 17.5+                                                    | Full functionality; newer visual enhancements degrade gracefully. |
| **Tier C** | Older browsers missing `light-dark()`, `CSS.registerProperty`, or the Popover API                 | Unsupported.                                                      |

## The floor

Tier B is the floor: below it, something the library cannot do without is
missing.

| Feature                | Used for                                                                      | Chrome | Firefox | Safari |
| ---------------------- | ----------------------------------------------------------------------------- | ------ | ------- | ------ |
| `light-dark()`         | Every color role, so `system` mode needs no render                            | 123    | 120     | 17.5   |
| `CSS.registerProperty` | Typed custom properties (`@property`) that animate, as in progress indicators | 78     | 128     | 16.4   |
| Popover API            | Menus, tooltips, snackbars and other popups                                   | 114    | 125     | 17     |

## Between the tiers

At the floor everything works. A few newer CSS features only improve the
look, and browsers between the floor and the last two versions do without
them:

- `@starting-style` (Firefox from 129): without it, tooltips and the docked
  date picker appear without their entrance animation, and a checkbox's
  check mark appears without drawing in.
- `field-sizing`: without it, a multi-line text field scrolls instead of
  growing with its content.
- `scrollbar-width` and `scrollbar-color`: without them, the native
  scrollbar shows where the component hides or tints it.

The stylesheets are linted against the Baseline "widely available" set; every
newer feature they use is listed in the lint configuration with the reason it
is safe at the floor.

## Building for the floor

Set your bundler's target to the floor, not lower:

```ts
// vite.config.ts
export default defineConfig({
  build: { target: ["chrome123", "edge123", "firefox128", "safari17.5", "ios17.5"] }
})
```

A lower CSS target lets the minifier rewrite `light-dark()` as media queries,
after which a `Theme` can no longer switch modes. The library's compiled
modules target the same floor.

## The upgrade notice

For Tier C, include `@nmnmcc/material/upgrade-notice.js` as a classic
`<script>`. It tests for the three features above and, where one is missing,
shows a banner asking the person to update their browser; elsewhere it does
nothing. See [Getting started](./getting-started#the-upgrade-notice) for how
to serve it.

## Testing other engines

The conformance specs run in Chromium by default; the repository runs them in
Firefox and WebKit too (`pnpm conformance:firefox`, `pnpm conformance:webkit`),
so that measurements hold in every engine of Tier A.
