---
title: Top app bar
description: The bar at the top of a screen with its title, navigation and actions, which reacts to the content scrolling.
category: Navigation
module: TopAppBar
demo: app-bars
order: 1
---

# Top app bar

`TopAppBar` is a view function. Your component owns everything it shows,
including how far the content has scrolled: keep a `TopAppBarScroll` in your
Model, advance it with `scrollTopAppBar` when the content scrolls, and pass it
back as `scroll`. Presses on the navigation button, actions and avatar arrive
as the messages you give them.

::Example{id="top-app-bar/basic"}

## Variants

`variant` picks the bar: `small` (64dp, the default), `medium` (112dp) and
`large` (120dp) are the flexible bars, which draw the title in a second row
that collapses into the top row as the content scrolls. A `subtitle` adds a
line under the title and makes the two-row bars taller (136dp and 152dp).
`alignment: "center"` centres the title.

::Example{id="top-app-bar/variants"}

For a small bar, `image` replaces the title with a logo; the title becomes the
image's alt text.

## Scrolling

Put the bar first inside the element that scrolls: it is a sticky `<header>`
that keeps its expanded height. Send the scroll position to your `update`, and
let `scrollTopAppBar` work out the next state from the same `variant`,
`subtitle` and `behavior`:

- `pinned` (the default): the bar stays and takes the scrolled fill once the
  content is off its top.
- `enterAlways`: a two-row bar collapses to the small bar; a small bar leaves
  the screen. Either returns as soon as the content scrolls back.
- `exitUntilCollapsed`: a two-row bar collapses with the content and stays
  collapsed until the content is back at its top.

::Example{id="top-app-bar/scrolling"}

## Actions

`actions` are icon buttons at the end of the bar, each named by its `label`.
`emphasis` replaces them with a single filled or tonal icon button
(`width: "wide"` for the 60dp form), and `avatar` adds a 32dp account picture
or monogram at the very end. An avatar without `onPress` is an image, not a
button.

```ts
TopAppBar(h, {
  title: "Draft",
  navigation: { icon: "close", label: "Discard", onPress: Message.ClickedDiscard() },
  emphasis: { icon: "send", label: "Send", style: "filled", onPress: Message.ClickedSend() }
})
```

## Search app bar

`variant: "search"` replaces the title with a search bar. The bar is a button
named by `title`: it does not open anything itself, it sends `search.onPress`,
on which you open your search view, for example the `Search` component.
`search.trailing` adds an icon button inside the bar.

::Example{id="top-app-bar/search"}

## Accessibility

- The title is a heading of level 1; set `headingLevel` when the page already
  has one. In two-row bars the copy of the title in the top row is hidden from
  assistive technology, so the title is read once.
- Every icon button, and the avatar, is named by its `label`. Disabled actions
  (`disabled: true`) leave the tab order.
- The search bar is a button named by `title`.

| Keys                     | Action                   |
| ------------------------ | ------------------------ |
| :Kbd[Tab]                | Move to the next button  |
| :Kbd[Enter], :Kbd[Space] | Press the focused button |

## Best practices

- Use the small bar on most screens; keep the flexible bars for top-level
  screens whose title deserves the space.
- Keep the title short: a long one is cut off with an ellipsis.
- Show at most three actions; move the rest into an overflow menu.
- Pass the same `variant` and `subtitle` to `scrollTopAppBar` as to the bar,
  or the collapse will not match the bar's height.
