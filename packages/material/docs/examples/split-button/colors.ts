import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SplitButton, SplitButtonColor } from "@nmnmcc/material/SplitButton"

const Message = UiSchema.TaggedEnum({
  ToggledMenu: { color: Schema.String, open: Schema.Boolean },
  PickedItem: { value: Schema.String }
})

export const Example = Html.component({
  name: "SplitButtonColors",
  model: Schema.Struct({ open: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: "" }),
  update: {
    ToggledMenu: ($, { color, open }) => $.evolve({ open: () => (open ? color : "") }),
    PickedItem: ($) => $.evolve({ open: () => "" })
  },
  view: (h, model) =>
    h.div(
      SplitButtonColor.literals.map((color) =>
        SplitButton(h, {
          key: color,
          label: color,
          color,
          menuLabel: `More ${color} options`,
          open: model.open === color,
          onOpenChange: (open) => Message.ToggledMenu({ color, open }),
          items: [{ value: "duplicate", label: "Duplicate" }],
          onPick: (value) => Message.PickedItem({ value })
        }).key(color)
      )
    )
})
