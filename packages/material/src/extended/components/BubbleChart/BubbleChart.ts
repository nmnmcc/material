/**
 * BubbleChart: bubbles on two value axes whose area shows a third measure.
 *
 * @see spec/extended/charts/specs.md
 *
 * **Anatomy** A figure with an optional title, the legend (two or more
 * series), value labels on both axes, gridlines both ways and the bubbles,
 * ringed in the surface color so they stay apart where they overlap.
 *
 * **Behaviour** A bubble's area is in proportion to its `size`: the largest
 * has a 24dp radius, and none is smaller than 4dp. Hovering, touching or
 * arrowing to a bubble thickens its ring to 3dp and shows its three values
 * in the tooltip. Legend items hide and show series. Bubbles grow from
 * nothing and move to new data on the default spatial spring.
 *
 * **Accessibility** The plot is a group named by `label`; a table of every
 * bubble is read in its place, and the active bubble is announced while the
 * keyboard moves it.
 *
 * **Deviations** Material 3 has no charts: the spec is
 * `spec/extended/charts/`. Chart.js takes a bubble's radius in pixels; here
 * `size` is a value, scaled by area, so bubbles don't overstate it.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { BubbleChart } from "@nmnmcc/material/extended/BubbleChart"
 *
 * export const Markets = Html.component({ name: "Markets", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) =>
 *     BubbleChart(h, {
 *       label: "Markets by growth and margin",
 *       xLabel: "Growth (%)",
 *       yLabel: "Margin (%)",
 *       sizeLabel: "Revenue",
 *       series: [{ label: "Regions", data: [{ x: 4, y: 12, size: 80 }, { x: 9, y: 7, size: 35 }] }]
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
 * A bubble: its place and its size.
 *
 * @category models
 * @since 0.3.0
 */
export interface Bubble {
  readonly x: number
  readonly y: number
  readonly size: number
}

/**
 * A named set of bubbles.
 *
 * @category models
 * @since 0.3.0
 */
export interface BubbleSeries {
  readonly label: string
  readonly data: ReadonlyArray<Bubble>
  readonly color?: ChartColor | undefined
}

/**
 * What a bubble chart takes.
 *
 * - `xLabel`, `yLabel`, `sizeLabel`: what the tooltip and the table call
 *   each measure.
 * - `formatX`: how x values read; `format` reads y and size.
 * - `height`: of the plot, 240dp by default.
 *
 * @category models
 * @since 0.3.0
 */
export interface BubbleChartOptions<M = never> extends ChartOptions<M> {
  readonly series: ReadonlyArray<BubbleSeries>
  readonly xLabel?: string | undefined
  readonly yLabel?: string | undefined
  readonly sizeLabel?: string | undefined
  readonly formatX?: ((value: number) => string) | undefined
  readonly xMin?: number | undefined
  readonly xMax?: number | undefined
  readonly yMin?: number | undefined
  readonly yMax?: number | undefined
  readonly height?: number | undefined
}

/**
 * A bubble chart.
 *
 * @category components
 * @since 0.3.0
 */
export const BubbleChart = <M>(h: Html.H<M>, options: BubbleChartOptions<M>) => PointChart(h, "bubble", options)
