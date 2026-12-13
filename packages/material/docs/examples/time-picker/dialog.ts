import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TimeOfDay } from "effect/ui/kit"
import { Button } from "@nmnmcc/material/Button"
import { TimePickerDialog } from "@nmnmcc/material/TimePicker"

const Message = UiSchema.TaggedEnum({
  ClickedEdit: {},
  ConfirmedTime: { time: TimeOfDay },
  ClosedPicker: {}
})

export const Example = Html.component({
  name: "TimePickerDialogExample",
  model: Schema.Struct({ alarm: TimeOfDay, open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ alarm: TimeOfDay.make("07:30"), open: false }),
  update: {
    ClickedEdit: ($) => $.evolve({ open: () => true }),
    ConfirmedTime: ($, { time }) => $.set({ alarm: time, open: false }),
    ClosedPicker: ($) => $.evolve({ open: () => false })
  },
  view: (h, model) =>
    h.div(
      Button(h, { label: `Alarm at ${model.alarm}`, icon: "alarm", color: "tonal", onPress: Message.ClickedEdit() }),
      TimePickerDialog(h, {
        props: { open: model.open, value: model.alarm },
        onEmit: {
          Confirmed: ({ time }) => Message.ConfirmedTime({ time }),
          RequestedClose: () => Message.ClosedPicker()
        }
      })
    )
})
