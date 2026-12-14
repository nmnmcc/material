---
title: Tree view
description: A hierarchy of items that hold other items, opened and closed in place, whose items act, are selected or are checked.
category: Navigation
module: TreeView
demo: tree-views
order: 1
---

# Tree view

`TreeView` shows a hierarchy people browse and pick from: folders, an
outline, categories. Each item is an expressive list item 48dp tall,
indented 24dp per level, with an expand icon on parents, an optional leading
icon, its label in body large and optional trailing text.

::Example{id="tree-view/files"}

## Items

`items` is the hierarchy: each `TreeItem` has an `id`, a `label` and its
`children`. `icon` tells kinds of items apart, `trailingText` holds a count
or a size, and `disabled` keeps an item from acting while it still takes
focus. A parent whose children aren't loaded yet sets `expandable`, so it
shows an expand icon, and `loading` while they load: it shows a loading item
in the open group.

## Opening and closing

A press on a parent's expand icon opens or closes it; the group grows open
on the default spatial spring and the icon turns a quarter. The tree keeps
which parents are open from `initialExpanded`, or the caller owns it with
`expanded`. Either way, `onExpand` gives the open parents and the ones that
just opened, to load their children.

## Selection

A tree has one selection mode, as a list does:

- `"none"` (the default): items act. A press on a leaf calls `onActivate`; a
  press on a parent opens or closes it.
- `"single"`: a press selects an item. Selection doesn't follow focus.
- `"multiple"`: every item shows a checkbox. Checking a parent checks
  everything under it except disabled items, and a parent shows mixed while
  some of what is under it is checked. `propagate: false` checks one item
  alone.

The caller owns `selected` and hears every change from `onSelect`.

::Example{id="tree-view/checkboxes"}

## Density and direction

`density` from `0` to `-3` takes 4dp from every item per step, for people
who opt in to a denser tree. `direction: "rtl"` indents from the right, and
the expand icon points left.

## Behaviour

- The selected item fills with secondary container; corners grow from 4dp
  at rest to 12dp hovered and 16dp pressed, focused or selected, on the fast
  spatial spring.
- Groups open and close on the default spatial spring; with reduced motion
  they change at once.

## Accessibility

- A `tree` named by `label`, of `treeitem`s named by their label alone, with
  their level, position, and `aria-expanded`, `aria-selected` or
  `aria-checked`. A multi-select tree is `aria-multiselectable`.
- One tab stop. Up and Down move between the items that show, Right opens a
  closed parent or moves into an open one, Left closes an open parent or
  moves out to the item's parent, Home and End go to the ends, `*` opens every parent at the focused
  item's level, and typed characters move to the next item that starts with
  them. Enter and Space act, select or check.
- A group whose children load is `aria-busy`.
- `strings` changes the words ("Loading").

## Best practices

- Keep a tree shallow: past five levels, show the deep part on its own.
- Order items as people expect: alphabetically, by date, or as the author
  arranged them.
- Keep denser items for pointer and keyboard use.
