import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TextField } from "@nmnmcc/material/TextField"

const Message = UiSchema.TaggedEnum({ UpdatedEmail: { email: Schema.String }, BlurredEmail: {} })

const isEmail = (text: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(text)

export const Example = Html.component({
  name: "TextFieldValidation",
  model: Schema.Struct({ email: Schema.String, touched: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ email: "ada@example", touched: true }),
  update: {
    UpdatedEmail: ($, { email }) => $.evolve({ email: () => email }),
    // Judge the value once the user leaves the field, not on every key.
    BlurredEmail: ($) => $.evolve({ touched: () => true })
  },
  view: (h, model) =>
    h.div.children(
      TextField(h, {
        key: "email",
        style: "outlined",
        label: "Email",
        type: "email",
        required: true,
        value: model.email,
        supportingText: "We send the receipt here",
        error: model.touched && !isEmail(model.email),
        errorText: "Enter an address like name@example.com",
        onUpdate: (email) => Message.UpdatedEmail({ email }),
        onBlur: Message.BlurredEmail()
      })
    )
})
