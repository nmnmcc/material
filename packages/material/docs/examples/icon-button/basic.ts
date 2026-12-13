import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { IconButton } from "@nmnmcc/material/IconButton"

const Message = UiSchema.TaggedEnum({ ClickedRemove: {}, ClickedAdd: {} })

export const Example = Html.component({
  name: "IconButtonExample",
  model: Schema.Struct({ quantity: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ quantity: 1 }),
  update: {
    ClickedRemove: ($) => $.evolve({ quantity: (quantity) => Math.max(0, quantity - 1) }),
    ClickedAdd: ($) => $.evolve({ quantity: (quantity) => quantity + 1 })
  },
  view: (h, model) =>
    h.div(
      IconButton(h, {
        icon: "remove",
        ariaLabel: "Remove one",
        color: "outlined",
        disabled: model.quantity === 0,
        onPress: Message.ClickedRemove()
      }),
      h.span(`${model.quantity} in cart`),
      IconButton(h, { icon: "add", ariaLabel: "Add one", color: "outlined", onPress: Message.ClickedAdd() })
    )
})
