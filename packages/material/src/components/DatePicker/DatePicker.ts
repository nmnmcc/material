/**
 * Date pickers: docked, modal (calendar and typed input) and the full-screen
 * date range picker.
 *
 * @see https://m3.material.io/components/date-pickers/specs
 *
 * **Anatomy** `DatePicker` is the modal surface: headline and mode toggle,
 * month and year button, day or year grid, actions. `DateRangePicker` is the
 * full-screen surface with a scrolling list of months. `DockedDatePicker` is
 * an outlined field with a calendar popup whose month and year lists replace
 * the grid. The `*Dialog` components put the modal surfaces in a kit `Dialog`.
 * Every date input, typed in the input modes or docked, is an outlined text
 * field drawn by the same frame and stylesheet as `TextField`.
 *
 * **Behaviour** The caller owns the committed value; a picker edits a draft
 * and reports it on confirm. Dates are emitted as `DateTime.Utc` at midnight;
 * pass `today` from `DateTime.nowInCurrentZone`.
 *
 * Typed dates may use spaces, dashes, slashes, dots, CJK date suffixes or 8
 * bare digits.
 *
 * **Localization** `locale` sets the month and weekday names, the headline,
 * the date pattern, the first day of the week and the built-in words, in 81
 * languages and variants: Compose Material 3's and MDC's translations, pinned
 * in `spec/strings/date-pickers.json`, CLDR's names of the year and month
 * fields, and this library's own words for Clear, Previous and Next year and
 * Open calendar. `labels` overrides any word. Days and years are written as
 * bare numbers in the locale's digits, and every date is Gregorian. The
 * picker sets `lang` to `locale`, so that screen readers speak its words and
 * Han characters take the glyphs of the language.
 *
 * **Accessibility** The kit calendars own the grid and its arrow and page
 * keys; Enter on a day confirms it, Shift+Y opens the year list, and Shift+M
 * the docked month list. Each button with a shortcut has a plain tooltip that
 * names the action and the keys ("Previous year (Shift+Page up)"), which is
 * also its description for screen readers.
 *
 * **Deviations** The modal calendar always takes six weeks, as Compose's
 * `MaxCalendarRows` does, so that changing month never resizes it (524dp on
 * the site holds five). Home and End go to
 * the week's ends, not the site's first day of the month: the kit binds them
 * and offers no way to rebind. Weekday headers give the full day name as a
 * `title`, not the site's plain tooltip: the kit's tooltip takes only a
 * button or a link as its trigger.
 *
 * @example
 * ```ts
 * import { DockedDatePicker } from "@nmnmcc/material/DatePicker"
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 *
 * const TripMessage = UiSchema.TaggedEnum({ PickedDeparture: { date: Schema.NullOr(Schema.DateTimeUtc) } })
 *
 * export const Trip = Html.component({
 *   name: "Trip",
 *   props: Schema.Struct({ today: Schema.DateTimeUtc }),
 *   model: Schema.Struct({ departure: Schema.NullOr(Schema.DateTimeUtc) }),
 *   message: TripMessage
 * }).make({
 *   init: () => ({ departure: null }),
 *   update: { PickedDeparture: ($, { date }) => $.evolve({ departure: date }) },
 *   view: (h, model) =>
 *     DockedDatePicker(h, {
 *       props: { value: model.departure, today: h.props.today, label: "Departure" },
 *       onEmit: { Picked: ({ date }) => TripMessage.PickedDeparture({ date }) }
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { DateTime, Effect, Option, Schema, Struct } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import {
  Calendar,
  DateField,
  DatePicker as KitDatePicker,
  DatePickerChangeReason,
  Dialog,
  Field,
  RangeCalendar
} from "effect/ui/kit"
import { keys as officialKeys, locales as officialWords } from "./internal/strings.ts"
import { words as libraryWords } from "./internal/words.ts"
import { textFieldFrame, textFieldSupporting } from "../../internal/textFieldFrame.ts"
import { IconButton as FieldIconButton } from "../IconButton/IconButton.ts"
import { Button } from "../Button/Button.ts"
import { Icon } from "../../Icon.ts"
import { Ripple, TouchTarget } from "../../Ripple.ts"
import { PlainTooltip } from "../Tooltip/Tooltip.ts"

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

/**
 * A date, zoned or UTC. Pickers read its calendar day.
 *
 * @category schemas
 * @since 0.1.0
 */
export const AnyDate = Schema.Union([Schema.DateTimeUtc, Schema.DateTimeZoned])

/**
 * A zoned or UTC date, of which a picker reads the calendar day.
 *
 * @category models
 * @since 0.1.0
 */
export type AnyDate = typeof AnyDate.Type

/**
 * A range of days, both ends included, `start` not after `end`.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DateRange = Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc })

/**
 * A range of days, both ends included.
 *
 * @category models
 * @since 0.1.0
 */
export type DateRange = typeof DateRange.Type

/**
 * How a modal picker takes the date: by calendar or by typing.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DatePickerMode = Schema.Literals(["calendar", "input"])

/**
 * A way a modal picker takes the date: `"calendar"` or `"input"`.
 *
 * @category models
 * @since 0.1.0
 */
export type DatePickerMode = typeof DatePickerMode.Type

/**
 * What the calendar of the modal date picker shows: the days of a month or
 * the years.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DatePickerView = Schema.Literals(["day", "year"])

/**
 * A view of the modal picker's calendar: days or years.
 *
 * @category models
 * @since 0.1.0
 */
export type DatePickerView = typeof DatePickerView.Type

/**
 * What the docked date picker shows: the days of a month, the months or the
 * years.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DockedDatePickerView = Schema.Literals(["day", "month", "year"])

/**
 * A view of the docked picker: days, months or years.
 *
 * @category models
 * @since 0.1.0
 */
export type DockedDatePickerView = typeof DockedDatePickerView.Type

/**
 * How the grid or list arrives: not at all, sliding in from the side of an
 * earlier or a later month, or fading in after a change of view.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DatePickerMotion = Schema.Literals(["none", "previous", "next", "fade"])

/**
 * How the grid or list of a picker arrives.
 *
 * @category models
 * @since 0.1.0
 */
export type DatePickerMotion = typeof DatePickerMotion.Type

/**
 * A day of the week, `0` for Sunday.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DayOfWeek = Schema.Literals([0, 1, 2, 3, 4, 5, 6])

/**
 * A day of the week, from `0` (Sunday) to `6` (Saturday).
 *
 * @category models
 * @since 0.1.0
 */
export type DayOfWeek = typeof DayOfWeek.Type

/**
 * The words of a picker, for localization. Each one left out is the built-in
 * word of the picker's `locale`: one of 81 translations, else English. In
 * `invalidDate`, `%1$s` stands for the date typed.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DatePickerLabels = Schema.Struct({
  selectDate: Schema.optional(Schema.String),
  selectDates: Schema.optional(Schema.String),
  selectedDate: Schema.optional(Schema.String),
  enterDate: Schema.optional(Schema.String),
  enterDates: Schema.optional(Schema.String),
  date: Schema.optional(Schema.String),
  startDate: Schema.optional(Schema.String),
  endDate: Schema.optional(Schema.String),
  confirm: Schema.optional(Schema.String),
  cancel: Schema.optional(Schema.String),
  clear: Schema.optional(Schema.String),
  save: Schema.optional(Schema.String),
  close: Schema.optional(Schema.String),
  previousMonth: Schema.optional(Schema.String),
  nextMonth: Schema.optional(Schema.String),
  previousYear: Schema.optional(Schema.String),
  nextYear: Schema.optional(Schema.String),
  year: Schema.optional(Schema.String),
  month: Schema.optional(Schema.String),
  switchToInput: Schema.optional(Schema.String),
  switchToCalendar: Schema.optional(Schema.String),
  openCalendar: Schema.optional(Schema.String),
  invalidDate: Schema.optional(Schema.String)
})

/**
 * The localized words of a picker; each one left out is the locale's
 * built-in word.
 *
 * @category models
 * @since 0.1.0
 */
export type DatePickerLabels = typeof DatePickerLabels.Type

const defaultLabels = {
  selectDate: "Select date",
  selectDates: "Select dates",
  selectedDate: "Selected date",
  enterDate: "Enter date",
  enterDates: "Enter dates",
  date: "Date",
  startDate: "Start date",
  endDate: "End date",
  confirm: "OK",
  cancel: "Cancel",
  clear: "Clear",
  save: "Save",
  close: "Close",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  previousYear: "Previous year",
  nextYear: "Next year",
  year: "Year",
  month: "Month",
  switchToInput: "Switch to text input mode",
  switchToCalendar: "Switch to calendar input mode",
  openCalendar: "Open calendar",
  invalidDate: "Date not allowed: %1$s"
} satisfies Required<DatePickerLabels>

type Labels = typeof defaultLabels

const latinAmerica = new Set("AR BO BR BZ CL CO CR CU DO EC GT HN MX NI PA PE PR PY SV UY VE".split(" ").concat("419"))

const maximizedTags = new Map(Object.keys(officialWords).map((tag) => [tag, new Intl.Locale(tag).maximize()]))

/**
 * The translation for a locale, by BCP 47 tag: the same language in the same
 * script, from the same region if there is one, else the plain language. As
 * Android does, Spanish of the Americas takes `es-419` and Portuguese outside
 * Brazil `pt-PT`. English and a language without one have none.
 */
const translationOf = (locale: string): string | undefined => {
  const wanted = new Intl.Locale(locale).maximize()
  const language = wanted.language === "no" ? "nb" : wanted.language
  if (language === "es" && wanted.region !== "US" && latinAmerica.has(wanted.region ?? "")) return "es-419"
  if (language === "pt" && wanted.region !== "BR") return "pt-PT"
  let best: string | undefined
  let bestScore = 0
  for (const [tag, have] of maximizedTags) {
    if (have.language !== language || have.script !== wanted.script) continue
    const score = have.region === wanted.region ? 3 : new Intl.Locale(tag).region === undefined ? 2 : 1
    if (score > bestScore) {
      best = tag
      bestScore = score
    }
  }
  return best
}

/** "Year" or "Month" in the locale's words, from its Unicode CLDR data, capitalized. */
const fieldName = (locale: string, field: "year" | "month"): string | undefined => {
  const name = new Intl.DisplayNames(locale, { type: "dateTimeField", fallback: "none" }).of(field)
  return name === undefined ? undefined : name.charAt(0).toLocaleUpperCase(locale) + name.slice(1)
}

