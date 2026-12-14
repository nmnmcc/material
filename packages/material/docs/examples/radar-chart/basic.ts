import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { RadarChart } from "@nmnmcc/material/extended/RadarChart"

export const Example = Html.component({ name: "RadarChartExample", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.style({ width: "100%" }).children(
      RadarChart(h, {
        label: "Skills of two players, out of 10",
        labels: ["Speed", "Power", "Range", "Control", "Stamina"],
        series: [
          { label: "Ana", data: [8, 6, 7, 9, 5] },
          { label: "Ben", data: [6, 9, 5, 6, 8] }
        ],
        max: 10
      })
    )
})
