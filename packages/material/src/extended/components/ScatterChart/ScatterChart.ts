/**
 * ScatterChart: points on two value axes, for the relation between two
 * measures.
 *
 * @see spec/extended/charts/specs.md
 *
 * **Anatomy** A figure with an optional title, the legend (two or more
 * series), value labels on both axes, gridlines both ways and 8dp points
 * ringed in the surface color.
 *
 * **Behaviour** Each point has a 24dp target. Hovering, touching or arrowing
 * to a point grows it to 12dp and shows its series and both values in the
 * tooltip. The keyboard steps through the points series by series. Legend
 * items hide and show series. Points rise from the bottom and move to new
 * data on the default spatial spring. Both axes fit the data; `xMin`,
 * `xMax`, `yMin` and `yMax` fix their ends.
 *
 * **Accessibility** The plot is a group named by `label`; a table of every
 * point is read in its place, and the active point is announced while the
 * keyboard moves it.
 *
 * **Deviations** Material 3 has no charts: the spec is
 * `spec/extended/charts/`.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { ScatterChart } from "@nmnmcc/material/extended/ScatterChart"
 *
 * export const Fit = Html.component({ name: "Fit", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) =>
 *     ScatterChart(h, {
 *       label: "Height and weight",
 *       xLabel: "Height (cm)",
 *       yLabel: "Weight (kg)",
 *       series: [{ label: "Players", data: [{ x: 172, y: 68 }, { x: 181, y: 79 }, { x: 190, y: 88 }] }]
 *     })
 * })
 * ```
 *
 * @since 0.3.0
 */
import type { Html } from "effect/ui/html"
import type { ChartColor, ChartOptions } from "../../Chart.ts"
import { PointChart } from "../../internal/points.ts"

/**
 * A point of a scatter chart.
 *
 * @category models
 * @since 0.3.0
 */
export interface ScatterPoint {
  readonly x: number
  readonly y: number
}

/**
 * A named set of points.
 *
 * @category models
 * @since 0.3.0
 */
export interface ScatterSeries {
  readonly label: string
  readonly data: ReadonlyArray<ScatterPoint>
  readonly color?: ChartColor | undefined
}

/**
 * What a scatter chart takes.
 *
 * - `xLabel`, `yLabel`: what the tooltip and the table call each measure.
 * - `formatX`: how x values read; `format` reads y.
 * - `height`: of the plot, 240dp by default.
 *
 * @category models
 * @since 0.3.0
 */
export interface ScatterChartOptions<M = never> extends ChartOptions<M> {
  readonly series: ReadonlyArray<ScatterSeries>
  readonly xLabel?: string | undefined
  readonly yLabel?: string | undefined
  readonly formatX?: ((value: number) => string) | undefined
  readonly xMin?: number | undefined
  readonly xMax?: number | undefined
  readonly yMin?: number | undefined
  readonly yMax?: number | undefined
  readonly height?: number | undefined
}

/**
 * A scatter chart.
 *
 * @category components
 * @since 0.3.0
 */
export const ScatterChart = <M>(h: Html.H<M>, options: ScatterChartOptions<M>) => PointChart(h, "scatter", options)
