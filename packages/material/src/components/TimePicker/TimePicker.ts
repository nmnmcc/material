/**
 * Time pickers: dial, scroll and typed (input), 12 or 24 hours, the dial
 * vertical or horizontal.
 *
 * @see https://m3.material.io/components/time-pickers/specs
 *
 * **Anatomy** A surface with the hour and minute fields, the AM and PM
 * buttons in the 12-hour format, the 256dp clock face on the dial (two rings
 * in the 24-hour format) or two looping scroll fields, and the actions: the
 * mode toggle, Cancel and OK.
 *
 * **Behaviour** The caller owns `value`; the picker edits a draft and reports
 * it on OK. A press or drag on the face turns the hand, and releasing on the
 * hours moves on to the minutes. In input mode a focused field is selected,
 * and a complete hour or Enter moves to the minutes (Compose's `TimeInput`).
 *
 * **Accessibility** The fields are a radio group on the dial and text inputs
 * in input mode; AM and PM are a radio group; the face is a `slider` (arrows
 * by one, Down and Right clockwise; Page Up and Down by 5 minutes or 3 hours;
 * Home and End). Enter on a field goes to the face; Enter there confirms
 * the hour and moves to the minutes, and on the minutes returns to their
 * field (the site's "Enter confirms hour or minute"; OK confirms the time).
 *
 * `TimePickerDialog` lays the dial out to fit the window, as the guidelines
 * ask ("Dial time pickers should swap orientation … depending on the
 * breakpoint and available vertical space"): without an `orientation` it is
 * horizontal in a landscape window and vertical in a portrait one, Compose's
 * `TimePickerDefaults.layoutType()`.
 *
 * **Deviations** The inner ring of the 24-hour face has Compose's 69dp
 * radius: the site gives none. The horizontal period buttons are 56dp tall.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { TimeOfDay } from "effect/ui/kit"
 * import { Button } from "@nmnmcc/material/Button"
 * import { TimePickerDialog } from "@nmnmcc/material/TimePicker"
 *
 * const AlarmMessage = UiSchema.TaggedEnum({
 *   ClickedEdit: {},
 *   ConfirmedTime: { time: TimeOfDay },
 *   ClosedTimePicker: {}
 * })
 *
 * export const Alarm = Html.component({
 *   name: "Alarm",
 *   model: Schema.Struct({ time: TimeOfDay, picking: Schema.Boolean }),
 *   message: AlarmMessage
 * }).make({
 *   init: () => ({ time: TimeOfDay.make("07:30"), picking: false }),
 *   update: {
 *     ClickedEdit: ($) => $.evolve({ picking: true }),
 *     ConfirmedTime: ($, { time }) => $.evolve({ time, picking: false }),
 *     ClosedTimePicker: ($) => $.evolve({ picking: false })
 *   },
 *   view: (h, model) =>
 *     h.div.children(
 *       Button(h, { label: model.time, onPress: AlarmMessage.ClickedEdit() }),
 *       TimePickerDialog(h, {
 *         props: { open: model.picking, value: model.time },
 *         onEmit: {
 *           Confirmed: ({ time }) => AlarmMessage.ConfirmedTime({ time }),
 *           RequestedClose: () => AlarmMessage.ClosedTimePicker()
 *         }
 *       })
 *     )
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Option, Schema } from "effect"
import { Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand, HtmlSubscription } from "effect/ui/html"
import { Dialog, NumberField, TimeOfDay, timeOfDayParts } from "effect/ui/kit"
import { Button } from "../Button/Button.ts"
import { Icon } from "../../Icon.ts"
import { Ripple, TouchTarget } from "../../Ripple.ts"
import { ScrollFieldGroup } from "../ScrollField/ScrollField.ts"

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

/**
 * The clock: `"h12"` with AM and PM, `"h23"` from 00 to 23.
 *
 * @category schemas
 * @since 0.1.0
 */
export const HourCycle = Schema.Literals(["h12", "h23"])

/**
 * A clock format: 12 hours with AM and PM, or 24.
 *
 * @category models
 * @since 0.1.0
 */
export type HourCycle = typeof HourCycle.Type

/**
 * How the picker takes the time: on the dial, by scrolling or typed.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TimePickerMode = Schema.Literals(["dial", "scroll", "input"])

/**
 * An input method of the picker: dial, scroll or typed.
 *
 * @category models
 * @since 0.1.0
 */
export type TimePickerMode = typeof TimePickerMode.Type

/**
 * The layout of the dial picker: the time over the dial (portrait) or
 * beside it (landscape).
 *
 * @category schemas
 * @since 0.1.0
 */
export const TimePickerOrientation = Schema.Literals(["vertical", "horizontal"])

/**
 * A layout of the dial picker: portrait or landscape.
 *
 * @category models
 * @since 0.1.0
 */
export type TimePickerOrientation = typeof TimePickerOrientation.Type

/**
 * What the dial sets.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TimeSelection = Schema.Literals(["hour", "minute"])

/**
 * The field the dial sets: the hour or the minute.
 *
 * @category models
 * @since 0.1.0
 */
export type TimeSelection = typeof TimeSelection.Type

/**
 * The words of a time picker, for localization. AM and PM come from `Intl`
 * for the locale unless given.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TimePickerLabels = Schema.Struct({
  selectTime: Schema.optional(Schema.String),
  hour: Schema.optional(Schema.String),
  minute: Schema.optional(Schema.String),
  am: Schema.optional(Schema.String),
  pm: Schema.optional(Schema.String),
  period: Schema.optional(Schema.String),
  confirm: Schema.optional(Schema.String),
  cancel: Schema.optional(Schema.String),
  switchToInput: Schema.optional(Schema.String),
  switchToDial: Schema.optional(Schema.String),
  switchToScroll: Schema.optional(Schema.String),
  /** What the dial announces; `{value}` is replaced. */
  hourOf12: Schema.optional(Schema.String),
  hourOf24: Schema.optional(Schema.String),
  minuteOf60: Schema.optional(Schema.String)
})

