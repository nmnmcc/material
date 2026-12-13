import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { FilterChip } from "@nmnmcc/material/Chip"

const Message = UiSchema.TaggedEnum({ ToggledVegetarian: { selected: Schema.Boolean } })

export const Example = Html.component({
  name: "ChipExample",
  model: Schema.Struct({ vegetarian: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ vegetarian: false }),
  update: {
    ToggledVegetarian: ($, { selected }) => $.evolve({ vegetarian: () => selected })
  },
  view: (h, model) =>
    h.div(
      FilterChip(h, {
        label: "Vegetarian",
        selected: model.vegetarian,
        onToggle: (selected) => Message.ToggledVegetarian({ selected })
      }),
      h.span(model.vegetarian ? "Showing vegetarian dishes" : "Showing all dishes")
    )
})
