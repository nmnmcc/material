---
title: Time pickers
description: Time pickers select a time of day on a dial, by scrolling, or by typing.
category: Selection
module: TimePicker
demo: time-pickers
order: 8
---

# Time pickers

`TimePicker` and `TimePickerDialog` are components. Your component owns the
committed `value`, a kit `TimeOfDay` such as `"07:30"`; the picker edits a
draft of its own (the hour, the minute, which one the dial sets) and reports
`Confirmed` with the time when the user presses OK.

`TimePickerDialog` shows the picker over a scrim. Your component owns
`open`: set it on a press, and clear it on `Confirmed` and on
`RequestedClose` (Cancel, :Kbd[Escape] or a press on the scrim). The picker
starts again from `value` each time it opens.

::Example{id="time-picker/dialog"}

## Modes

`initialMode` sets how the picker takes the time:

- `"dial"` (the default): a clock face. Press or drag to turn the hand;
  releasing on the hours moves on to the minutes.
- `"scroll"`: two looping columns of hours and minutes.
- `"input"`: two text fields, for the keyboard. A complete hour moves on to
  the minutes.

The mode toggle in the actions switches to typing, and back to the dial or,
for a picker that opened on it, to the scroll columns. `TimePicker` draws the
surface without the dialog, to place in a page; it reports `Confirmed` and
`Cancelled`.

::Example{id="time-picker/modes"}

## Clock and layout

`hourCycle: "h12"` shows AM and PM buttons and hours 1 to 12; `"h23"` shows
hours 00 to 23, on two rings of the dial. Left out, it follows the locale.
`locale` also sets the digits and the AM and PM words, and `labels` replaces
every word of the picker for localization.

`orientation: "horizontal"` places the time beside the dial instead of above
it, for landscape screens:

```ts
TimePickerDialog(h, {
  props: { open: model.open, value: model.time, orientation: "horizontal" },
  onEmit: { Confirmed: ({ time }) => ConfirmedTime({ time }), RequestedClose: () => ClosedPicker() }
})
```

## Behaviour

- The picker never changes your value: store the time from `Confirmed`, and
  close the dialog yourself. A new `value` resets the draft.
- On the dial, the hour and minute fields choose what the face sets. In
  input mode, focusing a field selects its text.

## Accessibility

- On the dial, the hour and minute fields are a radio group, and the face is
  a `slider` that announces the hour or minute. AM and PM are a radio group.
- In input mode, the hour and minute are labelled text inputs.
- The dialog is modal: focus moves into it on open and returns on close.

| Keys                              | Action                                                                                                                     |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| :Kbd[ArrowDown], :Kbd[ArrowRight] | On the face: turn clockwise by one hour or minute                                                                          |
| :Kbd[ArrowUp], :Kbd[ArrowLeft]    | On the face: turn back by one hour or minute                                                                               |
| :Kbd[PageUp], :Kbd[PageDown]      | On the face: move by 3 hours or 5 minutes                                                                                  |
| :Kbd[Home], :Kbd[End]             | On the face: go to the first or last hour or minute                                                                        |
| :Kbd[Enter]                       | On a field: go to the face. On the face: confirm the hours and go to the minutes, or the minutes and return to their field |
| Arrow keys                        | On the fields or AM and PM: move between them                                                                              |
| :Kbd[Escape]                      | Close the dialog                                                                                                           |

## Best practices

- Use the dial for a time picked by touch, and input mode where people type,
  such as in a form on a desktop.
- Follow the locale's clock unless the context needs one (a 24-hour clock
  for timetables).
- Show the chosen time in the locale's format where the user reads it.
