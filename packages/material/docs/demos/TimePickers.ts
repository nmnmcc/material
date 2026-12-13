import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TimeOfDay } from "effect/ui/kit"
import { Button } from "@nmnmcc/material/Button"
import { TimePicker, TimePickerDialog } from "@nmnmcc/material/TimePicker"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const TimePickersDemoMessage = UiSchema.TaggedEnum({
  Confirmed: { id: Schema.String, time: TimeOfDay },
  Cancelled: { id: Schema.String },
  ClickedOpenDialog: {},
  RequestedCloseDialog: {}
})

const TimePickersDemoModel = Schema.Struct({
  times: Schema.Record(Schema.String, TimeOfDay),
  dialog: Schema.Boolean,
  log: Schema.String
})

const initial = TimeOfDay.make("07:00")

export const TimePickersDemo = Html.component({
  name: "TimePickersDemo",
  model: TimePickersDemoModel,
  message: TimePickersDemoMessage
}).make({
  init: () => ({
    times: { "dial-24h": TimeOfDay.make("20:00"), "input-24h": TimeOfDay.make("20:30") },
    dialog: false,
    log: "—"
  }),
  update: {
    Confirmed: ($, { id, time }) =>
      $.evolve({
        times: (times) => ({ ...times, [id]: time }),
        dialog: id === "dialog" ? false : $.model.dialog,
        log: `${id}: confirmed ${time}`
      }),
    Cancelled: ($, { id }) => $.evolve({ log: `${id}: cancelled` }),
    ClickedOpenDialog: ($) => $.evolve({ dialog: true }),
    RequestedCloseDialog: ($) => $.evolve({ dialog: false, log: "dialog: closed" })
  },
  view: (h, model) => {
    const picker = (id: string, extra: Partial<Parameters<typeof TimePicker>[1]["props"]> = {}) =>
      h.div.attr("data-demo", id).children(
        TimePicker(h, {
          key: id,
          props: { value: model.times[id] ?? initial, ...extra },
          onEmit: {
            Confirmed: ({ time }) => TimePickersDemoMessage.Confirmed({ id, time }),
            Cancelled: () => TimePickersDemoMessage.Cancelled({ id })
          }
        })
      )
    return DemoPage(h, { title: "Time pickers" }).children(
      h.p
        .class(className("bodyMedium"))
        .attrs({ "data-demo": "log", "aria-live": "polite" })
        .children(`Last event: ${model.log}`),
      DemoSection(h, {
        title: "Dial · vertical",
        id: "dial-vertical",
        children: [
          picker("dial-12h", { hourCycle: "h12", locale: "en-US" }),
          picker("dial-24h", { hourCycle: "h23", locale: "en-US" })
        ]
      }),
      DemoSection(h, {
        title: "Dial · horizontal",
        id: "dial-horizontal",
        children: [
          picker("dial-12h-horizontal", { hourCycle: "h12", orientation: "horizontal", locale: "en-US" }),
          picker("dial-24h-horizontal", { hourCycle: "h23", orientation: "horizontal", locale: "en-US" })
        ]
      }),
      DemoSection(h, {
        title: "Scroll",
        id: "scroll",
        children: [
          picker("scroll-12h", { hourCycle: "h12", initialMode: "scroll", locale: "en-US" }),
          picker("scroll-24h", { hourCycle: "h23", initialMode: "scroll", locale: "en-US" })
        ]
      }),
      DemoSection(h, {
        title: "Keyboard input",
        id: "input",
        children: [
          picker("input-12h", { hourCycle: "h12", initialMode: "input", locale: "en-US" }),
          picker("input-24h", { hourCycle: "h23", initialMode: "input", locale: "en-US" })
        ]
      }),
      DemoSection(h, {
        title: "Dialog",
        id: "dialog",
        children: [
          Button(h, {
            label: "Pick a time",
            icon: "schedule",
            color: "tonal",
            onPress: TimePickersDemoMessage.ClickedOpenDialog()
          }).attrs({ "data-demo": "open-dialog" }),
          TimePickerDialog(h, {
            props: { open: model.dialog, value: model.times["dialog"] ?? initial, locale: "en-US" },
            onEmit: {
              Confirmed: ({ time }) => TimePickersDemoMessage.Confirmed({ id: "dialog", time }),
              RequestedClose: () => TimePickersDemoMessage.RequestedCloseDialog()
            }
          })
        ]
      })
    )
  }
})
