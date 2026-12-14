import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { DoughnutChart, PieChart } from "@nmnmcc/material/extended/PieChart"

const slices = [
  { label: "Design", value: 30 },
  { label: "Engineering", value: 55 },
  { label: "Research", value: 15 }
]

export const Example = Html.component({ name: "PieChartExample", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.style({ width: "100%", flexWrap: "wrap" }).children(
      h.div.style({ flex: "1 1 240px" }).children(PieChart(h, { key: "pie", label: "Budget by team", slices })),
      h.div.style({ flex: "1 1 240px" }).children(
        DoughnutChart(h, {
          key: "doughnut",
          label: "Budget by team",
          slices,
          center: (total) => ({ value: `$${total}K`, label: "Total" }),
          format: (value) => `$${value}K`
        })
      )
    )
})