const builtIn = new Map<string, Labels>()

/**
 * The words built in for a locale, the runtime's when unset: Compose Material
 * 3's and MDC's translations (`spec/strings/date-pickers.json`), the year and
 * month field names of CLDR, and the library's own for the words neither has
 * (`internal/words.ts`). English, and any word missing, is the default.
 */
const builtInLabels = (locale: string | undefined): Labels => {
  const key = locale ?? ""
  const cached = builtIn.get(key)
  if (cached !== undefined) return cached
  const resolved = formatter(locale, {}).resolvedOptions().locale
  const tag = translationOf(resolved)
  const labels: { -readonly [K in keyof Labels]: Labels[K] } = { ...defaultLabels }
  if (tag !== undefined) {
    const official = officialWords[tag] ?? []
    for (const [index, word] of officialKeys.entries()) {
      const text = official[index]
      if (text != null) labels[word] = text
    }
    const own = libraryWords[tag]
    if (own !== undefined) Object.assign(labels, own)
    labels.year = fieldName(resolved, "year") ?? labels.year
    labels.month = fieldName(resolved, "month") ?? labels.month
  }
  builtIn.set(key, labels)
  return labels
}

const labelsOf = (labels: DatePickerLabels | undefined, locale: string | undefined): Labels => {
  const merged: Labels = { ...builtInLabels(locale) }
  if (labels === undefined) return merged
  for (const key of Struct.keys(defaultLabels)) {
    const label = labels[key]
    if (label !== undefined) merged[key] = label
  }
  return merged
}

/** The calendar settings every picker takes. */
const calendarFields = {
  today: AnyDate,
  min: Schema.optional(AnyDate),
  max: Schema.optional(AnyDate),
  firstDayOfWeek: Schema.optional(DayOfWeek),
  locale: Schema.optional(Schema.String),
  unavailable: Schema.optional(Schema.Array(AnyDate)),
  labels: Schema.optional(DatePickerLabels)
}

// ---------------------------------------------------------------------------
// Pure date helpers
// ---------------------------------------------------------------------------

/** A date's calendar day, at midnight UTC. */
const dayOf = (date: DateTime.DateTime): DateTime.Utc => DateTime.removeTime(date)

/** The first day of a date's month. */
const monthOf = (date: DateTime.DateTime): DateTime.Utc => DateTime.startOf(dayOf(date), "month")

const yearOf = (date: DateTime.DateTime): number => DateTime.getPartUtc(dayOf(date), "year")

const monthIndexOf = (date: DateTime.DateTime): number => DateTime.getPartUtc(dayOf(date), "month") - 1

const keyOf = (date: DateTime.DateTime): string => DateTime.formatIsoDateUtc(dayOf(date))

const sameDay = (a: DateTime.DateTime, b: DateTime.DateTime): boolean => keyOf(a) === keyOf(b)

const formatters = new Map<string, Intl.DateTimeFormat>()

/**
 * An `Intl.DateTimeFormat` in UTC, which the normalized days are in, and in
 * the Gregorian calendar of the grid, which a locale such as `th-TH` or
 * `ar-SA` would otherwise replace.
 */
