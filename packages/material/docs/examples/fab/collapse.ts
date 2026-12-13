import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { ExtendedFab } from "@nmnmcc/material/Fab"

const Message = UiSchema.TaggedEnum({ ClickedToggle: {} })

export const Example = Html.component({
  name: "ExtendedFabCollapse",
  model: Schema.Struct({ expanded: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ expanded: true }),
  update: {
    ClickedToggle: ($) => $.evolve({ expanded: (expanded) => !expanded })
  },
  view: (h, model) =>
    h.div(
      ExtendedFab(h, { label: "New event", icon: "add", expanded: model.expanded }),
      Button(h, {
        label: model.expanded ? "Collapse" : "Expand",
        color: "text",
        onPress: Message.ClickedToggle()
      })
    )
})
