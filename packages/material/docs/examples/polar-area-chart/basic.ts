import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { PolarAreaChart } from "@nmnmcc/material/extended/PolarAreaChart"

export const Example = Html.component({
  name: "PolarAreaChartExample",
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.style({ width: "100%" }).children(
      PolarAreaChart(h, {
        label: "Days of wind by direction",
        slices: [
          { label: "North", value: 11 },
          { label: "East", value: 6 },
          { label: "South", value: 9 },
          { label: "West", value: 15 },
          { label: "Calm", value: 4 }
        ]
      })
    )
})
