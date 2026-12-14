/**
 * PieChart: the parts of one whole, as a pie or a doughnut.
 *
 * @see spec/extended/charts/specs.md
 *
 * **Anatomy** A figure with an optional title, a legend of the slices, and
 * the slices from 12 o'clock clockwise, 2dp apart. A doughnut has a hole of
 * half the radius, which can hold a value over a label.
 *
 * **Behaviour** Hovering, touching or arrowing to a slice moves it 8dp
 * outward and shows its value and share in the tooltip. Legend items hide
 * and show slices; the rest share the circle. Slices sweep out from 12
 * o'clock and move to new data on the default spatial spring.
 *
 * **Accessibility** The plot is a group named by `label`; a table of every
 * slice is read in its place, and the active slice is announced while the
 * keyboard moves it.
 *
 * **Deviations** Material 3 has no charts: the spec is
 * `spec/extended/charts/`. Chart.js's `cutout` is `hole`, a fraction.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { DoughnutChart } from "@nmnmcc/material/extended/PieChart"
 *
 * export const Budget = Html.component({ name: "Budget", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) =>
 *     DoughnutChart(h, {
 *       label: "Budget by team",
 *       slices: [
 *         { label: "Design", value: 30 },
 *         { label: "Engineering", value: 55 },
 *         { label: "Research", value: 15 }
 *       ],
 *       center: { value: "100K", label: "Total" }
 *     })
 * })
 * ```
 *
 * @since 0.3.0
 */
import type { Html } from "effect/ui/html"
import type { ChartColor, ChartOptions } from "../../Chart.ts"
import { SliceChart } from "../../internal/slices.ts"

/**
 * A part of the whole.
 *
 * @category models
 * @since 0.3.0
 */
export interface PieSlice {
  readonly label: string
  readonly value: number
  readonly color?: ChartColor | undefined
}

/**
 * What a pie takes.
 *
 * - `slices`: the parts, at most six for a readable pie.
 * - `size`: the height of the plot, 240dp by default.
 *
 * @category models
 * @since 0.3.0
 */
export interface PieChartOptions<M = never> extends ChartOptions<M> {
  readonly slices: ReadonlyArray<PieSlice>
  readonly size?: number | undefined
}

/**
 * The text inside a doughnut's hole: a value over a label.
 *
 * @category models
 * @since 0.3.0
 */
export interface DoughnutCenter {
  readonly value: string
  readonly label: string
}

/**
 * What a doughnut takes: a pie's options and
 *
 * - `hole`: the hole, as a fraction of the radius; 0.5 by default.
 * - `center`: a value over a label in the hole, or a function of the visible
 *   slices' total so it updates when slices are hidden.
 *
 * @category models
 * @since 0.3.0
 */
export interface DoughnutChartOptions<M = never> extends PieChartOptions<M> {
  readonly hole?: number | undefined
  readonly center?: DoughnutCenter | ((visibleTotal: number) => DoughnutCenter) | undefined
}

/**
 * A pie chart.
 *
 * @category components
 * @since 0.3.0
 */
export const PieChart = <M>(h: Html.H<M>, options: PieChartOptions<M>) => SliceChart(h, "pie", options)

/**
 * A doughnut chart.
 *
 * @category components
 * @since 0.3.0
 */
export const DoughnutChart = <M>(h: Html.H<M>, options: DoughnutChartOptions<M>) => SliceChart(h, "doughnut", options)
