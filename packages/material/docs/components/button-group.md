---
title: Button groups
description: Button groups put related buttons in one row, as independent actions or as a single or multiple selection.
category: Actions
module: ButtonGroup
demo: button-groups
order: 5
---

# Button groups

Both functions are view functions: they keep no state. `ButtonGroup` lays
out buttons you build with `Button` or `IconButton`, each sending its own
message. `ToggleButtonGroup` draws toggle buttons from `items`; the caller
owns the selected `value` and receives `onChange` with the new one.

::Example{id="button-group/basic"}

## Standard groups

The default `variant: "standard"` spaces the buttons apart. Pressing one
widens it by 15% and its neighbours give way, held long enough after a
quick tap for the movement to show. `size` (`extraSmall` to `extraLarge`,
`small` by default) is the size of the buttons inside: give each button
the same `size`, since `ButtonGroup` draws the buttons you pass it as they
are.

Each item has a `value`, unique in the group, and its `button`. Disable an
item with the item's `disabled`, not the button's, so the group skips it
when moving focus.

## Connected groups

`variant: "connected"` joins the buttons with small inner corners: the
selected button turns fully round. It suits a single choice among a few
options, such as the view of a calendar. `required: true` keeps one item
selected, so pressing the selected one again does nothing.

::Example{id="button-group/single"}

## Multiple selection

`multiple: true` lets any number of items be selected; `onChange` reports
the selected values in item order. `iconOnly: true` draws icon buttons
(`iconWidth`, `wide` by default), each named by its item's `label`.
`color` is `tonal` by default, or `filled`, `outlined` or `elevated`;
`shape: "square"` gives square buttons.

::Example{id="button-group/multiple"}

## Behaviour

- Both groups are stateless: the selection is a value you store, updated
  from `onChange`.
- `disabled: true` on a `ToggleButtonGroup` disables every item;
  `disabled` on an item disables that one.
- Give each group a `key` when several share one parent.

## Accessibility

- The group is a `group`, named by `ariaLabel`. Toggle buttons report
  `aria-pressed`; an icon-only toggle is named by its item's `label`.
- The group is one tab stop: Tab enters it on the last focused button, or
  the first enabled one.

| Keys                     | Action                               |
| ------------------------ | ------------------------------------ |
| :Kbd[→], :Kbd[←]         | Next or previous button              |
| :Kbd[Home], :Kbd[End]    | First or last enabled button         |
| :Kbd[Enter], :Kbd[Space] | Press the button, or toggle it       |
| :Kbd[Tab]                | Leave the group for the next control |

## Best practices

- Group only buttons that belong together, of one size.
- Use a connected group or a `SegmentedButton` for a choice between
  options, and a standard group for independent actions.
- Give the most important action of a standard group more emphasis, with a
  stronger color or a wider button.
