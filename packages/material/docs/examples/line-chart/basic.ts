import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { LineChart } from "@nmnmcc/material/extended/LineChart"

const Message = UiSchema.TaggedEnum({ ClickedNextWeek: {} })

const visits = (week: number, base: number) =>
  Array.from({ length: 7 }, (_, day) => Math.round(base + 60 * Math.sin((day + week * 3) / 1.7) + day * 12))

export const Example = Html.component({
  name: "LineChartExample",
  model: Schema.Struct({ week: Schema.Int }),
  message: Message
}).make({
  init: () => ({ week: 0 }),
  update: { ClickedNextWeek: ($) => $.evolve({ week: (week) => week + 1 }) },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", gap: "12px", width: "100%" }).children(
      LineChart(h, {
        label: `Visitors in week ${model.week + 1}`,
        title: `Week ${model.week + 1}`,
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        series: [
          { label: "Web", data: visits(model.week, 420) },
          { label: "App", data: visits(model.week + 2, 260) }
        ]
      }),
      h.div(
        Button(h, { label: "Next week", icon: "arrow_forward", color: "tonal", onPress: Message.ClickedNextWeek() })
      )
    )
})
