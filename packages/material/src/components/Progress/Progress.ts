/**
 * Progress indicators: linear and circular, flat and wavy, 4dp or 8dp thick.
 *
 * @see https://m3.material.io/components/progress-indicators/specs
 *
 * **Anatomy** A `role="progressbar"` root (`effect/ui/kit` `Progress`) with the
 * active indicator, the track and, on a determinate linear indicator, the
 * stop indicator. A linear one is as tall as its thickness, or 10dp and 14dp
 * when wavy; a circular one is 40dp, 44dp thick, 48dp wavy, 52dp thick and
 * wavy. `--md-progress-size` resizes a circular one (24–240dp), and
 * `--md-progress-color` recolors the active indicator, as inside a button.
 *
 * **Behaviour** The caller owns `value`; `null` is indeterminate. CSS moves
 * the indicator over 500ms. A determinate wave is flat up to 10% and from
 * 95%; a mount eases its amplitude by rewriting the path, which every engine
 * supports, unlike the CSS `d` property. With reduced motion, changes are
 * instant and the wave does not travel. Right to left, linear indicators are
 * mirrored and circular ones are not, as the guidelines say.
 *
 * **Accessibility** `aria-valuenow` is left out while indeterminate; `label`
 * names the indicator. Each instance in a view takes its own `key`.
 *
 * **Deviations** Timing and the indeterminate cycles are Compose's: the site
 * gives none.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { CircularProgress, LinearProgress } from "@nmnmcc/material/Progress"
 *
 * const UploadMessage = UiSchema.TaggedEnum({ SentChunk: { bytes: Schema.Number } })
 *
 * export const Upload = Html.component({
 *   name: "Upload",
 *   model: Schema.Struct({ sent: Schema.Number, total: Schema.Number }),
 *   message: UploadMessage
 * }).make({
 *   init: () => ({ sent: 0, total: 2048 }),
 *   update: { SentChunk: ($, { bytes }) => $.evolve({ sent: $.model.sent + bytes }) },
 *   view: (h, model) =>
 *     h.div(
 *       LinearProgress(h, { label: "Uploading", value: model.sent, max: model.total, variant: "wavy" }),
 *       // `value: null` is indeterminate.
 *       CircularProgress(h, { label: "Preparing", value: null })
 *     )
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Effect, Schema, Stream } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Progress as KitProgress } from "effect/ui/kit"
import * as Shapes from "../Shapes/Shapes.ts"

/**
 * `flat` draws a straight active indicator; `wavy` the Expressive wave.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ProgressVariant = Schema.Literals(["flat", "wavy"])

/**
 * The shape of the active indicator.
 *
 * @category models
 * @since 0.1.0
 */
export type ProgressVariant = typeof ProgressVariant.Type

/**
 * The thickness of the active indicator and the track, in dp.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ProgressThickness = Schema.Literals([4, 8])

/**
 * A thickness of the active indicator and track, 4 or 8dp.
 *
 * @category models
 * @since 0.1.0
 */
export type ProgressThickness = typeof ProgressThickness.Type

/**
 * What both indicators take.
 *
 * - `value`: between `min` and `max` (0 and 100 by default), or `null`
 *   while indeterminate.
 * - `label`: the accessible name, read by assistive technology only.
 * - `valueText`: what assistive technology reads for the value; the
 *   percentage by default.
 * - `key`: tells apart two indicators drawn by one component.
 *
 * @category models
 * @since 0.1.0
 */
export interface ProgressOptions {
  readonly key?: string | undefined
  readonly value: number | null
  readonly label: string
  readonly min?: number | undefined
  readonly max?: number | undefined
  readonly valueText?: string | undefined
  readonly variant?: ProgressVariant | undefined
  readonly thickness?: ProgressThickness | undefined
}

// ---------------------------------------------------------------------------
// Specs (md.comp.progress-indicator)
// ---------------------------------------------------------------------------

/**
 * The numbers of the Material 3 progress indicators, in dp and ms.
 *
 * @category tokens
 * @since 0.1.0
 */
