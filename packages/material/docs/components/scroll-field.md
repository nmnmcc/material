---
title: Scroll fields
description: Scroll fields pick one value from a list by scrolling it or by typing it, alone or in groups such as a time.
category: Text input
module: ScrollField
demo: scroll-fields
order: 2
---

# Scroll fields

`ScrollField` is a component: your component owns `value` and stores what the
`Picked` event reports, whether the user tapped a neighbour, pressed a key,
swiped or typed. The field owns its scroll position and the text being typed.
`ScrollFieldGroup` puts several fields side by side, with the button that
swaps scrolling for typing.

::Example{id="scroll-field/basic"}

## Options, sizes and loops

`options` are the values as shown, each different; `scrollFieldRange(from,
to, { step, digits })` builds numeric ones. Words work too, such as month
names. `loop: true` repeats the list endlessly, for values that wrap like
minutes. `size` sets the width by the number of characters: `"small"` for one
or two, `"medium"` for three, `"large"` for four.

::Example{id="scroll-field/options"}

## Groups

`ScrollFieldGroup` takes `fields`, each a field's props with an `id`, and
reports `Picked` with that id. `separator` is drawn between fields, such as
`":"` for a time. The group's `mode` is yours: the mode button sends
`RequestedMode`, and in `"input"` mode every field becomes a text field.
`toggle: false` leaves the button out, for a control of your own.

::Example{id="scroll-field/group"}

## Errors

`errorText` shows an error of yours under the field, such as a day that does
not exist in the chosen month. Typed text that matches no option shows
`invalidText` and reports `Rejected` with the text; it stays, highlighted,
until the user corrects it.

::Example{id="scroll-field/validation"}

## Typing a value

Typed text matches an option in any case, as the same number ("7" is "07"),
or as the start of a word ("no" is "Nov"). A number is picked as soon as
nothing longer could match; other text on :Kbd[Enter] or when focus leaves.

## Accessibility

- Each field is a `listbox` named by `label`, with the selected `option` as
  its active descendant. `showLabel: true` also shows the label.
- The group is a `group` named by its `label`; the mode button is named
  "Switch to text input" and "Switch to scrolling" (`inputLabel`,
  `scrollLabel`).
- The neighbours above and below are pointer targets of at least 48dp.

| Keys                           | Action                               |
| ------------------------------ | ------------------------------------ |
| :Kbd[ArrowUp], :Kbd[ArrowDown] | Select the value above or below      |
| :Kbd[PageUp], :Kbd[PageDown]   | Move five values                     |
| :Kbd[Home], :Kbd[End]          | Go to the first or last value        |
| Letters and digits             | Jump to the first value that matches |
| :Kbd[Enter], :Kbd[Space]       | Open the text field                  |

In the text field:

| Keys                           | Action                                                    |
| ------------------------------ | --------------------------------------------------------- |
| :Kbd[Enter]                    | Confirm the typed value                                   |
| :Kbd[Escape]                   | Restore the value; outside input mode, return to the list |
| :Kbd[ArrowUp], :Kbd[ArrowDown] | Step to the value above or below                          |

## Best practices

- Use scroll fields for short, ordered sets such as hours, days or
  quantities; use a text field or a menu for long or unordered ones.
- Loop values that wrap (minutes, months), not those with real ends (years).
- Group the fields of one value, such as hours and minutes, so they switch
  to typing together.
- Pick the size by the longest value, so every field in a group lines up.
