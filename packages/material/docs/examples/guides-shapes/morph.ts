import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { MorphingShape, type ShapeName } from "@nmnmcc/material/Shapes"

const cycle: ReadonlyArray<ShapeName> = ["circle", "cookie9Sided", "sunny", "clover4Leaf", "heart"]

const Message = UiSchema.TaggedEnum({ ClickedNext: {} })

export const Example = Html.component({
  name: "ShapeMorph",
  model: Schema.Struct({ index: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ index: 0 }),
  update: { ClickedNext: ($) => $.evolve({ index: (index) => (index + 1) % cycle.length }) },
  view: (h, model) =>
    h.div(
      MorphingShape(h, { shape: cycle[model.index] ?? "circle", size: 96 }),
      Button(h, { label: "Next shape", color: "tonal", onPress: Message.ClickedNext() })
    )
})