export const spec = {
  /** Space between the active indicator's round end and the track's. */
  trackGap: 4,
  /** The stop indicator's diameter. */
  stopSize: 4,
  /** From the stop indicator's end to the track's end; 0 at 4dp. */
  thickStopTrailingSpace: 2,
  linearWaveAmplitude: 3,
  linearWavelength: 40,
  linearIndeterminateWavelength: 20,
  circularWaveAmplitude: 1.6,
  circularWavelength: 15,
  /** A wave travels one wavelength in this time. */
  waveCycle: 1000,
  linearIndeterminateCycle: 1750,
  circularIndeterminateCycle: 6000
} as const

/**
 * The amplitude of a determinate wave at `fraction` of the way, from 0 to 1:
 * none up to 10% and from 95%, full in between.
 *
 * @category utils
 * @since 0.1.0
 */
export const waveAmplitude = (fraction: number): 0 | 1 => (fraction <= 0.1 || fraction >= 0.95 ? 0 : 1)

/**
 * The outer size of a circular indicator, in dp.
 *
 * @category utils
 * @since 0.1.0
 */
export const circularSize = (variant: ProgressVariant, thickness: ProgressThickness): number =>
  (variant === "wavy" ? 48 : 40) + (thickness === 8 ? 4 : 0)

/**
 * The height of a linear indicator, in dp.
 *
 * @category utils
 * @since 0.1.0
 */
export const linearHeight = (variant: ProgressVariant, thickness: ProgressThickness): number =>
  variant === "wavy" ? (thickness === 8 ? 14 : 10) : thickness

// ---------------------------------------------------------------------------
// Geometry
// ---------------------------------------------------------------------------

const format = (n: number) => {
  const s = n.toFixed(3).replace(/\.?0+$/, "")
  return s === "-0" ? "0" : s
}

/**
 * How far a linear wave path reaches, in dp: past the widest screen, plus
 * the two wavelengths the travelling wave moves through. Whole wavelengths,
 * so a length along the path maps to a distance across in proportion.
 *
 * @category utils
 * @since 0.1.0
 */
export const linearWaveExtent = (wavelength: number): number =>
  Math.ceil(4000 / wavelength) * wavelength + 2 * wavelength

/**
 * SVG path data for a linear wave from x = 0 to `linearWaveExtent`, centred
 * on `centerY`: quadratic half-waves peaking `amplitude` above and below
 * the centre, first down, as Compose plots them. An amplitude of 0 gives a
 * straight line with the same commands, so the two interpolate.
 *
 * @category utils
 * @since 0.1.0
 */
export const linearWavePath = (options: {
  readonly wavelength: number
  readonly amplitude: number
  readonly centerY: number
}): string => {
  const { amplitude, centerY, wavelength } = options
  const half = wavelength / 2
  const count = linearWaveExtent(wavelength) / half
  // A quadratic whose control point is twice the amplitude off the line
  // peaks at the amplitude; each `t` reflects the previous control point.
  const parts = [
    `M0 ${format(centerY)}Q${format(half / 2)} ${format(centerY + 2 * amplitude)} ${format(half)} ${format(centerY)}`
  ]
  for (let i = 1; i < count; i++) parts.push(`t${format(half)} 0`)
  return parts.join("")
}

/**
 * The number of waves around a circular indicator: the circumference of the
 * stroke's centre over the wavelength, at least 5.
 *
 * @category utils
 * @since 0.1.0
 */
export const circularWaveCount = (size: number, thickness: number, wavelength = spec.circularWavelength): number =>
  Math.max(5, Math.round((2 * Math.PI * (size / 2 - thickness / 2)) / wavelength))

/**
 * SVG path data for the circle a circular indicator's track follows: radius
 * `(size - thickness) / 2`, from 12 o'clock clockwise.
 *
 * @category utils
 * @since 0.1.0
 */
export const circlePath = (size: number, thickness: number): string => {
  const r = (size - thickness) / 2
  const c = size / 2
  return `M${format(c)} ${format(c - r)}A${format(r)} ${format(r)} 0 1 1 ${format(c)} ${format(c + r)}A${format(r)} ${format(r)} 0 1 1 ${format(
    c
  )} ${format(c - r)}Z`
}

const mapPoints = (c: Shapes.Cubic, f: (x: number, y: number) => readonly [number, number]): Shapes.Cubic => {
  const [a, b] = [f(c[0], c[1]), f(c[2], c[3])]
  const [d, e] = [f(c[4], c[5]), f(c[6], c[7])]
  return [a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]]
}

