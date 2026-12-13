/**
 * Loading indicator: a shape morphing through seven Material shapes while it
 * spins, for waits under five seconds.
 *
 * @see https://m3.material.io/components/loading-indicator/specs
 *
 * **Anatomy** A 48dp `role="progressbar"` root holding an `<svg>` whose path
 * is the 38dp active indicator; `contained` adds a circular container.
 * `--md-loading-indicator-size` resizes both (24–240dp).
 *
 * **Behaviour** Stateless. Indeterminate, a mount draws each animation frame:
 * every 650ms a spring morphs to the next shape and adds a quarter turn, on a
 * full turn every 4666ms. With `progress`, the view draws a circle morphing
 * into a soft burst. With reduced motion the shape holds and pulses.
 *
 * **Accessibility** Named by `label`; only a determinate one has a value.
 *
 * **Deviations** Shapes and timing are Compose's, which the site does not
 * give, except that each spring settles instead of stopping near its peak.
 * The determinate form is Compose's, for pull-to-refresh.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { LoadingIndicator } from "@nmnmcc/material/LoadingIndicator"
 *
 * const FeedMessage = UiSchema.TaggedEnum({ LoadedFeed: {} })
 *
 * export const Feed = Html.component({
 *   name: "Feed",
 *   model: Schema.Struct({ refreshing: Schema.Boolean }),
 *   message: FeedMessage
 * }).make({
 *   init: () => ({ refreshing: true }),
 *   update: { LoadedFeed: ($) => $.evolve({ refreshing: false }) },
 *   view: (h, model) =>
 *     model.refreshing ? LoadingIndicator(h, { contained: true, label: "Refreshing" }) : h.p.children("Up to date")
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Effect, Stream } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"
import * as Motion from "../../Motion.ts"
import {
  type Cubic,
  cubicsBounds,
  maxBounds,
  morph,
  type Morph,
  morphCubics,
  normalize,
  polygon,
  type RoundedPolygon,
  rotate,
  bounds as polygonBounds,
  type ShapeName,
  toSvgPath
} from "../Shapes/Shapes.ts"

/** The container, and the drawing's coordinate space, in dp. */
const CONTAINER_SIZE = 48
/** The active indicator's size within the container. */
const INDICATOR_SIZE = 38
const CENTER = CONTAINER_SIZE / 2

/**
 * The shapes the indeterminate indicator morphs through, in order.
 *
 * @category tokens
 * @since 0.1.0
 */
export const indeterminateSequence: ReadonlyArray<ShapeName> = [
  "softBurst",
  "cookie9Sided",
  "pentagon",
  "pill",
  "sunny",
  "cookie4Sided",
  "oval"
]

/** A new morph starts this often. */
const MORPH_INTERVAL_MS = 650
/** One steady full turn takes this long. */
const GLOBAL_ROTATION_MS = 4666
/** Each morph follows this spring. */
const MORPH_SPRING: Motion.Spring = { stiffness: 200, dampingRatio: 0.6 }
/**
 * The scale that keeps every shape of a set inside the indicator as it
 * turns: the smallest ratio of a shape's bounds to the circle that holds
 * it in any rotation (the larger of its width and height ratios, so a pill
 * doesn't shrink the rest), times the indicator's share of the container.
 */
const scaleFactorOf = (polygons: ReadonlyArray<RoundedPolygon>) => {
  let factor = 1
  for (const p of polygons) {
    const [l, t, r, b] = polygonBounds(p)
    const [ml, mt, mr, mb] = maxBounds(p)
    factor = Math.min(factor, Math.max((r - l) / (mr - ml), (b - t) / (mb - mt)))
  }
  return (factor * INDICATOR_SIZE) / CONTAINER_SIZE
}

const lazy = <A>(f: () => A) => {
  let value: A | undefined
  return () => (value ??= f())
}

/**
 * The shapes as Compose's `MaterialShapes` normalize them, by their control
 * points, so the indicator draws exactly Compose's sizes.
 */
const composeShape = (name: ShapeName) => normalize(polygon(name), true)

const indeterminatePolygons = lazy(() => indeterminateSequence.map(composeShape))
const indeterminateMorphs = lazy(() => indeterminatePolygons().map((p, i, all) => morph(p, all[(i + 1) % all.length]!)))
const indeterminateScale = lazy(() => scaleFactorOf(indeterminatePolygons()))

/** A circle turned a twentieth of a turn morphs more evenly into the soft burst, which is turned alike. */
const determinatePolygons = lazy(
  () => [normalize(rotate(composeShape("circle"), 360 / 20), true), composeShape("softBurst")] as const
)
const determinateMorph = lazy((): Morph => morph(determinatePolygons()[0], determinatePolygons()[1]))
const determinateScale = lazy(() => scaleFactorOf(determinatePolygons()))

/**
 * An outline from the unit square, scaled by `factor` of the container and
 * centred on it by its control-point bounds, as SVG path data.
 */
const placed = (cubics: ReadonlyArray<Cubic>, factor: number) => {
  const size = CONTAINER_SIZE * factor
  const [l, t, r, b] = cubicsBounds(cubics)
  return toSvgPath(cubics, {
    width: size,
    height: size,
    x: CENTER - (size * (l + r)) / 2,
    y: CENTER - (size * (t + b)) / 2
  })
}

