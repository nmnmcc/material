import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import {
  DatePicker,
  DatePickerDialog,
  DateRange,
  DateRangePicker,
  DateRangePickerDialog,
  DockedDatePicker
} from "@nmnmcc/material/DatePicker"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

// A fixed today keeps the demo, its screenshots and the conformance specs stable.
const today = DateTime.makeUnsafe({ year: 2025, month: 8, day: 17 })
// The measured pickers are English wherever the browser's language is not;
// the locale demos set their own.
const locale = "en-US"
const day = (month: number, date: number) => DateTime.makeUnsafe({ year: 2025, month, day: date })

const DatePickersDemoMessage = UiSchema.TaggedEnum({
  PickedDocked: { id: Schema.String, date: Schema.NullOr(Schema.DateTimeUtc) },
  ConfirmedModal: { id: Schema.String, date: Schema.NullOr(Schema.DateTimeUtc) },
  CancelledModal: { id: Schema.String },
  ConfirmedRange: { id: Schema.String, range: Schema.NullOr(DateRange) },
  CancelledRange: { id: Schema.String },
  ClickedOpenDialog: { dialog: Schema.Literals(["date", "range"]) },
  RequestedCloseDialog: {}
})

const DatePickersDemoModel = Schema.Struct({
  dates: Schema.Record(Schema.String, Schema.NullOr(Schema.DateTimeUtc)),
  ranges: Schema.Record(Schema.String, Schema.NullOr(DateRange)),
  dialog: Schema.NullOr(Schema.Literals(["date", "range"])),
  log: Schema.String
})

const format = (date: DateTime.DateTime | null | undefined) =>
  date === null || date === undefined ? "none" : DateTime.formatIsoDateUtc(date)

