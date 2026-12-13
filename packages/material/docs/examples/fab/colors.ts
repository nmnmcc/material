import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Fab, FabColor } from "@nmnmcc/material/Fab"

export const Example = Html.component({
  name: "FabColors",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      FabColor.literals
        .filter((color) => color !== "surface")
        .map((color) => Fab(h, { icon: "add", ariaLabel: `Create (${color})`, color }).key(color))
    )
})
