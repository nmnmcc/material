import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Checkbox } from "@nmnmcc/material/Checkbox"

const Message = UiSchema.TaggedEnum({ ToggledTerms: { checked: Schema.Boolean } })

export const Example = Html.component({
  name: "CheckboxExample",
  model: Schema.Struct({ accepted: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ accepted: false }),
  update: {
    ToggledTerms: ($, { checked }) => $.evolve({ accepted: () => checked })
  },
  view: (h, model) =>
    h.div(
      Checkbox(h, {
        label: "I accept the terms",
        checked: model.accepted,
        onToggle: (checked) => Message.ToggledTerms({ checked })
      }),
      h.span(model.accepted ? "Accepted" : "Not accepted")
    )
})