const rotateAbout = (x: number, y: number, degrees: number): readonly [number, number] => {
  const a = (degrees * Math.PI) / 180
  const dx = x - 0.5
  const dy = y - 0.5
  return [0.5 + dx * Math.cos(a) - dy * Math.sin(a), 0.5 + dx * Math.sin(a) + dy * Math.cos(a)]
}

/**
 * The outline as SVG path data, twice round, so a dash can run past the
 * start while the wave travels (Compose's `repeatPath`).
 */
const twiceRound = (cubics: ReadonlyArray<Shapes.Cubic>): string => {
  const first = cubics[0]
  if (first === undefined) return ""
  const loop = cubics
    .map((c) => `C${format(c[2])} ${format(c[3])} ${format(c[4])} ${format(c[5])} ${format(c[6])} ${format(c[7])}`)
    .join("")
  const start = `${format(first[0])} ${format(first[1])}`
  return `M${start}${loop}L${start}${loop}Z`
}

const ringCache = new Map<string, { readonly flat: string; readonly wavy: string }>()

/**
 * SVG path data for a circular wave: Compose's morph from a circle to a
 * star of `circularWaveCount` points (inner radius 0.75, corners rounded
 * 0.35 with 0.4 smoothing, inner corners 0.5), at amplitude 0 (`flat`) and
 * 1 (`wavy`). Both start at 12 o'clock, go round twice and have the same
 * commands, so CSS interpolates between them as the morph does.
 *
 * @category utils
 * @since 0.1.0
 */
export const circularWavePaths = (
  size: number,
  thickness: number
): { readonly flat: string; readonly wavy: string } => {
  const key = `${size}/${thickness}`
  const cached = ringCache.get(key)
  if (cached !== undefined) return cached
  const n = circularWaveCount(size, thickness)
  const circle = Shapes.normalize(Shapes.circle({ numVertices: n }))
  const star = Shapes.normalize(
    Shapes.star(n, {
      innerRadius: 0.75,
      rounding: { radius: 0.35, smoothing: 0.4 },
      innerRounding: { radius: 0.5, smoothing: 0 }
    })
  )
  const morph = Shapes.morph(circle, star)
  const startCubics = Shapes.morphCubics(morph, 0)
  const first = startCubics[0]!
  // Turned so the outline starts at 12 o'clock (Compose's `startAngle = 270`).
  const turn = -((Math.atan2(first[1] - 0.5, first[0] - 0.5) * 180) / Math.PI) + 270
  const scale = size - thickness
  const place = (progress: number): string => {
    const cubics = Shapes.morphCubics(morph, progress).map((c) =>
      mapPoints(c, (px, py) => {
        const [x, y] = rotateAbout(px, py, turn)
        return [x * scale, y * scale]
      })
    )
    // Centred by exact bounds: Compose's control-point bounds leave an
    // odd-sided outline off the track's centre.
    const [left, top, right, bottom] = Shapes.cubicsBounds(cubics, false)
    const dx = size / 2 - (left + right) / 2
    const dy = size / 2 - (top + bottom) / 2
    return twiceRound(cubics.map((c) => mapPoints(c, (x, y) => [x + dx, y + dy])))
  }
  const paths = { flat: place(0), wavy: place(1) }
  ringCache.set(key, paths)
  return paths
}

// ---------------------------------------------------------------------------
// Views
// ---------------------------------------------------------------------------

const rootClasses = (kind: "linear" | "circular", variant: ProgressVariant, thickness: ProgressThickness) =>
  ["md-progress", `md-progress--${kind}`, `md-progress--${variant}`, thickness === 8 && "md-progress--thick"] as const

const kitProps = (options: ProgressOptions) => ({
  value: options.value,
  min: options.min,
  max: options.max,
  valueText: options.valueText
})

// ---------------------------------------------------------------------------
// The wave's amplitude
// ---------------------------------------------------------------------------

const bezierAt = (a: number, b: number, t: number) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t ** 2 + t ** 3

