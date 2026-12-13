import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleIconButton } from "@nmnmcc/material/IconButton"

const Message = UiSchema.TaggedEnum({
  ToggledFavorite: { selected: Schema.Boolean },
  ToggledMute: { selected: Schema.Boolean }
})

export const Example = Html.component({
  name: "ToggleIconButtonExample",
  model: Schema.Struct({ favorite: Schema.Boolean, muted: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ favorite: true, muted: false }),
  update: {
    ToggledFavorite: ($, { selected }) => $.evolve({ favorite: () => selected }),
    ToggledMute: ($, { selected }) => $.evolve({ muted: () => selected })
  },
  view: (h, model) =>
    h.div(
      ToggleIconButton(h, {
        icon: "favorite",
        ariaLabel: "Favorite",
        color: "tonal",
        selected: model.favorite,
        onToggle: (selected) => Message.ToggledFavorite({ selected })
      }),
      ToggleIconButton(h, {
        icon: "volume_up",
        selectedIcon: "volume_off",
        ariaLabel: "Mute",
        color: "outlined",
        selected: model.muted,
        onToggle: (selected) => Message.ToggledMute({ selected })
      })
    )
})