/**
 * Localized words that replace the picker's English defaults.
 *
 * @category models
 * @since 0.1.0
 */
export type TimePickerLabels = typeof TimePickerLabels.Type

interface Labels {
  readonly selectTime: string
  readonly hour: string
  readonly minute: string
  readonly am: string
  readonly pm: string
  readonly period: string
  readonly confirm: string
  readonly cancel: string
  readonly switchToInput: string
  readonly switchToDial: string
  readonly switchToScroll: string
  readonly hourOf12: string
  readonly hourOf24: string
  readonly minuteOf60: string
}

const dayPeriods = (locale: string | undefined): { readonly am: string; readonly pm: string } => {
  const format = new Intl.DateTimeFormat(locale, { hour: "numeric", hour12: true, timeZone: "UTC" })
  const period = (hour: number) =>
    format.formatToParts(new Date(Date.UTC(2000, 0, 1, hour))).find((part) => part.type === "dayPeriod")?.value
  return { am: period(9) ?? "AM", pm: period(21) ?? "PM" }
}

const labelsOf = (labels: TimePickerLabels | undefined, locale: string | undefined): Labels => {
  const periods = labels?.am !== undefined && labels.pm !== undefined ? undefined : dayPeriods(locale)
  return {
    selectTime: labels?.selectTime ?? "Select time",
    hour: labels?.hour ?? "Hour",
    minute: labels?.minute ?? "Minute",
    am: labels?.am ?? periods?.am ?? "AM",
    pm: labels?.pm ?? periods?.pm ?? "PM",
    period: labels?.period ?? "Select AM or PM",
    confirm: labels?.confirm ?? "OK",
    cancel: labels?.cancel ?? "Cancel",
    switchToInput: labels?.switchToInput ?? "Switch to text input mode",
    switchToDial: labels?.switchToDial ?? "Switch to clock mode",
    switchToScroll: labels?.switchToScroll ?? "Switch to scrolling",
    hourOf12: labels?.hourOf12 ?? "Hour {value} of 12",
    hourOf24: labels?.hourOf24 ?? "Hour {value}",
    minuteOf60: labels?.minuteOf60 ?? "Minute {value} of 60"
  }
}

// ---------------------------------------------------------------------------
// Pure dial math
// ---------------------------------------------------------------------------

/** The clock face's diameter. */
const FACE = 256
/**
 * The radius of the outer ring of labels and of the selector's centre on it.
 *
 * @category tokens
 * @since 0.1.0
 */
export const OUTER_RADIUS = 102
/**
 * The radius of the inner ring of the 24-hour face (Compose's `InnerCircleRadius`).
 *
 * @category tokens
 * @since 0.1.0
 */
export const INNER_RADIUS = 69

/**
 * The angle of a point from the dial's centre, in degrees clockwise from
 * 12 o'clock, in [0, 360).
 *
 * @category utils
 * @since 0.1.0
 */
export const angleOf = (dx: number, dy: number): number => {
  const degrees = (Math.atan2(dx, -dy) * 180) / Math.PI
  return (degrees + 360) % 360
}

/**
 * The hour a point on the dial picks. On the 12-hour face the period is
 * kept; on the 24-hour face a point inside the ring between the two label
 * rings picks from the inner ring (00, 13–23).
 *
 * @category utils
 * @since 0.1.0
 */
export const pointToHour = (dx: number, dy: number, hourCycle: HourCycle, currentHour: number): number => {
  const index = Math.round(angleOf(dx, dy) / 30) % 12
  if (hourCycle === "h12") return index + (currentHour >= 12 ? 12 : 0)
  const inner = Math.hypot(dx, dy) < (OUTER_RADIUS + INNER_RADIUS) / 2
  return inner ? (index === 0 ? 0 : index + 12) : index === 0 ? 12 : index
}

/**
 * The minute a point on the dial picks, to the nearest minute.
 *
 * @category utils
 * @since 0.1.0
 */
export const pointToMinute = (dx: number, dy: number): number => Math.round(angleOf(dx, dy) / 6) % 60

/**
 * The angle of the hand for a value, in [0, 360).
 *
 * @category utils
 * @since 0.1.0
 */
export const handAngle = (selection: TimeSelection, hour: number, minute: number): number =>
  selection === "hour" ? (hour % 12) * 30 : minute * 6

/**
 * Whether the hand reaches the inner ring: hours 00 and 13–23 of the
 * 24-hour face.
 *
 * @category utils
 * @since 0.1.0
 */
export const isInnerHour = (hourCycle: HourCycle, selection: TimeSelection, hour: number): boolean =>
  hourCycle === "h23" && selection === "hour" && (hour === 0 || hour > 12)

/**
 * The angle equal to `target` (mod 360) closest to `previous`, so the hand
 * turns the short way round.
 *
 * @category utils
 * @since 0.1.0
 */
export const nearestAngle = (previous: number, target: number): number => {
  const delta = ((((target - previous) % 360) + 540) % 360) - 180
  return previous + delta
}

/** The centre of the label at `index` of `count` on a ring of `radius`, from the face's corner. */
const labelPosition = (index: number, count: number, radius: number) => {
  const radians = (index / count) * 2 * Math.PI
  return { left: FACE / 2 + radius * Math.sin(radians), top: FACE / 2 - radius * Math.cos(radians) }
}

