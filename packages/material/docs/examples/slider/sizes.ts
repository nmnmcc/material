import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Slider, SliderSize } from "@nmnmcc/material/Slider"

const Message = UiSchema.TaggedEnum({ Moved: { value: Schema.Finite } })

export const Example = Html.component({
  name: "SliderSizes",
  model: Schema.Struct({ value: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ value: 60 }),
  update: {
    Moved: ($, { value }) => $.evolve({ value: () => value })
  },
  view: (h, model) =>
    h.div.style({ display: "grid", gap: "24px", width: "100%" }).children(
      SliderSize.literals.map((size) =>
        Slider(h, {
          key: size,
          label: `Brightness (${size})`,
          size,
          icon: "light_mode",
          value: model.value,
          onMove: (value) => Message.Moved({ value })
        })
      )
    )
})
