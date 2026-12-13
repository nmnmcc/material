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
- `locale`: the language of month and weekday names, the headline, the
  date pattern of typed dates, the first day of the week and the picker's
  own words. Left out, it is the browser's.
- `labels`: every word of the picker, for localization; each one left out
  is the locale's built-in word (see Localization).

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

## Localization

Pass `locale` and the picker speaks the language: month and weekday names,
the headline, the date pattern, the first day of the week and every word of
the picker. Left out, it is the browser's language.

The words are built in for 81 languages and regional variants. Most are the
official translations of Compose Material 3 and Material Components for
Android, pinned in `spec/strings/date-pickers.json`. The names of the year
and month lists come from the browser's CLDR data. Neither source has Clear,
Previous year, Next year or Open calendar, so those are this library's own
translations. A locale takes its nearest translation: `zh-SG` the simplified
Chinese one, `es-MX` the Latin American Spanish one, `pt-AO` Portugal's.
Without a translation, as for English, the words are English. Any word
passed in `labels` wins over the built-in one.

```ts
DatePicker(h, { props: { value, today, locale: "zh-CN" } })
DatePicker(h, { props: { value, today, locale: "de-DE", labels: { confirm: "Übernehmen" } } })
```

In `invalidDate`, `%1$s` stands for the date typed, as in Compose: "Date not
allowed: Sep 3, 2025".

Days and years are bare numbers in the locale's digits: a Chinese calendar
shows 21, not 21日, and an Egyptian Arabic one ٢١. Dates are always
Gregorian, as the grid is, even for a locale such as `th-TH` whose own
calendar is another. Each picker sets `lang` to `locale`, so that screen
readers speak its words and Han characters take the glyphs of the language.
Set `dir="rtl"` on the page, or around the picker, for a right-to-left
language: the layout follows it and the previous and next buttons point the
other way.

## Typed dates

The docked field and input mode accept the locale's date pattern, which the
supporting text shows. The parts may be separated by spaces, dashes, slashes,
dots or the date suffixes of Chinese, Japanese and Korean (2025年8月21日), or
typed as 8 digits. A date outside `min` and `max`, or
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
