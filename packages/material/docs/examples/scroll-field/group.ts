import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ScrollFieldGroup, ScrollFieldMode, scrollFieldRange } from "@nmnmcc/material/ScrollField"

const Message = UiSchema.TaggedEnum({
  PickedTime: { id: Schema.String, value: Schema.String },
  RequestedMode: { mode: ScrollFieldMode }
})

export const Example = Html.component({
  name: "ScrollFieldGroupExample",
  model: Schema.Struct({ hour: Schema.String, minute: Schema.String, mode: ScrollFieldMode }),
  message: Message
}).make({
  init: () => ({ hour: "07", minute: "30", mode: "scroll" as const }),
  update: {
    PickedTime: ($, { id, value }) =>
      id === "hour" ? $.evolve({ hour: () => value }) : $.evolve({ minute: () => value }),
    RequestedMode: ($, { mode }) => $.evolve({ mode: () => mode })
  },
  view: (h, model) =>
    h.div(
      ScrollFieldGroup(h, {
        props: {
          label: "Alarm time",
          separator: ":",
          mode: model.mode,
          fields: [
            {
              id: "hour",
              label: "Hour",
              value: model.hour,
              options: scrollFieldRange(0, 23, { digits: 2 }),
              loop: true
            },
            {
              id: "minute",
              label: "Minute",
              value: model.minute,
              options: scrollFieldRange(0, 59, { digits: 2 }),
              loop: true
            }
          ]
        },
        onEmit: {
          Picked: ({ id, value }) => Message.PickedTime({ id, value }),
          Rejected: () => undefined,
          RequestedMode: ({ mode }) => Message.RequestedMode({ mode })
        }
      }),
      h.span(`Alarm at ${model.hour}:${model.minute}`)
    )
})
