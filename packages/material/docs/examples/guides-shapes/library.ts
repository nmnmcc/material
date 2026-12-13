import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Shape, shapeNames } from "@nmnmcc/material/Shapes"

export const Example = Html.component({
  name: "ShapeLibrary",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) => h.div(shapeNames.map((shape) => Shape(h, { shape, size: 40, label: shape }).key(shape)))
})
