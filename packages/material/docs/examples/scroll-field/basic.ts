import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ScrollField, scrollFieldRange } from "@nmnmcc/material/ScrollField"

const Message = UiSchema.TaggedEnum({ PickedServings: { value: Schema.String } })

export const Example = Html.component({
  name: "ScrollFieldExample",
  model: Schema.Struct({ servings: Schema.String }),
  message: Message
}).make({
  init: () => ({ servings: "4" }),
  update: {
    PickedServings: ($, { value }) => $.evolve({ servings: () => value })
  },
  view: (h, model) =>
    h.div(
      ScrollField(h, {
        key: "servings",
        props: { label: "Servings", showLabel: true, value: model.servings, options: scrollFieldRange(1, 12) },
        onEmit: {
          Picked: ({ value }) => Message.PickedServings({ value }),
          Rejected: () => undefined,
          Focused: () => undefined
        }
      }),
      h.span(`Recipe for ${model.servings}`)
    )
})
