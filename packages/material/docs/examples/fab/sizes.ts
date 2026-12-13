import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Fab } from "@nmnmcc/material/Fab"

const sizes = ["default", "medium", "large"] as const

export const Example = Html.component({
  name: "FabSizes",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(sizes.map((size) => Fab(h, { icon: "navigation", ariaLabel: `Navigate (${size})`, size }).key(size)))
})
