/**
 * PolarAreaChart: categories on equal angles whose radius shows their value.
 *
 * @see spec/extended/charts/specs.md
 *
 * **Anatomy** A figure with an optional title, a legend of the slices, a
 * radial grid of rings with their values up the 12 o'clock spoke, and the
 * slices from 12 o'clock clockwise, 2dp apart.
 *
 * **Behaviour** Every shown slice takes an equal angle; its radius is its
 * value on a scale from zero. Hovering, touching or arrowing to a slice
 * moves it 8dp outward and shows its value in the tooltip. Legend items hide
 * and show slices. Slices grow from the center and move to new data on the
 * default spatial spring.
 *
 * **Accessibility** The plot is a group named by `label`; a table of every
 * slice is read in its place, and the active slice is announced while the
 * keyboard moves it.
 *
 * **Deviations** Material 3 has no charts: the spec is
 * `spec/extended/charts/`.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { PolarAreaChart } from "@nmnmcc/material/extended/PolarAreaChart"
 *
 * export const Wind = Html.component({ name: "Wind", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) =>
 *     PolarAreaChart(h, {
 *       label: "Days of wind by direction",
 *       slices: [
 *         { label: "North", value: 11 },
 *         { label: "East", value: 6 },
 *         { label: "South", value: 9 },
 *         { label: "West", value: 15 }
 *       ]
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
 * A category and its value.
 *
 * @category models
 * @since 0.3.0
 */
export interface PolarAreaSlice {
  readonly label: string
  readonly value: number
  readonly color?: ChartColor | undefined
}

/**
 * What a polar area chart takes.
 *
 * - `slices`: the categories, in the order they go round.
 * - `size`: the height of the plot, 240dp by default.
 *
 * @category models
 * @since 0.3.0
 */
export interface PolarAreaChartOptions<M = never> extends ChartOptions<M> {
  readonly slices: ReadonlyArray<PolarAreaSlice>
  readonly size?: number | undefined
}

/**
 * A polar area chart.
 *
 * @category components
 * @since 0.3.0
 */
export const PolarAreaChart = <M>(h: Html.H<M>, options: PolarAreaChartOptions<M>) =>
  SliceChart(h, "polar-area", options)
