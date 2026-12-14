/**
 * Chart: what every chart shares. The palette, scales, number formats and
 * path geometry, and `ChartState`, the headless component that owns the
 * active datum, the hidden series and the plot's width.
 *
 * @see spec/extended/charts/specs.md
 *
 * **Anatomy** A chart is a `<figure>`: an optional title, the legend, the
 * plot, and a data table that only assistive technology reads. The plot is
 * an SVG of marks under an HTML layer of axis labels and the tooltip, so
 * text is laid out by the browser in the type scale.
 *
 * **Behaviour** `ChartState` measures the plot, so marks are laid out in
 * real pixels at any width; until then they are drawn at 600px and scaled.
 * `MorphChart` moves every mark from where it is to where the data puts it,
 * on the theme's default spatial spring; marks enter from the baseline, the
 * center, radius 0 or zero angle.
 *
 * **Accessibility** The plot is one tab stop: a group named by the chart's
 * label, with the role description `"chart"` (overridable via
 * `roleDescription`). Arrow keys, Home and End move through visible data,
 * Escape clears an active datum, and a status region reads it. Legend items
 * are toggle buttons; the last shown item is marked `aria-disabled="true"`.
 *
 * **Deviations** Material 3 has no charts: `spec/extended/charts/` defines
 * them on its foundations. Types, data and options follow Chart.js.
 *
 * @example
 * ```ts
 * import { linearScale, seriesColor } from "@nmnmcc/material/extended/Chart"
 *
 * const scale = linearScale([12, 87, 40])
 *
 * console.log(scale.ticks) // [0, 25, 50, 75, 100]
 * console.log(seriesColor(0)) // "var(--md-chart-color-1, light-dark(#1365cc, #74a5ff))"
 * ```
 *
 * @since 0.3.0
 */
import { hexFromArgb, TonalPalette } from "@material/material-color-utilities"
import { Effect, Queue, Schema, Stream } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ColorRole, cssVariable } from "../Color.ts"

// ---------------------------------------------------------------------------
// Specs (md.comp.chart)
// ---------------------------------------------------------------------------

/**
 * The numbers of `spec/extended/charts/specs.md`, in dp.
 *
 * @category tokens
 * @since 0.3.0
 */
export const spec = {
  plotHeight: 240,
  radialSize: 240,
  /** Title to legend, legend to plot, axis labels to plot, tooltip to datum. */
  spacing: 8,
  lineWidth: 2,
  pointSize: 8,
  pointActiveSize: 12,
  ringWidth: 2,
  activeRingWidth: 3,
  pointTargetSize: 24,
  areaOpacity: 0.12,
  stackedAreaOpacity: 0.38,
  barCategoryFraction: 0.64,
  barMaxThickness: 24,
  barCorner: 4,
  /** Between bars of a group, between stacked segments and between slices. */
  gap: 2,
  bubbleMinRadius: 4,
  bubbleMaxRadius: 24,
  doughnutHole: 0.5,
  sliceOffset: 8,
  tooltipMaxWidth: 312
} as const

// ---------------------------------------------------------------------------
// Palette
// ---------------------------------------------------------------------------

/**
 * The eight custom color roles of the chart palette: a hue at chroma 60
 * (HCT) and its tones in light, dark and high-contrast schemes.
 *
 * @category tokens
 * @since 0.3.0
 */
export const paletteRoles = [
  { hue: 265, chroma: 60, light: 44, dark: 68, highContrast: 32, darkHighContrast: 82 },
  { hue: 60, chroma: 60, light: 50, dark: 58, highContrast: 36, darkHighContrast: 74 },
  { hue: 180, chroma: 60, light: 44, dark: 76, highContrast: 36, darkHighContrast: 88 },
  { hue: 25, chroma: 60, light: 42, dark: 62, highContrast: 22, darkHighContrast: 72 },
  { hue: 295, chroma: 60, light: 50, dark: 76, highContrast: 36, darkHighContrast: 72 },
  { hue: 95, chroma: 60, light: 40, dark: 76, highContrast: 28, darkHighContrast: 86 },
  { hue: 330, chroma: 60, light: 46, dark: 62, highContrast: 32, darkHighContrast: 72 },
  { hue: 145, chroma: 60, light: 40, dark: 58, highContrast: 22, darkHighContrast: 72 }
] as const

/**
 * A slot of the chart palette, 1 to 8.
 *
 * @category schemas
 * @since 0.3.0
 */
export const ChartSlot = Schema.Literals([1, 2, 3, 4, 5, 6, 7, 8])

/**
 * A slot of the chart palette.
 *
 * @category models
 * @since 0.3.0
 */
