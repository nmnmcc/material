/**
 * Scatter and bubble charts: series of points on two value axes, read one
 * point at a time (spec/extended/charts/specs.md).
 */
import type { Html } from "effect/ui/html"
import {
  type ChartColor,
  type ChartOptions,
  ChartState,
  fallbackWidth,
  formatTicks,
  formatValue,
  linearScale,
  morphAttributes,
  num,
  seriesColor,
  spec
} from "../Chart.ts"
import { type AxisLabel, type ChartParts, Frame, labelStep, sentence, type TooltipRow } from "./frame.ts"

export interface PointDatum {
  readonly x: number
  readonly y: number
  readonly size?: number | undefined
}

export interface PointSeries {
  readonly label: string
  readonly data: ReadonlyArray<PointDatum>
  readonly color?: ChartColor | undefined
}

export interface PointChartOptions<M = never> extends ChartOptions<M> {
  readonly series: ReadonlyArray<PointSeries>
  readonly height?: number | undefined
  /** What the tooltip and table call each measure. */
  readonly xLabel?: string | undefined
  readonly yLabel?: string | undefined
  readonly sizeLabel?: string | undefined
  readonly formatX?: ((value: number) => string) | undefined
  readonly xMin?: number | undefined
  readonly xMax?: number | undefined
  readonly yMin?: number | undefined
  readonly yMax?: number | undefined
}

type Kind = "scatter" | "bubble"

/** The radius of a bubble whose size is `size` of the largest `largest`: area in proportion. */
export const bubbleRadius = (size: number, largest: number): number =>
  largest <= 0
    ? spec.bubbleMinRadius
    : Math.max(spec.bubbleMinRadius, spec.bubbleMaxRadius * Math.sqrt(Math.max(0, size) / largest))

