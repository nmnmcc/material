import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TextField } from "@nmnmcc/material/TextField"

const Message = UiSchema.TaggedEnum({ UpdatedName: { name: Schema.String } })

export const Example = Html.component({
  name: "TextFieldExample",
  model: Schema.Struct({ name: Schema.String }),
  message: Message
}).make({
  init: () => ({ name: "" }),
  update: {
    UpdatedName: ($, { name }) => $.evolve({ name: () => name })
  },
  view: (h, model) =>
    h.div(
      TextField(h, {
        key: "name",
        label: "Name",
        value: model.name,
        onUpdate: (name) => Message.UpdatedName({ name })
      }),
      h.span(model.name === "" ? "Hello!" : `Hello, ${model.name}!`)
    )
})
