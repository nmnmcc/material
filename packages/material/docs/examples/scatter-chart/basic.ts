import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { ScatterChart } from "@nmnmcc/material/extended/ScatterChart"

export const Example = Html.component({ name: "ScatterChartExample", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.style({ width: "100%" }).children(
      ScatterChart(h, {
        label: "Height and weight of players",
        xLabel: "Height (cm)",
        yLabel: "Weight (kg)",
        series: [
          {
            label: "Forwards",
            data: [
              { x: 186, y: 84 },
              { x: 191, y: 90 },
              { x: 183, y: 80 },
              { x: 195, y: 96 }
            ]
          },
          {
            label: "Guards",
            data: [
              { x: 174, y: 70 },
              { x: 178, y: 75 },
              { x: 171, y: 66 },
              { x: 180, y: 77 }
            ]
          }
        ]
      })
    )
})
