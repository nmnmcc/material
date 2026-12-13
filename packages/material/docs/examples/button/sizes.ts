import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button, ButtonSize } from "@nmnmcc/material/Button"

export const Example = Html.component({
  name: "ButtonSizes",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      ButtonSize.literals.map((size) => Button(h, { label: "Edit", icon: "edit", size }).key(size)),
      Button(h, { label: "Square", shape: "square", color: "tonal" }).key("square")
    )
})
