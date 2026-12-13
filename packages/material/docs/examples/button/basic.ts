import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"

const Message = UiSchema.TaggedEnum({ ClickedSave: {} })

export const Example = Html.component({
  name: "ButtonExample",
  model: Schema.Struct({ saved: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ saved: 0 }),
  update: {
    ClickedSave: ($) => $.evolve({ saved: (saved) => saved + 1 })
  },
  view: (h, model) =>
    h.div(
      Button(h, { label: "Save", icon: "save", onPress: Message.ClickedSave() }),
      h.span(model.saved === 0 ? "Not saved yet" : `Saved ${model.saved} times`)
    )
})
