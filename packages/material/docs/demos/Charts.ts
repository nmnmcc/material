import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { AreaChart } from "@nmnmcc/material/extended/AreaChart"
import { BarChart } from "@nmnmcc/material/extended/BarChart"
import { BubbleChart } from "@nmnmcc/material/extended/BubbleChart"
import { LineChart } from "@nmnmcc/material/extended/LineChart"
import { DoughnutChart, PieChart } from "@nmnmcc/material/extended/PieChart"
import { PolarAreaChart } from "@nmnmcc/material/extended/PolarAreaChart"
import { RadarChart } from "@nmnmcc/material/extended/RadarChart"
import { ScatterChart } from "@nmnmcc/material/extended/ScatterChart"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"]

/** Two sets of data the page swaps between, so every mark has somewhere to move. */
const data = [
  {
    web: [420, 510, 480, 620, 700, 760, 720, 810],
    app: [210, 260, 300, 340, 380, 450, 520, 560],
    mail: [120, 140, 90, 160, 150, 170, 210, 190],
    quarters: [
      [18, 24, 21, 30],
      [22, 27, 26, 35],
      [9, 12, -4, 15]
    ],
    points: [
      [172, 68],
      [181, 79],
      [190, 88],
      [168, 61],
      [176, 74],
      [185, 83]
    ],
    bubbles: [
      [4, 12, 80],
      [9, 7, 35],
      [2, 18, 55],
      [6, 4, 20]
    ],
    slices: [30, 55, 15, 22],
    skills: [
      [8, 6, 7, 9, 5],
      [6, 9, 5, 6, 8]
    ]
  },
  {
    web: [380, 560, 610, 540, 690, 820, 760, 870],
    app: [260, 240, 330, 410, 360, 480, 560, 640],
    mail: [150, 110, 140, 120, 180, 160, 190, 240],
    quarters: [
      [20, 19, 28, 26],
      [25, 31, 22, 38],
      [12, -6, 10, 18]
    ],
    points: [
      [170, 72],
      [184, 76],
      [188, 92],
      [165, 58],
      [179, 81],
      [192, 86]
    ],
    bubbles: [
      [5, 10, 40],
      [8, 9, 70],
      [3, 15, 30],
      [7, 6, 50]
    ],
    slices: [40, 35, 25, 10],
    skills: [
      [6, 8, 9, 7, 6],
      [9, 7, 6, 8, 7]
    ]
  }
] as const

const Message = UiSchema.TaggedEnum({ ClickedSwap: {} })

const frame = { width: "100%", maxWidth: "560px", minWidth: "0" } as const