export type ChartSlot = typeof ChartSlot.Type

/**
 * What a series or slice is painted with: a palette slot, or any Material
 * color role.
 *
 * @category schemas
 * @since 0.3.0
 */
export const ChartColor = Schema.Union([ChartSlot, ColorRole])

/**
 * A palette slot or a color role.
 *
 * @category models
 * @since 0.3.0
 */
export type ChartColor = typeof ChartColor.Type

const tone = (hue: number, chroma: number, t: number) => hexFromArgb(TonalPalette.fromHueAndChroma(hue, chroma).tone(t))

const palette = paletteRoles.map((role) => ({
  light: tone(role.hue, role.chroma, role.light),
  dark: tone(role.hue, role.chroma, role.dark),
  highContrast: tone(role.hue, role.chroma, role.highContrast),
  darkHighContrast: tone(role.hue, role.chroma, role.darkHighContrast)
}))

/**
 * The light, dark and high-contrast colors of a palette slot.
 *
 * @category utils
 * @since 0.3.0
 */
export const paletteColor = (
  slot: ChartSlot
): {
  readonly light: string
  readonly dark: string
  readonly highContrast: string
  readonly darkHighContrast: string
} => palette[slot - 1]!

/**
 * A chart color as a CSS value. A slot reads `--md-chart-color-<slot>`
 * first (defined in `@nmnmcc/material/extended/styles.css` with high-contrast
 * overrides), so an app can repaint the palette.
 *
 * @category utils
 * @since 0.3.0
 */
export const colorValue = (color: ChartColor): string => {
  if (typeof color === "string") return `var(${cssVariable(color)})`
  const { dark, light } = paletteColor(color)
  return `var(--md-chart-color-${color}, light-dark(${light}, ${dark}))`
}

const slots: ReadonlyArray<ChartSlot> = [1, 2, 3, 4, 5, 6, 7, 8]

/**
 * The color of the series or slice at `index`: its own, `primary` for a
 * single-series chart (`total === 1`), or the palette slot of its position.
 * Series keep their slot when others are hidden.
 *
 * @category utils
 * @since 0.3.0
 */
export const seriesColor = (index: number, color?: ChartColor, total?: number): string => {
  if (color !== undefined) return colorValue(color)
  if (total === 1) return colorValue("primary")
  return colorValue(slots[index % slots.length]!)
}

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

/**
 * A named row of values, one per category label; `null` leaves a gap.
 *
 * @category models
 * @since 0.3.0
 */
export interface ChartSeries {
  readonly label: string
  readonly data: ReadonlyArray<number | null>
  readonly color?: ChartColor | undefined
}

/**
 * What every chart takes.
 *
 * - `label`: the accessible name of the plot and the caption of its table.
 * - `title`: a visible title above the chart.
 * - `legend`: shown by default for two or more series, and for slices.
 * - `format`: how values read in axis labels, the tooltip and the table.
 * - `locale`: the locale of the default formats.
 * - `legendLabel`: the accessible name of the legend group (`"Legend"`).
 * - `roleDescription`: the spoken role description of the plot (`"chart"`).
 * - `hidden`: controlled hidden series indices; omitted to let the chart own them.
 * - `onToggleSeries`: fires with the next hidden series indices on legend toggle.
 * - `key`: tells apart two charts drawn by one component.
 *
 * @category models
 * @since 0.3.0
 */
export interface ChartOptions<M = never> {
  readonly key?: string | undefined
  readonly label: string
  readonly title?: string | undefined
  readonly legend?: boolean | undefined
  readonly format?: ((value: number) => string) | undefined
  readonly locale?: string | undefined
  readonly legendLabel?: string | undefined
  readonly roleDescription?: string | undefined
  readonly hidden?: ReadonlyArray<number> | undefined
  readonly onToggleSeries?: ((hidden: ReadonlyArray<number>) => M) | undefined
}

// ---------------------------------------------------------------------------
// Scales and formats
// ---------------------------------------------------------------------------

/**
 * A step of 1, 2, 2.5 or 5 times a power of ten near `span / count`.
 *
 * @category utils
 * @since 0.3.0
 */
export const niceStep = (span: number, count: number): number => {
  if (!(span > 0) || count < 1) return 1
  const raw = span / count
  const power = 10 ** Math.floor(Math.log10(raw))
  const fraction = raw / power
  return (fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10) * power
}

/**
 * A linear scale over a domain with rounded ends and ticks.
 *
 * @category models
 * @since 0.3.0
 */
export interface Scale {
  readonly min: number
  readonly max: number
  readonly ticks: ReadonlyArray<number>
  /** Where `value` falls, from 0 at `min` to 1 at `max`. */
  readonly fraction: (value: number) => number
}

