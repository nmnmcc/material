import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Slider } from "@nmnmcc/material/Slider"

const Message = UiSchema.TaggedEnum({ MovedVolume: { volume: Schema.Finite } })

export const Example = Html.component({
  name: "SliderExample",
  model: Schema.Struct({ volume: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ volume: 40 }),
  update: {
    MovedVolume: ($, { volume }) => $.evolve({ volume: () => volume })
  },
  view: (h, model) =>
    h.div.style({ display: "grid", gap: "24px", width: "100%" }).children(
      Slider(h, {
        key: "volume",
        label: "Volume",
        value: model.volume,
        onMove: (volume) => Message.MovedVolume({ volume })
      }),
      h.span(`Volume: ${model.volume}`)
    )
})