export const ChartsDemo = Html.component({
  name: "ChartsDemo",
  model: Schema.Struct({ set: Schema.Int }),
  message: Message
}).make({
  init: () => ({ set: 0 }),
  update: { ClickedSwap: ($) => $.evolve({ set: (set) => (set + 1) % data.length }) },
  view: (h, model) => {
    const d = data[model.set]!
    const box = (name: string) => h.div.attr("data-demo", name).style(frame)
    return DemoPage(h, { title: "Charts" }).children(
      h.div
        .style({ marginBlockEnd: "24px" })
        .children(Button(h, { label: "Swap data", icon: "shuffle", color: "tonal", onPress: Message.ClickedSwap() })),
      DemoSection(h, {
        title: "Line",
        children: [
          box("line").children(
            LineChart(h, {
              key: "line",
              label: "Visitors by month",
              title: "Visitors",
              labels: months,
              series: [
                { label: "Web", data: d.web },
                { label: "App", data: d.app },
                { label: "Mail", data: d.mail }
              ],
              locale: "en-US"
            })
          ),
          box("line-smooth").children(
            LineChart(h, {
              key: "line-smooth",
              label: "App visitors by month",
              title: "Smooth, with a gap",
              labels: months,
              series: [{ label: "App", data: d.app.map((v, i) => (i === 4 ? null : v)) }],
              smooth: true,
              locale: "en-US"
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Area",
        children: [
          box("area").children(
            AreaChart(h, {
              key: "area",
              label: "Visitors by month",
              title: "Overlapping",
              labels: months,
              series: [
                { label: "Web", data: d.web },
                { label: "App", data: d.app }
              ],
              smooth: true,
              locale: "en-US"
            })
          ),
          box("area-stacked").children(
            AreaChart(h, {
              key: "area-stacked",
              label: "Visitors by month, stacked",
              title: "Stacked",
              labels: months,
              series: [
                { label: "Web", data: d.web },
                { label: "App", data: d.app },
                { label: "Mail", data: d.mail }
              ],
              stacked: true,
              locale: "en-US"
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Bar",
        children: [
          box("bar").children(
            BarChart(h, {
              key: "bar",
              label: "Sales by quarter",
              title: "Grouped",
              labels: ["Q1", "Q2", "Q3", "Q4"],
              series: [
                { label: "2025", data: d.quarters[0] },
                { label: "2026", data: d.quarters[1] },
                { label: "Margin", data: d.quarters[2] }
              ],
              locale: "en-US"
            })
          ),
          box("bar-stacked").children(
            BarChart(h, {
              key: "bar-stacked",
              label: "Visitors by month, stacked",
              title: "Stacked",
              labels: months,
              series: [
                { label: "Web", data: d.web },
                { label: "App", data: d.app },
                { label: "Mail", data: d.mail }
              ],
              stacked: true,
              locale: "en-US"
            })
          ),
          box("bar-horizontal").children(
            BarChart(h, {
              key: "bar-horizontal",
              label: "Sales by quarter",
              title: "Horizontal",
              labels: ["Q1", "Q2", "Q3", "Q4"],
              series: [{ label: "2026", data: d.quarters[1] }],
              horizontal: true,
              height: 200,
              locale: "en-US"
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Scatter and bubble",
        children: [
          box("scatter").children(
            ScatterChart(h, {
              key: "scatter",
              label: "Height and weight",
              title: "Scatter",
              xLabel: "Height (cm)",
              yLabel: "Weight (kg)",
              series: [
                { label: "Forwards", data: d.points.slice(0, 3).map(([x, y]) => ({ x, y })) },
                { label: "Guards", data: d.points.slice(3).map(([x, y]) => ({ x, y })) }
              ],
              locale: "en-US"
            })
          ),
          box("bubble").children(
            BubbleChart(h, {
              key: "bubble",
              label: "Markets by growth and margin",
              title: "Bubble",
              xLabel: "Growth (%)",
              yLabel: "Margin (%)",
              sizeLabel: "Revenue",
              series: [{ label: "Regions", data: d.bubbles.map(([x, y, size]) => ({ x, y, size })) }],
              locale: "en-US"
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Pie, doughnut and polar area",
        children: [
          box("pie").children(
            PieChart(h, {
              key: "pie",
              label: "Budget by team",
              title: "Pie",
              slices: ["Design", "Engineering", "Research", "Support"].map((label, i) => ({
                label,
                value: d.slices[i]!
              })),
              locale: "en-US"
            })
          ),
          box("doughnut").children(
            DoughnutChart(h, {
              key: "doughnut",
              label: "Budget by team",
              title: "Doughnut",
              slices: ["Design", "Engineering", "Research", "Support"].map((label, i) => ({
                label,
                value: d.slices[i]!
              })),
              center: (total) => ({ value: `${total}K`, label: "Total" }),
              locale: "en-US"
            })
          ),
          box("polar-area").children(
            PolarAreaChart(h, {
              key: "polar-area",
              label: "Days of wind by direction",
              title: "Polar area",
              slices: ["North", "East", "South", "West"].map((label, i) => ({ label, value: d.slices[i]! })),
              locale: "en-US"
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Radar",
        children: [
          box("radar").children(
            RadarChart(h, {
              key: "radar",
              label: "Skills",
              title: "Radar",
              labels: ["Speed", "Power", "Range", "Control", "Stamina"],
              series: [
                { label: "Ana", data: d.skills[0] },
                { label: "Ben", data: d.skills[1] }
              ],
              max: 10,
              locale: "en-US"
            })
          )
        ]
      })
    )
  }
})
