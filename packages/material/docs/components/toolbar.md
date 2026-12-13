---
title: Toolbar
description: A docked or floating container of actions for the current page, with icon buttons, toggles and an optional FAB.
category: Navigation
module: Toolbar
demo: toolbars
order: 3
---

# Toolbar

`Toolbar` is a view function. You describe its items with the `ToolbarItem`
constructors; whether a toggle is selected is your Model's, and presses and
toggles arrive as your messages: `onPress` for an action, `onToggle(selected)`
with the value to store for a toggle.

::Example{id="toolbar/basic"}

## Items

- `ToolbarItem.IconButton`: an action named by `label`. `style: "filled"` or
  `"tonal"` emphasises one action; `width` is `narrow`, `default` or `wide`.
- `ToolbarItem.ToggleIconButton`: an icon that is on or off, such as bold. Its
  icon fills while selected.
- `ToolbarItem.ToggleButton`: a labelled toggle with an optional icon, such as
  a mode switch.

Every item needs an `id` that is unique within the toolbar.

## Docked

`configuration: "docked"` draws a full-width bar for the bottom of the window,
the Expressive replacement of the bottom app bar. Its items spread out evenly.
`color: "vibrant"` uses the primary container instead of the surface
container, in either configuration.

::Example{id="toolbar/docked"}

## Floating with a FAB

A floating toolbar (the default) can pair with a `fab`, colored to match the
toolbar, at `size: "default"` (56dp) or `"medium"` (80dp). `expanded: false`
folds the toolbar into the FAB, for example while the content scrolls; the FAB
stays where it is, so place the pair at the end of its container.

::Example{id="toolbar/fab"}

## Vertical

A floating toolbar can run vertically with `orientation: "vertical"`, along
the side of the window. Docked toolbars are always horizontal.

::Example{id="toolbar/vertical"}

## Hiding and disabling

`hidden: true` slides the toolbar off the bottom edge (a vertical one off the
side) and makes it inert, for hide-on-scroll. `elevated: false` drops a
floating toolbar's shadow where it sits over a distinct background.
`disabled: true` disables every item; a single item takes `disabled` too.

```ts
Toolbar(h, { label: "Formatting", items, hidden: model.scrollingDown, key: "formatting" })
```

## Accessibility

- The toolbar has `role="toolbar"` and is named by `label`. Icon items are
  named by their `label`; toggles report `aria-pressed`.
- The whole toolbar is one tab stop; the arrow keys of its orientation move
  between items and wrap around at the ends. Disabled items stay reachable
  with the arrow keys and do nothing.
- The FAB is a tab stop of its own, named by `fab.label`. A folded toolbar
  and a hidden one are inert.
- Two toolbars in one view need distinct `key`s, which keep their focused
  item apart.

| Keys                              | Action                                |
| --------------------------------- | ------------------------------------- |
| :Kbd[Tab]                         | Move into the toolbar, then out of it |
| :Kbd[ArrowRight], :Kbd[ArrowLeft] | Move to the next or previous item     |
| :Kbd[ArrowDown], :Kbd[ArrowUp]    | The same, in a vertical toolbar       |
| :Kbd[Home], :Kbd[End]             | Move to the first or last item        |
| :Kbd[Enter], :Kbd[Space]          | Press the item, or toggle it          |

## Best practices

- Keep the toolbar to the actions of the current page; navigation between
  destinations belongs in a `NavigationBar` or `NavigationRail`.
- Emphasise one action at most with `filled` or `tonal`.
- Use `vibrant` sparingly, when the toolbar should stand out from the content.
- Do not show a floating toolbar and a separate FAB side by side: give the
  toolbar its `fab`.