/**
 * Whether what was typed into the hour field is a whole hour, so the minutes
 * come next: two digits, or on the 12-hour clock one digit from 2 to 9,
 * which no second digit can follow (Compose's `TimeInput`).
 *
 * @category utils
 * @since 0.1.0
 */
export const completesHour = (text: string, hourCycle: HourCycle): boolean => {
  if (!/^\p{Nd}{1,2}$/u.test(text)) return false
  // The low four bits of a decimal digit's code point are its value in every
  // script the field reads.
  const hour = Array.from(text).reduce((n, digit) => n * 10 + (digit.codePointAt(0)! & 0xf), 0)
  return text.length === 2
    ? hourCycle === "h23"
      ? hour <= 23
      : hour >= 1 && hour <= 12
    : hourCycle === "h12" && hour >= 2
}

/**
 * The hour shown in a box: 1–12 on the 12-hour clock, 0–23 on the 24-hour one.
 *
 * @category utils
 * @since 0.1.0
 */
export const displayHour = (hour: number, hourCycle: HourCycle): number =>
  hourCycle === "h23" ? hour : hour % 12 === 0 ? 12 : hour % 12

const fromDisplayHour = (display: number, hourCycle: HourCycle, currentHour: number): number =>
  hourCycle === "h23" ? display : (display % 12) + (currentHour >= 12 ? 12 : 0)

const wrap = (value: number, count: number) => ((value % count) + count) % count

/**
 * The value a key moves the dial to, or `undefined` for another key. Right
 * and Down turn clockwise, Left and Up back.
 *
 * @category utils
 * @since 0.1.0
 */
export const stepDial = (
  key: string,
  selection: TimeSelection,
  hourCycle: HourCycle,
  hour: number,
  minute: number
): { readonly hour: number; readonly minute: number } | undefined => {
  if (selection === "minute") {
    const step =
      key === "ArrowDown" || key === "ArrowRight"
        ? 1
        : key === "ArrowUp" || key === "ArrowLeft"
          ? -1
          : key === "PageUp"
            ? 5
            : key === "PageDown"
              ? -5
              : undefined
    if (step !== undefined) return { hour, minute: wrap(minute + step, 60) }
    if (key === "Home") return { hour, minute: 0 }
    if (key === "End") return { hour, minute: 59 }
    return undefined
  }
  const step =
    key === "ArrowDown" || key === "ArrowRight"
      ? 1
      : key === "ArrowUp" || key === "ArrowLeft"
        ? -1
        : key === "PageUp"
          ? 3
          : key === "PageDown"
            ? -3
            : undefined
  if (hourCycle === "h23") {
    if (step !== undefined) return { hour: wrap(hour + step, 24), minute }
    if (key === "Home") return { hour: 0, minute }
    if (key === "End") return { hour: 23, minute }
    return undefined
  }
  // On the 12-hour clock the hour turns within its period.
  const base = hour >= 12 ? 12 : 0
  if (step !== undefined) return { hour: base + wrap(hour - base + step, 12), minute }
  if (key === "Home") return { hour: base, minute }
  if (key === "End") return { hour: base + 11, minute }
  return undefined
}

const pad = (n: number) => String(n).padStart(2, "0")

const numberFormats = new Map<string, Intl.NumberFormat>()

const formatNumber = (value: number, locale: string | undefined, digits: number) => {
  const key = `${locale ?? ""}|${digits}`
  let format = numberFormats.get(key)
  if (format === undefined) {
    format = new Intl.NumberFormat(locale, { minimumIntegerDigits: digits, useGrouping: false })
    numberFormats.set(key, format)
  }
  return format.format(value)
}

/** The locale's clock, when the caller names none. */
const localeHourCycle = (locale: string | undefined): HourCycle => {
  const cycle = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hourCycle
  return cycle === "h23" || cycle === "h24" ? "h23" : "h12"
}

/** The values a scroll field offers, as the locale writes them. */
const scrollOptions = (
  selection: TimeSelection,
  hourCycle: HourCycle,
  locale: string | undefined
): ReadonlyArray<string> => {
  const count = selection === "minute" ? 60 : hourCycle === "h23" ? 24 : 12
  const first = selection === "hour" && hourCycle === "h12" ? 1 : 0
  return Array.from({ length: count }, (_, i) => formatNumber(first + i, locale, 2))
}

const toTimeOfDay = (hour: number, minute: number): TimeOfDay => TimeOfDay.make(`${pad(hour)}:${pad(minute)}`)

// ---------------------------------------------------------------------------
// TimePicker
// ---------------------------------------------------------------------------

/**
 * The props of `TimePicker`.
 *
 * - `value`: the committed time, which the draft starts from.
 * - `hourCycle`: the locale's when left out.
 * - `orientation`: vertical (portrait) by default.
 * - `initialMode`: how the picker opens. The toggle swaps with typing, and
 *   back to `"scroll"` if it opened that way, else to the dial.
 * - `locale`: for the numbers and AM/PM.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TimePickerProps = Schema.Struct({
  value: TimeOfDay,
  hourCycle: Schema.optional(HourCycle),
  orientation: Schema.optional(TimePickerOrientation),
  initialMode: Schema.optional(TimePickerMode),
  locale: Schema.optional(Schema.String),
  labels: Schema.optional(TimePickerLabels)
})

/**
 * The decoded props of `TimePicker`.
 *
 * @category models
 * @since 0.1.0
 */
export type TimePickerProps = typeof TimePickerProps.Type

/**
 * The clock face's box in the viewport, measured when a press starts.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DialBox = Schema.Struct({
  left: Schema.Finite,
  top: Schema.Finite,
  width: Schema.Finite,
  height: Schema.Finite
})

/**
 * A measured clock face box, in viewport pixels.
 *
 * @category models
 * @since 0.1.0
 */
