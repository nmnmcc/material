import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TextField } from "@nmnmcc/material/TextField"

const Message = UiSchema.TaggedEnum({
  UpdatedQuery: { query: Schema.String },
  ClickedClear: {},
  UpdatedPassword: { password: Schema.String },
  ToggledReveal: {}
})

export const Example = Html.component({
  name: "TextFieldIcons",
  model: Schema.Struct({ query: Schema.String, password: Schema.String, revealed: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ query: "Coffee", password: "", revealed: false }),
  update: {
    UpdatedQuery: ($, { query }) => $.evolve({ query: () => query }),
    ClickedClear: ($) => $.evolve({ query: () => "" }),
    UpdatedPassword: ($, { password }) => $.evolve({ password: () => password }),
    ToggledReveal: ($) => $.evolve({ revealed: (revealed) => !revealed })
  },
  view: (h, model) =>
    h.div(
      TextField(h, {
        key: "query",
        label: "Search places",
        leading: "search",
        trailing: model.query === "" ? undefined : { icon: "close", label: "Clear", onPress: Message.ClickedClear() },
        value: model.query,
        onUpdate: (query) => Message.UpdatedQuery({ query })
      }),
      TextField(h, {
        key: "password",
        style: "outlined",
        label: "Password",
        type: model.revealed ? "text" : "password",
        autocomplete: "current-password",
        trailing: {
          icon: "visibility",
          label: "Show password",
          pressed: model.revealed,
          onPress: Message.ToggledReveal()
        },
        value: model.password,
        onUpdate: (password) => Message.UpdatedPassword({ password })
      })
    )
})
