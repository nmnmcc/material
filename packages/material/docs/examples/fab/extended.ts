import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ExtendedFab, ExtendedFabSize } from "@nmnmcc/material/Fab"

export const Example = Html.component({
  name: "ExtendedFabSizes",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      ExtendedFabSize.literals.map((size) =>
        ExtendedFab(h, { label: "Compose", icon: "edit", size, color: "tertiaryContainer" }).key(size)
      ),
      ExtendedFab(h, { label: "Reply all" }).key("no-icon")
    )
})