const clean = (n: number, step: number) => (Math.abs(n) < step * 1e-9 ? 0 : Number(n.toPrecision(12)))

/**
 * A linear scale with 3 to 6 ticks over `values`, reaching zero unless
 * `zero` is false. `min` and `max` fix an end.
 *
 * @category utils
 * @since 0.3.0
 */
export const linearScale = (
  values: Iterable<number>,
  options: {
    readonly zero?: boolean | undefined
    readonly min?: number | undefined
    readonly max?: number | undefined
    readonly ticks?: number | undefined
  } = {}
): Scale => {
  let low = Infinity
  let high = -Infinity
  for (const value of values) {
    if (!Number.isFinite(value)) continue
    low = Math.min(low, value)
    high = Math.max(high, value)
  }
  if (low === Infinity) [low, high] = [0, 1]
  if (options.zero !== false) [low, high] = [Math.min(low, 0), Math.max(high, 0)]
  if (options.min !== undefined) low = options.min
  if (options.max !== undefined) high = options.max
  if (low > high) [low, high] = [high, low]
  if (low === high) [low, high] = low === 0 ? [0, 1] : [low - Math.abs(low) / 2, high + Math.abs(high) / 2]
  const step = niceStep(high - low, Math.max(1, (options.ticks ?? 5) - 1))
  const fixedMin = options.min !== undefined && options.max !== undefined && options.min >= options.max
  const min = options.min !== undefined && !fixedMin ? options.min : clean(Math.floor(low / step) * step, step)
  const max = options.max !== undefined && !fixedMin ? options.max : clean(Math.ceil(high / step) * step, step)
  const ticks: Array<number> = []
  for (let tick = Math.ceil(min / step - 1e-9) * step; tick <= max + step * 1e-6; tick += step) {
    const next = clean(tick, step)
    if (ticks.at(-1) !== next) ticks.push(next)
  }
  return { min, max, ticks, fraction: (value) => (max === min ? 0 : (value - min) / (max - min)) }
}

/**
 * The default value format: grouped digits, at most two decimals.
 *
 * @category utils
 * @since 0.3.0
 */
export const formatValue =
  (locale?: string) =>
  (value: number): string =>
    new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)

/**
 * The format of axis ticks: grouped digits, compact (10K) once a tick
 * reaches 10,000.
 *
 * @category utils
 * @since 0.3.0
 */
export const formatTicks = (ticks: ReadonlyArray<number>, locale?: string): ((value: number) => string) => {
  const compact = ticks.some((tick) => Math.abs(tick) >= 10_000)
  const format = new Intl.NumberFormat(locale, compact ? { notation: "compact" } : { maximumFractionDigits: 2 })
  return (value) => format.format(value)
}

// ---------------------------------------------------------------------------
// Geometry
// ---------------------------------------------------------------------------

/**
 * A number for path data: three decimals at most.
 *
 * @category utils
 * @since 0.3.0
 */
export const num = (n: number): string => {
  const s = n.toFixed(3).replace(/\.?0+$/, "")
  return s === "-0" ? "0" : s
}

/**
 * A point of a plot, in px from its top left.
 *
 * @category models
 * @since 0.3.0
 */
export interface Point {
  readonly x: number
  readonly y: number
}

/** Fritsch–Carlson tangents: a curve through the points that never overshoots them. */
const monotoneTangents = (points: ReadonlyArray<Point>): Array<number> => {
  const n = points.length
  if (n < 2) return [0]
  const slopes: Array<number> = []
  for (let i = 0; i < n - 1; i++) {
    const dx = points[i + 1]!.x - points[i]!.x
    slopes.push(dx === 0 ? 0 : (points[i + 1]!.y - points[i]!.y) / dx)
  }
  const tangents = points.map((_, i) =>
    i === 0
      ? slopes[0]!
      : i === n - 1
        ? slopes[n - 2]!
        : slopes[i - 1]! * slopes[i]! <= 0
          ? 0
          : (slopes[i - 1]! + slopes[i]!) / 2
  )
  for (let i = 0; i < n - 1; i++) {
    const slope = slopes[i]!
    if (slope === 0) {
      tangents[i] = 0
      tangents[i + 1] = 0
      continue
    }
    const a = tangents[i]! / slope
    const b = tangents[i + 1]! / slope
    const h = Math.hypot(a, b)
    if (h > 3) {
      tangents[i] = (3 / h) * a * slope
      tangents[i + 1] = (3 / h) * b * slope
    }
  }
  return tangents
}

