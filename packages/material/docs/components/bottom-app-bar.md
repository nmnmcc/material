---
title: Bottom app bar
description: A bar of icon actions and a FAB along the bottom of the window, which hides while the content scrolls down.
category: Navigation
module: BottomAppBar
demo: app-bars
order: 2
---

# Bottom app bar

`BottomAppBar` is a view function. It draws up to four icon actions and an
optional FAB; each press arrives as the message you give it. Whether the bar is
hidden is yours too: derive it from the content's scroll with
`scrollBottomAppBar` and pass it as `hidden`.

::Example{id="bottom-app-bar/basic"}

:::Callout{tone="note"}
The bottom app bar is the baseline component. Material 3 Expressive recommends
the docked `Toolbar` for new designs.
:::

## Hide on scroll

The bar is sticky at the bottom of its scroll container, so place it last
inside the element that scrolls. Keep a `BottomAppBarScroll` in your Model and
advance it with `scrollBottomAppBar(state, top)`: the bar hides while the
content scrolls down and comes back when it scrolls up or reaches its top.

::Example{id="bottom-app-bar/hide-on-scroll"}

## Actions and FAB

`actions` are icon buttons named by their `label`; four at most fit beside the
FAB. `fab` takes an icon, a `label` that names it and an `onPress`. Without a
`fab` the actions keep the start of the bar. Two bars in one view each need a
distinct `key`.

```ts
BottomAppBar(h, {
  label: "Note actions",
  actions: [
    { icon: "check_box", label: "New list", onPress: Message.ClickedNewList() },
    { icon: "brush", label: "New drawing", disabled: true }
  ]
})
```

## Accessibility

- The actions form a `toolbar` named by `label`. They are one tab stop; the
  arrow keys move between them. A disabled action stays reachable with the
  arrow keys and does nothing.
- The FAB is a tab stop of its own, named by `fab.label`.
- A hidden bar is `inert`: nothing in it can be focused or pressed.

| Keys                              | Action                                 |
| --------------------------------- | -------------------------------------- |
| :Kbd[Tab]                         | Move into the actions, then to the FAB |
| :Kbd[ArrowRight], :Kbd[ArrowLeft] | Move to the next or previous action    |
| :Kbd[Home], :Kbd[End]             | Move to the first or last action       |
| :Kbd[Enter], :Kbd[Space]          | Press the focused action or the FAB    |

## Best practices

- Put the screen's main action in the FAB and the frequent secondary ones in
  the bar.
- Hide the bar on scroll only when the screen does not depend on it; a hidden
  bar cannot be reached until the content scrolls up.
- Do not use it for navigation between destinations: use a `NavigationBar`.
