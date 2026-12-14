/*
 * Scroll field — https://m3.material.io/components/scroll-fields/specs
 */
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  ScrollField,
  ScrollFieldGroup,
  ScrollFieldMode,
  type ScrollFieldProps,
  scrollFieldRange,
  type ScrollFieldSpec
} from "@nmnmcc/material/ScrollField"
import { Button } from "@nmnmcc/material/Button"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const ScrollFieldsDemoMessage = UiSchema.TaggedEnum({
  Picked: { id: Schema.String, value: Schema.String },
  RequestedMode: { id: Schema.String, mode: ScrollFieldMode },
  ClickedSet: { id: Schema.String, value: Schema.String }
})

const Model = Schema.Struct({
  values: Schema.Record(Schema.String, Schema.String),
  modes: Schema.Record(Schema.String, ScrollFieldMode),
  log: Schema.String
})

const hours = scrollFieldRange(1, 12, { digits: 2 })
const minutes = scrollFieldRange(0, 59, { digits: 2 })
const rates = scrollFieldRange(60, 200)
const years = scrollFieldRange(1970, 2070)
// The days of each month of 2027.
const daysIn = (month: string) => new Date(2027, months.indexOf(month) + 1, 0).getDate()
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const amounts = scrollFieldRange(0, 30).map((n) => (Number(n) / 10).toString())
// Month names written right to left, for a field in a right-to-left page.
const arabicMonths = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر"
]

const initial: Record<string, string> = {
  small: "07",
  medium: "107",
  large: "2027",
  finite: "07",
  loop: "59",
  words: "Nov",
  disabled: "07",
  "disabled-input": "07",
  input: "07",
  error: "107",
  custom: "1007",
  fill: "68",
  fling: "2000",
  rtl: "نوفمبر",
  "time-hour": "07",
  "time-minute": "00",
  hours: "2",
  mins: "30",
  secs: "0",
  month: "Nov",
  day: "12",
  temperature: "72",
  unit: "F",
  amount: "0.7",
  volume: "L"
}

