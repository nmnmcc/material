---
title: Date pickers
description: Date pickers select a date or a range of dates, from a calendar or by typing.
category: Selection
module: DatePicker
demo: date-pickers
order: 7
---

# Date pickers

The date pickers are components built on the kit's `Calendar`, `DateField`,
`DatePicker` and `Dialog`. Your component owns the committed value; a picker
edits a draft of its own (the shown month, the view, the typed text) and
reports the date only when the user confirms it. Dates come back as
`DateTime.Utc` at midnight.

`DockedDatePicker` is a date field with a calendar that drops down below it,
for forms on larger screens.

::Example{id="date-picker/docked"}

## Today and the calendar settings

Every picker takes `today`, which marks the current day and decides the
month a picker without a value opens on. Read it with
`DateTime.nowInCurrentZone` in a Command and pass it down; the examples use a
fixed day. The other calendar settings are shared by all pickers:

- `min` and `max`: the first and last day that can be picked. Days outside
  are disabled and the year lists stop there.
- `unavailable`: days that can be focused but not picked, such as holidays.
- `firstDayOfWeek`: `0` (Sunday) to `6`.
- `locale`: the language of month and weekday names, the date pattern of
  typed dates and the headline.
- `labels`: every word of the picker, for localization; each one left out
  is the English default.

## Modal date picker

`DatePickerDialog` shows the modal picker over a scrim. Your component owns
`open`: set it on a press, and clear it on `Confirmed` and on
`RequestedClose` (Cancel, :Kbd[Escape] or a press on the scrim). The picker
starts again from `value` each time it opens. `clearable: true` adds a Clear
action, which confirms `null`.

::Example{id="date-picker/modal"}

## Embedded picker

`DatePicker` is the same surface without the dialog, to place in a page or a
side sheet. It reports `Confirmed` with the date, and `Cancelled`. The month
and year button swaps the day grid for a year grid, and the mode toggle
swaps the calendar for a text field; `initialMode: "input"` opens on the
field.

::Example{id="date-picker/embedded"}

## Date range picker

`DateRangePickerDialog` is the range picker: a scrolling list of `months`
months (12 by default), where the first press picks the start and the second
the end. Save reports `Confirmed` with a `DateRange` (`start` and `end`, both
included); the close button reports `RequestedClose`. Its mode toggle turns it into the range input dialog,
with a field for each end. `DateRangePicker` is the surface without the
dialog.

::Example{id="date-picker/range"}

## Typed dates

The docked field and input mode accept the locale's date pattern, which the
supporting text shows. The parts may be separated by spaces, dashes, slashes
or dots, or typed as 8 digits. A date outside `min` and `max`, or
unavailable, is reported as invalid. In the docked picker, a date typed and
left with :Kbd[Tab] is picked at once; clearing the field picks `null`.

## Behaviour

- In the docked picker, a day pressed in the calendar becomes a draft that
  OK confirms; Cancel, :Kbd[Escape] or a press outside closes the calendar
  without a change. Its month and year buttons replace the grid with a list.
- The modal calendar always holds six weeks, so moving between months never
  resizes it. Months slide in from the side they come from.
- Pickers report through events; none of them changes your value. Store the
  confirmed date, and close the dialog yourself.

## Accessibility

- Each day is a button in a grid, named with its full date; today is marked
  with `aria-current`. Unavailable days are `aria-disabled`.
- The weekday headers show the full day name as a tooltip.
- The dialogs are modal: focus moves into them on open, to the selected day
  (else today, else the first day that can be picked), and returns on close.
  The docked picker's calendar opens the same way.

| Keys                                     | Action                                      |
| ---------------------------------------- | ------------------------------------------- |
| :Kbd[ArrowLeft], :Kbd[ArrowRight]        | Move by one day                             |
| :Kbd[ArrowUp], :Kbd[ArrowDown]           | Move by one week                            |
| :Kbd[Home], :Kbd[End]                    | Move to the start or end of the week        |
| :Kbd[PageUp], :Kbd[PageDown]             | Move by one month                           |
| :Kbd[Shift+PageUp], :Kbd[Shift+PageDown] | Move by one year                            |
| :Kbd[Space]                              | Pick the focused day                        |
| :Kbd[Enter]                              | Pick the focused day and confirm it         |
| :Kbd[Shift+M], :Kbd[Shift+Y]             | Open the month or year list (docked picker) |
| :Kbd[Escape]                             | Close the picker                            |

## Best practices

- Use the docked picker in forms on larger screens, and the modal picker on
  small ones. For a date far from today, such as a birthday, open on the
  text field or let the user go straight to the year grid.
- Set `min` and `max` to the dates that make sense, rather than rejecting
  them after the fact.
- Show the chosen date in the locale's format where the user reads it; the
  ISO dates in the examples are for brevity.
