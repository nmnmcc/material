---
title: Navigation rail
description: Destinations along the start edge of the window, collapsed to icons or expanded with labels, in place or as a modal.
category: Navigation
module: NavigationRail
demo: navigation-rail
order: 5
---

# Navigation rail

`NavigationRail` is a view function. You own the current destination
(`value`) and whether the rail is expanded (`expanded`). Destinations drawn as
buttons send `onSelect(value)`; the menu button asks for the other state with
`menu.onToggle(expanded)`, which you store.

::Example{id="navigation-rail/basic"}

## Collapsed and expanded

Collapsed, the rail is 96dp wide with each label under its icon; expanded, the
labels move beside the icons, section headers appear and the rail grows to fit
its items. Without a `menu` the rail stays as you set it.

- `sections` group destinations; a section's `header` shows while expanded and
  names its list.
- `labels: false` hides the labels of the collapsed rail.
- `alignment: "middle"` centres the destinations vertically.
- Destinations are those of `NavigationBar`: `badge`, `badgeLabel` and `href`
  work the same way. An expanded rail moves a large badge after the label.

## FAB and footer

`fab` and `footer` are slots that receive `expanded`, so their content can
follow the rail. The FAB sits under the menu button; an `ExtendedFab` with
`expanded` collapses to its icon with the rail. The footer is pinned to the
bottom.

```ts
NavigationRail(h, {
  ...options,
  fab: (expanded) => [ExtendedFab(h, { icon: "edit", label: "Compose", expanded })],
  footer: () => [IconButton(h, { icon: "settings", ariaLabel: "Settings" })]
})
```

## Modal

`modal: true` opens the expanded rail over the page, with a scrim, instead of
pushing the content aside. The collapsed rail stays in place underneath; add
`hideWhenCollapsed: true` for no rail at all until it opens, such as in
compact windows. A modal rail asks to close on :Kbd[Escape], a press on the
scrim or a swipe, with `onRequestClose` or, by default, `menu.onToggle(false)`.

::Example{id="navigation-rail/modal"}

Set `direction: "rtl"` in right-to-left layouts so the swipe goes the right
way. On closing, focus returns to where it was; `finalFocus: false` leaves it
to you, to move it into the section that was opened.

## Accessibility

- The rail is a `<nav>` landmark named by `label`; each section's list is
  named by its `header`.
- The current destination has `aria-current="page"`; the menu button reports
  `aria-expanded`.
- Every destination is a tab stop. Between link destinations :Kbd[ArrowDown]
  and :Kbd[ArrowUp] move too, stopping at the ends.
- An open modal rail is a modal dialog: focus moves into it and stays there
  until it closes.

| Keys                           | Action                                        |
| ------------------------------ | --------------------------------------------- |
| :Kbd[Tab]                      | Move to the next button or destination        |
| :Kbd[ArrowDown], :Kbd[ArrowUp] | Move to the next or previous link destination |
| :Kbd[Enter], :Kbd[Space]       | Select the destination, or press the menu     |
| :Kbd[Escape]                   | Ask a modal rail to close                     |

## Best practices

- Use the rail in medium and expanded windows, and a `NavigationBar` in
  compact ones; keep the same destinations in both.
- Put the screen's primary action in the FAB slot, not among destinations.
- Close a modal rail when a destination is picked.
- Prefer the expanded rail to a `NavigationDrawer`: it is the Expressive
  form of the drawer.