export type DialBox = typeof DialBox.Type

/**
 * The state the picker owns: the draft hour and minute, what the dial sets,
 * the mode, the hand's continuous angle, and the drag in progress (the
 * measured face, the press waiting for the measure, where it started and
 * whether it has moved far enough to be a drag).
 *
 * @category schemas
 * @since 0.1.0
 */
export const TimePickerModel = Schema.Struct({
  hour: Schema.Finite,
  minute: Schema.Finite,
  selection: TimeSelection,
  mode: TimePickerMode,
  angle: Schema.Finite,
  dragging: Schema.Boolean,
  face: Schema.NullOr(DialBox),
  press: Schema.NullOr(Schema.Struct({ x: Schema.Finite, y: Schema.Finite })),
  origin: Schema.Struct({ x: Schema.Finite, y: Schema.Finite }),
  moved: Schema.Boolean
})

/**
 * The draft time and dial interaction the picker owns.
 *
 * @category models
 * @since 0.1.0
 */
export type TimePickerModel = typeof TimePickerModel.Type

/**
 * The internal messages of `TimePicker`: presses, keys, drags and typing.
 *
 * @category events
 * @since 0.1.0
 */
export const TimePickerMessage = UiSchema.TaggedEnum({
  ClickedSelection: { selection: TimeSelection },
  PressedSelectionKey: { key: Schema.String },
  PressedEnterOnSelection: { selection: TimeSelection },
  PressedEnterOnDial: {},
  ClickedPeriod: { pm: Schema.Boolean },
  PressedPeriodKey: { key: Schema.String },
  PressedDial: { x: Schema.Finite, y: Schema.Finite },
  MeasuredDial: { face: DialBox },
  MovedDialPointer: { x: Schema.Finite, y: Schema.Finite },
  ReleasedDialPointer: { x: Schema.Finite, y: Schema.Finite },
  CancelledDialPointer: {},
  PressedDialKey: { key: Schema.String },
  UpdatedHourField: { value: Schema.NullOr(Schema.Finite) },
  UpdatedMinuteField: { value: Schema.NullOr(Schema.Finite) },
  FocusedField: { selection: TimeSelection },
  ClickedField: { selection: TimeSelection },
  TypedHour: { text: Schema.String },
  PickedScroll: { id: Schema.String, value: Schema.String },
  PressedEnterInHour: {},
  ClickedModeToggle: {},
  ClickedCancel: {},
  ClickedConfirm: {},
  ChangedValue: {}
})

/**
 * One internal message of `TimePicker`.
 *
 * @category events
 * @since 0.1.0
 */
export type TimePickerMessage = typeof TimePickerMessage.Type

/**
 * `Confirmed` carries the time the user confirmed; `Cancelled` reports a
 * dismissal.
 *
 * @category events
 * @since 0.1.0
 */
export const TimePickerEvents = UiSchema.TaggedEnum({
  Confirmed: { time: TimeOfDay },
  Cancelled: {}
})

/**
 * An event `TimePicker` reports to its parent.
 *
 * @category events
 * @since 0.1.0
 */
export type TimePickerEvents = typeof TimePickerEvents.Type

const DialFace = Html.ref("TimePicker.dial", "div")
const SelectionBox = Html.ref("TimePicker.selection", "button")
const PeriodButton = Html.ref("TimePicker.period", "button")
const HourInput = Html.ref("TimePicker.hourInput", "input")
const MinuteInput = Html.ref("TimePicker.minuteInput", "input")
const ModeToggle = Html.ref("TimePicker.modeToggle", "button")

const silent = () => Component.noop

const initialTimePicker = (props: TimePickerProps): TimePickerModel => {
  const { hour, minute } = timeOfDayParts(props.value)
  return {
    hour,
    minute,
    selection: "hour",
    mode: props.initialMode ?? "dial",
    angle: handAngle("hour", hour, minute),
    dragging: false,
    face: null,
    press: null,
    origin: { x: 0, y: 0 },
    moved: false
  }
}

/** The model after the dial is set to a new hour or minute; the hand follows the short way. */
const setTime = (model: TimePickerModel, hour: number, minute: number): TimePickerModel => ({
  ...model,
  hour,
  minute,
  angle: nearestAngle(model.angle, handAngle(model.selection, hour, minute))
})

const select = (model: TimePickerModel, selection: TimeSelection): TimePickerModel => ({
  ...model,
  selection,
  angle: nearestAngle(model.angle, handAngle(selection, model.hour, model.minute))
})

/** The model after the pointer is at a viewport point over the measured face. */
const pointAt = (
  model: TimePickerModel,
  hourCycle: HourCycle,
  face: DialBox,
  x: number,
  y: number
): TimePickerModel => {
  // Back to the face's 256dp coordinates, should it be drawn scaled.
  const scale = face.width === 0 ? 1 : FACE / face.width
  const dx = (x - (face.left + face.width / 2)) * scale
  const dy = (y - (face.top + face.height / 2)) * scale
  return model.selection === "hour"
    ? setTime(model, pointToHour(dx, dy, hourCycle, model.hour), model.minute)
    : setTime(model, model.hour, pointToMinute(dx, dy))
}

/**
 * The time picker surface: the dial picker, or the keyboard picker in input
 * mode. Draw it on its own to embed it, or in `TimePickerDialog`.
 *
 * @category components
 * @since 0.1.0
 */
