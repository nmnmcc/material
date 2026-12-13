import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SegmentedButton } from "@nmnmcc/material/SegmentedButton"

const Message = UiSchema.TaggedEnum({ PickedUnit: { unit: Schema.String } })

export const Example = Html.component({
  name: "SegmentedButtonExample",
  model: Schema.Struct({ unit: Schema.String }),
  message: Message
}).make({
  init: () => ({ unit: "celsius" }),
  update: {
    PickedUnit: ($, { unit }) => $.evolve({ unit: () => unit })
  },
  view: (h, model) =>
    h.div(
      SegmentedButton(h, {
        ariaLabel: "Temperature unit",
        required: true,
        segments: [
          { value: "celsius", label: "Celsius" },
          { value: "fahrenheit", label: "Fahrenheit" },
          { value: "kelvin", label: "Kelvin" }
        ],
        value: [model.unit],
        onChange: ([unit]) => Message.PickedUnit({ unit: unit ?? model.unit })
      })
    )
})
