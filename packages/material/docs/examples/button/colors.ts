import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button, ButtonColor } from "@nmnmcc/material/Button"

export const Example = Html.component({
  name: "ButtonColors",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) => h.div(ButtonColor.literals.map((color) => Button(h, { label: color, color }).key(color)))
})
