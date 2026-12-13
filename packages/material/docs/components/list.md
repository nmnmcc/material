---
title: Lists
description: Lists are columns of rows of text with leading and trailing elements, static, interactive, selectable, expandable or reorderable.
category: Containment
module: List
demo: lists
order: 2
---

# Lists

`List` and its rows are view functions: they keep no state. A row is static
(`ListItem`), one action (`ListItemButton`, `ListItemLink`, `ListItemLabel`)
or a primary action with secondary ones (`ListItemMultiAction`). Each row
shows an optional overline, a headline, supporting text, and leading and
trailing elements. For keyboard navigation and selection, wrap the list in
`InteractiveList`, a headless component that owns only the focused row and
reports `Selected`; the selection itself stays in your model.

::Example{id="list/basic"}

## Rows

A row lays itself out for one, two or three lines from its content: two with
an overline or supporting text, three with both. Pass `lines` to reserve the
height anyway, and `alignment: "top"` to pin the leading and trailing elements
to the first line.

Leading and trailing elements are any views. The list provides the usual ones:

| Element                        | What it draws                                   |
| ------------------------------ | ----------------------------------------------- |
| `ListIcon(h, name)`            | An icon, filled with `{ filled: true }`         |
| `ListMonogram(h, { initial })` | An initial on a 40dp circle                     |
| `ListAvatar(h, { src })`       | A 40dp circular image                           |
| `ListImage(h, { src })`        | A 56dp image that shows a check when selected   |
| `ListVideo(h, { src })`        | A video thumbnail, `size: "small"` or `"large"` |
| `trailingText`                 | A short label such as a count or a price        |

## Styles

`style: "expressive"` (the default) draws compact rows with 20dp icons;
`style: "baseline"` draws the taller rows of the baseline list, which
`density` (`0`, `-2`, `-4`) shortens by 8dp a step. `variant: "segmented"`
turns each row into a surface segment 2dp from the next, with large corners
on the group; put it on a surface container so the segments stand out.
`dividers: true` draws a divider between rows.

```ts
List(h, { style: "baseline", density: -2, dividers: true, label: "Contacts" })
```

## Actions

`ListItemButton` makes the whole row a button that sends `onPress`.
`ListItemLink` makes it a link; `current: true` marks the page you are on.
Inside `InteractiveList`, pass the `item` (or `link`) part as `element` and
the list becomes a single tab stop with arrow key navigation.

::Example{id="list/actions"}

A row with more than one action uses `ListItemMultiAction`: the primary
action covers the row, and secondary controls go in `trailing`. List them all
in `items`, in order, so the arrows visit each one.

```ts
ListItemMultiAction(h, {
  element: list.item(h.button, { id: "road-trip" }),
  headline: "Road trip",
  onPress: Message.ClickedPlaylist({ id: "road-trip" }),
  trailing: [list.item(IconButton(h, { icon: "more_vert", ariaLabel: "More for Road trip" }), { id: "road-trip-more" })]
})
```

## Selection

With `selection: "single"` or `"multiple"`, `InteractiveList` turns the list
into a listbox. Draw each row with `ListItem` on the `option` part. A click,
:Kbd[Space] or :Kbd[Enter] sends `Selected` with the full new selection; store
it and pass it back as `selected`. `list.isSelected(id)` tells the view which
rows to mark.

::Example{id="list/selection"}

## Controls

`ListItemLabel` draws the row as a `<label>` for the checkbox, radio button or
switch inside it, so a press anywhere on the row toggles the control. The
control owns its own state messages.

::Example{id="list/controls"}

## Expanding rows

`ListAccordion` holds `ListAccordionItem` rows that open a panel beneath
them. The caller owns `value`, the open items, and receives it from
`onToggle`; `multiple: true` lets several stay open.

::Example{id="list/accordion"}

## Reordering

`ListSortable` gives every row a drag handle. A drag, or the keyboard on the
handle, moves a row; `onReorder(from, to)` asks you to move it in your model.
Each move is announced. Pass `handleLabel` and `announcement` to translate the
English defaults.

::Example{id="list/sortable"}

## Swipe actions

`ListSwipeItem` reveals up to three actions when its row is swiped towards
its start. A full swipe runs the last action, the primary one. The component
owns only whether its actions are showing; `PressedAction` reports the action
pressed or swiped through.

::Example{id="list/swipe"}

## Accessibility

- A `List` is a `<ul role="list">`; give it a `label` when there is more than
  one list on the page or its purpose is not obvious.
- `InteractiveList` makes the list one tab stop (roving `tabindex`). The tab
  stop is the last focused row, else the first selected row, else the first
  enabled row. Disabled rows are skipped.
- A selection list is a `listbox` of `option`s with `aria-selected`, and
  `aria-multiselectable` for `"multiple"`.
- A disabled `ListItemLink` keeps `role="link"` with `aria-disabled`; a
  current one has `aria-current="page"`.
- `ListItemMultiAction` names its primary action with `label`, or the headline.
- `ListAccordionItem` wraps its button in a heading, `level` 3 by default, and
  the button reports `aria-expanded`.
- `ListSortable` handles are buttons named "Reorder …"; a live region
  announces each pick up, move, drop and cancel.
- `ListSwipeItem` actions are buttons named by their `label`: keyboard and
  screen reader users reach them with :Kbd[Tab] without swiping.

| Keys                                                               | Action                                                                           |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| :Kbd[ArrowDown], :Kbd[ArrowUp]                                     | Move to the next or previous row (`InteractiveList`, wraps unless `loop: false`) |
| :Kbd[ArrowRight], :Kbd[ArrowLeft]                                  | Same as down and up                                                              |
| :Kbd[Home], :Kbd[End]                                              | Move to the first or last row                                                    |
| :Kbd[Enter], :Kbd[Space]                                           | Press the row, or toggle its selection                                           |
| :Kbd[Shift+ArrowDown], :Kbd[Shift+ArrowUp]                         | Move and toggle the next row (multiple selection)                                |
| :Kbd[Ctrl+A], :Kbd[Cmd+A]                                          | Select all rows, or none if all are selected (multiple selection)                |
| :Kbd[Enter], :Kbd[Space] on a handle                               | Pick the row up, or drop it                                                      |
| :Kbd[ArrowDown], :Kbd[ArrowUp], :Kbd[Home], :Kbd[End] while moving | Move the row's landing place                                                     |
| :Kbd[Escape] while moving                                          | Cancel the move                                                                  |
| :Kbd[Tab] into swipe actions                                       | Reveal the actions                                                               |
| :Kbd[Escape] on a swiped-open row                                  | Hide the actions                                                                 |

## Best practices

- Keep rows scannable: put the distinguishing word first in the headline.
- Use the same kind of leading element down a list, all icons or all avatars.
- Use `InteractiveList` for any list of actions or options longer than a few
  rows, so keyboard users do not have to tab through each one.
- Do not hide the only way to do something behind a swipe: also offer it in
  the row's menu or detail view.
- Do not nest interactive rows inside interactive rows; use
  `ListItemMultiAction` for secondary actions.