/** A cubic-bezier easing through (x1, y1) and (x2, y2), solved for x by bisection. */
const bezier =
  (x1: number, y1: number, x2: number, y2: number) =>
  (x: number): number => {
    let low = 0
    let high = 1
    for (let i = 0; i < 20; i++) {
      const t = (low + high) / 2
      if (bezierAt(x1, x2, t) < x) low = t
      else high = t
    }
    return bezierAt(y1, y2, (low + high) / 2)
  }

/** Compose eases the amplitude in with the standard easing and out with the emphasized accelerate. */
const amplitudeIn = bezier(0.2, 0, 0, 1)
const amplitudeOut = bezier(0.3, 0, 0.8, 0.15)
const AMPLITUDE_MS = 500

const NUMBER = /-?\d+(\.\d+)?/g

/** The path data a fraction `t` of the way from `from` to `to`, which have the same commands. */
const mixPaths = (from: string, to: string, t: number): string => {
  const targets = to.match(NUMBER) ?? []
  let i = 0
  return from.replace(NUMBER, (n) => format(Number(n) + (Number(targets[i++]) - Number(n)) * t))
}

/** The indicator's path at `amplitude`, from 0 (flat) to 1. */
const wavePathAt = (wave: WaveArgs, amplitude: number): string => {
  if (wave.circular) {
    const { flat, wavy } = circularWavePaths(wave.size, wave.thickness)
    return amplitude === 0 ? flat : amplitude === 1 ? wavy : mixPaths(flat, wavy, amplitude)
  }
  return linearWavePath({
    wavelength: wave.size,
    amplitude: amplitude * spec.linearWaveAmplitude,
    centerY: wave.thickness
  })
}

/** For a linear wave `size` is the wavelength and `thickness` the centre line. */
interface WaveArgs {
  readonly circular: boolean
  readonly size: number
  readonly thickness: number
}

/**
 * Eases the wave it is mounted on to each new `amplitude`, from whatever is on
 * screen.
 *
 * @category mounts
 * @since 0.1.0
 */
export const AnimateWaveAmplitude = Mount.make(
  "AnimateWaveAmplitude",
  { args: { circular: Schema.Boolean, size: Schema.Finite, thickness: Schema.Finite, amplitude: Schema.Finite } },
  (node: SVGPathElement, args, changes) =>
    Effect.gen(function* () {
      const view = node.ownerDocument.defaultView
      if (view === null) return Component.noop
      let current = args.amplitude
      let target = args.amplitude
      let frame = 0
      const stop = () => {
        if (frame !== 0) view.cancelAnimationFrame(frame)
        frame = 0
      }
      const animate = (next: WaveArgs & { readonly amplitude: number }) => {
        if (next.amplitude === target && frame === 0) return
        const from = current
        const reduced = view.matchMedia("(prefers-reduced-motion: reduce)").matches
        target = next.amplitude
        stop()
        const start = view.performance.now()
        const ease = target > from ? amplitudeIn : amplitudeOut
        const tick = () => {
          const t = reduced ? 1 : Math.min(1, (view.performance.now() - start) / AMPLITUDE_MS)
          current = t === 1 ? target : from + (target - from) * ease(t)
          node.setAttribute("d", wavePathAt(next, current))
          frame = t === 1 ? 0 : view.requestAnimationFrame(tick)
        }
        // At once: the view has just drawn the target.
        tick()
      }
      yield* Effect.addFinalizer(() => Effect.sync(stop))
      yield* Stream.runForEach(changes, (next) => Effect.sync(() => animate(next))).pipe(Effect.forkScoped)
      return Component.noop
    })
)

/**
 * A linear progress indicator. It fills the width it is given.
 *
 * - `stopIndicator`: the dot at the end of the track of a determinate
 *   indicator, on by default.
 *
 * @category components
 * @since 0.1.0
 */