/**
 * SVG path data through `points`, straight or as a monotone curve. A `null`
 * breaks the line. Every segment is a cubic, so two paths of the same points
 * interpolate.
 *
 * @category utils
 * @since 0.3.0
 */
export const linePath = (points: ReadonlyArray<Point | null>, smooth: boolean): string => {
  const runs: Array<Array<Point>> = [[]]
  for (const point of points) {
    if (point === null) runs.push([])
    else runs.at(-1)!.push(point)
  }
  return runs
    .filter((run) => run.length > 0)
    .map((run) => {
      const tangents = smooth ? monotoneTangents(run) : run.map(() => 0)
      let d = `M${num(run[0]!.x)} ${num(run[0]!.y)}`
      for (let i = 1; i < run.length; i++) {
        const a = run[i - 1]!
        const b = run[i]!
        const third = (b.x - a.x) / 3
        const [c1, c2] = smooth
          ? [
              { x: a.x + third, y: a.y + third * tangents[i - 1]! },
              { x: b.x - third, y: b.y - third * tangents[i]! }
            ]
          : [
              { x: a.x + (b.x - a.x) / 3, y: a.y + (b.y - a.y) / 3 },
              { x: b.x - (b.x - a.x) / 3, y: b.y - (b.y - a.y) / 3 }
            ]
        d += `C${num(c1.x)} ${num(c1.y)} ${num(c2.x)} ${num(c2.y)} ${num(b.x)} ${num(b.y)}`
      }
      return d
    })
    .join("")
}

/**
 * SVG path data for a bar from `base` to `end` along the value axis, across
 * `from`..`to`: corners of `corner` at the data end, square at the base.
 * Quadratic corners keep one command list for any bar, so bars interpolate.
 *
 * @category utils
 * @since 0.3.0
 */
export const barPath = (options: {
  readonly from: number
  readonly to: number
  readonly base: number
  readonly end: number
  readonly corner: number
  readonly horizontal: boolean
}): string => {
  const { base, end, from, horizontal, to } = options
  const length = Math.abs(end - base)
  const r = Math.max(0, Math.min(options.corner, (to - from) / 2, length))
  const sign = end < base ? -1 : 1
  const inner = end - sign * r
  const xy = (along: number, across: number) =>
    horizontal ? `${num(along)} ${num(across)}` : `${num(across)} ${num(along)}`
  return (
    `M${xy(base, from)}L${xy(inner, from)}Q${xy(end, from)} ${xy(end, from + r)}` +
    `L${xy(end, to - r)}Q${xy(end, to)} ${xy(inner, to)}L${xy(base, to)}Z`
  )
}

/**
 * The point at `angle` degrees clockwise from 12 o'clock, `radius` from the
 * center.
 *
 * @category utils
 * @since 0.3.0
 */
export const polar = (cx: number, cy: number, radius: number, angle: number): Point => {
  const a = (angle * Math.PI) / 180
  return { x: cx + radius * Math.sin(a), y: cy - radius * Math.cos(a) }
}

/**
 * SVG path data for a ring sector between radii `inner` and `outer`, from
 * `start` to `end` degrees clockwise from 12 o'clock. A pie slice has
 * `inner` 0. A full 360° circle draws two semicircles without a radial seam.
 *
 * @category utils
 * @since 0.3.0
 */
export const arcPath = (cx: number, cy: number, inner: number, outer: number, start: number, end: number): string => {
  const rInner = Math.max(0, inner)
  const rOuter = Math.max(0, outer)
  const rawSweep = Math.max(end - start, 0)
  if (rawSweep >= 359.999) {
    const outerCircle =
      `M${num(cx)} ${num(cy - rOuter)}A${num(rOuter)} ${num(rOuter)} 0 1 1 ${num(cx)} ${num(cy + rOuter)}` +
      `A${num(rOuter)} ${num(rOuter)} 0 1 1 ${num(cx)} ${num(cy - rOuter)}Z`
    if (rInner <= 0) return outerCircle
    return (
      outerCircle +
      `M${num(cx)} ${num(cy - rInner)}A${num(rInner)} ${num(rInner)} 0 1 0 ${num(cx)} ${num(cy + rInner)}` +
      `A${num(rInner)} ${num(rInner)} 0 1 0 ${num(cx)} ${num(cy - rInner)}Z`
    )
  }
  const sweep = Math.min(rawSweep, 359.999)
  const large = sweep > 180 ? 1 : 0
  const a = polar(cx, cy, rOuter, start)
  const b = polar(cx, cy, rOuter, start + sweep)
  const c = polar(cx, cy, rInner, start + sweep)
  const d = polar(cx, cy, rInner, start)
  return (
    `M${num(a.x)} ${num(a.y)}A${num(rOuter)} ${num(rOuter)} 0 ${large} 1 ${num(b.x)} ${num(b.y)}` +
    `L${num(c.x)} ${num(c.y)}A${num(rInner)} ${num(rInner)} 0 ${large} 0 ${num(d.x)} ${num(d.y)}Z`
  )
}

