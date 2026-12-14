/**
 * LineChart: series of values joined by lines over ordered categories, such
 * as months.
 *
 * @see spec/extended/charts/specs.md
 *
 * **Anatomy** A figure with an optional title, the legend (two or more
 * series), value labels at the start, category labels below, gridlines, and
 * per series a 2dp line and 8dp points ringed in the surface color.
 *
 * **Behaviour** Hovering, touching or arrowing to a category draws the
 * crosshair, grows its points to 12dp and lists every shown series in the
 * tooltip. Legend items hide and show series. Lines rise from the baseline
 * and move to new data on the default spatial spring. `smooth` draws a
 * monotone curve that never overshoots a value; `null` leaves a gap.
 *
 * **Accessibility** The plot is a group named by `label`; a table of every
 * value is read in its place, and the active category is announced while
 * the keyboard moves it.
 *
 * **Deviations** Material 3 has no charts: the spec is
 * `spec/extended/charts/`. Unlike Chart.js, points sit in the middle of each
 * category, as bars do, so the two read alike.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { LineChart } from "@nmnmcc/material/extended/LineChart"
 *
 * export const Visitors = Html.component({ name: "Visitors", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) =>
 *     LineChart(h, {
 *       label: "Visitors by month",
 *       labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
 *       series: [
 *         { label: "Web", data: [420, 510, 480, 620, 700, 760] },
 *         { label: "App", data: [210, 260, 300, 340, null, 450] }
 *       ],
 *       smooth: true
 *     })
 * })
 * ```
 *
 * @since 0.3.0
 */
import type { Html } from "effect/ui/html"
import type { ChartOptions, ChartSeries } from "../../Chart.ts"
import { SeriesChart } from "../../internal/series.ts"

/**
 * What a line chart takes.
 *
 * - `labels`: the categories along the bottom, in order.
 * - `series`: one value per label for each line.
 * - `smooth`: a monotone curve instead of straight segments.
 * - `points`: draw a point at each value; on by default.
 * - `zero`: start the value axis at zero; off by default, so the axis fits
 *   the data. `min` and `max` fix its ends.
 * - `height`: of the plot, 240dp by default.
 *
 * @category models
 * @since 0.3.0
 */
export interface LineChartOptions<M = never> extends ChartOptions<M> {
  readonly labels: ReadonlyArray<string>
  readonly series: ReadonlyArray<ChartSeries>
  readonly smooth?: boolean | undefined
  readonly points?: boolean | undefined
  readonly zero?: boolean | undefined
  readonly min?: number | undefined
  readonly max?: number | undefined
  readonly height?: number | undefined
}

/**
 * A line chart.
 *
 * @category components
 * @since 0.3.0
 */
export const LineChart = <M>(h: Html.H<M>, options: LineChartOptions<M>) => SeriesChart(h, "line", options)
