import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { AreaChart } from "@nmnmcc/material/extended/AreaChart"

export const Example = Html.component({ name: "StackedAreaChart", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.style({ width: "100%" }).children(
      AreaChart(h, {
        label: "Storage used by kind, in GB",
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        series: [
          { label: "Photos", data: [12, 14, 15, 19, 22, 24] },
          { label: "Videos", data: [8, 8, 11, 12, 16, 21] },
          { label: "Documents", data: [3, 4, 4, 5, 5, 6] }
        ],
        stacked: true,
        smooth: true,
        format: (value) => `${value} GB`
      })
    )
})