const formatter = (locale: string | undefined, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => {
  const key = `${locale ?? ""}|${JSON.stringify(options)}`
  const cached = formatters.get(key)
  if (cached !== undefined) return cached
  const created = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC", calendar: "gregory" })
  formatters.set(key, created)
  return created
}

const format = (date: DateTime.DateTime, locale: string | undefined, options: Intl.DateTimeFormatOptions) =>
  DateTime.formatIntl(dayOf(date), formatter(locale, options))

/**
 * "Mon, Aug 17": the headline of the modal date picker.
 *
 * @category utils
 * @since 0.1.0
 */
export const formatHeadline = (date: DateTime.DateTime, locale?: string): string =>
  format(date, locale, { weekday: "short", month: "short", day: "numeric" })

/** "Aug 17": one end of a range headline. */
const formatShort = (date: DateTime.DateTime, locale: string | undefined) =>
  format(date, locale, { month: "short", day: "numeric" })

/**
 * "Aug 17 – Aug 23", or a placeholder for a missing end.
 *
 * @category utils
 * @since 0.1.0
 */
export const formatRangeHeadline = (
  start: DateTime.DateTime | null,
  end: DateTime.DateTime | null,
  locale?: string,
  labels: { readonly startDate: string; readonly endDate: string } = builtInLabels(locale)
): string =>
  `${start === null ? labels.startDate : formatShort(start, locale)} – ${
    end === null ? labels.endDate : formatShort(end, locale)
  }`

/** "Aug 17 – 23": a range in the locale's compact form, for the narrow input header. */
const formatRangeCompact = (start: DateTime.DateTime, end: DateTime.DateTime, locale: string | undefined) =>
  formatter(locale, { month: "short", day: "numeric" }).formatRange(
    DateTime.toDateUtc(dayOf(start)),
    DateTime.toDateUtc(dayOf(end))
  )

/** The error under a date input, with the date typed in place of `%1$s`, as Compose writes it. */
const invalidText = (labels: Labels, date: DateTime.DateTime | null, locale: string | undefined): string =>
  labels.invalidDate.replace(
    "%1$s",
    date === null ? "" : format(date, locale, { year: "numeric", month: "short", day: "numeric" })
  )

const monthName = (monthIndex: number, locale: string | undefined, width: "long" | "short") =>
  format(DateTime.makeUnsafe({ year: 2023, month: monthIndex + 1, day: 1 }), locale, { month: width })

const numberFormats = new Map<string, Intl.NumberFormat>()

/**
 * A day or a year as a bare number in the locale's digits, as Compose writes
 * them: a date format would add the 日 or 年 of Chinese, Japanese and Korean.
 */
const numberName = (value: number, locale: string | undefined): string => {
  const key = locale ?? ""
  let numbers = numberFormats.get(key)
  if (numbers === undefined) {
    numbers = new Intl.NumberFormat(locale, { useGrouping: false })
    numberFormats.set(key, numbers)
  }
  return numbers.format(value)
}

const yearName = (year: number, locale: string | undefined) => numberName(year, locale)

/** Shift+Y, which moves to the year list (the site's keyboard table). */
const isYearShortcut = (key: string, shift: boolean) => shift && key.toLowerCase() === "y"

/**
 * Shift+M and Shift+Y open the docked month and year lists. A day handles its
 * own keys, so it asks for them as the popup does.
 */
const dockedShortcut = (key: string, shift: boolean) =>
  !shift
    ? undefined
    : key.toLowerCase() === "m"
      ? DockedDatePickerMessage.PressedShortcut({ view: "month" })
      : isYearShortcut(key, shift)
        ? DockedDatePickerMessage.PressedShortcut({ view: "year" })
        : undefined

/** The keys' names in shortcut tooltips, as the site's keyboard table writes them. */
const PAGE_UP = "Page up"
const PAGE_DOWN = "Page down"

/**
 * A button in a plain tooltip that names its action and its keyboard
 * shortcut, which the tooltip also gives the button as its description, so
 * that screen readers read it out (the site's "Affordance for keyboard
 * shortcuts": "Previous year (Shift+Page up)").
 */
const withShortcut = <M, B extends Html.Element<M, any, any, any, any>>(
  h: Html.H<M>,
  key: string,
  button: B,
  action: string,
  shortcut: string
) =>
  PlainTooltip(h, {
    key,
    props: {},
    view: (tooltip) =>
      tooltip
        .anchor(h.span)
        .children(
          tooltip.trigger(button),
          tooltip.positioner(h.div).children(tooltip.popup(h.div).children(`${action} (${shortcut})`))
        )
  })

/** The one-letter weekday names M3 shows, for the kit's weekdays in order. */
const narrowWeekdays = (
  weekdays: ReadonlyArray<{ readonly long: string }>,
  locale: string | undefined
): ReadonlyArray<string> => {
  const narrow = new Map<string, string>()
  for (let day = 1; day <= 7; day++) {
    // 2023-01-01 is a Sunday.
    const date = DateTime.makeUnsafe({ year: 2023, month: 1, day })
    narrow.set(format(date, locale, { weekday: "long" }), format(date, locale, { weekday: "narrow" }))
  }
  return weekdays.map((day) => narrow.get(day.long) ?? day.long.slice(0, 1))
}

/**
 * Whether a day can be picked: within `min` and `max` and not unavailable.
 *
 * @category utils
 * @since 0.1.0
 */
export const isSelectable = (
  date: DateTime.DateTime,
  options: {
    readonly min?: DateTime.DateTime | undefined
    readonly max?: DateTime.DateTime | undefined
    readonly unavailable?: ReadonlyArray<DateTime.DateTime> | undefined
  }
): boolean => {
  const day = dayOf(date)
  if (options.min !== undefined && DateTime.isLessThan(day, dayOf(options.min))) return false
  if (options.max !== undefined && DateTime.isGreaterThan(day, dayOf(options.max))) return false
  return !(options.unavailable ?? []).some((other) => sameDay(other, day))
}

/**
 * The years the year grid offers: those of `min` and `max`, 1900–2100
 * without them.
 *
 * @category utils
 * @since 0.1.0
 */
export const yearRange = (
  min: DateTime.DateTime | undefined,
  max: DateTime.DateTime | undefined
): { readonly first: number; readonly last: number } => ({
  first: min === undefined ? 1900 : yearOf(min),
  last: max === undefined ? 2100 : yearOf(max)
})

/** The month to show after picking a year: the same month, clamped to `min` and `max`. */
const monthInYear = (
  month: DateTime.DateTime,
  year: number,
  min: DateTime.DateTime | undefined,
  max: DateTime.DateTime | undefined
): DateTime.Utc => {
  const moved = DateTime.setPartsUtc(monthOf(month), { year })
  if (min !== undefined && DateTime.isLessThan(moved, monthOf(min))) return monthOf(min)
  if (max !== undefined && DateTime.isGreaterThan(moved, monthOf(max))) return monthOf(max)
  return moved
}

/**
 * The keys that move focus in a grid of years or a list, and where they go.
 *
 * @category utils
 * @since 0.1.0
 */
export const moveIndex = (key: string, index: number, count: number, columns: number): number | undefined => {
  const clamp = (i: number) => Math.min(count - 1, Math.max(0, i))
  switch (key) {
    case "ArrowLeft":
      return columns === 1 ? undefined : clamp(index - 1)
    case "ArrowRight":
      return columns === 1 ? undefined : clamp(index + 1)
    case "ArrowUp":
      return clamp(index - columns)
    case "ArrowDown":
      return clamp(index + columns)
    case "Home":
      return columns === 1 ? 0 : index - (index % columns)
    case "End":
      return columns === 1 ? count - 1 : clamp(index - (index % columns) + columns - 1)
    case "PageUp":
      return clamp(index - columns * 4)
    case "PageDown":
      return clamp(index + columns * 4)
    default:
      return undefined
  }
}

// ---------------------------------------------------------------------------
// Shared view pieces
// ---------------------------------------------------------------------------

const silent = () => Component.noop

/** The way a change of month slides. */
const slide = (from: DateTime.Utc, to: DateTime.Utc): DatePickerMotion =>
  DateTime.isGreaterThan(to, from) ? "next" : DateTime.isLessThan(to, from) ? "previous" : "none"

const motionAttr = (motion: DatePickerMotion) => (motion === "none" ? undefined : motion)

/**
 * Centres the selected option or year in the list it is mounted on, scrolling
 * that list only: `scrollIntoView` would also scroll the page.
 *
 * @category mounts
 * @since 0.1.0
 */
export const CenterSelected = Mount.make("CenterSelected", {}, (node: HTMLElement) =>
  Effect.sync(() => {
    const selected = node.querySelector<HTMLElement>('[aria-selected="true"], [data-selected]')
    if (selected !== null) {
      const offset = selected.getBoundingClientRect().top - node.getBoundingClientRect().top
      node.scrollTop += offset - (node.clientHeight - selected.offsetHeight) / 2
    }
    return Component.noop
  })
)

/**
 * A standard icon button: a 40dp circle in a 48dp touch target. A
 * `directional` one points to where it goes, so its icon mirrors right to left.
 */
const IconButton = <M>(
  h: Html.H<M>,
  options: {
    readonly icon: string
    readonly label: string
    readonly wide?: boolean | undefined
    readonly directional?: boolean | undefined
  }
) =>
  h.button
    .class(
      "md-date-picker__icon-button",
      "md-interactive",
      options.wide === true && "md-date-picker__icon-button--wide",
      options.directional === true && "md-date-picker__icon-button--directional"
    )
    .attrs({ type: "button", "aria-label": options.label })
    .children(Ripple(h), TouchTarget(h), Icon(h, options.icon))

/** The menu button of a month or year: its label and a drop-down arrow. */
const MenuButton = <M>(h: Html.H<M>) =>
  h.button.class("md-date-picker__menu-button", "md-interactive").attr("type", "button")

const menuButtonContent = <M>(h: Html.H<M>) => [Ripple(h), TouchTarget(h)] as const

const menuArrow = <M>(h: Html.H<M>) => Icon(h, "arrow_drop_down").class("md-date-picker__menu-arrow")

/** The actions row: an optional clear button, then cancel and confirm. */
const Actions = <M>(
  h: Html.H<M>,
  options: {
    readonly labels: Labels
    readonly onCancel: M
    readonly onConfirm: M
    readonly onClear?: M | undefined
    readonly confirmDisabled?: boolean | undefined
  }
) =>
  h.div.class("md-date-picker__actions").children(
    options.onClear === undefined
      ? null
      : Button(h, { label: options.labels.clear, color: "text", onPress: options.onClear }).class(
          "md-date-picker__clear"
        ),
    h.div.class("md-date-picker__action-group").children(
      Button(h, { label: options.labels.cancel, color: "text", onPress: options.onCancel }),
      Button(h, {
        label: options.labels.confirm,
        color: "text",
        disabled: options.confirmDisabled === true,
        onPress: options.onConfirm
      })
    )
  )

/** The day button's content: the state layer and ripple, then the day number. */
/**
 * A typed date read leniently: month, day and a 4-digit year in the locale's
 * order, separated by spaces, dashes, slashes, dots or the 年, 月 and 日 of
 * Chinese and Japanese (년, 월 and 일 in Korean), or as 8 digits.
 *
 * @category utils
 * @since 0.1.0
 */
export const parseTypedDate = (text: string, locale: string | undefined): DateTime.Utc | null => {
  const order = formatter(locale, { year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(new Date(Date.UTC(2026, 10, 26)))
    .flatMap((part) => (part.type === "year" || part.type === "month" || part.type === "day" ? [part.type] : []))
  let tokens = text
    .trim()
    // The CJK suffixes let "2026年8月17日" and "2026년 8월 17일" through.
    .split(/[\s./\-年月日년월일]+/u)
    .filter((token) => token !== "")
  const digits = tokens.length === 1 ? tokens[0]! : ""
  if (/^\d{8}$/.test(digits)) {
    let at = 0
    tokens = order.map((part) => digits.slice(at, (at += part === "year" ? 4 : 2)))
  }
  if (tokens.length !== 3 || !tokens.every((token) => /^\d+$/.test(token))) return null
  const parts = { year: 0, month: 0, day: 0 }
  for (const [i, part] of order.entries()) {
    const token = tokens[i]!
    if (part === "year" ? token.length !== 4 : token.length > 2) return null
    parts[part] = Number(token)
  }
  const date = Option.getOrNull(DateTime.make(parts))
  // `make` rolls an impossible date over.
  if (date === null) return null
  const made = DateTime.toPartsUtc(date)
  return made.month === parts.month && made.day === parts.day ? DateTime.removeTime(date) : null
}

const dayContent = <M>(h: Html.H<M>, date: DateTime.DateTime, locale: string | undefined) => [
  Ripple(h),
  TouchTarget(h),
  h.span.class("md-date-picker__day-label").children(numberName(DateTime.getPartUtc(dayOf(date), "day"), locale))
]

const unavailableSet = (dates: ReadonlyArray<DateTime.DateTime> | undefined) => new Set((dates ?? []).map(keyOf))

/** The day to focus first: the first of `preferred` that can be picked, else the first day that can. */
const initialDay = (
  days: ReadonlyArray<DateTime.DateTime>,
  preferred: ReadonlyArray<DateTime.DateTime | null | undefined>,
  options: Parameters<typeof isSelectable>[1]
): string | undefined => {
  const usable = days.filter((day) => isSelectable(day, options))
  for (const wanted of preferred) {
    const found = wanted == null ? undefined : usable.find((day) => sameDay(day, wanted))
    if (found !== undefined) return keyOf(found)
  }
  return usable[0] === undefined ? undefined : keyOf(usable[0])
}

/**
 * Takes the lenient formats on a date input: what the kit cannot read is
 * committed here as the text changes hands (Enter or leaving the field).
 */
const onTyped =
  <M>(locale: string | undefined, onCommit: (date: DateTime.Utc) => M) =>
  (payload: { readonly value: string }): M | undefined => {
    const date = parseTypedDate(payload.value, locale)
    return date === null ? undefined : onCommit(date)
  }

// ---------------------------------------------------------------------------
// DatePicker: the modal surface
// ---------------------------------------------------------------------------

/**
 * The props of `DatePicker`.
 *
 * - `value`: the committed date, which the draft starts from.
 * - `today`, `min`, `max`, `firstDayOfWeek`, `locale`: the calendar's.
 * - `unavailable`: days that can't be picked.
 * - `initialMode`: calendar or text input when the picker opens.
 * - `clearable`: shows the clear action.
 * - `initialFocus`: marks the day a dialog focuses when it opens: the
 *   selected one, else today, else the first that can be picked. The dialogs
 *   set it.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DatePickerProps = Schema.Struct({
  value: Schema.NullOr(AnyDate),
  ...calendarFields,
  initialMode: Schema.optional(DatePickerMode),
  clearable: Schema.optional(Schema.Boolean),
  initialFocus: Schema.optional(Schema.Boolean)
})

/**
 * The props of `DatePicker`, as its caller passes them.
 *
 * @category models
 * @since 0.1.0
 */
export type DatePickerProps = typeof DatePickerProps.Type

/**
 * The state the modal date picker owns: the draft, the shown month, the
 * view, the mode, the year that holds focus in the year grid, and the date
 * typed in input mode.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DatePickerModel = Schema.Struct({
  draft: Schema.NullOr(Schema.DateTimeUtc),
  month: Schema.DateTimeUtc,
  view: DatePickerView,
  mode: DatePickerMode,
  focusedYear: Schema.Finite,
  typed: Schema.NullOr(Schema.DateTimeUtc),
  motion: DatePickerMotion
})

/**
 * The state the modal date picker owns.
 *
 * @category models
 * @since 0.1.0
 */
export type DatePickerModel = typeof DatePickerModel.Type

/**
 * The messages of the modal date picker: input on the calendar, the year
 * grid, the field and the actions, and a new `value`.
 *
 * @category events
 * @since 0.1.0
 */
export const DatePickerMessage = UiSchema.TaggedEnum({
  PickedCalendar: { date: Schema.DateTimeUtc },
  RequestedMonthCalendar: { month: Schema.DateTimeUtc },
  ClickedYearMenu: {},
  PressedYearShortcut: {},
  ClickedYear: { year: Schema.Finite },
  PressedYearKey: { year: Schema.Finite, key: Schema.String },
  PressedEnterOnDay: { date: Schema.DateTimeUtc },
  ClickedModeToggle: {},
  CommittedDateField: { date: Schema.NullOr(Schema.DateTimeUtc) },
  ClickedClear: {},
  ClickedCancel: {},
  ClickedConfirm: {},
  ChangedValue: { value: Schema.NullOr(AnyDate) }
})

/**
 * A message of the modal date picker.
 *
 * @category events
 * @since 0.1.0
 */
export type DatePickerMessage = typeof DatePickerMessage.Type

/**
 * `Confirmed` carries the date the user confirmed, `null` after clear;
 * `Cancelled` reports that the user dismissed the picker.
 *
 * @category events
 * @since 0.1.0
 */
export const DatePickerEvents = UiSchema.TaggedEnum({
  Confirmed: { date: Schema.NullOr(Schema.DateTimeUtc) },
  Cancelled: {}
})

/**
 * An event the modal date picker reports to its caller.
 *
 * @category events
 * @since 0.1.0
 */
export type DatePickerEvents = typeof DatePickerEvents.Type

const YearButton = Html.ref("DatePicker.year", "button")
const YearMenu = Html.ref("DatePicker.yearMenu", "button")
const DateInput = Html.ref("DatePicker.input", "input")
const ModeToggle = Html.ref("DatePicker.modeToggle", "button")

const initialDatePicker = (props: DatePickerProps): DatePickerModel => {
  const value = props.value === null ? null : dayOf(props.value)
  const shown = value ?? dayOf(props.today)
  return {
    draft: value,
    month: monthOf(shown),
    view: "day",
    mode: props.initialMode ?? "calendar",
    focusedYear: yearOf(shown),
    typed: value,
    motion: "none"
  }
}

/** The year grid: three columns of 72 × 36dp years in 52dp rows. */
const YearGrid = <M>(
  h: Html.H<M>,
  options: {
    readonly first: number
    readonly last: number
    readonly selected: number | null
    readonly current: number
    readonly focused: number
    readonly locale: string | undefined
    readonly label: string
    readonly onPick: (year: number) => M
    readonly onKey: (year: number, key: string) => M
  }
) => {
  const years = Array.from({ length: options.last - options.first + 1 }, (_, i) => options.first + i)
  const rows: Array<ReadonlyArray<number>> = []
  for (let i = 0; i < years.length; i += 3) rows.push(years.slice(i, i + 3))
  return h.div
    .class("md-date-picker__years")
    .attrs({ role: "grid", "aria-label": options.label })
    .children(
      rows.map((row) =>
        h.div
          .key(String(row[0]))
          .class("md-date-picker__year-row")
          .attr("role", "row")
          .children(
            row.map((year) =>
              h.div
                .key(String(year))
                .class("md-date-picker__year-cell")
                .attrs({
                  role: "gridcell",
                  "aria-selected": year === options.selected ? "true" : "false"
                })
                .children(
                  h.button
                    .ref(YearButton.at(String(year)))
                    .class("md-date-picker__year", "md-interactive")
                    .attrs({
                      type: "button",
                      tabindex: year === options.focused ? "0" : "-1",
                      "data-selected": year === options.selected ? "" : undefined,
                      "data-current": year === options.current ? "" : undefined,
                      "aria-current": year === options.current ? "date" : undefined
                    })
                    .on("click", options.onPick(year))
                    .on(
                      "keydown",
                      ({ key }) =>
                        moveIndex(key, year - options.first, years.length, 3) === undefined
                          ? undefined
                          : options.onKey(year, key),
                      { preventDefault: true }
                    )
                    .children(
                      Ripple(h),
                      h.span.class("md-date-picker__year-label").children(yearName(year, options.locale))
                    )
                )
            )
          )
      )
    )
}

/**
 * The modal date picker surface, 360dp wide: pick a day on the calendar, a
 * year in the year grid, or type the date; confirm or cancel.
 *
 * Draw it on its own to embed it, or in `DatePickerDialog`.
 *
 * @category components
 * @since 0.1.0
 */
export const DatePicker = Html.component({
  name: "DatePicker",
  props: DatePickerProps,
  model: DatePickerModel,
  message: DatePickerMessage,
  events: DatePickerEvents
}).make({
  init: ($) => initialDatePicker($.props),
  onPropsChange: (props, previous) =>
    props.value === previous.value ? undefined : DatePickerMessage.ChangedValue({ value: props.value }),
  update: {
    PickedCalendar: ($, { date }) => $.evolve({ draft: date, typed: date, focusedYear: yearOf(date) }),
    RequestedMonthCalendar: ($, { month }) =>
      $.set({ ...$.model, month, focusedYear: yearOf(month), motion: slide($.model.month, month) }),
    ClickedYearMenu: ($) => {
      if ($.model.view === "year") return $.set({ ...$.model, view: "day", motion: "fade" })
      return $.set({ ...$.model, view: "year", focusedYear: yearOf($.model.month), motion: "fade" })
    },
    // Shift+Y opens the year list and moves focus to the shown year in it.
    PressedYearShortcut: ($) => {
      const year = $.model.view === "year" ? $.model.focusedYear : yearOf($.model.month)
      return $.set({
        ...$.model,
        view: "year",
        focusedYear: year,
        motion: $.model.view === "year" ? $.model.motion : "fade"
      }).run(HtmlCommand.focus(YearButton.at(String(year)), silent))
    },
    ClickedYear: ($, { year }) =>
      $.set({
        ...$.model,
        view: "day",
        month: monthInYear($.model.month, year, $.props.min, $.props.max),
        focusedYear: year,
        motion: "fade"
      }).run(HtmlCommand.focus(YearMenu, silent)),
    PressedEnterOnDay: ($, { date }) => $.evolve({ draft: date }).emit(DatePickerEvents.Confirmed({ date })),
    PressedYearKey: ($, { year, key }) => {
      const { first, last } = yearRange($.props.min, $.props.max)
      const index = moveIndex(key, year - first, last - first + 1, 3)
      if (index === undefined) return $.model
      const next = first + index
      return $.evolve({ focusedYear: next }).run(HtmlCommand.focus(YearButton.at(String(next)), silent))
    },
    ClickedModeToggle: ($) =>
      $.model.mode === "calendar"
        ? $.set({ ...$.model, mode: "input", typed: $.model.draft, motion: "fade" }).run(
            HtmlCommand.focus(DateInput, silent)
          )
        : $.set({
            ...$.model,
            mode: "calendar",
            view: "day",
            month: $.model.draft === null ? $.model.month : monthOf($.model.draft),
            motion: "fade"
          }).run(HtmlCommand.focus(ModeToggle, silent)),
    CommittedDateField: ($, { date }) =>
      $.evolve({
        typed: date,
        draft: date !== null && isSelectable(date, $.props) ? date : null
      }),
    ClickedClear: ($) => $.evolve({ draft: null, typed: null }).emit(DatePickerEvents.Confirmed({ date: null })),
    ClickedCancel: ($) => $.emit(DatePickerEvents.Cancelled()),
    ClickedConfirm: ($) => $.emit(DatePickerEvents.Confirmed({ date: $.model.draft })),
    ChangedValue: ($) => $.set(initialDatePicker($.props))
  },
  view: (h, model) => {
    const props = h.props
    const labels = labelsOf(props.labels, props.locale)
    const locale = props.locale
    const unavailable = unavailableSet(props.unavailable)
    const invalid = model.mode === "input" && model.typed !== null && !isSelectable(model.typed, props)

    const actions = Actions(h, {
      labels,
      onCancel: DatePickerMessage.ClickedCancel(),
      onConfirm: DatePickerMessage.ClickedConfirm(),
      onClear: props.clearable === true ? DatePickerMessage.ClickedClear() : undefined,
      confirmDisabled: invalid
    })

    if (model.mode === "input") {
      return h.div
        .class("md-date-picker")
        .attrs({ "data-mode": "input", "data-motion": motionAttr(model.motion), lang: locale })
        .children(
          h.div.class("md-date-picker__header", "md-date-picker__header--input").children(
            h.span.class("md-date-picker__supporting-text").children(labels.selectDate),
            h.div.class("md-date-picker__headline-row").children(
              h.span
                .class("md-date-picker__headline")
                .attr("aria-live", "polite")
                .children(model.draft === null ? labels.enterDate : formatHeadline(model.draft, locale)),
              IconButton(h, { icon: "calendar_today", label: labels.switchToCalendar, wide: true })
                .ref(ModeToggle)
                .on("click", DatePickerMessage.ClickedModeToggle())
            )
          ),
          h.div.class("md-date-picker__input-section").children(
            DateInputField(h, {
              key: "date",
              label: labels.date,
              value: model.typed,
              locale,
              invalid,
              error: invalidText(labels, model.typed, locale),
              ref: DateInput,
              onCommit: (date) => DatePickerMessage.CommittedDateField({ date })
            })
          ),
          actions
        )
    }

    const shownYear = yearOf(model.month)
    const { first, last } = yearRange(props.min, props.max)
    return h.div
      .class("md-date-picker")
      .attrs({
        "data-mode": "calendar",
        "data-view": model.view,
        "data-motion": motionAttr(model.motion),
        lang: locale
      })
      .on(
        "keydown",
        ({ key, shift }) => (isYearShortcut(key, shift) ? DatePickerMessage.PressedYearShortcut() : undefined),
        { preventDefault: true }
      )
      .children(
        h.div.class("md-date-picker__header").children(
          h.div.class("md-date-picker__headline-group").children(
            h.span.class("md-date-picker__supporting-text").children(labels.selectDate),
            h.span
              .class("md-date-picker__headline")
              .attr("aria-live", "polite")
              .children(model.draft === null ? labels.selectedDate : formatHeadline(model.draft, locale))
          ),
          IconButton(h, { icon: "edit", label: labels.switchToInput })
            .ref(ModeToggle)
            .on("click", DatePickerMessage.ClickedModeToggle())
        ),
        Calendar(h, {
          props: {
            value: model.draft,
            month: model.month,
            today: props.today,
            min: props.min,
            max: props.max,
            firstDayOfWeek: props.firstDayOfWeek,
            locale
          },
          onEmit: {
            Picked: ({ date }) => DatePickerMessage.PickedCalendar({ date }),
            RequestedMonth: ({ month }) => DatePickerMessage.RequestedMonthCalendar({ month })
          },
          view: (calendar) => {
            const [month] = calendar.months
            const narrow = narrowWeekdays(calendar.weekdays, locale)
            const focusKey =
              props.initialFocus === true
                ? initialDay(
                    month.weeks.flat().filter((date) => monthIndexOf(date) === monthIndexOf(month.month)),
                    [model.draft, props.today],
                    props
                  )
                : undefined
            return calendar.root(h.div.class("md-date-picker__calendar")).children(
              h.div.class("md-date-picker__selection").children(
                withShortcut(
                  h,
                  "year-menu",
                  MenuButton(h)
                    .ref(YearMenu)
                    .attr("aria-expanded", model.view === "year" ? "true" : "false")
                    .on("click", DatePickerMessage.ClickedYearMenu())
                    .children(
                      ...menuButtonContent(h),
                      month.heading(h.span.class("md-date-picker__menu-label")).children(month.title),
                      menuArrow(h)
                    ),
                  labels.year,
                  "Shift+Y"
                ),
                model.view === "day"
                  ? h.div
                      .class("md-date-picker__controls")
                      .children(
                        withShortcut(
                          h,
                          "previous-month",
                          calendar.previous(
                            IconButton(h, { icon: "chevron_left", label: labels.previousMonth, directional: true })
                          ),
                          labels.previousMonth,
                          PAGE_UP
                        ),
                        withShortcut(
                          h,
                          "next-month",
                          calendar.next(
                            IconButton(h, { icon: "chevron_right", label: labels.nextMonth, directional: true })
                          ),
                          labels.nextMonth,
                          PAGE_DOWN
                        )
                      )
                  : null
              ),
              model.view === "year"
                ? h.div
                    .class("md-date-picker__years-container")
                    .onMount(CenterSelected())
                    .children(
                      YearGrid(h, {
                        first,
                        last,
                        selected: shownYear,
                        current: yearOf(props.today),
                        focused: model.focusedYear,
                        locale,
                        label: labels.year,
                        onPick: (year) => DatePickerMessage.ClickedYear({ year }),
                        onKey: (year, key) => DatePickerMessage.PressedYearKey({ year, key })
                      })
                    )
                : month
                    .grid(
                      h.table
                        .class("md-date-picker__grid")
                        .key(keyOf(month.month))
                        .attr("data-motion", motionAttr(model.motion))
                    )
                    .children(
                      h.thead(
                        h.tr.class("md-date-picker__weekdays").children(
                          calendar.weekdays.map((day, index) =>
                            calendar
                              .weekday({
                                element: h.th.class("md-date-picker__weekday").attr("title", day.long),
                                index
                              })
                              .children(narrow[index] ?? "")
                          )
                        )
                      ),
                      h.tbody(
                        month.weeks.map((week) =>
                          h.tr.key(keyOf(week[0]!)).children(
                            week.map((date) => {
                              const outside = monthIndexOf(date) !== monthIndexOf(month.month)
                              const cell = month.cell({ element: h.td.class("md-date-picker__cell"), date })
                              return outside
                                ? cell
                                : cell.children(
                                    month
                                      .day({
                                        element: h.button
                                          .class("md-date-picker__day", "md-interactive")
                                          .attr("autofocus", keyOf(date) === focusKey ? "" : undefined)
                                          .on(
                                            "keydown",
                                            ({ key, shift }) =>
                                              key === "Enter"
                                                ? DatePickerMessage.PressedEnterOnDay({ date })
                                                : isYearShortcut(key, shift)
                                                  ? DatePickerMessage.PressedYearShortcut()
                                                  : undefined,
                                            {
                                              preventDefault: true
                                            }
                                          ),
                                        date,
                                        unavailable: unavailable.has(keyOf(date))
                                      })
                                      .children(...dayContent(h, date, locale))
                                  )
                            })
                          )
                        )
                      )
                    )
            )
          }
        }),
        actions
      )
  }
})

// ---------------------------------------------------------------------------
// The outlined date field of the input modes
// ---------------------------------------------------------------------------

/**
 * An outlined date field: the kit `DateField` drawn as an outlined text
 * field, with the locale's pattern as the supporting text and the
 * placeholder. The field reads as filled while its input holds text, typed
 * or committed.
 */
const DateInputField = <M>(
  h: Html.H<M>,
  options: {
    readonly key: string
    readonly label: string
    readonly value: DateTime.Utc | null
    readonly locale: string | undefined
    readonly invalid: boolean
    readonly error: string
    readonly ref?: typeof DateInput | undefined
    readonly onCommit: (date: DateTime.Utc | null) => M
  }
) =>
  DateField(h, {
    key: options.key,
    props: { value: options.value, locale: options.locale },
    onEmit: { Committed: ({ date }) => options.onCommit(date) },
    view: (dateField) =>
      Field(h, {
        key: options.key,
        props: { invalid: options.invalid, described: true, filled: dateField.inputValue !== "" },
        view: (field) =>
          textFieldFrame(h, field, {
            style: "outlined",
            label: () => [options.label],
            classes: ["md-text-field--full-width", "md-date-picker__field"],
            body: [
              dateField.input(
                field.control(
                  (options.ref === undefined ? h.input : h.input.ref(options.ref))
                    .class("md-text-field__input")
                    .attrs({ placeholder: dateField.pattern.toUpperCase() })
                    .on("change", onTyped(options.locale, options.onCommit))
                )
              )
            ],
            supporting: textFieldSupporting(h, field, {
              text: dateField.pattern.toUpperCase(),
              error: options.invalid ? options.error : undefined
            })
          })
      })
  })

// ---------------------------------------------------------------------------
// DatePickerDialog
// ---------------------------------------------------------------------------

/**
 * The props of `DatePickerDialog`: `open`, which the caller owns, and the
 * props of `DatePicker`.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DatePickerDialogProps = Schema.Struct({ ...DatePickerProps.fields, open: Schema.Boolean })

/**
 * The props of `DatePickerDialog`, as its caller passes them.
 *
 * @category models
 * @since 0.1.0
 */
export type DatePickerDialogProps = typeof DatePickerDialogProps.Type

/**
 * The messages of the date picker dialog: the picker's reports and the
 * dialog's request to close.
 *
 * @category events
 * @since 0.1.0
 */
export const DatePickerDialogMessage = UiSchema.TaggedEnum({
  ConfirmedPicker: { date: Schema.NullOr(Schema.DateTimeUtc) },
  CancelledPicker: {},
  RequestedCloseDialog: {}
})

/**
 * `Confirmed` carries the confirmed date; `RequestedClose` asks the caller
 * to set `open` to false, after cancel, Escape or a press on the scrim.
 *
 * @category events
 * @since 0.1.0
 */
export const DatePickerDialogEvents = UiSchema.TaggedEnum({
  Confirmed: { date: Schema.NullOr(Schema.DateTimeUtc) },
  RequestedClose: {}
})

/**
 * An event the date picker dialog reports to its caller.
 *
 * @category events
 * @since 0.1.0
 */
export type DatePickerDialogEvents = typeof DatePickerDialogEvents.Type

const pickerProps = <P extends { readonly open: boolean }>(
  props: P
): Omit<P, "open"> & { readonly initialFocus: true } => {
  const { open: _open, ...rest } = props
  // A dialog opens on a day, not on the toggle in the header.
  return { ...rest, initialFocus: true }
}

/**
 * The modal date picker in a dialog over a scrim. The picker starts from
 * `value` each time it opens.
 *
 * @category components
 * @since 0.1.0
 */
export const DatePickerDialog = Html.component({
  name: "DatePickerDialog",
  props: DatePickerDialogProps,
  model: Schema.Null,
  message: DatePickerDialogMessage,
  events: DatePickerDialogEvents
}).make({
  init: () => null,
  update: {
    ConfirmedPicker: ($, { date }) => $.emit(DatePickerDialogEvents.Confirmed({ date })),
    CancelledPicker: ($) => $.emit(DatePickerDialogEvents.RequestedClose()),
    RequestedCloseDialog: ($) => $.emit(DatePickerDialogEvents.RequestedClose())
  },
  view: (h) =>
    Dialog(h, {
      props: { open: h.props.open },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: () => DatePickerDialogMessage.RequestedCloseDialog(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.class("md-date-picker-dialog__host").children(
          dialog.portal(h.div.class("md-date-picker-dialog"))?.children(
            dialog.backdrop(h.div.class("md-date-picker-dialog__scrim")),
            dialog.viewport(h.div.class("md-date-picker-dialog__viewport")).children(
              dialog
                .popup(
                  h.div
                    .class("md-date-picker-dialog__popup")
                    .attrs({ "aria-label": labelsOf(h.props.labels, h.props.locale).selectDate, lang: h.props.locale })
                )
                .children(
                  DatePicker(h, {
                    props: pickerProps(h.props),
                    onEmit: {
                      Confirmed: ({ date }) => DatePickerDialogMessage.ConfirmedPicker({ date }),
                      Cancelled: () => DatePickerDialogMessage.CancelledPicker()
                    }
                  })
                )
            )
          )
        )
    })
})

// ---------------------------------------------------------------------------
// DateRangePicker: the full-screen range surface
// ---------------------------------------------------------------------------

/**
 * The props of `DateRangePicker`.
 *
 * - `value`: the committed range, which the draft starts from.
 * - `months`: how many months the list shows, from the month of the
 *   range's start (or today's). 12 by default.
 * - the calendar settings and `initialMode`, as `DatePicker` takes them.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DateRangePickerProps = Schema.Struct({
  value: Schema.NullOr(DateRange),
  ...calendarFields,
  months: Schema.optional(Schema.Finite),
  initialMode: Schema.optional(DatePickerMode),
  initialFocus: Schema.optional(Schema.Boolean)
})

/**
 * The props of `DateRangePicker`, as its caller passes them.
 *
 * @category models
 * @since 0.1.0
 */
export type DateRangePickerProps = typeof DateRangePickerProps.Type

/**
 * The state the range picker owns: the draft range, the first month of the
 * list, the mode, and the typed ends in input mode.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DateRangePickerModel = Schema.Struct({
  draft: Schema.NullOr(DateRange),
  month: Schema.DateTimeUtc,
  mode: DatePickerMode,
  typedStart: Schema.NullOr(Schema.DateTimeUtc),
  typedEnd: Schema.NullOr(Schema.DateTimeUtc)
})

/**
 * The state the date range picker owns.
 *
 * @category models
 * @since 0.1.0
 */
export type DateRangePickerModel = typeof DateRangePickerModel.Type

/**
 * The messages of the date range picker: input on the calendar, the fields
 * and the top bar, and a new `value`.
 *
 * @category events
 * @since 0.1.0
 */
export const DateRangePickerMessage = UiSchema.TaggedEnum({
  PickedRangeCalendar: { start: Schema.DateTimeUtc, end: Schema.DateTimeUtc },
  RequestedMonthRangeCalendar: { month: Schema.DateTimeUtc },
  ClickedModeToggle: {},
  CommittedStartField: { date: Schema.NullOr(Schema.DateTimeUtc) },
  CommittedEndField: { date: Schema.NullOr(Schema.DateTimeUtc) },
  ClickedClose: {},
  ClickedSave: {},
  ChangedValue: { value: Schema.NullOr(DateRange) }
})

/**
 * A message of the date range picker.
 *
 * @category events
 * @since 0.1.0
 */
export type DateRangePickerMessage = typeof DateRangePickerMessage.Type

/**
 * `Confirmed` carries the range the user saved; `Cancelled` reports a close.
 *
 * @category events
 * @since 0.1.0
 */
export const DateRangePickerEvents = UiSchema.TaggedEnum({
  Confirmed: { range: Schema.NullOr(DateRange) },
  Cancelled: {}
})

/**
 * An event the date range picker reports to its caller.
 *
 * @category events
 * @since 0.1.0
 */
export type DateRangePickerEvents = typeof DateRangePickerEvents.Type

const RangeModeToggle = Html.ref("DateRangePicker.modeToggle", "button")
const RangeStartInput = Html.ref("DateRangePicker.start", "input")

const initialRangePicker = (props: DateRangePickerProps): DateRangePickerModel => {
  const value = props.value
  return {
    draft: value,
    month: monthOf(value?.start ?? props.today),
    mode: props.initialMode ?? "calendar",
    typedStart: value?.start ?? null,
    typedEnd: value?.end ?? null
  }
}

/** A typed range is valid when both ends can be picked and are in order. */
const typedRange = (
  start: DateTime.Utc | null,
  end: DateTime.Utc | null,
  props: DateRangePickerProps
): DateRange | null =>
  start !== null &&
  end !== null &&
  isSelectable(start, props) &&
  isSelectable(end, props) &&
  !DateTime.isGreaterThan(start, end)
    ? { start, end }
    : null

/**
 * The full-screen date range picker: a top bar with close and save, the
 * range as the headline, the weekday row and a scrolling list of months. Its
 * mode toggle turns it into the 328dp range input dialog.
 *
 * @category components
 * @since 0.1.0
 */
export const DateRangePicker = Html.component({
  name: "DateRangePicker",
  props: DateRangePickerProps,
  model: DateRangePickerModel,
  message: DateRangePickerMessage,
  events: DateRangePickerEvents
}).make({
  init: ($) => initialRangePicker($.props),
  onPropsChange: (props, previous) =>
    props.value === previous.value ? undefined : DateRangePickerMessage.ChangedValue({ value: props.value }),
  update: {
    PickedRangeCalendar: ($, { start, end }) => $.evolve({ draft: { start, end }, typedStart: start, typedEnd: end }),
    RequestedMonthRangeCalendar: ($, { month }) => $.evolve({ month }),
    ClickedModeToggle: ($) =>
      $.model.mode === "calendar"
        ? $.evolve({
            mode: "input",
            typedStart: $.model.draft?.start ?? null,
            typedEnd: $.model.draft?.end ?? null
          }).run(HtmlCommand.focus(RangeStartInput, silent))
        : $.evolve({ mode: "calendar" }).run(HtmlCommand.focus(RangeModeToggle, silent)),
    CommittedStartField: ($, { date }) =>
      $.evolve({ typedStart: date, draft: typedRange(date, $.model.typedEnd, $.props) }),
    CommittedEndField: ($, { date }) =>
      $.evolve({ typedEnd: date, draft: typedRange($.model.typedStart, date, $.props) }),
    ClickedClose: ($) => $.emit(DateRangePickerEvents.Cancelled()),
    ClickedSave: ($) => $.emit(DateRangePickerEvents.Confirmed({ range: $.model.draft })),
    ChangedValue: ($) => $.set(initialRangePicker($.props))
  },
  view: (h, model) => {
    const props = h.props
    const labels = labelsOf(props.labels, props.locale)
    const locale = props.locale
    const unavailable = unavailableSet(props.unavailable)

    if (model.mode === "input") {
      const startInvalid = model.typedStart !== null && !isSelectable(model.typedStart, props)
      const endInvalid =
        model.typedEnd !== null &&
        (!isSelectable(model.typedEnd, props) ||
          (model.typedStart !== null && DateTime.isLessThan(model.typedEnd, model.typedStart)))
      return h.div
        .class("md-date-picker", "md-date-range-picker")
        .attrs({ "data-mode": "input", lang: locale })
        .children(
          h.div.class("md-date-picker__header", "md-date-picker__header--input").children(
            h.span.class("md-date-picker__supporting-text").children(labels.selectDates),
            h.div.class("md-date-picker__headline-row").children(
              h.span
                .class("md-date-picker__headline")
                .attr("aria-live", "polite")
                .children(
                  model.draft === null
                    ? labels.enterDates
                    : formatRangeCompact(model.draft.start, model.draft.end, locale)
                ),
              IconButton(h, { icon: "calendar_today", label: labels.switchToCalendar, wide: true })
                .ref(RangeModeToggle)
                .on("click", DateRangePickerMessage.ClickedModeToggle())
            )
          ),
          h.div.class("md-date-picker__input-section", "md-date-picker__input-section--range").children(
            DateInputField(h, {
              key: "start",
              label: labels.startDate,
              value: model.typedStart,
              locale,
              invalid: startInvalid,
              error: invalidText(labels, model.typedStart, locale),
              ref: RangeStartInput,
              onCommit: (date) => DateRangePickerMessage.CommittedStartField({ date })
            }),
            DateInputField(h, {
              key: "end",
              label: labels.endDate,
              value: model.typedEnd,
              locale,
              invalid: endInvalid,
              error: invalidText(labels, model.typedEnd, locale),
              onCommit: (date) => DateRangePickerMessage.CommittedEndField({ date })
            })
          ),
          Actions(h, {
            labels,
            onCancel: DateRangePickerMessage.ClickedClose(),
            onConfirm: DateRangePickerMessage.ClickedSave(),
            confirmDisabled: startInvalid || endInvalid
          })
        )
    }

    return RangeCalendar(h, {
      props: {
        value: model.draft,
        month: model.month,
        months: props.months ?? 12,
        today: props.today,
        min: props.min,
        max: props.max,
        firstDayOfWeek: props.firstDayOfWeek,
        locale
      },
      onEmit: {
        Picked: ({ start, end }) => DateRangePickerMessage.PickedRangeCalendar({ start, end }),
        RequestedMonth: ({ month }) => DateRangePickerMessage.RequestedMonthRangeCalendar({ month })
      },
      view: (rangeCalendar) => {
        const narrow = narrowWeekdays(rangeCalendar.weekdays, locale)
        const focusKey =
          props.initialFocus === true
            ? initialDay(
                rangeCalendar.months.flatMap((month) =>
                  month.weeks.flat().filter((date) => monthIndexOf(date) === monthIndexOf(month.month))
                ),
                [model.draft?.start, props.today],
                props
              )
            : undefined
        const anchor = rangeCalendar.anchor
        const headline =
          anchor !== null
            ? formatRangeHeadline(anchor, null, locale, labels)
            : model.draft === null
              ? formatRangeHeadline(null, null, locale, labels)
              : formatRangeHeadline(model.draft.start, model.draft.end, locale, labels)
        return h.div
          .class("md-date-picker", "md-date-range-picker")
          .attrs({ "data-mode": "calendar", lang: locale })
          .children(
            h.div.class("md-date-range-picker__header").children(
              h.div.class("md-date-range-picker__top-bar").children(
                IconButton(h, { icon: "close", label: labels.close }).on(
                  "click",
                  DateRangePickerMessage.ClickedClose()
                ),
                Button(h, {
                  label: labels.save,
                  color: "text",
                  onPress: DateRangePickerMessage.ClickedSave()
                })
              ),
              h.div
                .class("md-date-range-picker__headline-row")
                .children(
                  h.div
                    .class("md-date-range-picker__headline-group")
                    .children(
                      h.span.class("md-date-picker__supporting-text").children(labels.selectDates),
                      h.span.class("md-date-range-picker__headline").attr("aria-live", "polite").children(headline)
                    ),
                  IconButton(h, { icon: "edit", label: labels.switchToInput })
                    .ref(RangeModeToggle)
                    .on("click", DateRangePickerMessage.ClickedModeToggle())
                )
            ),
            h.div
              .class("md-date-range-picker__weekdays")
              .attr("aria-hidden", "true")
              .children(
                narrow.map((name, index) =>
                  h.span
                    .key(String(index))
                    .class("md-date-picker__weekday")
                    .attr("title", rangeCalendar.weekdays[index]!.long)
                    .children(name)
                )
              ),
            rangeCalendar.root(h.div.class("md-date-range-picker__months")).children(
              rangeCalendar.months.map((month) =>
                h.section
                  .key(keyOf(month.month))
                  .class("md-date-range-picker__month")
                  .children(
                    month.heading(h.h3.class("md-date-range-picker__month-title")).children(month.title),
                    month.grid(h.table.class("md-date-picker__grid", "md-date-picker__grid--range")).children(
                      h.thead
                        .class("md-visually-hidden")
                        .children(
                          h.tr(
                            rangeCalendar.weekdays.map((_, index) =>
                              rangeCalendar.weekday({ element: h.th, index }).children(narrow[index] ?? "")
                            )
                          )
                        ),
                      h.tbody(
                        month.weeks.map((week) =>
                          h.tr.key(keyOf(week[0]!)).children(
                            week.map((date) => {
                              const outside = monthIndexOf(date) !== monthIndexOf(month.month)
                              const cell = month.cell({ element: h.td.class("md-date-picker__cell"), date })
                              return outside
                                ? cell
                                : cell.children(
                                    month
                                      .day({
                                        element: h.button
                                          .class("md-date-picker__day", "md-interactive")
                                          .attr("autofocus", keyOf(date) === focusKey ? "" : undefined),
                                        date,
                                        unavailable: unavailable.has(keyOf(date))
                                      })
                                      .children(...dayContent(h, date, locale))
                                  )
                            })
                          )
                        )
                      )
                    )
                  )
              )
            )
          )
      }
    })
  }
})

// ---------------------------------------------------------------------------
// DateRangePickerDialog
// ---------------------------------------------------------------------------

/**
 * The props of `DateRangePickerDialog`: `open` and the props of
 * `DateRangePicker`.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DateRangePickerDialogProps = Schema.Struct({ ...DateRangePickerProps.fields, open: Schema.Boolean })

/**
 * The props of `DateRangePickerDialog`, as its caller passes them.
 *
 * @category models
 * @since 0.1.0
 */
export type DateRangePickerDialogProps = typeof DateRangePickerDialogProps.Type

/**
 * The messages of the date range picker dialog: the picker's reports and the
 * dialog's request to close.
 *
 * @category events
 * @since 0.1.0
 */
export const DateRangePickerDialogMessage = UiSchema.TaggedEnum({
  ConfirmedPicker: { range: Schema.NullOr(DateRange) },
  CancelledPicker: {},
  RequestedCloseDialog: {}
})

/**
 * `Confirmed` carries the saved range; `RequestedClose` asks the caller to
 * close the dialog.
 *
 * @category events
 * @since 0.1.0
 */
export const DateRangePickerDialogEvents = UiSchema.TaggedEnum({
  Confirmed: { range: Schema.NullOr(DateRange) },
  RequestedClose: {}
})

/**
 * An event the date range picker dialog reports to its caller.
 *
 * @category events
 * @since 0.1.0
 */
export type DateRangePickerDialogEvents = typeof DateRangePickerDialogEvents.Type

/**
 * The full-screen date range picker in a dialog. In input mode it shows as
 * the centred range input dialog.
 *
 * @category components
 * @since 0.1.0
 */
export const DateRangePickerDialog = Html.component({
  name: "DateRangePickerDialog",
  props: DateRangePickerDialogProps,
  model: Schema.Null,
  message: DateRangePickerDialogMessage,
  events: DateRangePickerDialogEvents
}).make({
  init: () => null,
  update: {
    ConfirmedPicker: ($, { range }) => $.emit(DateRangePickerDialogEvents.Confirmed({ range })),
    CancelledPicker: ($) => $.emit(DateRangePickerDialogEvents.RequestedClose()),
    RequestedCloseDialog: ($) => $.emit(DateRangePickerDialogEvents.RequestedClose())
  },
  view: (h) =>
    Dialog(h, {
      props: { open: h.props.open },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: () => DateRangePickerDialogMessage.RequestedCloseDialog(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.class("md-date-picker-dialog__host").children(
          dialog.portal(h.div.class("md-date-picker-dialog", "md-date-picker-dialog--range"))?.children(
            dialog.backdrop(h.div.class("md-date-picker-dialog__scrim")),
            dialog.viewport(h.div.class("md-date-picker-dialog__viewport")).children(
              dialog
                .popup(
                  h.div
                    .class("md-date-picker-dialog__popup")
                    .attrs({ "aria-label": labelsOf(h.props.labels, h.props.locale).selectDates, lang: h.props.locale })
                )
                .children(
                  DateRangePicker(h, {
                    props: pickerProps(h.props),
                    onEmit: {
                      Confirmed: ({ range }) => DateRangePickerDialogMessage.ConfirmedPicker({ range }),
                      Cancelled: () => DateRangePickerDialogMessage.CancelledPicker()
                    }
                  })
                )
            )
          )
        )
    })
})

// ---------------------------------------------------------------------------
// DockedDatePicker
// ---------------------------------------------------------------------------

/**
 * The props of `DockedDatePicker`.
 *
 * - `value`: the committed date, shown in the field.
 * - `label`: the field's label, "Date" by default.
 * - `supportingText`: the text under the field; the locale's date pattern
 *   by default.
 * - `disabled`: the field and its calendar button are disabled.
 * - the calendar settings, as `DatePicker` takes them.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DockedDatePickerProps = Schema.Struct({
  value: Schema.NullOr(AnyDate),
  ...calendarFields,
  label: Schema.optional(Schema.String),
  supportingText: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean)
})

/**
 * The props of `DockedDatePicker`, as its caller passes them.
 *
 * @category models
 * @since 0.1.0
 */
export type DockedDatePickerProps = typeof DockedDatePickerProps.Type

/**
 * The state the docked picker owns: whether its popup is open, the shown
 * month, the view, the draft, and the index that holds focus in the month
 * or year list.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DockedDatePickerModel = Schema.Struct({
  open: Schema.Boolean,
  month: Schema.DateTimeUtc,
  view: DockedDatePickerView,
  draft: Schema.NullOr(Schema.DateTimeUtc),
  focused: Schema.Finite,
  motion: DatePickerMotion
})

/**
 * The state the docked date picker owns.
 *
 * @category models
 * @since 0.1.0
 */
export type DockedDatePickerModel = typeof DockedDatePickerModel.Type

/**
 * The messages of the docked date picker: the popup opening and closing,
 * input on the calendar, the month and year lists and the actions.
 *
 * @category events
 * @since 0.1.0
 */
export const DockedDatePickerMessage = UiSchema.TaggedEnum({
  RequestedOpenPicker: {},
  RequestedClosePicker: { reason: DatePickerChangeReason },
  PickedPicker: { date: Schema.NullOr(Schema.DateTimeUtc) },
  RequestedMonthPicker: { month: Schema.DateTimeUtc },
  ClickedMonthMenu: {},
  ClickedYearMenu: {},
  ClickedPreviousYear: {},
  ClickedNextYear: {},
  ClickedMonth: { month: Schema.Finite },
  ClickedYear: { year: Schema.Finite },
  PressedListKey: { index: Schema.Finite, key: Schema.String },
  PressedEnterOnDay: { date: Schema.DateTimeUtc },
  PressedShortcut: { view: DockedDatePickerView },
  ClickedCancel: {},
  ClickedConfirm: {}
})

/**
 * A message of the docked date picker.
 *
 * @category events
 * @since 0.1.0
 */
export type DockedDatePickerMessage = typeof DockedDatePickerMessage.Type

/**
 * `Picked` asks for a new value: a date confirmed in the calendar, or typed
 * in the field, `null` when the field is cleared.
 *
 * @category events
 * @since 0.1.0
 */
export const DockedDatePickerEvents = UiSchema.TaggedEnum({
  Picked: { date: Schema.NullOr(Schema.DateTimeUtc) }
})

/**
 * An event the docked date picker reports to its caller.
 *
 * @category events
 * @since 0.1.0
 */
export type DockedDatePickerEvents = typeof DockedDatePickerEvents.Type

const ListOption = Html.ref("DockedDatePicker.option", "div")
const MonthMenu = Html.ref("DockedDatePicker.monthMenu", "button")
const DockedYearMenu = Html.ref("DockedDatePicker.yearMenu", "button")

/** The years of the docked year list, and the index of a year in it. */
const dockedYears = (props: DockedDatePickerProps) => yearRange(props.min, props.max)

const clampMonth = (month: DateTime.Utc, props: DockedDatePickerProps) => {
  if (props.min !== undefined && DateTime.isLessThan(month, monthOf(props.min))) return monthOf(props.min)
  if (props.max !== undefined && DateTime.isGreaterThan(month, monthOf(props.max))) return monthOf(props.max)
  return month
}

/**
 * The docked date picker: an outlined date field with a calendar button
 * that opens a docked calendar below it. Typing a date and leaving the field
 * picks it; the calendar's day becomes a draft that OK confirms.
 *
 * @category components
 * @since 0.1.0
 */
export const DockedDatePicker = Html.component({
  name: "DockedDatePicker",
  props: DockedDatePickerProps,
  model: DockedDatePickerModel,
  message: DockedDatePickerMessage,
  events: DockedDatePickerEvents
}).make({
  init: ($) => ({
    open: false,
    month: monthOf($.props.value ?? $.props.today),
    view: "day",
    draft: $.props.value === null ? null : dayOf($.props.value),
    focused: 0,
    motion: "none"
  }),
  update: {
    RequestedOpenPicker: ($) =>
      $.props.disabled === true
        ? $.model
        : $.set({
            ...$.model,
            open: true,
            view: "day",
            draft: $.props.value === null ? null : dayOf($.props.value),
            month: monthOf($.props.value ?? $.props.today),
            motion: "none"
          }),
    // A day press only drafts the date; OK confirms it. Every other request
    // closes and drops the draft, as Cancel does.
    RequestedClosePicker: ($, { reason }) =>
      reason === "day-press" ? $.model : $.evolve({ open: false, view: "day" }),
    PickedPicker: ($, { date }) =>
      $.model.open ? $.evolve({ draft: date }) : $.emit(DockedDatePickerEvents.Picked({ date })),
    RequestedMonthPicker: ($, { month }) => $.set({ ...$.model, month, motion: slide($.model.month, month) }),
    ClickedMonthMenu: ($) => {
      if ($.model.view === "month") return $.set({ ...$.model, view: "day", motion: "fade" })
      return $.set({ ...$.model, view: "month", focused: monthIndexOf($.model.month), motion: "fade" })
    },
    ClickedYearMenu: ($) => {
      if ($.model.view === "year") return $.set({ ...$.model, view: "day", motion: "fade" })
      const focused = yearOf($.model.month) - dockedYears($.props).first
      return $.set({ ...$.model, view: "year", focused, motion: "fade" })
    },
    ClickedPreviousYear: ($) =>
      $.evolve({
        month: clampMonth(DateTime.add($.model.month, { years: -1 }), $.props),
        motion: () => "previous" as const
      }),
    ClickedNextYear: ($) =>
      $.evolve({
        month: clampMonth(DateTime.add($.model.month, { years: 1 }), $.props),
        motion: () => "next" as const
      }),
    ClickedMonth: ($, { month }) =>
      $.set({
        ...$.model,
        view: "day",
        month: clampMonth(DateTime.setPartsUtc($.model.month, { month: month + 1 }), $.props),
        motion: "fade"
      }).run(HtmlCommand.focus(MonthMenu, silent)),
    ClickedYear: ($, { year }) =>
      $.set({
        ...$.model,
        view: "day",
        month: monthInYear($.model.month, year, $.props.min, $.props.max),
        motion: "fade"
      }).run(HtmlCommand.focus(DockedYearMenu, silent)),
    // Shift+M and Shift+Y open the lists and move focus into them.
    PressedShortcut: ($, { view }) => {
      if (view === "day") return $.model
      const index = view === "month" ? monthIndexOf($.model.month) : yearOf($.model.month) - dockedYears($.props).first
      return $.set({ ...$.model, view, focused: index, motion: "fade" }).run(
        HtmlCommand.focus(ListOption.at(`${view === "month" ? "m" : "y"}${index}`), silent, { preventScroll: true })
      )
    },
    PressedEnterOnDay: ($, { date }) =>
      $.evolve({ open: false, view: "day", draft: date }).emit(DockedDatePickerEvents.Picked({ date })),
    PressedListKey: ($, { index, key }) => {
      const years = dockedYears($.props)
      const count = $.model.view === "month" ? 12 : years.last - years.first + 1
      const next = moveIndex(key, index, count, 1)
      if (next === undefined) return $.model
      const id = $.model.view === "month" ? `m${next}` : `y${next}`
      return $.evolve({ focused: next }).run(HtmlCommand.focus(ListOption.at(id), silent))
    },
    ClickedCancel: ($) => $.evolve({ open: false, view: "day" }),
    ClickedConfirm: ($) =>
      $.evolve({ open: false, view: "day" }).emit(DockedDatePickerEvents.Picked({ date: $.model.draft }))
  },
  view: (h, model) => {
    const props = h.props
    const labels = labelsOf(props.labels, props.locale)
    const locale = props.locale
    const label = props.label ?? labels.date
    const unavailable = unavailableSet(props.unavailable)
    const fieldId = h.id("field")
    const years = dockedYears(props)
    const shownMonth = monthIndexOf(model.month)
    const shownYear = yearOf(model.month)
    return KitDatePicker(h, {
      props: {
        value: model.open ? model.draft : props.value,
        open: model.open,
        month: model.month,
        today: props.today,
        min: props.min,
        max: props.max,
        firstDayOfWeek: props.firstDayOfWeek,
        locale,
        disabled: props.disabled === true,
        anchor: fieldId,
        // 27dp under the 56dp field, aligned with its start.
        sideOffset: 27,
        align: "start"
      },
      onEmit: {
        Picked: ({ date }) => DockedDatePickerMessage.PickedPicker({ date }),
        RequestedOpen: () => DockedDatePickerMessage.RequestedOpenPicker(),
        RequestedClose: ({ reason }) => DockedDatePickerMessage.RequestedClosePicker({ reason }),
        RequestedMonth: ({ month }) => DockedDatePickerMessage.RequestedMonthPicker({ month })
      },
      view: (datePicker) =>
        // Inside the picker, so the field reads as filled while its input holds text.
        Field(h, {
          props: { disabled: props.disabled === true, described: true, filled: datePicker.inputValue !== "" },
          view: (field) => {
            const [month] = datePicker.months
            const narrow = narrowWeekdays(datePicker.weekdays, locale)
            const option = (
              id: string,
              index: number,
              selected: boolean,
              text: string,
              onClick: DockedDatePickerMessage
            ) =>
              h.div
                .key(id)
                .ref(ListOption.at(id))
                .class("md-date-picker__option", "md-interactive")
                .attrs({
                  role: "option",
                  tabindex: index === model.focused ? "0" : "-1",
                  "aria-selected": selected ? "true" : "false"
                })
                .on("click", onClick)
                .on(
                  "keydown",
                  ({ key }) =>
                    key === "Enter" || key === " "
                      ? onClick
                      : // Only the list's own keys: Tab must leave it.
                        moveIndex(key, index, 2, 1) === undefined
                        ? undefined
                        : DockedDatePickerMessage.PressedListKey({ index, key }),
                  { preventDefault: true }
                )
                .children(
                  Ripple(h),
                  h.span.class("md-date-picker__option-check").children(selected ? Icon(h, "check") : null),
                  h.span.class("md-date-picker__option-label").children(text)
                )
            // Each menu keeps its place in every view: the arrows give way to
            // empty 48dp slots, and the menu that isn't open is disabled.
            const slot = h.span.class("md-date-picker__slot")
            const monthGroup = h.div.class("md-date-picker__menu-group").children(
              model.view === "day"
                ? withShortcut(
                    h,
                    "previous-month",
                    datePicker.previous(
                      IconButton(h, { icon: "chevron_left", label: labels.previousMonth, directional: true })
                    ),
                    labels.previousMonth,
                    PAGE_UP
                  )
                : slot,
              withShortcut(
                h,
                "month-menu",
                MenuButton(h)
                  .ref(MonthMenu)
                  .attrs({
                    "aria-expanded": model.view === "month" ? "true" : "false",
                    "aria-label": `${labels.month}: ${monthName(shownMonth, locale, "long")}`,
                    disabled: model.view === "year" ? "" : undefined
                  })
                  .on("click", DockedDatePickerMessage.ClickedMonthMenu())
                  .children(
                    ...menuButtonContent(h),
                    h.span.class("md-date-picker__menu-label").children(monthName(shownMonth, locale, "short")),
                    menuArrow(h)
                  ),
                labels.month,
                "Shift+M"
              ),
              model.view === "day"
                ? withShortcut(
                    h,
                    "next-month",
                    datePicker.next(
                      IconButton(h, { icon: "chevron_right", label: labels.nextMonth, directional: true })
                    ),
                    labels.nextMonth,
                    PAGE_DOWN
                  )
                : slot
            )
            const yearGroup = h.div.class("md-date-picker__menu-group").children(
              model.view === "day"
                ? withShortcut(
                    h,
                    "previous-year",
                    IconButton(h, { icon: "chevron_left", label: labels.previousYear, directional: true })
                      .attr("disabled", props.min !== undefined && shownYear <= yearOf(props.min) ? "" : undefined)
                      .on("click", DockedDatePickerMessage.ClickedPreviousYear()),
                    labels.previousYear,
                    `Shift+${PAGE_UP}`
                  )
                : slot,
              withShortcut(
                h,
                "year-menu",
                MenuButton(h)
                  .ref(DockedYearMenu)
                  .attrs({
                    "aria-expanded": model.view === "year" ? "true" : "false",
                    "aria-label": `${labels.year}: ${yearName(shownYear, locale)}`,
                    disabled: model.view === "month" ? "" : undefined
                  })
                  .on("click", DockedDatePickerMessage.ClickedYearMenu())
                  .children(
                    ...menuButtonContent(h),
                    h.span.class("md-date-picker__menu-label").children(yearName(shownYear, locale)),
                    menuArrow(h)
                  ),
                labels.year,
                "Shift+Y"
              ),
              model.view === "day"
                ? withShortcut(
                    h,
                    "next-year",
                    IconButton(h, { icon: "chevron_right", label: labels.nextYear, directional: true })
                      .attr("disabled", props.max !== undefined && shownYear >= yearOf(props.max) ? "" : undefined)
                      .on("click", DockedDatePickerMessage.ClickedNextYear()),
                    labels.nextYear,
                    `Shift+${PAGE_DOWN}`
                  )
                : slot
            )
            return h.div
              .class("md-docked-date-picker")
              .attr("lang", locale)
              .children(
                textFieldFrame(h, field, {
                  style: "outlined",
                  label: () => [label],
                  classes: ["md-text-field--full-width", "md-date-picker__field"],
                  wrapRoot: field.focusWithin,
                  containerId: fieldId,
                  body: [
                    datePicker.input(
                      field.control(
                        h.input
                          .class("md-text-field__input")
                          .attrs({ placeholder: datePicker.pattern.toUpperCase() })
                          .on(
                            "change",
                            onTyped(locale, (date) => DockedDatePickerMessage.PickedPicker({ date }))
                          )
                      )
                    )
                  ],
                  trailing: h.span.class("md-text-field__trailing").children(
                    // The text field's own trailing icon button, as TextField's actions are.
                    datePicker.trigger(
                      FieldIconButton(h, {
                        icon: "calendar_today",
                        ariaLabel: labels.openCalendar,
                        disabled: props.disabled === true
                      }).class("md-date-picker__field-trailing")
                    )
                  ),
                  supporting: textFieldSupporting(h, field, {
                    text: props.supportingText ?? datePicker.pattern.toUpperCase()
                  }),
                  after: [
                    datePicker.positioner(h.div.class("md-docked-date-picker__positioner")).children(
                      datePicker
                        .popup(
                          h.div
                            .class("md-docked-date-picker__popup")
                            .attr("aria-label", label)
                            .on("keydown", ({ key, shift }) => dockedShortcut(key, shift), { preventDefault: true })
                        )
                        .children(
                          datePicker
                            .root(
                              h.div
                                .class("md-docked-date-picker__body")
                                .attrs({ "data-view": model.view, "data-motion": motionAttr(model.motion) })
                            )
                            .children(
                              h.div
                                .class("md-docked-date-picker__selection")
                                .attr("data-view", model.view)
                                .children(monthGroup, yearGroup),
                              model.view === "day"
                                ? // As tall as the month's weeks, which CSS eases between.
                                  h.div
                                    .class("md-docked-date-picker__calendar")
                                    .style({ "--_weeks": String(month.weeks.length) })
                                    .children(
                                      month.heading(h.span.class("md-visually-hidden")).children(month.title),
                                      month
                                        .grid(
                                          h.table
                                            .class("md-date-picker__grid")
                                            .key(keyOf(month.month))
                                            .attr("data-motion", motionAttr(model.motion))
                                        )
                                        .children(
                                          h.thead(
                                            h.tr.class("md-date-picker__weekdays").children(
                                              datePicker.weekdays.map((day, index) =>
                                                datePicker
                                                  .weekday({
                                                    element: h.th
                                                      .class("md-date-picker__weekday")
                                                      .attr("title", day.long),
                                                    index
                                                  })
                                                  .children(narrow[index] ?? "")
                                              )
                                            )
                                          ),
                                          h.tbody(
                                            month.weeks.map((week) =>
                                              h.tr.key(keyOf(week[0]!)).children(
                                                week.map((date) =>
                                                  month
                                                    .cell({ element: h.td.class("md-date-picker__cell"), date })
                                                    .children(
                                                      month
                                                        .day({
                                                          element: h.button
                                                            .class("md-date-picker__day", "md-interactive")
                                                            .on(
                                                              "keydown",
                                                              ({ key, shift }) =>
                                                                key === "Enter"
                                                                  ? DockedDatePickerMessage.PressedEnterOnDay({ date })
                                                                  : dockedShortcut(key, shift),
                                                              { preventDefault: true }
                                                            ),
                                                          date,
                                                          unavailable: unavailable.has(keyOf(date))
                                                        })
                                                        .children(...dayContent(h, date, locale))
                                                    )
                                                )
                                              )
                                            )
                                          )
                                        )
                                    )
                                : h.div
                                    .key(model.view)
                                    .class("md-docked-date-picker__list")
                                    .onMount(CenterSelected())
                                    .attrs({
                                      role: "listbox",
                                      "aria-label": model.view === "month" ? labels.month : labels.year
                                    })
                                    .children(
                                      model.view === "month"
                                        ? Array.from({ length: 12 }, (_, index) =>
                                            option(
                                              `m${index}`,
                                              index,
                                              index === shownMonth,
                                              monthName(index, locale, "long"),
                                              DockedDatePickerMessage.ClickedMonth({ month: index })
                                            )
                                          )
                                        : Array.from({ length: years.last - years.first + 1 }, (_, index) =>
                                            option(
                                              `y${index}`,
                                              index,
                                              years.first + index === shownYear,
                                              yearName(years.first + index, locale),
                                              DockedDatePickerMessage.ClickedYear({ year: years.first + index })
                                            )
                                          )
                                    ),
                              model.view === "day"
                                ? Actions(h, {
                                    labels,
                                    onCancel: DockedDatePickerMessage.ClickedCancel(),
                                    onConfirm: DockedDatePickerMessage.ClickedConfirm()
                                  })
                                : null
                            )
                        )
                    )
                  ]
                })
              )
          }
        })
    })
  }
})
