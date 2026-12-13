import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleButton } from "@nmnmcc/material/Button"

const Message = UiSchema.TaggedEnum({ ToggledFavorite: { selected: Schema.Boolean } })

export const Example = Html.component({
  name: "ToggleButtonExample",
  model: Schema.Struct({ favorite: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ favorite: false }),
  update: {
    ToggledFavorite: ($, { selected }) => $.evolve({ favorite: () => selected })
  },
  view: (h, model) =>
    h.div(
      ToggleButton(h, {
        label: model.favorite ? "Saved" : "Save",
        icon: "favorite",
        color: "tonal",
        selected: model.favorite,
        onToggle: (selected) => Message.ToggledFavorite({ selected })
      })
    )
})
