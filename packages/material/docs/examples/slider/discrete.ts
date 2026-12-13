import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Slider } from "@nmnmcc/material/Slider"

const Message = UiSchema.TaggedEnum({ MovedRating: { rating: Schema.Finite } })

export const Example = Html.component({
  name: "SliderDiscrete",
  model: Schema.Struct({ rating: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ rating: 3 }),
  update: {
    MovedRating: ($, { rating }) => $.evolve({ rating: () => rating })
  },
  view: (h, model) =>
    Slider(h, {
      key: "rating",
      label: "Rating",
      min: 1,
      max: 5,
      stops: true,
      valueIndicator: true,
      valueText: (value) => `${value} stars`,
      value: model.rating,
      onMove: (rating) => Message.MovedRating({ rating })
    })
})