export const TimePicker = Html.component({
  name: "TimePicker",
  props: TimePickerProps,
  model: TimePickerModel,
  message: TimePickerMessage,
  events: TimePickerEvents
}).make({
  init: ($) => initialTimePicker($.props),
  onPropsChange: (props, previous) => (props.value === previous.value ? undefined : TimePickerMessage.ChangedValue()),
  update: {
    ClickedSelection: ($, { selection }) => $.set(select($.model, selection)),
    PressedSelectionKey: ($, { key }) => {
      const selection: TimeSelection | undefined =
        key === "ArrowLeft" || key === "ArrowUp"
          ? "hour"
          : key === "ArrowRight" || key === "ArrowDown"
            ? "minute"
            : undefined
      if (selection === undefined) return $.model
      return $.set(select($.model, selection)).run(HtmlCommand.focus(SelectionBox.at(selection), silent))
    },
    PressedEnterOnSelection: ($, { selection }) =>
      $.set(select($.model, selection)).run(HtmlCommand.focus(DialFace, silent)),
    // Enter confirms the hour and goes on to the minutes, then returns to them.
    PressedEnterOnDial: ($) =>
      $.model.selection === "hour"
        ? $.set(select($.model, "minute"))
        : $.run(HtmlCommand.focus(SelectionBox.at("minute"), silent)),
    ClickedPeriod: ($, { pm }) => {
      const hour = ($.model.hour % 12) + (pm ? 12 : 0)
      return $.set(setTime($.model, hour, $.model.minute))
    },
    PressedPeriodKey: ($, { key }) => {
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) return $.model
      const pm = $.model.hour < 12
      return $.set(setTime($.model, ($.model.hour % 12) + (pm ? 12 : 0), $.model.minute)).run(
        HtmlCommand.focus(PeriodButton.at(pm ? "pm" : "am"), silent)
      )
    },
    PressedDial: ($, { x, y }) =>
      $.set({ ...$.model, dragging: true, moved: false, press: { x, y }, origin: { x, y } }).run(
        HtmlCommand.measure(DialFace, (rect) =>
          Option.match(rect, {
            onNone: () => Component.noop,
            onSome: ({ left, top, width, height }) =>
              TimePickerMessage.MeasuredDial({ face: { left, top, width, height } })
          })
        )
      ),
    MeasuredDial: ($, { face }) => {
      const press = $.model.press
      const measured = { ...$.model, face, press: null }
      if (press === null || !$.model.dragging) return $.set(measured)
      return $.set(pointAt(measured, $.props.hourCycle ?? localeHourCycle($.props.locale), face, press.x, press.y))
    },
    MovedDialPointer: ($, { x, y }) => {
      if (!$.model.dragging || $.model.face === null) return $.model
      // A press that stays within 4px is a tap: the hand still turns to it.
      const moved = $.model.moved || Math.hypot(x - $.model.origin.x, y - $.model.origin.y) > 4
      return $.set({
        ...pointAt($.model, $.props.hourCycle ?? localeHourCycle($.props.locale), $.model.face, x, y),
        moved
      })
    },
    ReleasedDialPointer: ($, { x, y }) => {
      if (!$.model.dragging) return $.model
      const placed =
        $.model.face === null
          ? $.model
          : pointAt($.model, $.props.hourCycle ?? localeHourCycle($.props.locale), $.model.face, x, y)
      const released = { ...placed, dragging: false, press: null }
      // A picked hour moves on to the minutes.
      return $.set(released.selection === "hour" ? select(released, "minute") : released)
    },
    CancelledDialPointer: ($) => $.evolve({ dragging: false, press: null }),
    PressedDialKey: ($, { key }) => {
      const hourCycle = $.props.hourCycle ?? localeHourCycle($.props.locale)
      const next = stepDial(key, $.model.selection, hourCycle, $.model.hour, $.model.minute)
      return next === undefined ? $.model : $.set(setTime($.model, next.hour, next.minute))
    },
    UpdatedHourField: ($, { value }) => {
      if (value === null) return $.model
      const hourCycle = $.props.hourCycle ?? localeHourCycle($.props.locale)
      return $.set(setTime($.model, fromDisplayHour(value, hourCycle, $.model.hour), $.model.minute))
    },
    UpdatedMinuteField: ($, { value }) => (value === null ? $.model : $.set(setTime($.model, $.model.hour, value))),
    // A field is typed over, not into: selected on focus, and again on a
    // press, which would otherwise leave only a caret.
    FocusedField: ($, { selection }) =>
      $.set(select($.model, selection)).run(HtmlCommand.select(selection === "hour" ? HourInput : MinuteInput, silent)),
    ClickedField: ($, { selection }) =>
      $.run(HtmlCommand.select(selection === "hour" ? HourInput : MinuteInput, silent)),
    TypedHour: ($, { text }) =>
      completesHour(text, $.props.hourCycle ?? localeHourCycle($.props.locale))
        ? $.run(HtmlCommand.focus(MinuteInput, silent))
        : $.model,
    PressedEnterInHour: ($) => $.run(HtmlCommand.focus(MinuteInput, silent)),
    PickedScroll: ($, { id, value }) => {
      const hourCycle = $.props.hourCycle ?? localeHourCycle($.props.locale)
      if (id === "minute") {
        return $.set(setTime($.model, $.model.hour, scrollOptions("minute", hourCycle, $.props.locale).indexOf(value)))
      }
      const index = scrollOptions("hour", hourCycle, $.props.locale).indexOf(value)
      const hour = hourCycle === "h23" ? index : fromDisplayHour(index + 1, hourCycle, $.model.hour)
      return $.set(setTime($.model, hour, $.model.minute))
    },
    ClickedModeToggle: ($) =>
      $.model.mode === "input"
        ? $.evolve({ mode: () => ($.props.initialMode === "scroll" ? ("scroll" as const) : ("dial" as const)) }).run(
            HtmlCommand.focus(ModeToggle, silent)
          )
        : $.set({ ...select($.model, "hour"), mode: "input" }).run(HtmlCommand.focus(HourInput, silent)),
    ClickedCancel: ($) => $.emit(TimePickerEvents.Cancelled()),
    ClickedConfirm: ($) => $.emit(TimePickerEvents.Confirmed({ time: toTimeOfDay($.model.hour, $.model.minute) })),
    ChangedValue: ($) => $.set({ ...initialTimePicker($.props), mode: $.model.mode })
  },
  view: (h, model) => {
    const props = h.props
    const locale = props.locale
    const labels = labelsOf(props.labels, locale)
    const hourCycle = props.hourCycle ?? localeHourCycle(locale)
    const orientation = model.mode === "dial" ? (props.orientation ?? "vertical") : "vertical"
    const pm = model.hour >= 12
    const hourText = formatNumber(displayHour(model.hour, hourCycle), locale, 2)
    const minuteText = formatNumber(model.minute, locale, 2)

    const period =
      hourCycle === "h12"
        ? h.div
            .class("md-time-picker__period")
            .attrs({ role: "radiogroup", "aria-label": labels.period })
            .children(
              ([false, true] as const).map((isPm) =>
                h.button
                  .key(isPm ? "pm" : "am")
                  .ref(PeriodButton.at(isPm ? "pm" : "am"))
                  .class("md-time-picker__period-button", "md-interactive")
                  .attrs({
                    type: "button",
                    role: "radio",
                    "aria-checked": pm === isPm ? "true" : "false",
                    tabindex: pm === isPm ? "0" : "-1"
                  })
                  .on("click", TimePickerMessage.ClickedPeriod({ pm: isPm }))
                  .on(
                    "keydown",
                    ({ key }) => (key.startsWith("Arrow") ? TimePickerMessage.PressedPeriodKey({ key }) : undefined),
                    {
                      preventDefault: true
                    }
                  )
                  .children(Ripple(h), h.span(isPm ? labels.pm : labels.am))
              )
            )
        : null

    const actions = h.div.class("md-time-picker__actions").children(
      h.button
        .ref(ModeToggle)
        .class("md-time-picker__icon-button", "md-interactive")
        .attrs({
          type: "button",
          "aria-label":
            model.mode !== "input"
              ? labels.switchToInput
              : props.initialMode === "scroll"
                ? labels.switchToScroll
                : labels.switchToDial
        })
        .on("click", TimePickerMessage.ClickedModeToggle())
        .children(
          Ripple(h),
          TouchTarget(h),
          Icon(h, model.mode !== "input" ? "keyboard" : props.initialMode === "scroll" ? "swipe_vertical" : "schedule")
        ),
      h.div
        .class("md-time-picker__action-group")
        .children(
          Button(h, { label: labels.cancel, color: "text", onPress: TimePickerMessage.ClickedCancel() }),
          Button(h, { label: labels.confirm, color: "text", onPress: TimePickerMessage.ClickedConfirm() })
        )
    )

    const root = h.div.class("md-time-picker").attrs({
      "data-mode": model.mode,
      "data-orientation": orientation,
      "data-hour-cycle": hourCycle
    })

    if (model.mode === "input") {
      const input = (selection: TimeSelection, label: string) => {
        const element = h.input
          .ref(selection === "hour" ? HourInput : MinuteInput)
          .class("md-time-picker__input")
          .attrs({
            maxlength: "2",
            "aria-label": label,
            enterkeyhint: selection === "hour" ? "next" : "done"
          })
          .on("focus", TimePickerMessage.FocusedField({ selection }))
          // WebKit drops the selection for a caret when the button comes up.
          .on("mouseup", TimePickerMessage.ClickedField({ selection }), { preventDefault: true })
        return selection === "hour"
          ? element
              .on("input", ({ value }) => TimePickerMessage.TypedHour({ text: value }))
              .on("keydown", ({ key }) => (key === "Enter" ? TimePickerMessage.PressedEnterInHour() : undefined))
          : element
      }
      const field = (
        selection: TimeSelection,
        value: number,
        min: number,
        max: number,
        label: string,
        onUpdate: (value: number | null) => TimePickerMessage
      ) =>
        NumberField(h, {
          key: selection,
          props: { value, min, max, format: { minimumIntegerDigits: 2, useGrouping: false }, locale },
          onEmit: {
            Updated: ({ value: typed }) => onUpdate(typed),
            Committed: ({ value: committed }) => onUpdate(committed)
          },
          view: (number) =>
            number
              .root(h.label.class("md-time-picker__input-field"))
              .attr("data-selected", model.selection === selection ? "" : undefined)
              .children(h.span.class("md-time-picker__input-box").children(number.input(input(selection, label))))
        })
      return root.children(
        h.div.class("md-time-picker__selection").children(
          h.div.class("md-time-picker__inputs").children(
            hourCycle === "h12"
              ? field("hour", displayHour(model.hour, hourCycle), 1, 12, labels.hour, (value) =>
                  TimePickerMessage.UpdatedHourField({ value })
                )
              : field("hour", model.hour, 0, 23, labels.hour, (value) => TimePickerMessage.UpdatedHourField({ value })),
            h.span.class("md-time-picker__separator").attr("aria-hidden", "true").children(":"),
            field("minute", model.minute, 0, 59, labels.minute, (value) =>
              TimePickerMessage.UpdatedMinuteField({ value })
            )
          ),
          period
        ),
        actions
      )
    }

    if (model.mode === "scroll") {
      const field = (selection: TimeSelection, value: string, label: string) => ({
        id: selection,
        label,
        options: scrollOptions(selection, hourCycle, locale),
        value,
        loop: true
      })
      return root.children(
        h.div.class("md-time-picker__selection").children(
          ScrollFieldGroup(h, {
            key: "scroll",
            props: {
              label: labels.selectTime,
              fields: [field("hour", hourText, labels.hour), field("minute", minuteText, labels.minute)],
              separator: ":",
              toggle: false
            },
            onEmit: {
              Picked: ({ id, value }) => TimePickerMessage.PickedScroll({ id, value }),
              Rejected: () => undefined,
              RequestedMode: () => undefined
            }
          }),
          period
        ),
        actions
      )
    }

    // ---------- Dial mode ----------
    const box = (selection: TimeSelection, text: string, label: string) =>
      h.button
        .key(selection)
        .ref(SelectionBox.at(selection))
        .class("md-time-picker__box", "md-interactive")
        .attrs({
          type: "button",
          role: "radio",
          "aria-checked": model.selection === selection ? "true" : "false",
          "aria-label": `${label} ${text}`,
          tabindex: model.selection === selection ? "0" : "-1"
        })
        .on("click", TimePickerMessage.ClickedSelection({ selection }))
        .on(
          "keydown",
          ({ key }) =>
            key.startsWith("Arrow")
              ? TimePickerMessage.PressedSelectionKey({ key })
              : key === "Enter"
                ? TimePickerMessage.PressedEnterOnSelection({ selection })
                : undefined,
          { preventDefault: true }
        )
        .children(Ripple(h), h.span(text))

    const ring = (
      values: ReadonlyArray<number>,
      radius: number,
      text: (value: number) => string,
      selected: (value: number) => boolean,
      ringClass: string
    ) =>
      values.map((value, index) => {
        const { left, top } = labelPosition(index, values.length, radius)
        return h.span
          .key(`${ringClass}-${index}`)
          .class("md-time-picker__label", ringClass)
          .attr("data-selected", selected(value) ? "" : undefined)
          .style({ left: `${left}px`, top: `${top}px` })
          .children(text(value))
      })

    const outerHours = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    // The hours and the minutes are both drawn, so that one fades into the
    // other (Compose's `Crossfade` of the clock face).
    const labelSet = (selection: TimeSelection, children: ReadonlyArray<ReturnType<typeof ring>[number]>) =>
      h.div
        .key(selection)
        .class("md-time-picker__label-set")
        .attr("data-set", selection)
        .attr("data-active", model.selection === selection ? "" : undefined)
        .children(children)
    const labelsLayer = () => [
      labelSet("hour", [
        ...ring(
          outerHours,
          OUTER_RADIUS,
          (value) => formatNumber(value, locale, 1),
          (value) => displayHour(model.hour, hourCycle) === value && !isInnerHour(hourCycle, "hour", model.hour),
          "md-time-picker__label--outer"
        ),
        ...(hourCycle === "h23"
          ? ring(
              outerHours.map((value) => (value === 12 ? 0 : value + 12)),
              INNER_RADIUS,
              (value) => formatNumber(value, locale, 2),
              (value) => model.hour === value,
              "md-time-picker__label--inner"
            )
          : [])
      ]),
      labelSet(
        "minute",
        ring(
          Array.from({ length: 12 }, (_, i) => i * 5),
          OUTER_RADIUS,
          (value) => formatNumber(value, locale, 2),
          (value) => model.minute === value,
          "md-time-picker__label--outer"
        )
      )
    ]

    const inner = isInnerHour(hourCycle, model.selection, model.hour)
    const valueText =
      model.selection === "minute"
        ? labels.minuteOf60.replace("{value}", formatNumber(model.minute, locale, 1))
        : (hourCycle === "h12" ? labels.hourOf12 : labels.hourOf24).replace(
            "{value}",
            formatNumber(displayHour(model.hour, hourCycle), locale, 1)
          )
    const dial = h.div
      .ref(DialFace)
      .class("md-time-picker__dial", "md-focus-ring")
      .attrs({
        role: "slider",
        tabindex: "0",
        "aria-label": model.selection === "hour" ? labels.hour : labels.minute,
        "aria-valuemin": model.selection === "hour" ? (hourCycle === "h12" ? "1" : "0") : "0",
        "aria-valuemax": model.selection === "hour" ? (hourCycle === "h12" ? "12" : "23") : "59",
        "aria-valuenow": String(model.selection === "hour" ? displayHour(model.hour, hourCycle) : model.minute),
        "aria-valuetext": valueText,
        "data-selection": model.selection,
        "data-dragging": model.dragging && model.moved ? "" : undefined
      })
      .style({
        "--_angle": `${model.angle}deg`,
        "--_radius": `${inner ? INNER_RADIUS : OUTER_RADIUS}px`
      })
      .on("pointerdown", ({ x, y, button }) => (button === 0 ? TimePickerMessage.PressedDial({ x, y }) : undefined), {
        capturePointer: true,
        preventDefault: true
      })
      .on("pointermove", ({ x, y }) => (model.dragging ? TimePickerMessage.MovedDialPointer({ x, y }) : undefined))
      .on("pointerup", ({ x, y }) => (model.dragging ? TimePickerMessage.ReleasedDialPointer({ x, y }) : undefined))
      .on("pointercancel", () => (model.dragging ? TimePickerMessage.CancelledDialPointer() : undefined))
      .on(
        "keydown",
        ({ key }) =>
          key === "Enter"
            ? TimePickerMessage.PressedEnterOnDial()
            : stepDial(key, model.selection, hourCycle, model.hour, model.minute) === undefined
              ? undefined
              : TimePickerMessage.PressedDialKey({ key }),
        { preventDefault: true }
      )
      .children(
        h.div.class("md-time-picker__labels").attr("aria-hidden", "true").children(labelsLayer()),
        h.div
          .class("md-time-picker__hand")
          .attr("aria-hidden", "true")
          .children(
            h.span.class("md-time-picker__hand-line"),
            h.span
              .class("md-time-picker__selector")
              .attr("data-between", model.selection === "minute" && model.minute % 5 !== 0 ? "" : undefined)
              .children(
                // The labels again, in on-primary, turned back so they line up
                // with the ones underneath: the selector shows the label it covers.
                h.div.class("md-time-picker__labels", "md-time-picker__labels--selected").children(labelsLayer())
              ),
            h.span.class("md-time-picker__center")
          )
      )

    return root.children(
      h.div.class("md-time-picker__selection").children(
        h.div.class("md-time-picker__time").children(
          h.div
            .class("md-time-picker__boxes")
            .attrs({ role: "radiogroup", "aria-label": labels.selectTime })
            .children(
              box("hour", hourText, labels.hour),
              h.span.class("md-time-picker__separator").attr("aria-hidden", "true").children(":"),
              box("minute", minuteText, labels.minute)
            ),
          period
        ),
        dial
      ),
      actions
    )
  }
})

