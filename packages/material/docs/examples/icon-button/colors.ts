import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { IconButton, IconButtonColor } from "@nmnmcc/material/IconButton"

export const Example = Html.component({
  name: "IconButtonColors",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      IconButtonColor.literals.map((color) =>
        IconButton(h, { icon: "settings", ariaLabel: `Settings (${color})`, color }).key(color)
      )
    )
})
