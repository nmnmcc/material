---
title: Segmented buttons
description: Segmented buttons let people pick one or several of two to five options, or switch between views.
category: Actions
module: SegmentedButton
demo: segmented-buttons
order: 6
---

# Segmented buttons

`SegmentedButton` is a view function: it keeps no state. The caller owns
`value`, the values of the selected segments, and receives `onChange` with
the value the user asked for.

::Example{id="segmented-button/single"}

## Single selection

By default one segment at a time is selected and `onChange` reports an
array of at most one value. `required: true` keeps that one selected:
pressing it again sends nothing, which suits a setting that always has a
value.

## Multiple selection

`multiple: true` lets any number of segments be selected. Each segment may
be `disabled`; `disabled` on the whole button disables every segment.

::Example{id="segmented-button/multiple"}

## Icons and density

A segment takes a `label`, an `icon`, or both. A segment without a label
needs an `ariaLabel`. The checkmark of a selected segment draws in beside
its label or icon, or in place of the icon when there are both, so the
button never changes width; `showCheckmark: false` leaves it out.
`density` from `0` (40dp tall) to `-3` (28dp) fits the button into denser
layouts.

::Example{id="segmented-button/icons"}

## Accessibility

- `ariaLabel` names the whole button. A single choice is a `radiogroup` of
  `radio`s, several choices a `group` of `checkbox`es, each with
  `aria-checked`.
- The button is one tab stop, on the first segment to begin with. The
  arrow keys move focus without selecting.

| Keys                     | Action                                |
| ------------------------ | ------------------------------------- |
| :Kbd[→], :Kbd[←]         | Next or previous segment              |
| :Kbd[Home], :Kbd[End]    | First or last enabled segment         |
| :Kbd[Enter], :Kbd[Space] | Select the focused segment, or toggle |
| :Kbd[Tab]                | Leave the button for the next control |

## Best practices

- Two to five segments with short labels; use chips or a menu for more.
- Use either labels or icons across all segments, or both in every one:
  do not mix the forms in one button.
- For actions rather than choices, use a button group.
