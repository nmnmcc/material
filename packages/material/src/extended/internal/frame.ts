/**
 * The frame every chart draws: title, legend, axes, the plot with its SVG,
 * the tooltip, the data table and the status region
 * (spec/extended/charts/specs.md, Anatomy).
 */
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Ripple, TouchTarget } from "../../Ripple.ts"
import { className } from "../../Typography.ts"
import { type ChartState, MorphChart, num, spec } from "../Chart.ts"

/** The parts `ChartState` gives a chart's view. */
export type ChartParts = Parameters<NonNullable<Parameters<typeof ChartState>[1]["view"]>>[0]

/** A label along an axis, `at` px from the plot's left or top. */
export interface AxisLabel {
  readonly key: string
  readonly text: string
  readonly at: number
}

/** A legend item: what the key looks like follows the mark. */
export interface LegendEntry {
  readonly label: string
  readonly color: string
  readonly mark: "line" | "filled"
}

export interface TooltipRow {
  readonly key: string
  readonly color: string | null
  readonly label: string
  readonly value: string
}

/**
 * The tooltip of the active datum at `x`, `y`. `beside` puts it on the
 * roomier side of a crosshair; `around` above or below a mark of radius
 * `clearance`.
 */
export interface TooltipSpec {
  readonly x: number
  readonly y: number
  readonly placement: "beside" | "around"
  /** The side of the crosshair a `beside` tooltip takes; the roomier one by default. */
  readonly side?: "left" | "right" | undefined
  readonly clearance?: number | undefined
  readonly subhead: string
  readonly subheadColor?: string | undefined
  readonly rows: ReadonlyArray<TooltipRow>
}

export interface TableSpec {
  readonly head: ReadonlyArray<string>
  readonly rows: ReadonlyArray<ReadonlyArray<string>>
}

export interface FrameOptions<M> {
  readonly type: string
  /** Modifiers of the root, such as `stacked`. */
  readonly modifiers?: ReadonlyArray<string> | undefined
  readonly label: string
  readonly title?: string | undefined
  readonly legend: ReadonlyArray<LegendEntry> | null
  readonly legendLabel?: string | undefined
  readonly axes: {
    readonly x: ReadonlyArray<AxisLabel>
    readonly y: ReadonlyArray<AxisLabel>
    /** Extra tick strings (e.g. from hidden series) that reserve Y-axis width so toggling never shifts the plot. */
    readonly yReserve?: ReadonlyArray<string> | undefined
  } | null
  readonly width: number
  readonly height: number
  readonly marks: View.Children<M, never>
  readonly overlay?: View.Children<M, never> | undefined
  readonly tooltip: TooltipSpec | null
  readonly table: TableSpec
  /** What the status region reads while the keyboard moves the active datum. */
  readonly announce: string | null
  /** Changes whenever the marks should move to new data. */
  readonly data: string
}

const px = (n: number) => `${num(n)}px`

const Legend = <M>(h: Html.H<M>, chart: ChartParts, entries: ReadonlyArray<LegendEntry>, label?: string) =>
  h.div
    .class("md-chart__legend")
    .attrs({ role: "group", "aria-label": label ?? "Legend" })
    .children(
      entries.map((entry, series) =>
        chart
          .toggle(
            h.button
              .key(`${series}`)
              .class("md-chart__legend-item", "md-interactive", className("labelLarge"))
              .attr("data-mark", entry.mark),
            series
          )
          .children(
            Ripple(h),
            TouchTarget(h),
            h.span.class("md-chart__legend-key").attr("aria-hidden", "true").style({ "--_color": entry.color }),
            h.span.class("md-chart__legend-label").children(entry.label)
          )
      )
    )

const Tooltip = <M>(h: Html.H<M>, tooltip: TooltipSpec, width: number, height: number) => {
  const gap = spec.spacing
  const clearance = tooltip.clearance ?? 0
  // Free space is shared between two spacers in proportion to where the datum
  // is, so the tooltip stays inside the plot and as near the datum as it can.
  const region = (() => {
    if (tooltip.placement === "beside") {
      const side = tooltip.side ?? (tooltip.x <= width / 2 ? "right" : "left")
      const avail = side === "right" ? width - tooltip.x - gap : tooltip.x - gap
      // On narrow plots, keep the region inside the plot instead of overflowing.
      if (avail < Math.min(width * 0.45, 160)) {
        return {
          left: 0,
          top: 0,
          width,
          height,
          h: side === "right" ? [1, 0] : [0, 1],
          v: [tooltip.y, height - tooltip.y]
        }
      }
      return side === "right"
        ? {
            left: tooltip.x + gap,
            top: 0,
            width: avail,
            height,
            h: [0, 1],
            v: [tooltip.y, height - tooltip.y]
          }
        : { left: 0, top: 0, width: avail, height, h: [1, 0], v: [tooltip.y, height - tooltip.y] }
    }
    return tooltip.y >= height / 2
      ? { left: 0, top: 0, width, height: tooltip.y - clearance - gap, h: [tooltip.x, width - tooltip.x], v: [1, 0] }
      : {
          left: 0,
          top: tooltip.y + clearance + gap,
          width,
          height: height - tooltip.y - clearance - gap,
          h: [tooltip.x, width - tooltip.x],
          v: [0, 1]
        }
  })()
  const spacer = (grow: number) => h.span.class("md-chart__spacer").style({ flexGrow: num(Math.max(0, grow)) })
  return h.div
    .key("tooltip")
    .class("md-chart__tooltip-region")
    .attr("aria-hidden", "true")
    .style({
      left: px(region.left),
      top: px(region.top),
      width: px(Math.max(0, region.width)),
      height: px(Math.max(0, region.height))
    })
    .children(
      spacer(region.v[0]!),
      h.div.class("md-chart__tooltip-row").children(
        spacer(region.h[0]!),
        h.div.class("md-chart__tooltip").children(
          h.div
            .class("md-chart__tooltip-subhead", className("titleSmall"))
            .children(
              tooltip.subheadColor === undefined
                ? null
                : h.span.class("md-chart__tooltip-key").style({ "--_color": tooltip.subheadColor }),
              h.span.children(tooltip.subhead)
            ),
          tooltip.rows.map((row) =>
            h.div
              .key(row.key)
              .class("md-chart__tooltip-item")
              .children(
                row.color === null ? null : h.span.class("md-chart__tooltip-key").style({ "--_color": row.color }),
                h.span.class("md-chart__tooltip-label", className("bodyMedium")).children(row.label),
                h.span.class("md-chart__tooltip-value", className("labelLarge")).children(row.value)
              )
          )
        ),
        spacer(region.h[1]!)
      ),
      spacer(region.v[1]!)
    )
}

