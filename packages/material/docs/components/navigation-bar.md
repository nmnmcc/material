---
title: Navigation bar
description: Three to five top-level destinations along the bottom of a compact or medium window.
category: Navigation
module: NavigationBar
demo: navigation-bar
order: 4
---

# Navigation bar

`NavigationBar` is a view function. You own which destination is current and
pass it as `value`; a destination drawn as a button sends `onSelect(value)`,
and one with an `href` is a link that your router follows.

::Example{id="navigation-bar/basic"}

## Destinations

Each destination has a unique `value`, a `label` and an `icon`, which fills
while the destination is current. `badge: true` draws a dot on the icon and a
string draws a large badge; `badgeLabel` says what it means ("3 unread") for
screen readers, which otherwise hear the badge's text.

The `NavigationDestination` type is shared with `NavigationRail` and
`NavigationDrawer`, so one list of destinations can feed whichever the window
size calls for.

## Horizontal items

`layout: "horizontal"` puts each label beside its icon, for medium windows
where the bar is wider than a phone.

::Example{id="navigation-bar/horizontal"}

## Links

Give destinations an `href` to draw them as links, so the browser's link
behaviour (open in a new tab, copy the address) keeps working. The current one
still comes from `value`, usually the current route.

```ts
NavigationBar(h, {
  label: "Main",
  value: route.page,
  destinations: [
    { value: "home", label: "Home", icon: "home", href: "/" },
    { value: "library", label: "Library", icon: "video_library", href: "/library" }
  ]
})
```

## Accessibility

- The bar is a `<nav>` landmark named by `label`; name it so it can be told
  apart from other navigation on the page.
- The current destination has `aria-current="page"`.
- A badge is hidden from assistive technology; its `badgeLabel` (or its text)
  is read after the label.
- Every destination is a tab stop. Between link destinations the arrow keys
  move too, stopping at the ends.

| Keys                              | Action                                        |
| --------------------------------- | --------------------------------------------- |
| :Kbd[Tab]                         | Move to the next destination                  |
| :Kbd[ArrowRight], :Kbd[ArrowLeft] | Move to the next or previous link destination |
| :Kbd[Enter]                       | Go to the focused destination                 |
| :Kbd[Space]                       | Select a button destination                   |

## Best practices

- Use three to five destinations of equal importance; with more, use a
  `NavigationRail` or `NavigationDrawer`.
- Keep labels to one short word; they are cut off with an ellipsis.
- Switch to a `NavigationRail` in expanded windows.
- Do not use the bar for actions: those belong in a `Toolbar` or FAB.
