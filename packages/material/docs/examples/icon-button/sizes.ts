import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { IconButton, IconButtonSize, IconButtonWidth } from "@nmnmcc/material/IconButton"

export const Example = Html.component({
  name: "IconButtonSizes",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      IconButtonSize.literals.map((size) =>
        IconButton(h, { icon: "mic", ariaLabel: `Record (${size})`, color: "filled", size }).key(size)
      ),
      IconButtonWidth.literals.map((width) =>
        IconButton(h, { icon: "mic", ariaLabel: `Record (${width})`, color: "tonal", size: "medium", width }).key(width)
      ),
      IconButton(h, { icon: "mic", ariaLabel: "Record (square)", color: "tonal", shape: "square" }).key("square")
    )
})
