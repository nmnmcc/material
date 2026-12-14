// Charts as a user meets them: all eight types, the named plot, the data
// table, keys, pointer & touch, the legend, controlled hiding, and the status
// region. Behaviour from spec/extended/charts/accessibility.md.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { AreaChart } from "../../src/extended/components/AreaChart/AreaChart.ts"
import { BarChart } from "../../src/extended/components/BarChart/BarChart.ts"
import { BubbleChart } from "../../src/extended/components/BubbleChart/BubbleChart.ts"
import { LineChart } from "../../src/extended/components/LineChart/LineChart.ts"
import { DoughnutChart, PieChart } from "../../src/extended/components/PieChart/PieChart.ts"
import { PolarAreaChart } from "../../src/extended/components/PolarAreaChart/PolarAreaChart.ts"
import { RadarChart } from "../../src/extended/components/RadarChart/RadarChart.ts"
import { ScatterChart } from "../../src/extended/components/ScatterChart/ScatterChart.ts"

const DemoMessage = UiSchema.TaggedEnum({
  ToggledControlled: { hidden: Schema.Array(Schema.Int) }
})

const Demo = Html.component({
  name: "Demo",
  model: Schema.Struct({ hidden: Schema.Array(Schema.Int) }),
  message: DemoMessage
}).make({
  init: () => ({ hidden: [] }),
  update: { ToggledControlled: ($, { hidden }) => $.evolve({ hidden }) },
  view: (h, model) =>
    h.div(
      LineChart(h, {
        key: "line",
        label: "Visitors",
        labels: ["Jan", "Feb", "Mar"],
        series: [
          { label: "Web", data: [420, 510, 480] },
          { label: "App", data: [210, null, 300] }
        ],
        locale: "en-US"
      }),
      AreaChart(h, {
        key: "area",
        label: "Storage",
        labels: ["Mon", "Tue"],
        series: [
          { label: "Photos", data: [10, 12] },
          { label: "Videos", data: [0, 8] }
        ],
        stacked: true,
        locale: "en-US"
      }),
      BarChart(h, {
        key: "bar",
        label: "Sales",
        labels: ["Q1", "Q2"],
        series: [{ label: "2026", data: [22, 27] }],
        format: (value) => `$${value}K`,
        locale: "en-US"
      }),
      ScatterChart(h, {
        key: "scatter",
        label: "Fit",
        xLabel: "Height",
        yLabel: "Weight",
        series: [
          { label: "Forwards", data: [{ x: 185, y: 82 }] },
          { label: "Guards", data: [{ x: 175, y: 71 }] }
        ],
        locale: "en-US"
      }),
      BubbleChart(h, {
        key: "bubble",
        label: "Markets",
        xLabel: "Growth",
        yLabel: "Margin",
        sizeLabel: "Revenue",
        series: [
          {
            label: "Regions",
            data: [
              { x: 4, y: 12, size: 80 },
              { x: 9, y: 7, size: 20 }
            ]
          }
        ],
        locale: "en-US"
      }),
      PieChart(h, {
        key: "pie",
        label: "Budget",
        slices: [
          { label: "Empty", value: 0 },
          { label: "Design", value: 25 },
          { label: "Research", value: 75 }
        ],
        locale: "en-US"
      }),
      DoughnutChart(h, {
        key: "doughnut",
        label: "Spend",
        slices: [
          { label: "Cloud", value: 40 },
          { label: "Staff", value: 60 }
        ],
        center: (total) => ({ value: `$${total}K`, label: "Total" }),
        hidden: model.hidden,
        onToggleSeries: (hidden) => DemoMessage.ToggledControlled({ hidden }),
        locale: "en-US"
      }),
      PolarAreaChart(h, {
        key: "polar",
        label: "Wind",
        slices: [
          { label: "North", value: 11 },
          { label: "South", value: 9 }
        ],
        locale: "en-US"
      }),
      RadarChart(h, {
        key: "radar",
        label: "Skills",
        legendLabel: "Players",
        roleDescription: "radar diagram",
        labels: ["Speed", "Power", "Range"],
        series: [
          { label: "Ana", data: [8, null, 7] },
          { label: "Ben", data: [6, 9, 5] }
        ],
        max: 10,
        locale: "en-US"
      })
    )
})

const plot = (name: string) => HtmlLocator.role("group", { name })
const legend = (name: string) => HtmlLocator.role("button", { name })
const bar = Locator.className("md-chart--bar")
const barStatus = HtmlLocator.role("status").pipe(Locator.inside(bar))
const barTooltip = Locator.className("md-chart__tooltip").pipe(Locator.inside(bar))
// Before it is measured the plot is 600 wide, so Q2's band starts at 300.
const q2 = Locator.and(Locator.className("md-chart__target"), Locator.attr("x", "300")).pipe(Locator.inside(bar))

