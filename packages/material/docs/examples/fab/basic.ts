import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Fab } from "@nmnmcc/material/Fab"

const Message = UiSchema.TaggedEnum({ ClickedCompose: {} })

export const Example = Html.component({
  name: "FabExample",
  model: Schema.Struct({ drafts: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ drafts: 0 }),
  update: {
    ClickedCompose: ($) => $.evolve({ drafts: (drafts) => drafts + 1 })
  },
  view: (h, model) =>
    h.div(
      Fab(h, { icon: "edit", ariaLabel: "Compose", onPress: Message.ClickedCompose() }),
      h.span(model.drafts === 0 ? "No drafts" : `${model.drafts} drafts`)
    )
})