// ---------------------------------------------------------------------------
// Motion
// ---------------------------------------------------------------------------

const NUMBER = /-?\d*\.?\d+(?:e-?\d+)?/g

/** `from` a fraction `t` of the way to `to`, when both have the same skeleton. */
const mix = (from: string, to: string, t: number, min?: number): string | null => {
  if (from.replace(NUMBER, "#") !== to.replace(NUMBER, "#")) return null
  const targets = to.match(NUMBER) ?? []
  let i = 0
  return from.replace(NUMBER, (n) => {
    const value = Number(n) + (Number(targets[i++]) - Number(n)) * t
    return num(min === undefined ? value : Math.max(min, value))
  })
}

/** Clamps angles to [0, 1] so slices never wrap past 360° while outer radius can still spring. */
const mixArc = (from: string, to: string, t: number): string => {
  const a = from.split(" ").map(Number)
  const b = to.split(" ").map(Number)
  if (a.length !== 6 || b.length !== 6) return to
  const clamped = Math.min(Math.max(t, 0), 1)
  return [
    a[0]! + (b[0]! - a[0]!) * clamped,
    a[1]! + (b[1]! - a[1]!) * clamped,
    Math.max(0, a[2]! + (b[2]! - a[2]!) * clamped),
    Math.max(0, a[3]! + (b[3]! - a[3]!) * t),
    a[4]! + (b[4]! - a[4]!) * clamped,
    a[5]! + (b[5]! - a[5]!) * clamped
  ]
    .map(num)
    .join(" ")
}

type Geometry = Readonly<Record<string, string>>

const parseGeometry = (text: string | null): Geometry | undefined => {
  if (text === null || text === "") return undefined
  const geometry: Record<string, string> = {}
  for (const pair of text.split(";")) {
    const at = pair.indexOf("=")
    if (at > 0) geometry[pair.slice(0, at)] = pair.slice(at + 1)
  }
  return geometry
}

/** The path of an `arc` geometry, `cx cy inner outer start end`. */
const arcFrom = (value: string): string => {
  const [cx = 0, cy = 0, inner = 0, outer = 0, start = 0, end = 0] = value.split(" ").map(Number)
  return arcPath(cx, cy, inner, outer, start, end)
}

/**
 * The attributes a mark gives `MorphChart`: its geometry, written both as
 * the attributes themselves and as `data-geometry`, and where it enters from
 * as `data-enter`. An `arc` is `cx cy inner outer start end` and draws `d`.
 *
 * @category utils
 * @since 0.3.0
 */
export const morphAttributes = (geometry: Geometry, enter?: Geometry): Record<string, string> => {
  const encode = (g: Geometry) =>
    Object.entries(g)
      .map(([name, value]) => `${name}=${value}`)
      .join(";")
  const attributes: Record<string, string> = { "data-geometry": encode(geometry) }
  if (enter !== undefined) attributes["data-enter"] = encode(enter)
  for (const [name, value] of Object.entries(geometry)) {
    if (name === "arc") {
      attributes["d"] = arcFrom(value)
    } else attributes[name] = value
  }
  return attributes
}

const writeGeometry = (element: Element, geometry: Geometry) => {
  for (const [name, value] of Object.entries(geometry)) {
    if (name === "arc") {
      element.setAttribute("d", arcFrom(value))
    } else element.setAttribute(name, value)
  }
}

const mixGeometry = (from: Geometry, to: Geometry, t: number): Geometry =>
  Object.fromEntries(
    Object.entries(to).map(([name, value]) => {
      if (from[name] === undefined) return [name, value]
      if (name === "arc") return [name, mixArc(from[name], value, t)]
      return [name, mix(from[name], value, t, name === "r" ? 0 : undefined) ?? value]
    })
  )

const parseMs = (time: string): number => Number.parseFloat(time) * (time.endsWith("ms") ? 1 : 1000)

/**
 * Moves every mark of the SVG it is mounted on from where it is drawn to
 * its `data-geometry`, on the default spatial spring of the theme: marks
 * enter from their `data-enter`, and move when `data` changes. A pure resize
 * settles at once; a resize during or alongside a data change keeps morphing.
 * Under reduced motion, marks settle at once and fade in on default effects.
 *
 * @category mounts
 * @since 0.3.0
 */
