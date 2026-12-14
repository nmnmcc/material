import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { BubbleChart } from "@nmnmcc/material/extended/BubbleChart"

export const Example = Html.component({ name: "BubbleChartExample", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.style({ width: "100%" }).children(
      BubbleChart(h, {
        label: "Markets by growth, margin and revenue",
        xLabel: "Growth (%)",
        yLabel: "Margin (%)",
        sizeLabel: "Revenue ($M)",
        series: [
          {
            label: "Regions",
            data: [
              { x: 4, y: 12, size: 80 },
              { x: 9, y: 7, size: 35 },
              { x: 2, y: 18, size: 55 },
              { x: 6, y: 4, size: 20 },
              { x: 11, y: 14, size: 12 }
            ]
          }
        ]
      })
    )
})