export const LinearProgress = <M>(
  h: Html.H<M>,
  options: ProgressOptions & { readonly stopIndicator?: boolean | undefined }
) => {
  const variant = options.variant ?? "flat"
  const thickness = options.thickness ?? 4
  const height = linearHeight(variant, thickness)
  return KitProgress(h, {
    key: options.key,
    props: kitProps(options),
    view: (progress) => {
      const fraction = progress.percentage === null ? null : progress.percentage / 100
      const indeterminate = fraction === null
      const wavelength = indeterminate ? spec.linearIndeterminateWavelength : spec.linearWavelength
      const amplitude = indeterminate ? 1 : waveAmplitude(fraction)
      const wave = (line: "1" | "2" | undefined) => {
        const geometry = { circular: false, size: wavelength, thickness: height / 2 }
        return h.path
          .class("md-progress__indicator")
          .attrs({
            d: wavePathAt(geometry, amplitude),
            pathLength: String(linearWaveExtent(wavelength)),
            "data-line": line
          })
          .onMount(AnimateWaveAmplitude({ ...geometry, amplitude }))
      }
      const bar = (line: "1" | "2" | undefined) => h.span.class("md-progress__indicator").attr("data-line", line)
      const track = (segment: "a" | "b" | "c" | undefined) =>
        h.span.class("md-progress__track").attr("data-segment", segment)
      return progress
        .root(h.div.class(...rootClasses("linear", variant, thickness)))
        .attr("data-wave", variant === "wavy" ? (amplitude === 1 ? "full" : "none") : undefined)
        .style(fraction === null ? {} : { "--_progress-value": String(fraction) })
        .children(
          progress.label(h.span.class("md-visually-hidden")).children(options.label),
          ...(indeterminate ? [track("c"), track("b"), track("a")] : [track(undefined)]),
          variant === "wavy"
            ? h.svg
                .class("md-progress__wave")
                .attrs({ "aria-hidden": "true" })
                .children(...(indeterminate ? [wave("2"), wave("1")] : [wave(undefined)]))
            : indeterminate
              ? h.span.class("md-progress__bars").children(bar("2"), bar("1"))
              : bar(undefined),
          !indeterminate && options.stopIndicator !== false ? h.span.class("md-progress__stop") : null
        )
    }
  })
}

/**
 * A circular progress indicator.
 *
 * - `showTrack`: draw the track, on by default. Leave it out inside another
 *   component, such as a button.
 *
 * @category components
 * @since 0.1.0
 */
export const CircularProgress = <M>(
  h: Html.H<M>,
  options: ProgressOptions & { readonly showTrack?: boolean | undefined }
) => {
  const variant = options.variant ?? "flat"
  const thickness = options.thickness ?? 4
  const size = circularSize(variant, thickness)
  const radius = (size - thickness) / 2
  const circle = circlePath(size, thickness)
  return KitProgress(h, {
    key: options.key,
    props: kitProps(options),
    view: (progress) => {
      const fraction = progress.percentage === null ? null : progress.percentage / 100
      const amplitude = fraction === null ? 1 : waveAmplitude(fraction)
      const ring = variant === "wavy" ? circularWavePaths(size, thickness) : undefined
      const activeD = ring === undefined ? circle : amplitude === 1 ? ring.wavy : ring.flat
      const active = h.path
        .class("md-progress__indicator")
        .attrs({ d: activeD, pathLength: ring === undefined ? "1" : "2" })
      return progress
        .root(h.div.class(...rootClasses("circular", variant, thickness)))
        .attr("data-wave", ring === undefined ? undefined : amplitude === 1 ? "full" : "none")
        .style({
          "--_progress-circumference": format(2 * Math.PI * radius),
          ...(fraction === null ? {} : { "--_progress-value": String(fraction) }),
          ...(ring === undefined
            ? {}
            : {
                "--_progress-wave-period": `${circularWaveCount(size, thickness) * spec.waveCycle}ms`
              })
        })
        .children(
          progress.label(h.span.class("md-visually-hidden")).children(options.label),
          h.svg
            .class("md-progress__ring")
            .attrs({
              viewBox: `0 0 ${size} ${size}`,
              "aria-hidden": "true"
            })
            .children(
              h.g
                .class("md-progress__spin")
                .children(
                  h.g
                    .class("md-progress__steps")
                    .children(
                      options.showTrack === false
                        ? null
                        : h.path.class("md-progress__track").attrs({ d: circle, pathLength: "1" }),
                      ring === undefined
                        ? active
                        : active.onMount(AnimateWaveAmplitude({ circular: true, size, thickness, amplitude }))
                    )
                )
            )
        )
    }
  })
}