const draw = <M>(h: Html.H<M>, chart: ChartParts, kind: Kind, options: PointChartOptions<M>) => {
  const { series } = options
  const width = chart.width ?? fallbackWidth
  const height = options.height ?? spec.plotHeight
  const shown = (s: number) => !chart.hidden.has(s)
  const format = options.format ?? formatValue(options.locale)
  const formatX = options.formatX ?? format
  const colorOf = (s: number) => seriesColor(s, series[s]!.color, series.length)
  const allData = series.flatMap((row) => row.data)
  const visible = series.flatMap((row, s) => (shown(s) ? row.data : []))
  const largest = Math.max(0, ...allData.map((d) => d.size ?? 0))
  // Bubbles keep inside the plot.
  const inset = kind === "bubble" ? spec.bubbleMaxRadius : spec.pointSize
  const xs = linearScale(
    visible.map((d) => d.x),
    { zero: false, min: options.xMin, max: options.xMax }
  )
  const ys = linearScale(
    visible.map((d) => d.y),
    { zero: false, min: options.yMin, max: options.yMax }
  )
  const fullYs =
    chart.hidden.size === 0
      ? ys
      : linearScale(
          allData.map((d) => d.y),
          { zero: false, min: options.yMin, max: options.yMax }
        )
  const px = (x: number) => inset + xs.fraction(x) * (width - 2 * inset)
  const py = (y: number) => height - inset - ys.fraction(y) * (height - 2 * inset)
  const base = py(ys.min)

  const xText = options.formatX ?? options.format ?? formatTicks(xs.ticks, options.locale)
  const yText = options.format ?? formatTicks(ys.ticks, options.locale)
  const fullYText = options.format ?? formatTicks(fullYs.ticks, options.locale)
  const xTickTexts = xs.ticks.map(xText)
  const xStep = labelStep(xTickTexts, Math.max(1, width - 2 * inset))
  const xLabels: Array<AxisLabel> = xs.ticks.flatMap((tick, i) =>
    i % xStep === 0 ? [{ key: `${tick}`, text: xTickTexts[i]!, at: px(tick) }] : []
  )
  const yLabels: Array<AxisLabel> = ys.ticks.map((tick) => ({ key: `${tick}`, text: yText(tick), at: py(tick) }))
  const grid = [
    ...xs.ticks.map((tick) =>
      h.line
        .key(`x-${tick}`)
        .class("md-chart__grid", tick === 0 && "md-chart__grid--zero")
        .attrs({ x1: num(px(tick)), x2: num(px(tick)), y1: "0", y2: num(height) })
    ),
    ...ys.ticks.map((tick) =>
      h.line
        .key(`y-${tick}`)
        .class("md-chart__grid", tick === 0 && "md-chart__grid--zero")
        .attrs({ x1: "0", x2: num(width), y1: num(py(tick)), y2: num(py(tick)) })
    )
  ]

  // Every point of every series, in order: the keyboard steps through visible ones.
  const all = series.flatMap((row, s) => row.data.map((datum, i) => ({ s, i, datum })))
  const active = chart.active === null ? null : (all[chart.active] ?? null)
  const radius = (d: PointDatum) =>
    kind === "bubble" ? bubbleRadius(d.size ?? 0, largest) : spec.pointSize / 2 + spec.ringWidth / 2

  const indexed = all.map((entry, target) => ({
    s: entry.s,
    i: entry.i,
    datum: entry.datum,
    target,
    r: radius(entry.datum)
  }))
  // Bubbles draw largest first so smaller bubbles stay visible and selectable on top.
  const marks =
    kind === "bubble"
      ? indexed
          .toSorted((a, b) => b.r - a.r || a.target - b.target)
          .map(({ datum, i, r, s, target }) => {
            const isActive = active !== null && active.s === s && active.i === i
            const cx = num(px(datum.x))
            const cy = num(py(datum.y))
            return h.g
              .key(`${s}-${i}`)
              .class("md-chart__series")
              .attr("data-hidden", shown(s) ? undefined : "")
              .style({ "--_color": colorOf(s) })
              .children(
                h.circle
                  .class("md-chart__bubble")
                  .attr("data-active", isActive ? "" : undefined)
                  .attrs(morphAttributes({ cx, cy, r: num(r) }, { cx, cy, r: "0" })),
                shown(s)
                  ? chart.target(
                      h.circle
                        .class("md-chart__target")
                        .attrs({ cx, cy, r: num(Math.max(r, spec.pointTargetSize / 2)) }),
                      target
                    )
                  : null
              )
          })
      : (() => {
          let index = 0
          return series.map((row, s) =>
            h.g
              .key(`series-${s}`)
              .class("md-chart__series")
              .attr("data-hidden", shown(s) ? undefined : "")
              .style({ "--_color": colorOf(s) })
              .children(
                row.data.map((d, i) => {
                  const r = radius(d)
                  const target = index++
                  const isActive = active !== null && active.s === s && active.i === i
                  const cx = num(px(d.x))
                  const cy = num(py(d.y))
                  return h.g.key(`${i}`).children(
                    h.circle
                      .class("md-chart__point")
                      .attr("data-active", isActive ? "" : undefined)
                      .attrs({ r: num(r), ...morphAttributes({ cx, cy }, { cx, cy: num(base) }) }),
                    shown(s)
                      ? chart.target(
                          h.circle
                            .class("md-chart__target")
                            .attrs({ cx, cy, r: num(Math.max(r, spec.pointTargetSize / 2)) }),
                          target
                        )
                      : null
                  )
                })
              )
          )
        })()

  const xName = options.xLabel ?? "x"
  const yName = options.yLabel ?? "y"
  const sizeName = options.sizeLabel ?? "size"
  const rows = (d: PointDatum): Array<TooltipRow> => [
    { key: "x", color: null, label: xName, value: formatX(d.x) },
    { key: "y", color: null, label: yName, value: format(d.y) },
    ...(kind === "bubble" ? [{ key: "size", color: null, label: sizeName, value: format(d.size ?? 0) }] : [])
  ]
  const activeRows = active === null || !shown(active.s) ? [] : rows(active.datum)
  const subhead = active === null ? "" : series[active.s]!.label

  return Frame(h, chart, {
    type: kind,
    label: options.label,
    title: options.title,
    legend:
      (options.legend ?? series.length > 1)
        ? series.map((row, s) => ({
            label: row.label,
            color: colorOf(s),
            mark: "line"
          }))
        : null,
    legendLabel: options.legendLabel,
    axes: { x: xLabels, y: yLabels, yReserve: fullYs.ticks.map(fullYText) },
    width,
    height,
    marks: [
      h.g.key("grid").class("md-chart__grid-lines").children(grid),
      h.g.key("marks").class("md-chart__marks").children(marks)
    ],
    tooltip:
      active === null || !shown(active.s)
        ? null
        : {
            x: px(active.datum.x),
            y: py(active.datum.y),
            placement: "around",
            clearance: radius(active.datum),
            subhead,
            subheadColor: colorOf(active.s),
            rows: activeRows
          },
    table: {
      head: ["", xName, yName, ...(kind === "bubble" ? [sizeName] : [])],
      rows: series.flatMap((row) =>
        row.data.map((d) => [row.label, formatX(d.x), format(d.y), ...(kind === "bubble" ? [format(d.size ?? 0)] : [])])
      )
    },
    announce: chart.keyboard && activeRows.length > 0 ? sentence(subhead, activeRows) : null,
    data: JSON.stringify([
      series.map((row) => row.data),
      [...chart.hidden],
      options.xMin,
      options.xMax,
      options.yMin,
      options.yMax
    ])
  })
}

/** A scatter or bubble chart under its `ChartState`; a point with a non-finite value is left out. */
export const PointChart = <M>(h: Html.H<M>, kind: Kind, given: PointChartOptions<M>) => {
  const options = {
    ...given,
    series: given.series.map((row) => ({
      ...row,
      data: row.data.filter(
        (d) => Number.isFinite(d.x) && Number.isFinite(d.y) && (d.size === undefined || Number.isFinite(d.size))
      )
    }))
  }
  return ChartState(h, {
    key: options.key,
    props: {
      count: options.series.reduce((n, row) => n + row.data.length, 0),
      series: options.series.length,
      seriesOf: options.series.flatMap((row, s) => row.data.map(() => s)),
      ...(options.hidden === undefined ? {} : { hidden: [...options.hidden] }),
      ...(options.roleDescription === undefined ? {} : { roleDescription: options.roleDescription })
    },
    onEmit: { ToggledSeries: ({ hidden }) => options.onToggleSeries?.(hidden) },
    view: (chart) => draw(h, chart, kind, options)
  })
}
