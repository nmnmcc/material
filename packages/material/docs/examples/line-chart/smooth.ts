import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { LineChart } from "@nmnmcc/material/extended/LineChart"

export const Example = Html.component({ name: "SmoothLineChart", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.style({ width: "100%" }).children(
      LineChart(h, {
        label: "Temperature by hour, in °C",
        labels: ["0h", "3h", "6h", "9h", "12h", "15h", "18h", "21h"],
        series: [{ label: "Temperature", data: [11, 9.5, 9, 13, null, 21, 17, 13] }],
        smooth: true,
        format: (value) => `${value} °C`
      })
    )
})
