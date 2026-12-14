/**
 * Pie, doughnut and polar area charts: slices of a circle, read one slice at
 * a time (spec/extended/charts/specs.md).
 */
import type { Html } from "effect/ui/html"
import { className } from "../../Typography.ts"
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
  polar,
  seriesColor,
  spec
} from "../Chart.ts"
import { type ChartParts, Frame, sentence, type TooltipRow, type TooltipSpec } from "./frame.ts"

export interface Slice {
  readonly label: string
  readonly value: number
  readonly color?: ChartColor | undefined
}

export interface DoughnutCenter {
  readonly value: string
  readonly label: string
}

export interface SliceChartOptions<M = never> extends ChartOptions<M> {
  readonly slices: ReadonlyArray<Slice>
  readonly size?: number | undefined
  /** The doughnut's hole, as a fraction of the radius. */
  readonly hole?: number | undefined
  /** What the doughnut's hole shows: a value over a label, or a function of the visible total. */
  readonly center?: DoughnutCenter | ((visibleTotal: number) => DoughnutCenter) | undefined
}

type Kind = "pie" | "doughnut" | "polar-area"

const draw = <M>(h: Html.H<M>, chart: ChartParts, kind: Kind, options: SliceChartOptions<M>) => {
  const { slices } = options
  const width = chart.width ?? fallbackWidth
  const height = options.size ?? spec.radialSize
  const shown = (i: number) => !chart.hidden.has(i) && slices[i]!.value > 0
  const format = options.format ?? formatValue(options.locale)
  const cx = width / 2
  const cy = height / 2
  const outer = Math.max(0, Math.min(width, height) / 2 - spec.sliceOffset)
  const inner = kind === "doughnut" ? outer * (options.hole ?? spec.doughnutHole) : 0
  const total = slices.reduce((sum, slice, i) => sum + (shown(i) ? slice.value : 0), 0)
  const count = slices.filter((_, i) => shown(i)).length
  const scale = linearScale(
    slices.flatMap((slice, i) => (shown(i) ? [slice.value] : [])),
    { zero: true }
  )
  const share = new Intl.NumberFormat(options.locale, { style: "percent", maximumFractionDigits: 1 })

  let angle = 0
  const geometry = slices.map((slice, i) => {
    const sweep = !shown(i)
      ? 0
      : kind === "polar-area"
        ? 360 / Math.max(1, count)
        : total === 0
          ? 0
          : (slice.value / total) * 360
    const start = angle
    angle += sweep
    const radius = kind === "polar-area" ? (shown(i) ? scale.fraction(slice.value) * outer : 0) : outer
    return { start, end: start + sweep, radius }
  })

  const active = chart.active
  const single = count === 1
  const marks = slices.map((slice, i) => {
    const { end, radius, start } = geometry[i]!
    const offset = active === i && shown(i) && !single ? polar(0, 0, spec.sliceOffset, (start + end) / 2) : null
    return chart.target(
      h.path
        .key(`${i}`)
        .class("md-chart__slice")
        .attr("data-active", active === i ? "" : undefined)
        .attr("data-hidden", shown(i) ? undefined : "")
        .attr("data-single", single && shown(i) ? "" : undefined)
        .style({
          "--_color": seriesColor(i, slice.color),
          translate: offset === null ? "0px 0px" : `${num(offset.x)}px ${num(offset.y)}px`
        })
        .attrs(
          morphAttributes(
            { arc: [cx, cy, inner, radius, start, end].map(num).join(" ") },
            {
              arc: [cx, cy, inner, kind === "polar-area" ? 0 : radius, 0, kind === "polar-area" ? end - start : 0]
                .map(num)
                .join(" ")
            }
          )
        ),
      i
    )
  })

  // The polar area's radial grid: a ring per tick, labelled centered on the 12 o'clock seam.
  const ticks = kind === "polar-area" ? scale.ticks.filter((tick) => tick > 0) : []
  const tickText = options.format ?? formatTicks(scale.ticks, options.locale)
  const grid = ticks.map((tick) =>
    h.circle
      .key(`ring-${tick}`)
      .class("md-chart__grid")
      .attrs({ cx: num(cx), cy: num(cy), r: num(scale.fraction(tick) * outer) })
  )

  const activeSlice = active === null || !shown(active) ? null : slices[active]!
  const rows: Array<TooltipRow> =
    active === null || activeSlice === null
      ? []
      : [
          {
            key: "value",
            color: seriesColor(active, activeSlice.color),
            label: kind === "polar-area" ? "" : total === 0 ? "" : share.format(activeSlice.value / total),
            value: format(activeSlice.value)
          }
        ]
  const activeGeometry = active === null ? null : geometry[active]!
  const midAngle = activeGeometry === null ? 0 : (activeGeometry.start + activeGeometry.end) / 2
  const middle = activeGeometry === null ? null : polar(cx, cy, (inner + activeGeometry.radius) / 2, midAngle)

  const tooltip: TooltipSpec | null = (() => {
    if (activeSlice === null || middle === null) return null
    // Place the doughnut tooltip beside the ring when there is room so it never covers the center label.
    if (kind === "doughnut" && width - (cx + outer + spec.sliceOffset) >= 140) {
      const side = middle.x >= cx ? "right" : "left"
      return {
        x: side === "right" ? cx + outer + spec.sliceOffset : cx - outer - spec.sliceOffset,
        y: middle.y,
        placement: "beside",
        side,
        subhead: activeSlice.label,
        rows
      }
    }
    return {
      x: middle.x,
      y: middle.y,
      placement: "around",
      clearance: spec.sliceOffset,
      subhead: activeSlice.label,
      rows
    }
  })()

  const center =
    kind === "doughnut" && options.center !== undefined
      ? typeof options.center === "function"
        ? options.center(total)
        : options.center
      : undefined

  return Frame(h, chart, {
    type: kind,
    label: options.label,
    title: options.title,
    legend:
      options.legend === false
        ? null
        : slices.map((slice, i) => ({ label: slice.label, color: seriesColor(i, slice.color), mark: "filled" })),
    legendLabel: options.legendLabel,
    axes: null,
    width,
    height,
    marks: [
      h.g.key("grid").class("md-chart__grid-lines").children(grid),
      h.g.key("marks").class("md-chart__marks").children(marks)
    ],
    overlay: [
      ...ticks.map((tick) =>
        h.span
          .key(`tick-${tick}`)
          .class("md-chart__radial-tick", className("bodySmall"))
          .attr("aria-hidden", "true")
          .style({ left: `${num(cx)}px`, top: `${num(cy - scale.fraction(tick) * outer)}px` })
          .children(tickText(tick))
      ),
      center !== undefined
        ? h.div
            .key("center")
            .class("md-chart__center")
            .attr("aria-hidden", "true")
            .style({ left: `${num(cx)}px`, top: `${num(cy)}px`, maxWidth: `${num(inner * 2 - 16)}px` })
            .children(
              h.span.class("md-chart__center-value", className("headlineSmall")).children(center.value),
              h.span.class("md-chart__center-label", className("bodySmall")).children(center.label)
            )
        : null
    ],
    tooltip,
    table: {
      head: ["", options.label],
      rows: slices.map((slice) => [slice.label, format(slice.value)])
    },
    announce: chart.keyboard && activeSlice !== null ? sentence(activeSlice.label, rows) : null,
    data: JSON.stringify([slices.map((slice) => slice.value), [...chart.hidden], options.hole])
  })
}

/** A pie, doughnut or polar area chart under its `ChartState`; a non-finite value counts as 0. */
export const SliceChart = <M>(h: Html.H<M>, kind: Kind, given: SliceChartOptions<M>) => {
  const options = {
    ...given,
    slices: given.slices.map((slice) => (Number.isFinite(slice.value) ? slice : { ...slice, value: 0 }))
  }
  return ChartState(h, {
    key: options.key,
    props: {
      count: options.slices.length,
      series: options.slices.length,
      seriesOf: options.slices.map((slice, i) => (slice.value > 0 ? i : -1)),
      toggleable: options.slices.flatMap((slice, i) => (slice.value > 0 ? [i] : [])),
      ...(options.hidden === undefined ? {} : { hidden: [...options.hidden] }),
      ...(options.roleDescription === undefined ? {} : { roleDescription: options.roleDescription })
    },
    onEmit: { ToggledSeries: ({ hidden }) => options.onToggleSeries?.(hidden) },
    view: (chart) => draw(h, chart, kind, options)
  })
}
