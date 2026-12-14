import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { BarChart } from "@nmnmcc/material/extended/BarChart"

export const Example = Html.component({ name: "BarChartExample", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.style({ width: "100%" }).children(
      BarChart(h, {
        label: "Sales by quarter, in thousands of dollars",
        labels: ["Q1", "Q2", "Q3", "Q4"],
        series: [
          { label: "2025", data: [18, 24, 21, 30] },
          { label: "2026", data: [22, 27, 26, 35] }
        ],
        format: (value) => `$${value}K`
      })
    )
})