export const MorphChart = Mount.make(
  "MorphChart",
  { args: { data: Schema.String, size: Schema.String } },
  (node: SVGSVGElement, initial, changes) =>
    Effect.gen(function* () {
      const view = node.ownerDocument.defaultView
      if (view === null) return Component.noop
      const shown = new WeakMap<Element, Geometry>()
      let frame = 0
      // The tween reads its eased progress off an empty Web Animation, so
      // the platform owns its timing: playback rate, pausing and the
      // spring's `linear()` easing apply to it as to any CSS transition.
      let clock: Animation | undefined
      let fade: Animation | undefined
      let data = initial.data
      let size = initial.size
      const marks = () => Array.from(node.querySelectorAll("[data-geometry]"))
      const stop = () => {
        if (frame !== 0) view.cancelAnimationFrame(frame)
        frame = 0
        clock?.cancel()
        clock = undefined
      }
      const settle = () => {
        stop()
        for (const mark of marks()) {
          const target = parseGeometry(mark.getAttribute("data-geometry"))
          if (target === undefined) continue
          writeGeometry(mark, target)
          shown.set(mark, target)
        }
      }
      const move = (entering: boolean) => {
        stop()
        const style = view.getComputedStyle(node)
        const duration = parseMs(style.getPropertyValue("--md-sys-motion-spring-default-spatial-duration").trim())
        if (!(duration > 0) || typeof node.animate !== "function") {
          settle()
          if (entering && typeof node.animate === "function") {
            const effectsDuration = parseMs(
              style.getPropertyValue("--md-sys-motion-spring-default-effects-duration").trim()
            )
            if (effectsDuration > 0) {
              const effectsEasing = style.getPropertyValue("--md-sys-motion-spring-default-effects").trim()
              fade?.cancel()
              fade = node.animate(
                { opacity: [0, 1] },
                CSS.supports("transition-timing-function", effectsEasing)
                  ? { duration: effectsDuration, easing: effectsEasing }
                  : { duration: effectsDuration }
              )
            }
          }
          return
        }
        const easing = style.getPropertyValue("--md-sys-motion-spring-default-spatial").trim()
        const options = { duration, fill: "forwards" } as const
        // An easing the browser can't parse falls back to a plain tween.
        const animation = CSS.supports("transition-timing-function", easing)
          ? node.animate(null, { ...options, easing })
          : node.animate(null, options)
        clock = animation
        const moves = marks().flatMap((mark) => {
          const to = parseGeometry(mark.getAttribute("data-geometry"))
          if (to === undefined) return []
          const from = (entering ? undefined : shown.get(mark)) ?? parseGeometry(mark.getAttribute("data-enter")) ?? to
          return [{ mark, from, to }]
        })
        const tick = () => {
          const done = animation.playState === "finished"
          const p = done ? 1 : (animation.effect?.getComputedTiming().progress ?? 0)
          for (const { from, mark, to } of moves) {
            const now = done ? to : mixGeometry(from, to, p)
            writeGeometry(mark, now)
            shown.set(mark, now)
          }
          if (done) stop()
          else frame = view.requestAnimationFrame(tick)
        }
        tick()
      }
      move(true)
      yield* Effect.addFinalizer(() =>
        Effect.sync(() => {
          stop()
          fade?.cancel()
          fade = undefined
        })
      )
      yield* changes.pipe(
        Stream.runForEach((next) =>
          Effect.sync(() => {
            if (next.data !== data) {
              data = next.data
              size = next.size
              move(false)
            } else if (next.size !== size) {
              size = next.size
              if (clock !== undefined) move(false)
              else settle()
            }
          })
        ),
        Effect.forkScoped
      )
      return Component.noop
    })
)

/**
 * Reports the width of the plot it is mounted on, now and when it changes.
 *
 * @category mounts
 * @since 0.3.0
 */
export const MeasureChartPlot = Mount.makeStream("MeasureChartPlot", {}, (node: HTMLElement) =>
  Stream.callback<number>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const view = node.ownerDocument.defaultView
        const report = () => {
          const width = Math.round(node.clientWidth)
          if (width > 0) Queue.offerUnsafe(queue, width)
        }
        report()
        if (view === null || typeof view.ResizeObserver === "undefined") return null
        const observer = new view.ResizeObserver(report)
        observer.observe(node)
        return observer
      }),
      (observer) => Effect.sync(() => observer?.disconnect())
    )
  )
)

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

/**
 * The plot width drawn before the plot is measured.
 *
 * @category utils
 * @since 0.3.0
 */
export const fallbackWidth = 600

/**
 * What `ChartState` needs: how many data the keyboard steps through, how many
 * series (or slices) the legend toggles, and optional visibility rules.
 *
 * @category schemas
 * @since 0.3.0
 */