const Table = <M>(h: Html.H<M>, label: string, table: TableSpec) =>
  h.table
    .class("md-visually-hidden")
    .children(
      h.caption.children(label),
      h.thead.children(
        h.tr.children(
          table.head.map((cell, i) =>
            i === 0 && cell === "" ? h.td.key(`${i}`) : h.th.key(`${i}`).attr("scope", "col").children(cell)
          )
        )
      ),
      h.tbody.children(
        table.rows.map((row, r) =>
          h.tr
            .key(`${r}`)
            .children(
              row.map((cell, i) =>
                i === 0 ? h.th.key(`${i}`).attr("scope", "row").children(cell) : h.td.key(`${i}`).children(cell)
              )
            )
        )
      )
    )

/** The figure of a chart around its marks. */
export const Frame = <M>(h: Html.H<M>, chart: ChartParts, options: FrameOptions<M>) => {
  const { height, width } = options
  return h.figure
    .class("md-chart", `md-chart--${options.type}`, ...(options.modifiers ?? []).map((m) => `md-chart--${m}`))
    .children(
      options.title === undefined
        ? null
        : h.figcaption.class("md-chart__title", className("titleMedium")).children(options.title),
      options.legend === null ? null : Legend(h, chart, options.legend, options.legendLabel),
      h.div
        .class("md-chart__frame", options.axes === null ? "md-chart__frame--radial" : "md-chart__frame--axes")
        .style({ "--_plot-height": px(height), "--_plot-width": px(width) })
        .children(
          options.axes === null
            ? null
            : h.div
                .class("md-chart__axis", "md-chart__axis--y", className("bodySmall"))
                .attr("aria-hidden", "true")
                .children(
                  (options.axes.yReserve ?? []).map((text, i) =>
                    h.span.key(`reserve-${i}`).class("md-chart__tick", "md-chart__tick--sizer").children(text)
                  ),
                  options.axes.y.map((label) =>
                    h.span
                      .key(label.key)
                      .class("md-chart__tick")
                      .style({ "--_at": px(label.at) })
                      .children(label.text)
                  )
                ),
          chart.plot(h.div.class("md-chart__plot", "md-focus-ring").attr("aria-label", options.label)).children(
            h.svg
              .class("md-chart__svg")
              .attrs({
                "aria-hidden": "true",
                // Until the plot is measured, the marks are laid out at the
                // fallback width and stretched to the plot.
                ...(chart.width === null
                  ? { viewBox: `0 0 ${num(width)} ${num(height)}`, preserveAspectRatio: "none" }
                  : {})
              })
              .onMount(MorphChart({ data: options.data, size: `${num(width)}x${num(height)}` }))
              .children(options.marks),
            options.overlay ?? null,
            options.tooltip === null ? null : Tooltip(h, options.tooltip, width, height)
          ),
          options.axes === null
            ? null
            : h.div
                .class("md-chart__axis", "md-chart__axis--x", className("bodySmall"))
                .attr("aria-hidden", "true")
                .children(
                  options.axes.x.map((label) =>
                    h.span
                      .key(label.key)
                      .class("md-chart__tick")
                      .style({ "--_at": px(label.at) })
                      .children(label.text)
                  )
                )
        ),
      Table(h, options.label, options.table),
      h.div
        .class("md-visually-hidden")
        .attrs({ role: "status", "aria-live": "polite" })
        .children(options.announce ?? "")
    )
}

/** Category labels that fit side by side along `length` px: every `step`th. */
export const labelStep = (labels: ReadonlyArray<string>, length: number): number => {
  const widest = labels.reduce((max, label) => Math.max(max, label.length), 1)
  // Body small averages about 7px a character; 16px keeps labels apart.
  const fit = Math.max(1, Math.floor(length / (widest * 7 + 16)))
  return Math.max(1, Math.ceil(labels.length / fit))
}

/** Joins a row of the tooltip into one sentence for the status region. */
export const sentence = (subhead: string, rows: ReadonlyArray<TooltipRow>): string =>
  [subhead, ...rows.map((row) => (row.label === "" ? row.value : `${row.label}: ${row.value}`))].join(", ")

/**
 * A value a chart can place: a non-finite one (`NaN`, `Infinity`, as `0 / 0`
 * makes) is a gap, as `null` is, instead of an unparsable path.
 */
export const finite = (value: number | null | undefined): number | null =>
  value === null || value === undefined || !Number.isFinite(value) ? null : value

/** `series` with every non-finite value a gap. */
export const finiteSeries = <S extends { readonly data: ReadonlyArray<number | null> }>(
  series: ReadonlyArray<S>
): ReadonlyArray<S> => series.map((row) => ({ ...row, data: row.data.map(finite) }))
