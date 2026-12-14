/**
 * Radar charts: series of values on axes spread around a circle, read one
 * axis at a time (spec/extended/charts/specs.md).
 */
import type { Html } from "effect/ui/html"
import { className } from "../../../../Typography.ts"
import {
  arcPath,
  type ChartOptions,
  type ChartSeries,
  ChartState,
  fallbackWidth,
  formatTicks,
  formatValue,
  linearScale,
  morphAttributes,
  num,
  type Point,
  polar,
  seriesColor,
  spec
} from "../../../Chart.ts"
import {
  type ChartParts,
  finiteSeries,
  Frame,
  sentence,
  type TooltipRow,
  type TooltipSpec
} from "../../../internal/frame.ts"

export interface RadarChartOptions<M = never> extends ChartOptions<M> {
  readonly labels: ReadonlyArray<string>
  readonly series: ReadonlyArray<ChartSeries>
  readonly size?: number | undefined
  readonly max?: number | undefined
}

/** Room around the grid for the axis labels: a line of body small, and about eight characters. */
const LABEL_HEIGHT = 16
const LABEL_WIDTH = 64

const polygon = (points: ReadonlyArray<Point>) =>
  points.length === 0 ? "" : points.map((p, i) => `${i === 0 ? "M" : "L"}${num(p.x)} ${num(p.y)}`).join("") + "Z"

/** Connects consecutive non-null points around a radar loop, leaving gaps where values are null. */
const radarOutline = (points: ReadonlyArray<Point | null>): string => {
  const n = points.length
  if (n === 0) return ""
  if (points.every((p): p is Point => p !== null)) return polygon(points)
  // Start right after a gap so wrap-around segments stay contiguous.
  const firstGap = points.indexOf(null)
  let d = ""
  let open = false
  for (let offset = 1; offset <= n; offset++) {
    const p = points[(firstGap + offset) % n]!
    if (p === null) open = false
    else {
      d += `${open ? "L" : "M"}${num(p.x)} ${num(p.y)}`
      open = true
    }
  }
  return d
}