export const ChartStateProps = Schema.Struct({
  count: Schema.Int,
  series: Schema.Int,
  /** Series index owning each datum, or `-1` if not navigable; omitted when every datum is navigable. */
  seriesOf: Schema.optionalKey(Schema.Array(Schema.Int)),
  /** Series indices that can be toggled (e.g. slices with value > 0); all `0..series-1` when omitted. */
  toggleable: Schema.optionalKey(Schema.Array(Schema.Int)),
  /** Controlled hidden series indices. */
  hidden: Schema.optionalKey(Schema.Array(Schema.Int)),
  /** Spoken `aria-roledescription` of the plot (`"chart"`). */
  roleDescription: Schema.optionalKey(Schema.String)
})

/**
 * The props of `ChartState`.
 *
 * @category models
 * @since 0.3.0
 */
export type ChartStateProps = typeof ChartStateProps.Type

/**
 * The Model of `ChartState`: the active datum, whether keyboard or touch
 * activated it, the hidden series and the measured plot width.
 *
 * @category schemas
 * @since 0.3.0
 */
export const ChartStateModel = Schema.Struct({
  active: Schema.NullOr(Schema.Int),
  keyboard: Schema.Boolean,
  touch: Schema.Boolean,
  hidden: Schema.Array(Schema.Int),
  width: Schema.NullOr(Schema.Finite)
})

/**
 * The state `ChartState` keeps.
 *
 * @category models
 * @since 0.3.0
 */
export type ChartStateModel = typeof ChartStateModel.Type

/**
 * The messages of `ChartState`.
 *
 * @category events
 * @since 0.3.0
 */
export const ChartStateMessage = UiSchema.TaggedEnum({
  /** A pointer entered the target of a datum, or touched it. */
  PointedAtDatum: { index: Schema.Int, touch: Schema.Boolean },
  /** The pointer left the plot. */
  LeftPlot: {},
  /** A key the plot handles went down. */
  PressedKey: { key: Schema.String },
  /** Focus left the plot. */
  BlurredPlot: {},
  /** The plot was measured. */
  MeasuredPlot: { width: Schema.Finite },
  /** A legend item was pressed. */
  ToggledSeries: { series: Schema.Int }
})

/**
 * A message `ChartState` handles.
 *
 * @category events
 * @since 0.3.0
 */
export type ChartStateMessage = typeof ChartStateMessage.Type

/**
 * Events `ChartState` emits to its parent.
 *
 * @category events
 * @since 0.3.0
 */
export const ChartStateEvent = UiSchema.TaggedEnum({
  /** A legend toggle changed which series are hidden. */
  ToggledSeries: { hidden: Schema.Array(Schema.Int), series: Schema.Int }
})

/**
 * An event `ChartState` emits.
 *
 * @category events
 * @since 0.3.0
 */
export type ChartStateEvent = typeof ChartStateEvent.Type

const KEYS = new Set(["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End", "Escape"])

const toggleableOf = (props: ChartStateProps): ReadonlyArray<number> =>
  props.toggleable ?? Array.from({ length: props.series }, (_, i) => i)

const hiddenOf = (props: ChartStateProps, model: ChartStateModel): ReadonlyArray<number> => {
  const valid = new Set(toggleableOf(props))
  return (props.hidden ?? model.hidden).filter((s) => valid.has(s))
}

const navigableOf = (props: ChartStateProps, hidden: ReadonlySet<number>): ReadonlyArray<number> => {
  const indices: Array<number> = []
  const owners = props.seriesOf
  for (let i = 0; i < props.count; i++) {
    if (owners === undefined) indices.push(i)
    else {
      const owner = owners[i] ?? -1
      if (owner >= 0 && !hidden.has(owner)) indices.push(i)
    }
  }
  return indices
}

const nextActive = (key: string, active: number | null, navigable: ReadonlyArray<number>): number | null => {
  if (navigable.length === 0) return null
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      if (active === null) return navigable[0]!
      return navigable.find((i) => i > active) ?? navigable.at(-1)!
    case "ArrowLeft":
    case "ArrowUp":
      if (active === null) return navigable.at(-1)!
      return navigable.findLast((i) => i < active) ?? navigable[0]!
    case "Home":
      return navigable[0]!
    case "End":
      return navigable.at(-1)!
    default:
      return null
  }
}

/**
 * The headless behaviour of every chart. Parts: `plot` (the focusable group
 * that measures itself), `target` (a datum's hit area, by index) and
 * `toggle` (a legend button, by series); values `active`, `keyboard`,
 * `hidden` and `width`.
 *
 * @category components
 * @since 0.3.0
 */
