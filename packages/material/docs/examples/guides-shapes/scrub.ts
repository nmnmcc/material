import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { MorphedShape } from "@nmnmcc/material/Shapes"
import { Slider } from "@nmnmcc/material/Slider"

const Message = UiSchema.TaggedEnum({ MovedProgress: { progress: Schema.Finite } })

export const Example = Html.component({
  name: "ShapeScrub",
  model: Schema.Struct({ progress: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ progress: 0.3 }),
  update: { MovedProgress: ($, { progress }) => $.evolve({ progress: () => progress }) },
  view: (h, model) =>
    h.div(
      MorphedShape(h, { from: "square", to: "flower", progress: model.progress, size: 96 }),
      h.div.style({ display: "grid", width: "240px" }).children(
        Slider(h, {
          key: "progress",
          label: "Morph progress",
          min: 0,
          max: 1,
          step: 0.01,
          value: model.progress,
          onMove: (progress) => Message.MovedProgress({ progress })
        })
      )
    )
})