const draw = <M>(h: Html.H<M>, chart: ChartParts, options: RadarChartOptions<M>) => {
  const { labels, series } = options
  const width = chart.width ?? fallbackWidth
  const height = options.size ?? spec.radialSize
  const shown = (s: number) => !chart.hidden.has(s)
  const format = options.format ?? formatValue(options.locale)
  const colorOf = (s: number) => seriesColor(s, series[s]!.color, series.length)
  const cx = width / 2
  const cy = height / 2
  const radius = Math.max(0, Math.min(width / 2 - LABEL_WIDTH - spec.spacing, height / 2 - LABEL_HEIGHT - spec.spacing))
  const scale = linearScale(
    series.flatMap((row, s) => (shown(s) ? row.data.filter((v): v is number => v !== null) : [])),
    { zero: true, max: options.max }
  )
  const n = Math.max(1, labels.length)
  const angle = (i: number) => (i * 360) / n
  const at = (value: number, i: number) => polar(cx, cy, scale.fraction(Math.max(scale.min, value)) * radius, angle(i))

  const ticks = scale.ticks.filter((tick) => tick > scale.min)
  const tickText = options.format ?? formatTicks(scale.ticks, options.locale)
  const grid = [
    ...ticks.map((tick) =>
      h.path
        .key(`ring-${tick}`)
        .class("md-chart__grid")
        .attr("d", polygon(labels.map((_, i) => at(tick, i))))
    ),
    ...labels.map((_, i) => {
      const end = polar(cx, cy, radius, angle(i))
      return h.line
        .key(`spoke-${i}`)
        .class("md-chart__grid", "md-chart__spoke")
        .attr("data-active", chart.active === i ? "" : undefined)
        .attrs({ x1: num(cx), y1: num(cy), x2: num(end.x), y2: num(end.y) })
    })
  ]

  const active = chart.active
  const centerPoint = { x: cx, y: cy }
  const marks = series.map((row, s) => {
    const rawPoints: ReadonlyArray<Point | null> = labels.map((_, i) => {
      const value = row.data[i] ?? null
      return value === null ? null : at(value, i)
    })
    const complete = rawPoints.length > 0 && rawPoints.every((p): p is Point => p !== null)
    const enterPoints = rawPoints.map((p) => (p === null ? null : centerPoint))
    return h.g
      .key(`series-${s}`)
      .class("md-chart__series")
      .attr("data-hidden", shown(s) ? undefined : "")
      .style({ "--_color": colorOf(s) })
      .children(
        complete
          ? h.path
              .class("md-chart__area")
              .attrs(morphAttributes({ d: radarOutline(rawPoints) }, { d: radarOutline(enterPoints) }))
          : null,
        h.path
          .class("md-chart__line")
          .attrs(morphAttributes({ d: radarOutline(rawPoints) }, { d: radarOutline(enterPoints) })),
        rawPoints.map((p, i) =>
          p === null
            ? null
            : h.circle
                .key(`${i}`)
                .class("md-chart__point")
                .attr("data-active", active === i ? "" : undefined)
                .attrs({
                  r: num(spec.pointSize / 2 + spec.ringWidth / 2),
                  ...morphAttributes({ cx: num(p.x), cy: num(p.y) }, { cx: num(cx), cy: num(cy) })
                })
        )
      )
  })
  // Each axis owns the wedge around it, out past the labels.
  const half = 180 / n
  const targets = labels.map((_, i) =>
    chart.target(
      h.path
        .key(`target-${i}`)
        .class("md-chart__target")
        .attr("d", arcPath(cx, cy, 0, radius + LABEL_HEIGHT + spec.spacing, angle(i) - half, angle(i) + half)),
      i
    )
  )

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
  const subhead = active === null ? "" : (labels[active] ?? "")
  const anchor = active === null ? null : polar(cx, cy, radius, angle(active))
  const bisectorAngle = n > 1 ? 180 / n : 0
  const bisectorScale = n > 2 ? Math.cos(Math.PI / n) : 1

  // Outside the grid when there is room beside the labels; inside the plot on compact widths.
  const tooltip: TooltipSpec | null = (() => {
    if (anchor === null) return null
    const outsideSpace = width - (cx + radius + LABEL_WIDTH + spec.spacing)
    if (outsideSpace >= 140) {
      const side = anchor.x >= cx ? "right" : "left"
      return {
        x: side === "right" ? cx + radius + LABEL_WIDTH : cx - radius - LABEL_WIDTH,
        y: anchor.y,
        placement: "beside",
        side,
        subhead,
        rows
      }
    }
    return {
      x: anchor.x,
      y: anchor.y,
      placement: "around",
      clearance: spec.pointActiveSize / 2,
      subhead,
      rows
    }
  })()

  return Frame(h, chart, {
    type: "radar",
    label: options.label,
    title: options.title,
    legend:
      (options.legend ?? series.length > 1)
        ? series.map((row, s) => ({ label: row.label, color: colorOf(s), mark: "line" }))
        : null,
    legendLabel: options.legendLabel,
    axes: null,
    width,
    height,
    marks: [
      h.g.key("grid").class("md-chart__grid-lines").children(grid),
      h.g.key("marks").class("md-chart__marks").children(marks),
      h.g.key("targets").children(targets)
    ],
    overlay: [
      // Place radial ticks on the first polygon edge midpoint so they never collide
      // with the 12 o'clock label, spokes or data vertices.
      ...ticks.map((tick) => {
        const p = polar(cx, cy, scale.fraction(tick) * radius * bisectorScale, bisectorAngle)
        return h.span
          .key(`tick-${tick}`)
          .class("md-chart__radial-tick", className("bodySmall"))
          .attr("aria-hidden", "true")
          .style({ left: `${num(p.x)}px`, top: `${num(p.y)}px` })
          .children(tickText(tick))
      }),
      ...labels.map((label, i) => {
        const p = polar(cx, cy, radius + spec.spacing, angle(i))
        const sin = Math.sin((angle(i) * Math.PI) / 180)
        const cos = Math.cos((angle(i) * Math.PI) / 180)
        // Labels lean away from the grid: start-aligned on the right, end-aligned on the left.
        const x = Math.abs(sin) < 0.1 ? "-50%" : sin > 0 ? "0%" : "-100%"
        const y = Math.abs(cos) < 0.1 ? "-50%" : cos > 0 ? "-100%" : "0%"
        return h.span
          .key(`label-${i}`)
          .class("md-chart__point-label", className("bodySmall"))
          .attr("aria-hidden", "true")
          .style({ left: `${num(p.x)}px`, top: `${num(p.y)}px`, translate: `${x} ${y}` })
          .children(label)
      })
    ],
    tooltip,
    table: {
      head: ["", ...series.map((row) => row.label)],
      rows: labels.map((label, i) => [
        label,
        ...series.map((row) => ((row.data[i] ?? null) === null ? "–" : format(row.data[i]!)))
      ])
    },
    announce: chart.keyboard ? sentence(subhead, rows) : null,
    data: JSON.stringify([labels, series.map((row) => row.data), [...chart.hidden], options.max])
  })
}

/** A radar chart under its `ChartState`; a non-finite value is a gap. */
export const RadarChartView = <M>(h: Html.H<M>, given: RadarChartOptions<M>) => {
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
    view: (chart) => draw(h, chart, options)
  })
}