export const ChartState = Html.component({
  name: "ChartState",
  props: ChartStateProps,
  model: ChartStateModel,
  message: ChartStateMessage,
  events: ChartStateEvent
}).make({
  init: () => ({ active: null, keyboard: false, touch: false, hidden: [], width: null }),
  update: {
    PointedAtDatum: ($, { index, touch }) =>
      touch && $.model.touch && $.model.active === index
        ? $.evolve({ active: null, keyboard: false, touch: false })
        : $.evolve({ active: index, keyboard: false, touch }),
    LeftPlot: ($) => ($.model.keyboard || $.model.touch ? $.model : $.evolve({ active: null })),
    PressedKey: ($, { key }) => {
      const hidden = new Set(hiddenOf($.props, $.model))
      const navigable = navigableOf($.props, hidden)
      const current = $.model.active !== null && navigable.includes($.model.active) ? $.model.active : null
      return $.evolve({
        active: nextActive(key, current, navigable),
        keyboard: key !== "Escape",
        touch: false
      })
    },
    BlurredPlot: ($) =>
      $.model.keyboard || $.model.touch ? $.evolve({ active: null, keyboard: false, touch: false }) : $.model,
    MeasuredPlot: ($, { width }) => $.evolve({ width }),
    ToggledSeries: ($, { series }) => {
      const toggleable = toggleableOf($.props)
      if (!toggleable.includes(series)) return $.model
      const current = hiddenOf($.props, $.model)
      let next: Array<number>
      if (current.includes(series)) {
        next = current.filter((s) => s !== series)
      } else {
        const shownCount = toggleable.filter((s) => !current.includes(s)).length
        // One toggleable series always stays shown.
        if (shownCount <= 1) return $.model
        next = [...current, series]
      }
      const nextSet = new Set(next)
      const navigable = navigableOf($.props, nextSet)
      const active = $.model.active !== null && navigable.includes($.model.active) ? $.model.active : null
      const evolved = $.props.hidden === undefined ? $.evolve({ hidden: next, active }) : $.evolve({ active })
      return evolved.emit(ChartStateEvent.ToggledSeries({ hidden: next, series }))
    }
  },
  parts: (p, model) => {
    const toggleable = toggleableOf(p.props)
    const toggleableSet = new Set(toggleable)
    const hiddenList = hiddenOf(p.props, model)
    const hidden: ReadonlySet<number> = new Set(hiddenList)
    const visibleToggleable = toggleable.filter((s) => !hidden.has(s)).length
    const navigable = navigableOf(p.props, hidden)
    const active = model.active !== null && navigable.includes(model.active) ? model.active : null
    return {
      active,
      keyboard: model.keyboard && active !== null,
      hidden,
      width: model.width,
      plot: p.part("div", (b) =>
        b
          .attrs({
            tabindex: "0",
            role: "group",
            "aria-roledescription": p.props.roleDescription ?? "chart"
          })
          .on(
            "keydown",
            ({ key }) => {
              if (!KEYS.has(key)) return undefined
              if (key === "Escape") return active !== null ? ChartStateMessage.PressedKey({ key }) : undefined
              return navigable.length > 0 ? ChartStateMessage.PressedKey({ key }) : undefined
            },
            { preventDefault: true }
          )
          .on("pointerleave", ({ pointerType }) => (pointerType === "touch" ? undefined : ChartStateMessage.LeftPlot()))
          .on("blur", ChartStateMessage.BlurredPlot())
          .onMount(MeasureChartPlot().pipe(Mount.map((width) => ChartStateMessage.MeasuredPlot({ width }))))
      ),
      target: p.part(["rect", "path", "circle"], (b, index: number) =>
        b
          .on("pointerenter", ({ pointerType }) =>
            pointerType === "touch" ? undefined : ChartStateMessage.PointedAtDatum({ index, touch: false })
          )
          .on("pointerdown", ({ pointerType }) =>
            ChartStateMessage.PointedAtDatum({ index, touch: pointerType === "touch" })
          )
      ),
      toggle: p.part("button", (b, series: number) => {
        const isToggleable = toggleableSet.has(series)
        const pressed = isToggleable && !hidden.has(series)
        const disabled = !isToggleable || (pressed && visibleToggleable <= 1)
        return b
          .attrs({
            type: "button",
            // A slice of 0 has nothing to show or hide: a plain, disabled
            // button, not one that reads (and is struck through) as hidden.
            ...(isToggleable ? { "aria-pressed": `${pressed}` } : {}),
            ...(disabled ? { "aria-disabled": "true" } : {})
          })
          .on("click", ChartStateMessage.ToggledSeries({ series }))
      })
    }
  }
})