layer(TestHost.layer(), { buildPerTest: true })("Charts", (it) => {
  it.effect("names every chart plot and makes it one tab stop, honouring localized role descriptions", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      for (const name of ["Visitors", "Storage", "Sales", "Fit", "Markets", "Budget", "Spend", "Wind"]) {
        yield* play.expect(plot(name)).toHaveAttributes({ tabindex: "0", "aria-roledescription": "chart" })
      }
      yield* play.expect(plot("Skills")).toHaveAttributes({ tabindex: "0", "aria-roledescription": "radar diagram" })
      yield* play.expect(HtmlLocator.role("group", { name: "Players" })).toExist()
    })
  )

  it.effect(
    "reads every value in a table captioned by the label, with formatted axis ticks and no empty corner th",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Demo, {})
        yield* play.expect(HtmlLocator.role("table", { name: "Visitors" })).toExist()
        yield* play.expect(HtmlLocator.role("columnheader", { name: "Web" })).toExist()
        yield* play.expect(HtmlLocator.role("rowheader", { name: "Feb" })).toExist()
        yield* play.expect(HtmlLocator.role("cell", { name: "$27K" })).toExist()
        // A gap reads as a dash, not as zero.
        yield* play.expect(HtmlLocator.role("cell", { name: "–" })).toExist()
        // Custom format also applies to value axis ticks.
        yield* play.expect(Locator.text("$30K").pipe(Locator.inside(bar))).toExist()
        // Polar area uses kebab-case class modifier.
        yield* play.expect(Locator.className("md-chart--polar-area")).toExist()
        // Table corner cell is td, never an empty columnheader.
        yield* play.expect(HtmlLocator.role("columnheader", { name: "" })).toBeAbsent()
      })
  )

  it.effect("steps through categories with the keys, reads each one, and uses data-active", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.focus(plot("Visitors"))
      yield* play.keydown(plot("Visitors"), "ArrowRight")
      yield* play.expect(Locator.text("Jan, Web: 420, App: 210")).toExist()
      yield* play.expect(Locator.attr("data-active", "")).toExist()
      yield* play.keydown(plot("Visitors"), "End")
      yield* play.expect(Locator.text("Mar, Web: 480, App: 300")).toExist()
      // The last category holds; it doesn't wrap.
      yield* play.keydown(plot("Visitors"), "ArrowRight")
      yield* play.expect(Locator.text("Mar, Web: 480, App: 300")).toExist()
      yield* play.keydown(plot("Visitors"), "Home")
      yield* play.expect(Locator.text("Jan, Web: 420, App: 210")).toExist()
      yield* play.keydown(plot("Visitors"), "Escape")
      yield* play.expect(Locator.text("Jan, Web: 420, App: 210")).toBeAbsent()
    })
  )

  it.effect("skips hidden series and zero slices during keyboard navigation, and announces polar values cleanly", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      // Scatter: hide Forwards so ArrowRight lands straight on Guards.
      yield* play.click(legend("Forwards"))
      yield* play.focus(plot("Fit"))
      yield* play.keydown(plot("Fit"), "ArrowRight")
      yield* play.expect(Locator.text("Guards, Height: 175, Weight: 71")).toExist()

      // Pie: first slice has value 0, so ArrowRight lands on Design, not Empty.
      yield* play.focus(plot("Budget"))
      yield* play.keydown(plot("Budget"), "ArrowRight")
      yield* play.expect(Locator.text("Design, 25%: 25")).toExist()
      yield* play.expect(legend("Empty")).toHaveAttribute("aria-disabled", "true")

      // Polar area: announcement has no stray colon before value.
      yield* play.focus(plot("Wind"))
      yield* play.keydown(plot("Wind"), "ArrowRight")
      yield* play.expect(Locator.text("North, 11")).toExist()
    })
  )

  it.effect("keeps touch tooltips visible after touch lift, and hides mouse tooltips on pointerleave", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(barTooltip).toBeAbsent()
      yield* play.fire(q2, "pointerenter")
      yield* play.expect(barTooltip).toHaveText(/Q2.*2026.*\$27K/)
      yield* play.expect(barStatus).toHaveText("")
      yield* play.fire(plot("Sales"), "pointerleave")
      yield* play.expect(barTooltip).toBeAbsent()

      // Touch tap opens and survives the pointerleave fired on finger lift; tapping again dismisses.
      yield* play.fire(q2, "pointerdown", { pointerType: "touch" })
      yield* play.fire(plot("Sales"), "pointerleave", { pointerType: "touch" })
      yield* play.expectIgnored()
      yield* play.expect(barTooltip).toHaveText(/Q2.*2026.*\$27K/)
      yield* play.fire(q2, "pointerdown", { pointerType: "touch" })
      yield* play.expect(barTooltip).toBeAbsent()
    })
  )

  it.effect(
    "hides and shows series from the legend, marks the last shown disabled, and supports controlled hidden",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Demo, {})
        yield* play.expect(legend("Web")).toHaveAttribute("aria-pressed", "true")
        yield* play.click(legend("Web"))
        yield* play.expect(legend("Web")).toHaveAttribute("aria-pressed", "false")
        // App is the last one shown, so it carries aria-disabled="true" and stays shown.
        yield* play.expect(legend("App")).toHaveAttribute("aria-disabled", "true")
        yield* play.click(legend("App"))
        yield* play.expect(legend("App")).toHaveAttribute("aria-pressed", "true")
        yield* play.click(legend("Web"))
        yield* play.expect(legend("Web")).toHaveAttribute("aria-pressed", "true")
        yield* play.expect(Locator.and(legend("App"), Locator.attr("aria-disabled", "true"))).toBeAbsent()

        // Controlled Doughnut updates its dynamic center total when a slice is hidden.
        const doughnut = Locator.className("md-chart--doughnut")
        yield* play.expect(Locator.text("$100K").pipe(Locator.inside(doughnut))).toExist()
        yield* play.click(legend("Cloud"))
        yield* play.expect(Locator.text("$60K").pipe(Locator.inside(doughnut))).toExist()
        // Remaining single slice marks data-single so no 12 o'clock seam is drawn.
        yield* play.expect(Locator.attr("data-single", "").pipe(Locator.inside(doughnut))).toExist()
      })
  )

  it.effect("gives a single series no legend, and leaves radar null values as gaps instead of zero", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(legend("2026")).toBeAbsent()
      yield* play.expect(legend("Design")).toHaveAttribute("aria-pressed", "true")
      yield* play.expect(legend("Research")).toHaveAttribute("aria-pressed", "true")
      // Radar Ana has null on Power, so the 2 series render 2 + 3 = 5 dots and only Ben's 1 area wash.
      const radar = Locator.className("md-chart--radar")
      yield* play.expect(Locator.className("md-chart__point").pipe(Locator.inside(radar))).toHaveCount(5)
      yield* play.expect(Locator.className("md-chart__area").pipe(Locator.inside(radar))).toHaveCount(1)
    })
  )
})

