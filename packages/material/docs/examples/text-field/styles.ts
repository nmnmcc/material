import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TextField, TextFieldStyle } from "@nmnmcc/material/TextField"

const Message = UiSchema.TaggedEnum({ UpdatedCity: { city: Schema.String } })

export const Example = Html.component({
  name: "TextFieldStyles",
  model: Schema.Struct({ city: Schema.String }),
  message: Message
}).make({
  init: () => ({ city: "Lisbon" }),
  update: {
    UpdatedCity: ($, { city }) => $.evolve({ city: () => city })
  },
  view: (h, model) =>
    h.div(
      TextFieldStyle.literals.map((style) =>
        TextField(h, {
          key: style,
          style,
          label: "City",
          supportingText: style,
          value: model.city,
          onUpdate: (city) => Message.UpdatedCity({ city })
        })
      )
    )
})
