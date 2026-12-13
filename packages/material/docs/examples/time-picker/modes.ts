import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TimeOfDay } from "effect/ui/kit"
import { TimePicker, TimePickerMode } from "@nmnmcc/material/TimePicker"

const Message = UiSchema.TaggedEnum({ ConfirmedTime: { time: TimeOfDay } })

export const Example = Html.component({
  name: "TimePickerModes",
  model: Schema.Struct({ departure: TimeOfDay }),
  message: Message
}).make({
  init: () => ({ departure: TimeOfDay.make("18:45") }),
  update: {
    ConfirmedTime: ($, { time }) => $.evolve({ departure: () => time })
  },
  view: (h, model) =>
    h.div(
      TimePickerMode.literals.map((mode) =>
        TimePicker(h, {
          key: mode,
          props: { value: model.departure, initialMode: mode, hourCycle: "h23" },
          onEmit: (event) => (event._tag === "Confirmed" ? Message.ConfirmedTime({ time: event.time }) : undefined)
        })
      )
    )
})