export const ScrollFieldsDemo = Html.component({
  name: "ScrollFieldsDemo",
  model: Model,
  message: ScrollFieldsDemoMessage
}).make({
  init: () => ({ values: initial, modes: { "time-input": "input" as const }, log: "—" }),
  update: {
    Picked: ($, { id, value }) =>
      $.evolve({
        values: (values) => {
          const next = { ...values, [id]: value }
          // A shorter month keeps the day in range.
          return id === "month" ? { ...next, day: String(Math.min(Number(next["day"]), daysIn(value))) } : next
        },
        log: `${id}: ${value}`
      }),
    ClickedSet: ($, { id, value }) => $.evolve({ values: (values) => ({ ...values, [id]: value }) }),
    RequestedMode: ($, { id, mode }) => $.evolve({ modes: (modes) => ({ ...modes, [id]: mode }) })
  },
  view: (h, model) => {
    const valueAt = (id: string) => model.values[id] ?? ""

    const single = (id: string, props: Omit<ScrollFieldProps, "value">, valueId: string = id) =>
      h.div.attr("data-demo", id).children(
        ScrollField(h, {
          key: id,
          props: { ...props, value: valueAt(valueId) },
          onEmit: {
            Picked: ({ value }) => ScrollFieldsDemoMessage.Picked({ id: valueId, value }),
            Rejected: () => undefined,
            Focused: () => undefined
          }
        })
      )

    const group = (
      id: string,
      label: string,
      fields: ReadonlyArray<Omit<ScrollFieldSpec, "value">>,
      options?: { readonly separator?: string; readonly toggle?: boolean }
    ) =>
      h.div.attr("data-demo", id).children(
        ScrollFieldGroup(h, {
          key: id,
          props: {
            label,
            ...options,
            mode: model.modes[id] ?? "scroll",
            fields: fields.map((field) => ({ ...field, value: valueAt(field.id) }))
          },
          onEmit: {
            Picked: ({ id: fieldId, value }) => ScrollFieldsDemoMessage.Picked({ id: fieldId, value }),
            Rejected: () => undefined,
            RequestedMode: ({ mode }) => ScrollFieldsDemoMessage.RequestedMode({ id, mode })
          }
        })
      )

    return DemoPage(h, { title: "Scroll fields" }).children(
      h.p
        .class(className("bodyMedium"))
        .attrs({ "data-demo": "log", "aria-live": "polite" })
        .children(`Last picked: ${model.log}`),
      DemoSection(h, {
        title: "Sizes",
        id: "sizes",
        children: [
          single("small", { label: "Small", options: scrollFieldRange(0, 23, { digits: 2 }), size: "small" }),
          single("medium", { label: "Medium", options: scrollFieldRange(100, 199), size: "medium" }),
          single("large", { label: "Large", options: years, size: "large" })
        ]
      }),
      DemoSection(h, {
        title: "Finite and looping",
        id: "lists",
        children: [
          single("finite", { label: "Finite hour", options: hours, showLabel: true }),
          single("loop", { label: "Looping minute", options: minutes, loop: true, showLabel: true }),
          single("words", { label: "Month", options: months, loop: true, showLabel: true }),
          // The caller can set the value; a loop turns the short way.
          Button(h, {
            label: "Set minute to 02",
            color: "text",
            onPress: ScrollFieldsDemoMessage.ClickedSet({ id: "loop", value: "02" })
          }).attr("data-demo", "set")
        ]
      }),
      DemoSection(h, {
        title: "Time, with a text input toggle",
        id: "time",
        children: [
          group(
            "time",
            "Alarm time",
            [
              { id: "time-hour", label: "Hour", options: hours, loop: true },
              { id: "time-minute", label: "Minute", options: minutes, loop: true }
            ],
            { separator: ":" }
          )
        ]
      }),
      DemoSection(h, {
        title: "Combined fields with labels",
        id: "combined",
        children: [
          group("timer", "Timer", [
            { id: "hours", label: "hour", options: scrollFieldRange(0, 23), showLabel: true },
            { id: "mins", label: "min", options: scrollFieldRange(0, 59), showLabel: true },
            { id: "secs", label: "sec", options: scrollFieldRange(0, 59), showLabel: true }
          ]),
          group("date", "Date", [
            { id: "month", label: "Month", options: months, loop: true },
            { id: "day", label: "Day", options: scrollFieldRange(1, daysIn(valueAt("month"))), loop: true }
          ]),
          group("temperature", "High temperature", [
            { id: "temperature", label: "Degrees", options: scrollFieldRange(50, 90) },
            { id: "unit", label: "Unit", options: ["F", "C"] }
          ]),
          group("water", "Custom amount", [
            { id: "amount", label: "Amount", options: amounts, size: "medium" },
            { id: "volume", label: "Unit", options: ["oz", "L"] }
          ])
        ]
      }),
      DemoSection(h, {
        title: "States",
        id: "states",
        children: [
          single("disabled", { label: "Disabled", options: hours, disabled: true }),
          single("disabled-input", { label: "Disabled input", options: hours, disabled: true, input: true }),
          single("input", { label: "Text input", options: hours, input: true }),
          single("error", {
            label: "Calories",
            options: rates,
            size: "medium",
            errorText: "Above your daily goal"
          })
        ]
      }),
      DemoSection(h, {
        // A fling crosses many values on the decay and settles on one; the
        // text field draws the specs' caret, here right to left too.
        title: "Flinging and the caret",
        id: "fling",
        children: [
          single("fling", { label: "Year", options: scrollFieldRange(1900, 2100), size: "large", showLabel: true }),
          h.div
            .attrs({ dir: "rtl", lang: "ar" })
            .children(single("rtl", { label: "الشهر", options: arabicMonths, input: true, showLabel: true }))
        ]
      }),
      DemoSection(h, {
        title: "Custom sizes",
        id: "custom",
        children: [
          h.div
            .style({ "--md-scroll-field-width": "200px", "--md-scroll-field-height": "200px" })
            .children(single("custom", { label: "Custom size", options: scrollFieldRange(1000, 1100), size: "large" })),
          h.div
            .style({ width: "360px", maxWidth: "100%" })
            .children(single("fill", { label: "Heart rate", options: scrollFieldRange(40, 220), fill: true }))
        ]
      })
    )
  }
})
