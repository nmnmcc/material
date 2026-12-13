---
title: FAB menu
description: A FAB menu opens from a floating action button to show two to six related actions.
category: Actions
module: FabMenu
demo: fab-menu
order: 4
---

# FAB menu

`FabMenu` is a component: it owns whether it is open. Give it `props` with
the FAB's `icon`, an `ariaLabel` and the `items`; it reports `Picked` with
the item's `value` through `onEmit` and closes. Position it on the screen
yourself, usually 16dp from the bottom end corner.

::Example{id="fab-menu/basic"}

## Colors and sizes

The actions open as pills above the FAB, which turns into a close button.
The pills widen in one after another, bottom up, and leave top down.
`color` (`primary`, `secondary` or `tertiary`) colors the FAB, the items
and the close button as one family; `size` sets the closed FAB's size, as
for `Fab`.

```ts
FabMenu(h, {
  props: { icon: "add", ariaLabel: "Create", color: "secondary", size: "medium", items },
  onEmit: { Picked: ({ value }) => Message.PickedCreate({ kind: value }) }
})
```

## Behaviour

- The menu opens and closes on its own; `initialOpen: true` starts it open
  and is read only when the menu mounts.
- Picking an item closes the menu and emits `Picked`. Escape, a press
  outside, or focus leaving the menu closes it without a pick.
- The menu is not modal: the rest of the page stays usable while it is
  open.
- An item with `disabled: true` is shown but cannot be picked.

## Accessibility

- `ariaLabel` names the FAB and the group of items: say what it opens
  ("Create", "Share").
- The FAB is a disclosure button with `aria-expanded`, and the items are
  buttons in a `group`. Focus stays on the close button when it opens; Tab
  goes on through the items from the top.

| Keys                     | Action                                |
| ------------------------ | ------------------------------------- |
| :Kbd[Enter], :Kbd[Space] | Open or close the menu; pick the item |
| :Kbd[Tab]                | Move through the items                |
| :Kbd[Escape]             | Close the menu                        |

## Best practices

- Two to six items, all related to the FAB's action: kinds of thing to
  create, places to share to.
- Give every item a label; an icon alone is not enough in a FAB menu.
- Do not put a FAB menu and a separate FAB on one screen.
