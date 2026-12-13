---
title: Chips
description: Chips filter content, enter small pieces of information, suggest replies and start contextual actions.
category: Selection
module: Chip
demo: chips
order: 4
---

# Chips

`AssistChip`, `FilterChip`, `InputChip` and `SuggestionChip` are view
functions: they keep no state. Your component owns `selected`, the list of
chips and any drag, and receives `onPress`, `onToggle(selected)` or
`onRemove`. `ChipSet` is a component that draws a list of chips described as
data, as one tab stop, and reports what happens to them as events.

::Example{id="chip/basic"}

## Filter chips

A `FilterChip` toggles: it shows a checkmark while `selected` (replacing its
`icon`, if any) and reports `onToggle(selected)`. A `trailingIcon` such as
`"arrow_drop_down"` marks a chip that opens a menu. `variant: "baseline"`
draws the pre-Expressive look, which stays square while selected.

## Assist and suggestion chips

An `AssistChip` starts an action related to the content, with an optional
leading `icon`, `favicon` or `logo`; with `href` it is a link. A
`SuggestionChip` offers a generated response or query and reports `onPress`;
given `selected` and `onToggle`, it toggles instead. Both take
`style: "elevated"` for a chip on a busy background (`"outlined"` is the
default).

::Example{id="chip/assist"}

## Chip sets

`ChipSet` takes its chips as `ChipSetItem`s (`Assist`, `Filter`, `Input` and
`Suggestion`), each with a `value` unique in the set, and reports `Pressed`,
`Toggled` or `RequestedRemove` with that value. `selection: "single"` makes
its filter chips a radio group, where picking one is the only change:
pressing the picked chip again does nothing. `layout: "scroll"` keeps the
chips on one scrolling row instead of wrapping.

::Example{id="chip/set"}

## Input chips

An `InputChip` stands for a piece of information the user entered, such as a
recipient. With `onRemove` it shows a remove button. In a `ChipSet`, an
`Input` item with `removeOnly: true` has only the remove button; with
`selected` it toggles; otherwise its body reports `Pressed`. Removing a chip
moves focus to the next one, or to the previous one when it was the last.
An `avatar` image makes the chip a pill.

::Example{id="chip/input"}

## Behaviour

- Chips never change on their own: store the selection from `onToggle` (or
  the set's `Toggled`) and drop the chip that `onRemove` (or
  `RequestedRemove`) names.
- `dragged: true` shows the dragged state; the drag itself is yours.
- `disabled: true` dims a chip and ignores presses. A disabled set disables
  every chip.
- Standalone sibling chips need distinct `key`s; a `ChipSet` uses each item's
  `value`.

## Accessibility

- The label is each chip's accessible name. An input chip's remove button is
  named `Remove <label>`, or `removeLabel`.
- A filter chip is a toggle button with `aria-pressed`; in a single-select
  set, or with `single: true`, it is a radio with `aria-checked`, inside a
  `radiogroup`.
- A `ChipSet` is a toolbar named by its `label`, with one tab stop.

| Keys                              | Action                                  |
| --------------------------------- | --------------------------------------- |
| :Kbd[Enter], :Kbd[Space]          | Press or toggle the focused chip        |
| :Kbd[Backspace], :Kbd[Delete]     | Remove the focused input chip           |
| :Kbd[ArrowLeft], :Kbd[ArrowRight] | Move between the chips of a set         |
| :Kbd[Home], :Kbd[End]             | Move to the first or last chip of a set |
| :Kbd[Tab]                         | Leave the set                           |

## Best practices

- Show chips in context, near the content they act on; do not use a chip as
  a primary action. M3 Expressive recommends an extra small button over an
  assist or suggestion chip.
- Keep labels short: one or two words.
- Group related chips in a `ChipSet` so keyboard users reach them with one
  tab stop.
