/**
 * RadarChart: several measures on axes around a circle, for comparing
 * profiles.
 *
 * @see spec/extended/charts/specs.md
 *
 * **Anatomy** A figure with an optional title, the legend (two or more
 * series), a grid of polygons and spokes with values along the first sector
 * bisector, axis labels around it, and per series a 2dp outline over a 12% wash
 * with 8dp points.
 *
 * **Behaviour** Each axis owns the wedge around it. Hovering, touching or
 * arrowing to an axis darkens its spoke, grows its points to 12dp and lists
 * every shown series in the tooltip. Legend items hide and show series.
 * Polygons grow from the center and move to new data on the default spatial
 * spring. The scale starts at zero; `max` fixes its end.
 *
 * **Accessibility** The plot is a group named by `label`; a table of every
 * value is read in its place, and the active axis is announced while the
 * keyboard moves it.
 *
 * **Deviations** Material 3 has no charts: the spec is
 * `spec/extended/charts/`.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { RadarChart } from "@nmnmcc/material/extended/RadarChart"
 *
 * export const Skills = Html.component({ name: "Skills", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) =>
 *     RadarChart(h, {
 *       label: "Skills",
 *       labels: ["Speed", "Power", "Range", "Control", "Stamina"],
 *       series: [
 *         { label: "Ana", data: [8, 6, 7, 9, 5] },
 *         { label: "Ben", data: [6, 9, 5, 6, 8] }
 *       ],
 *       max: 10
 *     })
 * })
 * ```
 *
 * @since 0.3.0
 */
import type { Html } from "effect/ui/html"
import type { ChartOptions, ChartSeries } from "../../Chart.ts"
import { RadarChartView } from "./internal/radar.ts"

/**
 * What a radar chart takes.
 *
 * - `labels`: the axes, clockwise from 12 o'clock.
 * - `series`: one value per axis for each polygon.
 * - `max`: the value at the edge; the data's rounded maximum by default.
 * - `size`: the height of the plot, 240dp by default.
 *
 * @category models
 * @since 0.3.0
 */
export interface RadarChartOptions<M = never> extends ChartOptions<M> {
  readonly labels: ReadonlyArray<string>
  readonly series: ReadonlyArray<ChartSeries>
  readonly max?: number | undefined
  readonly size?: number | undefined
}

/**
 * A radar chart.
 *
 * @category components
 * @since 0.3.0
 */
export const RadarChart = <M>(h: Html.H<M>, options: RadarChartOptions<M>) => RadarChartView(h, options)
