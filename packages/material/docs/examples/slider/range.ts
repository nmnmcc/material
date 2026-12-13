import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { CenteredSlider, RangeSlider } from "@nmnmcc/material/Slider"

const Price = Schema.Tuple([Schema.Finite, Schema.Finite])

const Message = UiSchema.TaggedEnum({
  MovedPrice: { price: Price },
  MovedBalance: { balance: Schema.Finite }
})

export const Example = Html.component({
  name: "SliderRange",
  model: Schema.Struct({ price: Price, balance: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ price: [20, 80] as const, balance: 0 }),
  update: {
    MovedPrice: ($, { price }) => $.evolve({ price: () => price }),
    MovedBalance: ($, { balance }) => $.evolve({ balance: () => balance })
  },
  view: (h, model) =>
    h.div.style({ display: "grid", gap: "24px", width: "100%" }).children(
      RangeSlider(h, {
        key: "price",
        label: "Price",
        handleLabels: ["Lowest price", "Highest price"],
        valueIndicator: true,
        valueText: (value) => `$${value}`,
        minStepsBetweenValues: 10,
        value: model.price,
        onMove: (price) => Message.MovedPrice({ price })
      }),
      CenteredSlider(h, {
        key: "balance",
        label: "Balance",
        min: -50,
        max: 50,
        value: model.balance,
        onMove: (balance) => Message.MovedBalance({ balance })
      })
    )
})
