import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SegmentedButton } from "@nmnmcc/material/SegmentedButton"
import { BarChart } from "@nmnmcc/material/extended/BarChart"

const Message = UiSchema.TaggedEnum({ PickedLayout: { layout: Schema.String } })

export const Example = Html.component({
  name: "StackedBarChart",
  model: Schema.Struct({ layout: Schema.String }),
  message: Message
}).make({
  init: () => ({ layout: "stacked" }),
  update: { PickedLayout: ($, { layout }) => $.evolve({ layout }) },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", gap: "12px", width: "100%" }).children(
      SegmentedButton(h, {
        ariaLabel: "Layout",
        value: [model.layout],
        required: true,
        segments: [
          { value: "grouped", label: "Grouped" },
          { value: "stacked", label: "Stacked" },
          { value: "horizontal", label: "Horizontal" }
        ],
        onChange: (value) => Message.PickedLayout({ layout: value[0] ?? "stacked" })
      }),
      BarChart(h, {
        key: model.layout === "horizontal" ? "horizontal" : "vertical",
        label: "Tickets by channel",
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
        series: [
          { label: "Email", data: [32, 41, 38, 45, 29] },
          { label: "Chat", data: [21, 25, 30, 22, 34] },
          { label: "Phone", data: [9, 12, 8, 14, 11] }
        ],
        stacked: model.layout !== "grouped",
        horizontal: model.layout === "horizontal"
      })
    )
})
