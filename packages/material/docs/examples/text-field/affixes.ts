import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TextField } from "@nmnmcc/material/TextField"

const Message = UiSchema.TaggedEnum({
  UpdatedPrice: { price: Schema.String },
  UpdatedHandle: { handle: Schema.String }
})

export const Example = Html.component({
  name: "TextFieldAffixes",
  model: Schema.Struct({ price: Schema.String, handle: Schema.String }),
  message: Message
}).make({
  init: () => ({ price: "12.50", handle: "ada" }),
  update: {
    UpdatedPrice: ($, { price }) => $.evolve({ price: () => price }),
    UpdatedHandle: ($, { handle }) => $.evolve({ handle: () => handle })
  },
  view: (h, model) =>
    h.div(
      TextField(h, {
        key: "price",
        label: "Price",
        inputMode: "decimal",
        prefix: "€",
        prefixLabel: "euros",
        value: model.price,
        onUpdate: (price) => Message.UpdatedPrice({ price })
      }),
      TextField(h, {
        key: "handle",
        style: "outlined",
        label: "Username",
        suffix: "@social.example",
        maxLength: 20,
        supportingText: "Letters and digits",
        value: model.handle,
        onUpdate: (handle) => Message.UpdatedHandle({ handle })
      })
    )
})
