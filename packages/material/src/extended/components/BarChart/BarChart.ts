/**
 * BarChart: bars comparing values across categories, grouped or stacked,
 * vertical or horizontal.
 *
 * @see spec/extended/charts/specs.md
 *
 * **Anatomy** A figure with an optional title, the legend (two or more
 * series), value and category labels, gridlines and the bars: 64% of each
 * category at most, no bar thicker than 24dp, 2dp apart, with 4dp corners
 * at the data end and square at the baseline.
 *
 * **Behaviour** Hovering, touching or arrowing to a category lays an 8%
 * state layer over it and lists every shown series in the tooltip. Legend
 * items hide and show series; the rest regroup. Bars grow from the baseline
 * and move to new data on the default spatial spring. `stacked` piles each
 * series on the one before, 2dp apart, rounding only the outermost segment.
 *
 * **Accessibility** The plot is a group named by `label`; a table of every
 * value is read in its place, and the active category is announced while
 * the keyboard moves it.
 *
 * **Deviations** Material 3 has no charts: the spec is
 * `spec/extended/charts/`. Chart.js's `indexAxis: "y"` is `horizontal`.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { BarChart } from "@nmnmcc/material/extended/BarChart"
 *
 * export const Sales = Html.component({ name: "Sales", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) =>
 *     BarChart(h, {
 *       label: "Sales by quarter",
 *       labels: ["Q1", "Q2", "Q3", "Q4"],
 *       series: [
 *         { label: "2025", data: [18, 24, 21, 30] },
 *         { label: "2026", data: [22, 27, 26, 35] }
 *       ],
 *       format: (value) => `$${value}K`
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
 * What a bar chart takes.
 *
 * - `labels`: the categories, in order.
 * - `series`: one value per label for each set of bars.
 * - `stacked`: one bar per category, of every series piled up.
 * - `horizontal`: categories down the side and bars running across.
 * - `height`: of the plot, 240dp by default.
 *
 * @category models
 * @since 0.3.0
 */
export interface BarChartOptions<M = never> extends ChartOptions<M> {
  readonly labels: ReadonlyArray<string>
  readonly series: ReadonlyArray<ChartSeries>
  readonly stacked?: boolean | undefined
  readonly horizontal?: boolean | undefined
  readonly max?: number | undefined
  readonly height?: number | undefined
}

/**
 * A bar chart.
 *
 * @category components
 * @since 0.3.0
 */
export const BarChart = <M>(h: Html.H<M>, options: BarChartOptions<M>) => SeriesChart(h, "bar", options)
