/**
 * Line, area and bar charts: series of values over category labels, read
 * one category at a time (spec/extended/charts/specs.md).
 */
import type { Html } from "effect/ui/html"
import {
  barPath,
  type ChartOptions,
  type ChartSeries,
  ChartState,
  fallbackWidth,
  formatTicks,
  formatValue,
  linePath,
  linearScale,
  morphAttributes,
  num,
  type Point,
  seriesColor,
  spec
} from "../Chart.ts"
import { type AxisLabel, type ChartParts, finiteSeries, Frame, labelStep, sentence, type TooltipRow } from "./frame.ts"

export interface SeriesChartOptions<M = never> extends ChartOptions<M> {
  readonly labels: ReadonlyArray<string>
  readonly series: ReadonlyArray<ChartSeries>
  readonly height?: number | undefined
  readonly stacked?: boolean | undefined
  readonly smooth?: boolean | undefined
  readonly points?: boolean | undefined
  readonly horizontal?: boolean | undefined
  readonly min?: number | undefined
  readonly max?: number | undefined
  readonly zero?: boolean | undefined
}

type Kind = "line" | "area" | "bar"

const draw = <M>(h: Html.H<M>, chart: ChartParts, kind: Kind, options: SeriesChartOptions<M>) => {
  const { labels, series } = options
  const width = chart.width ?? fallbackWidth
  const height = options.height ?? spec.plotHeight
  const horizontal = kind === "bar" && options.horizontal === true
  const stacked = kind !== "line" && options.stacked === true
  const shown = (s: number) => !chart.hidden.has(s)
  const format = options.format ?? formatValue(options.locale)
  const colorOf = (s: number) => seriesColor(s, series[s]!.color, series.length)

  // Stacked series sit on the visible series before them: non-negative values
  // on positive, negative values on negative (so zero sits flush on the stack).
  const stackValues = (isVisible: (s: number) => boolean) => {
    const lower = series.map(() => labels.map(() => 0))
    const upper = series.map((row, s) =>
      labels.map((_, i) => {
        const value = row.data[i] ?? null
        if (!stacked) return value
        let below = 0
        const nonNegative = (value ?? 0) >= 0
        for (let t = 0; t < s; t++) {
          const v = series[t]!.data[i] ?? null
          if (isVisible(t) && v !== null && (nonNegative ? v > 0 : v < 0)) below += v
        }
        lower[s]![i] = below
        return value === null ? null : below + (isVisible(s) ? value : 0)
      })
    )
    return { lower, upper }
  }

  const { lower, upper } = stackValues(shown)
  const scaleOptions = { zero: kind !== "line" || options.zero === true, min: options.min, max: options.max }
  const scale = linearScale(
    series.flatMap((_, s) => (shown(s) ? upper[s]!.filter((v): v is number => v !== null) : [])),
    scaleOptions
  )
  // Reserve the widest Y-axis tick from the full dataset so toggling legend
  // items never shifts the plot horizontally or cancels its morph spring.
  const fullUpper = chart.hidden.size === 0 ? upper : stackValues(() => true).upper
  const fullScale =
    chart.hidden.size === 0
      ? scale
      : linearScale(
          series.flatMap((_, s) => fullUpper[s]!.filter((v): v is number => v !== null)),
          scaleOptions
        )

  const valueLength = horizontal ? width : height
  const categoryLength = horizontal ? height : width
  const pos = (value: number) => {
    const f = scale.fraction(value)
    return horizontal ? f * valueLength : valueLength - f * valueLength
  }
  const base = pos(Math.min(Math.max(0, scale.min), scale.max))
  const band = labels.length === 0 ? categoryLength : categoryLength / labels.length
  const center = (i: number) => (i + 0.5) * band
  const at = (along: number, across: number): Point => (horizontal ? { x: along, y: across } : { x: across, y: along })

  // ---------- Axes and grid ----------
  const tickText = options.format ?? formatTicks(scale.ticks, options.locale)
  const fullTickText = options.format ?? formatTicks(fullScale.ticks, options.locale)
  const valueLabels: Array<AxisLabel> = scale.ticks.map((tick) => ({
    key: `${tick}`,
    text: tickText(tick),
    at: pos(tick)
  }))
  const step = labelStep(labels, horizontal ? Number.POSITIVE_INFINITY : categoryLength)
  const categoryLabels: Array<AxisLabel> = labels.flatMap((label, i) =>
    i % step === 0 ? [{ key: `${i}`, text: label, at: center(i) }] : []
  )
  const grid = scale.ticks.map((tick) => {
    const p = pos(tick)
    const line = horizontal
      ? { x1: num(p), x2: num(p), y1: "0", y2: num(height) }
      : { x1: "0", x2: num(width), y1: num(p), y2: num(p) }
    return h.line
      .key(`grid-${tick}`)
      .class("md-chart__grid", tick === 0 && "md-chart__grid--zero")
      .attrs(line)
  })

  // ---------- Marks ----------
  const active = chart.active
  const smooth = options.smooth === true
  const point = (s: number, i: number): Point | null => {
    const value = upper[s]![i]
    if (value === null || value === undefined) return null
    // Unstacked hidden series collapse toward the baseline while fading out,
    // instead of flying above the plot when the remaining series rescale.
    if (!shown(s) && !stacked) return at(base, center(i))
    return at(pos(value), center(i))
  }
  const flatPoint = (p: Point): Point => (horizontal ? { x: base, y: p.y } : { x: p.x, y: base })
  const flat = (p: Point | null): Point | null => (p === null ? null : flatPoint(p))

  const lines =
    kind === "bar"
      ? []
      : series.map((_, s) => {
          const points = labels.map((_label, i) => point(s, i))
          const color = colorOf(s)
          const area =
            kind !== "area"
              ? null
              : (() => {
                  const runs: Array<{ top: Array<Point>; bottom: Array<Point> }> = [{ top: [], bottom: [] }]
                  labels.forEach((_label, i) => {
                    const top = points[i] ?? null
                    if (top === null) runs.push({ top: [], bottom: [] })
                    else {
                      runs.at(-1)!.top.push(top)
                      runs.at(-1)!.bottom.push(stacked ? at(pos(lower[s]![i]!), center(i)) : at(base, center(i)))
                    }
                  })
                  const path = (pick: (p: Point) => Point) =>
                    runs
                      .filter((run) => run.top.length > 0)
                      .map(
                        (run) =>
                          linePath(run.top.map(pick), smooth) +
                          linePath(run.bottom.map(pick).toReversed(), smooth).replace(/^M/, "L") +
                          "Z"
                      )
                      .join("")
                  return h.path
                    .key(`area-${s}`)
                    .class("md-chart__area")
                    .attrs(morphAttributes({ d: path((p) => p) }, { d: path(flatPoint) }))
                })()
          return h.g
            .key(`series-${s}`)
            .class("md-chart__series")
            .attr("data-hidden", shown(s) ? undefined : "")
            .style({ "--_color": color })
            .children(
              area,
              h.path
                .class("md-chart__line")
                .attrs(morphAttributes({ d: linePath(points, smooth) }, { d: linePath(points.map(flat), smooth) })),
              options.points === false
                ? null
                : points.map((p, i) =>
                    p === null
                      ? null
                      : h.circle
                          .key(`${i}`)
                          .class("md-chart__point")
                          .attr("data-active", active === i ? "" : undefined)
                          .attrs({
                            r: num(spec.pointSize / 2 + spec.ringWidth / 2),
                            ...morphAttributes(
                              { cx: num(p.x), cy: num(p.y) },
                              { cx: num(flat(p)!.x), cy: num(flat(p)!.y) }
                            )
                          })
                  )
            )
        })

  const bars =
    kind !== "bar"
      ? []
      : (() => {
          const visible = series.map((_, s) => s).filter(shown)
          const k = stacked ? 1 : Math.max(1, visible.length)
          const group = Math.min(band * spec.barCategoryFraction, k * spec.barMaxThickness + (k - 1) * spec.gap)
          const thickness = Math.max(0, (group - (k - 1) * spec.gap) / k)
          const outermost = labels.map((_, i) => {
            let top = -1
            let bottom = -1
            for (const s of visible) {
              const v = series[s]!.data[i] ?? null
              if (v === null || v === 0) continue
              if (v > 0) top = s
              else bottom = s
            }
            return { top, bottom }
          })
          return series.map((row, s) => {
            const slot = visible.indexOf(s)
            return h.g
              .key(`series-${s}`)
              .class("md-chart__series")
              .attr("data-hidden", slot === -1 ? "" : undefined)
              .style({ "--_color": colorOf(s) })
              .children(
                labels.map((_, i) => {
                  const value = row.data[i] ?? null
                  const groupStart = center(i) - group / 2
                  const from =
                    stacked || slot === -1
                      ? slot === -1 && !stacked
                        ? center(i)
                        : groupStart
                      : groupStart + slot * (thickness + spec.gap)
                  const to = slot === -1 && !stacked ? from : from + thickness
                  let start = stacked ? pos(lower[s]![i]!) : base
                  let end = value === null || slot === -1 ? start : pos(upper[s]![i]!)
                  const outer = (value ?? 0) >= 0 ? outermost[i]!.top === s : outermost[i]!.bottom === s
                  // A segment on another one starts a gap past it.
                  if (stacked && start !== base && end !== start) {
                    const direction = Math.sign(end - start)
                    start += direction * spec.gap
                    if (Math.sign(end - start) !== direction) end = start
                  }
                  const shape = (e: number) =>
                    barPath({
                      from,
                      to,
                      base: start,
                      end: e,
                      corner: outer || !stacked ? spec.barCorner : 0,
                      horizontal
                    })
                  return h.path
                    .key(`${i}`)
                    .class("md-chart__bar")
                    .attrs(morphAttributes({ d: shape(end) }, { d: shape(start) }))
                })
              )
          })
        })()

  // ---------- Active category ----------
  const rows: Array<TooltipRow> =
    active === null
      ? []
      : series.flatMap((row, s) =>
          shown(s)
            ? [
                {
                  key: `${s}`,
                  color: colorOf(s),
                  label: row.label,
                  value: (row.data[active] ?? null) === null ? "–" : format(row.data[active]!)
                }
              ]
            : []
        )
  const activeEnds =
    active === null
      ? []
      : series.flatMap((_, s) => (shown(s) && upper[s]![active] !== null ? [pos(upper[s]![active]!)] : []))
  const anchor = activeEnds.length === 0 ? base : activeEnds.reduce((a, b) => a + b, 0) / activeEnds.length
  const indicator =
    active === null
      ? null
      : kind === "bar"
        ? h.rect
            .key("state-layer")
            .class("md-chart__state-layer")
            .attrs(
              horizontal
                ? { x: "0", y: num(active * band), width: num(width), height: num(band) }
                : { x: num(active * band), y: "0", width: num(band), height: num(height) }
            )
        : h.line
            .key("crosshair")
            .class("md-chart__crosshair")
            .attrs({ x1: num(center(active)), x2: num(center(active)), y1: "0", y2: num(height) })
  const targets = labels.map((_, i) =>
    chart.target(
      h.rect
        .key(`target-${i}`)
        .class("md-chart__target")
        .attrs(
          horizontal
            ? { x: "0", y: num(i * band), width: num(width), height: num(band) }
            : { x: num(i * band), y: "0", width: num(band), height: num(height) }
        ),
      i
    )
  )

  const subhead = active === null ? "" : (labels[active] ?? "")
  return Frame(h, chart, {
    type: kind,
    modifiers: [...(stacked ? ["stacked"] : []), ...(horizontal ? ["horizontal"] : [])],
    label: options.label,
    title: options.title,
    legend:
      (options.legend ?? series.length > 1)
        ? series.map((row, s) => ({
            label: row.label,
            color: colorOf(s),
            mark: kind === "line" ? "line" : "filled"
          }))
        : null,
    legendLabel: options.legendLabel,
    axes: horizontal
      ? { x: valueLabels, y: categoryLabels }
      : { x: categoryLabels, y: valueLabels, yReserve: fullScale.ticks.map(fullTickText) },
    width,
    height,
    marks: [
      h.g.key("grid").class("md-chart__grid-lines").children(grid),
      indicator,
      h.g
        .key("marks")
        .class("md-chart__marks")
        .children(kind === "bar" ? bars : lines),
      h.g.key("targets").children(targets)
    ],
    tooltip:
      active === null
        ? null
        : horizontal
          ? { x: anchor, y: center(active), placement: "around", clearance: band * 0.32, subhead, rows }
          : { x: center(active), y: anchor, placement: "beside", subhead, rows },
    table: {
      head: ["", ...series.map((row) => row.label)],
      rows: labels.map((label, i) => [
        label,
        ...series.map((row) => ((row.data[i] ?? null) === null ? "–" : format(row.data[i]!)))
      ])
    },
    announce: chart.keyboard ? sentence(subhead, rows) : null,
    data: JSON.stringify([
      labels,
      series.map((row) => row.data),
      [...chart.hidden],
      options.stacked,
      options.smooth,
      options.zero,
      options.horizontal,
      options.min,
      options.max
    ])
  })
}

/** A line, area or bar chart under its `ChartState`; a non-finite value is a gap. */
export const SeriesChart = <M>(h: Html.H<M>, kind: Kind, given: SeriesChartOptions<M>) => {
  const options = { ...given, series: finiteSeries(given.series) }
  return ChartState(h, {
    key: options.key,
    props: {
      count: options.labels.length,
      series: options.series.length,
      ...(options.hidden === undefined ? {} : { hidden: [...options.hidden] }),
      ...(options.roleDescription === undefined ? {} : { roleDescription: options.roleDescription })
    },
    onEmit: { ToggledSeries: ({ hidden }) => options.onToggleSeries?.(hidden) },
    view: (chart) => draw(h, chart, kind, options)
  })
}
