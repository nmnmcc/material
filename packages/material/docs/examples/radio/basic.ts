import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup } from "@nmnmcc/material/Radio"

const Message = UiSchema.TaggedEnum({ PickedSize: { size: Schema.String } })

export const Example = Html.component({
  name: "RadioExample",
  model: Schema.Struct({ size: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ size: null }),
  update: {
    PickedSize: ($, { size }) => $.evolve({ size: () => size })
  },
  view: (h, model) =>
    h.div(
      RadioGroup(h, {
        label: "Size",
        value: model.size,
        items: [
          { value: "small", label: "Small" },
          { value: "medium", label: "Medium" },
          { value: "large", label: "Large" }
        ],
        onPick: (size) => Message.PickedSize({ size })
      }),
      h.span(model.size === null ? "No size picked" : `Size: ${model.size}`)
    )
})