// ---------------------------------------------------------------------------
// TimePickerDialog
// ---------------------------------------------------------------------------

/**
 * The props of `TimePickerDialog`: `open`, which the caller owns, and the
 * props of `TimePicker`. Without `orientation` the dial follows the window:
 * horizontal when it is wider than tall, else vertical.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TimePickerDialogProps = Schema.Struct({ ...TimePickerProps.fields, open: Schema.Boolean })

/**
 * The decoded props of `TimePickerDialog`.
 *
 * @category models
 * @since 0.1.0
 */
export type TimePickerDialogProps = typeof TimePickerDialogProps.Type

/**
 * The internal messages of `TimePickerDialog`, relayed from the picker and
 * the dialog.
 *
 * @category events
 * @since 0.1.0
 */
export const TimePickerDialogMessage = UiSchema.TaggedEnum({
  ChangedWindowOrientation: { landscape: Schema.Boolean },
  ConfirmedPicker: { time: TimeOfDay },
  CancelledPicker: {},
  RequestedCloseDialog: {}
})

/**
 * `Confirmed` carries the confirmed time; `RequestedClose` asks the caller
 * to set `open` to false, after Cancel, Escape or a press on the scrim.
 *
 * @category events
 * @since 0.1.0
 */
export const TimePickerDialogEvents = UiSchema.TaggedEnum({
  Confirmed: { time: TimeOfDay },
  RequestedClose: {}
})