export const DatePickersDemo = Html.component({
  name: "DatePickersDemo",
  model: DatePickersDemoModel,
  message: DatePickersDemoMessage
}).make({
  init: () => ({
    dates: {
      "docked-selected": day(8, 21),
      "modal-selected": day(8, 21),
      "modal-input": day(8, 21),
      "modal-constrained": day(8, 21),
      "modal-locale": day(8, 21),
      "modal-chinese": day(8, 21),
      "modal-arabic": day(8, 21),
      dialog: day(8, 21)
    },
    ranges: {
      "range-selected": { start: day(8, 17), end: day(8, 23) },
      "range-input": { start: day(8, 17), end: day(8, 23) },
      dialog: { start: day(8, 17), end: day(8, 23) }
    },
    dialog: null,
    log: "—"
  }),
  update: {
    PickedDocked: ($, { id, date }) =>
      $.evolve({ dates: (dates) => ({ ...dates, [id]: date }), log: `${id}: picked ${format(date)}` }),
    ConfirmedModal: ($, { id, date }) =>
      $.evolve({
        dates: (dates) => ({ ...dates, [id]: date }),
        dialog: id === "dialog" ? null : $.model.dialog,
        log: `${id}: confirmed ${format(date)}`
      }),
    CancelledModal: ($, { id }) => $.evolve({ log: `${id}: cancelled` }),
    ConfirmedRange: ($, { id, range }) =>
      $.evolve({
        ranges: (ranges) => ({ ...ranges, [id]: range }),
        dialog: id === "dialog" ? null : $.model.dialog,
        log: `${id}: confirmed ${format(range?.start)} – ${format(range?.end)}`
      }),
    CancelledRange: ($, { id }) => $.evolve({ log: `${id}: cancelled` }),
    ClickedOpenDialog: ($, { dialog }) => $.evolve({ dialog }),
    RequestedCloseDialog: ($) => $.evolve({ dialog: null, log: "dialog: closed" })
  },
  view: (h, model) => {
    const docked = (id: string, extra: Partial<Parameters<typeof DockedDatePicker>[1]["props"]> = {}) =>
      h.div.attr("data-demo", id).children(
        DockedDatePicker(h, {
          key: id,
          props: { value: model.dates[id] ?? null, today, locale, ...extra },
          onEmit: { Picked: ({ date }) => DatePickersDemoMessage.PickedDocked({ id, date }) }
        })
      )
    const modal = (id: string, extra: Partial<Parameters<typeof DatePicker>[1]["props"]> = {}) =>
      h.div.attr("data-demo", id).children(
        DatePicker(h, {
          key: id,
          props: { value: model.dates[id] ?? null, today, locale, ...extra },
          onEmit: {
            Confirmed: ({ date }) => DatePickersDemoMessage.ConfirmedModal({ id, date }),
            Cancelled: () => DatePickersDemoMessage.CancelledModal({ id })
          }
        })
      )
    const rangeField = (id: string, extra: Partial<Parameters<typeof DateRangePicker>[1]["props"]> = {}) =>
      h.div.attr("data-demo", id).children(
        DateRangePicker(h, {
          key: id,
          props: { value: model.ranges[id] ?? null, today, locale, ...extra },
          onEmit: {
            Confirmed: ({ range }) => DatePickersDemoMessage.ConfirmedRange({ id, range }),
            Cancelled: () => DatePickersDemoMessage.CancelledRange({ id })
          }
        })
      )
    return DemoPage(h, { title: "Date pickers" }).children(
      h.p
        .class(className("bodyMedium"))
        .attr("data-demo", "log")
        .attr("aria-live", "polite")
        .children(`Last event: ${model.log}`),
      DemoSection(h, {
        title: "Docked",
        id: "docked",
        children: [
          docked("docked-empty", { label: "Date" }),
          docked("docked-selected", { label: "Departure" }),
          docked("docked-constrained", {
            label: "This month",
            min: day(8, 4),
            max: day(8, 28),
            supportingText: "Weekdays in August"
          }),
          docked("docked-disabled", { label: "Disabled", disabled: true })
        ]
      }),
      DemoSection(h, {
        title: "Modal",
        id: "modal",
        children: [
          modal("modal-selected"),
          modal("modal-empty", { clearable: true }),
          modal("modal-constrained", {
            min: day(8, 4),
            max: day(9, 26),
            unavailable: [day(8, 9), day(8, 10), day(8, 16)]
          }),
          modal("modal-locale", { locale: "de-DE", firstDayOfWeek: 1 }),
          modal("modal-chinese", { locale: "zh-CN", clearable: true }),
          h.div.attr("dir", "rtl").children(modal("modal-arabic", { locale: "ar-EG", clearable: true }))
        ]
      }),
      DemoSection(h, {
        title: "Modal input",
        id: "modal-input",
        children: [
          modal("modal-input", { initialMode: "input" }),
          modal("modal-input-empty", { initialMode: "input" }),
          rangeField("range-input", { initialMode: "input" })
        ]
      }),
      DemoSection(h, {
        title: "Full-screen range",
        id: "range",
        children: [rangeField("range-selected", { months: 6 }), rangeField("range-empty", { months: 6 })]
      }),
      DemoSection(h, {
        title: "Dialogs",
        id: "dialogs",
        children: [
          Button(h, {
            label: "Pick a date",
            icon: "calendar_today",
            color: "tonal",
            onPress: DatePickersDemoMessage.ClickedOpenDialog({ dialog: "date" })
          }).attrs({ "data-demo": "open-date-dialog" }),
          Button(h, {
            label: "Pick a range",
            icon: "date_range",
            color: "tonal",
            onPress: DatePickersDemoMessage.ClickedOpenDialog({ dialog: "range" })
          }).attrs({ "data-demo": "open-range-dialog" }),
          DatePickerDialog(h, {
            props: { open: model.dialog === "date", value: model.dates["dialog"] ?? null, today, locale },
            onEmit: {
              Confirmed: ({ date }) => DatePickersDemoMessage.ConfirmedModal({ id: "dialog", date }),
              RequestedClose: () => DatePickersDemoMessage.RequestedCloseDialog()
            }
          }),
          DateRangePickerDialog(h, {
            props: { open: model.dialog === "range", value: model.ranges["dialog"] ?? null, today, locale },
            onEmit: {
              Confirmed: ({ range }) => DatePickersDemoMessage.ConfirmedRange({ id: "dialog", range }),
              RequestedClose: () => DatePickersDemoMessage.RequestedCloseDialog()
            }
          })
        ]
      })
    )
  }
})
