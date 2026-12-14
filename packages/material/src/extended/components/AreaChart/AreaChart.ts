/**
 * AreaChart: lines over ordered categories with the area beneath them
 * filled, overlapping or stacked.
 *
 * @see spec/extended/charts/specs.md
 *
 * **Anatomy** As a line chart, with each series' area washed in its color:
 * 12% where areas overlap, 38% when stacked, where they don't. Points are
 * left out unless `points` is on.
 *
 * **Behaviour** As a line chart. `stacked` piles each series on the shown
 * series before it, so the top line is the total; hiding a series closes its
 * band. The value axis starts at zero.
 *
 * **Accessibility** The plot is a group named by `label`; a table of every
 * value is read in its place, and the active category is announced while
 * the keyboard moves it.
 *
 * **Deviations** Material 3 has no charts: the spec is
 * `spec/extended/charts/`. Chart.js draws areas as line charts with `fill`;
 * here they are their own type.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { AreaChart } from "@nmnmcc/material/extended/AreaChart"
 *
 * export const Storage = Html.component({ name: "Storage", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) =>
 *     AreaChart(h, {
 *       label: "Storage used, in GB",
 *       labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
 *       series: [
 *         { label: "Photos", data: [12, 14, 15, 19, 22] },
 *         { label: "Videos", data: [8, 8, 11, 12, 16] }
 *       ],
 *       stacked: true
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
 * What an area chart takes.
 *
 * - `labels`: the categories along the bottom, in order.
 * - `series`: one value per label for each area.
 * - `stacked`: pile the areas into bands that add up.
 * - `smooth`: monotone curves instead of straight segments.
 * - `points`: draw a point at each value; off by default.
 * - `height`: of the plot, 240dp by default.
 *
 * @category models
 * @since 0.3.0
 */
export interface AreaChartOptions<M = never> extends ChartOptions<M> {
  readonly labels: ReadonlyArray<string>
  readonly series: ReadonlyArray<ChartSeries>
  readonly stacked?: boolean | undefined
  readonly smooth?: boolean | undefined
  readonly points?: boolean | undefined
  readonly max?: number | undefined
  readonly height?: number | undefined
}

/**
 * An area chart.
 *
 * @category components
 * @since 0.3.0
 */
export const AreaChart = <M>(h: Html.H<M>, options: AreaChartOptions<M>) =>
  SeriesChart(h, "area", { ...options, points: options.points ?? false })