/**
 * An event `TimePickerDialog` reports to its parent.
 *
 * @category events
 * @since 0.1.0
 */
export type TimePickerDialogEvents = typeof TimePickerDialogEvents.Type

/**
 * Whether the window is landscape, which lays out the dialog's dial when the
 * caller gives no orientation. Portrait until the window is known.
 *
 * @category schemas
 * @since 0.4.0
 */
export const TimePickerDialogModel = Schema.Struct({ landscape: Schema.Boolean })

/**
 * The state `TimePickerDialog` owns.
 *
 * @category models
 * @since 0.4.0
 */
export type TimePickerDialogModel = typeof TimePickerDialogModel.Type

/**
 * The time picker in a modal dialog over a scrim. It starts from `value`
 * each time it opens, and fits its dial to the window unless the caller sets
 * `orientation`.
 *
 * @category components
 * @since 0.1.0
 */
export const TimePickerDialog = Html.component({
  name: "TimePickerDialog",
  props: TimePickerDialogProps,
  model: TimePickerDialogModel,
  message: TimePickerDialogMessage,
  events: TimePickerDialogEvents
}).make({
  init: () => ({ landscape: false }),
  update: {
    ChangedWindowOrientation: ($, { landscape }) => $.evolve({ landscape: () => landscape }),
    ConfirmedPicker: ($, { time }) => $.emit(TimePickerDialogEvents.Confirmed({ time })),
    CancelledPicker: ($) => $.emit(TimePickerDialogEvents.RequestedClose()),
    RequestedCloseDialog: ($) => $.emit(TimePickerDialogEvents.RequestedClose())
  },
  subscriptions: () => [
    HtmlSubscription.onMediaQuery("(orientation: landscape)", (landscape) =>
      TimePickerDialogMessage.ChangedWindowOrientation({ landscape })
    )
  ],
  view: (h, model) => {
    const { open, ...rest } = h.props
    const picker = { ...rest, orientation: rest.orientation ?? (model.landscape ? "horizontal" : "vertical") }
    return Dialog(h, {
      props: { open },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: () => TimePickerDialogMessage.RequestedCloseDialog(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.class("md-time-picker-dialog__host").children(
          dialog.portal(h.div.class("md-time-picker-dialog"))?.children(
            dialog.backdrop(h.div.class("md-time-picker-dialog__scrim")),
            dialog.viewport(h.div.class("md-time-picker-dialog__viewport")).children(
              dialog
                .popup(
                  h.div
                    .class("md-time-picker-dialog__popup")
                    .attr("aria-label", labelsOf(picker.labels, picker.locale).selectTime)
                )
                .children(
                  TimePicker(h, {
                    props: picker,
                    onEmit: {
                      Confirmed: ({ time }) => TimePickerDialogMessage.ConfirmedPicker({ time }),
                      Cancelled: () => TimePickerDialogMessage.CancelledPicker()
                    }
                  })
                )
            )
          )
        )
    })
  }
})