/** Values as `0 / 0` and overflow make them. */
const NonFinite = Html.component({ name: "NonFinite", model: Schema.Null, message: DemoMessage }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div(
      LineChart(h, {
        key: "line",
        label: "Ratio",
        labels: ["Jan", "Feb", "Mar"],
        series: [{ label: "Rate", data: [1, Number.NaN, 3] }],
        locale: "en-US"
      }),
      BubbleChart(h, {
        key: "bubble",
        label: "Sizes",
        xLabel: "Growth",
        yLabel: "Margin",
        sizeLabel: "Revenue",
        series: [
          {
            label: "Regions",
            data: [
              { x: 4, y: 12, size: 80 },
              { x: 9, y: 7, size: Number.NaN },
              { x: Number.POSITIVE_INFINITY, y: 7, size: 10 }
            ]
          }
        ],
        locale: "en-US"
      }),
      PieChart(h, {
        key: "pie",
        label: "Shares",
        slices: [
          { label: "Known", value: 3 },
          { label: "Unknown", value: Number.NaN }
        ],
        locale: "en-US"
      })
    )
})

layer(TestHost.layer(), { buildPerTest: true })("Charts with non-finite values", (it) => {
  it.effect("leave a gap for a non-finite value, a bubble out, and a slice at 0, never writing NaN", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(NonFinite, {})
      const line = HtmlLocator.role("table", { name: "Ratio" })
      yield* play.expect(HtmlLocator.role("cell", { name: "–" }).pipe(Locator.inside(line))).toExist()
      const bubble = Locator.className("md-chart--bubble")
      yield* play.expect(Locator.className("md-chart__bubble").pipe(Locator.inside(bubble))).toHaveCount(1)
      yield* play.expect(HtmlLocator.role("cell", { name: "0" })).toExist()
      yield* play.expect(Locator.text("NaN")).toBeAbsent()
      yield* play.expect(Locator.text("∞")).toBeAbsent()
    })
  )
})