/**
 * One frame of an indicator: the path data of its shape, in a 48 × 48
 * space, and its clockwise rotation about the center in degrees.
 *
 * @category models
 * @since 0.1.0
 */
export interface Frame {
  readonly d: string
  readonly rotation: number
}

/**
 * The indeterminate indicator `elapsed` milliseconds after it started.
 *
 * @category utils
 * @since 0.1.0
 */
export const indeterminateFrame = (elapsed: number): Frame => {
  const t = Math.max(0, elapsed)
  const count = Math.floor(t / MORPH_INTERVAL_MS)
  const local = t - count * MORPH_INTERVAL_MS
  const index = count % indeterminateSequence.length
  const polygons = indeterminatePolygons()
  // Runs until the next morph so the overshoot settles; cut off at Compose's
  // 298ms, the turn would jump back 8°.
  const progress = Motion.position(MORPH_SPRING, local / 1000)
  const cubics = progress === 0 ? polygons[index]!.cubics : morphCubics(indeterminateMorphs()[index]!, progress)
  // A quarter turn per morph, starting a quarter turn in, plus the steady turn.
  const rotation = 90 + 90 * count + 90 * progress + ((t % GLOBAL_ROTATION_MS) / GLOBAL_ROTATION_MS) * 360
  return { d: placed(cubics, indeterminateScale()), rotation: rotation % 360 }
}

/**
 * The determinate indicator at `progress`, from 0 to 1.
 *
 * @category utils
 * @since 0.1.0
 */
export const determinateFrame = (progress: number): Frame => {
  const p = Number.isFinite(progress) ? Math.min(Math.max(progress, 0), 1) : 0
  return { d: placed(morphCubics(determinateMorph(), p), determinateScale()), rotation: -p * 180 }
}

const rotationAttr = (degrees: number) => `rotate(${Math.round(degrees * 100) / 100} ${CENTER} ${CENTER})`

/**
 * Runs the indeterminate animation on the path it is mounted on: writes its
 * shape and rotation on every animation frame while the element lives.
 * With reduced motion it holds the first frame, and follows the setting
 * as it changes.
 *
 * @category mounts
 * @since 0.1.0
 */
export const AnimateLoadingIndicator = Mount.make("AnimateLoadingIndicator", {}, (node: SVGPathElement) =>
  Effect.gen(function* () {
    const view = node.ownerDocument.defaultView
    if (view === null) return Component.noop
    const reducedMotion = view.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let start: number | undefined
    const draw = (f: Frame) => {
      node.setAttribute("d", f.d)
      node.setAttribute("transform", rotationAttr(f.rotation))
    }
    const tick = (now: number) => {
      start ??= now
      draw(indeterminateFrame(now - start))
      frame = view.requestAnimationFrame(tick)
    }
    const stop = () => {
      if (frame !== 0) view.cancelAnimationFrame(frame)
      frame = 0
      start = undefined
    }
    const follow = () => {
      if (reducedMotion.matches) {
        stop()
        draw(indeterminateFrame(0))
      } else if (frame === 0) {
        frame = view.requestAnimationFrame(tick)
      }
    }
    follow()
    yield* Effect.addFinalizer(() => Effect.sync(stop))
    yield* Stream.fromEventListener(reducedMotion, "change").pipe(
      Stream.runForEach(() => Effect.sync(follow)),
      Effect.forkScoped
    )
    return Component.noop
  })
)

/**
 * What a loading indicator takes.
 *
 * - `progress`: from 0 to 1 for a determinate indicator; leave it out for
 *   an indeterminate one.
 * - `contained`: draw it on a circular container, to stand out over
 *   content.
 * - `label`: the accessible name, "Loading" by default.
 *
 * @category models
 * @since 0.1.0
 */
export interface LoadingIndicatorOptions {
  readonly progress?: number | undefined
  readonly contained?: boolean | undefined
  readonly label?: string | undefined
}

/**
 * A loading indicator. Size it with `--md-loading-indicator-size` (48dp
 * by default); the shape keeps its share of the container.
 *
 * @category components
 * @since 0.1.0
 */
export const LoadingIndicator = <M>(h: Html.H<M>, options: LoadingIndicatorOptions = {}) => {
  const determinate = options.progress !== undefined
  const progress = determinate && Number.isFinite(options.progress) ? Math.min(Math.max(options.progress, 0), 1) : 0
  const frame = determinate ? determinateFrame(progress) : indeterminateFrame(0)
  const shape = h.path
    .class("md-loading-indicator__shape")
    .attrs({ d: frame.d, transform: rotationAttr(frame.rotation) })
  return h.div
    .class("md-loading-indicator", options.contained === true && "md-loading-indicator--contained")
    .attrs({
      role: "progressbar",
      "aria-label": options.label ?? "Loading",
      "aria-valuemin": determinate ? "0" : undefined,
      "aria-valuemax": determinate ? "100" : undefined,
      "aria-valuenow": determinate ? String(Math.round(progress * 100)) : undefined
    })
    .children(
      h.svg
        .class("md-loading-indicator__indicator")
        .attrs({ viewBox: `0 0 ${CONTAINER_SIZE} ${CONTAINER_SIZE}`, "aria-hidden": "true" })
        .children(determinate ? shape : shape.onMount(AnimateLoadingIndicator()))
    )
}
