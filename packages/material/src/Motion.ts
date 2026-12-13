/**
 * Motion: the spring schemes, easings and durations of Material 3.
 *
 * @see https://m3.material.io/styles/motion/overview/specs
 *
 * **Behaviour** The browser has no spring timing function, so `toCss` samples
 * the exact damped oscillator into a CSS `linear()` easing and the time it
 * takes to settle; a transition using both follows the spring.
 *
 * @example
 * ```ts
 * import { expressive, toCss } from "@nmnmcc/material/Motion"
 *
 * const spring = toCss(expressive.fastSpatial)
 *
 * console.log(`transform ${spring.durationMs}ms ${spring.easing}`) // "transform 361ms linear(0, …, 1)"
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"

/**
 * A spring: `stiffness` in N/m on a unit mass and `dampingRatio`, where `1`
 * is critically damped and less overshoots.
 *
 * @category schemas
 * @since 0.1.0
 */
export const Spring = Schema.Struct({
  stiffness: Schema.Finite,
  dampingRatio: Schema.Finite
})

/**
 * The stiffness and damping ratio of a spring.
 *
 * @category models
 * @since 0.1.0
 */
export type Spring = typeof Spring.Type

/**
 * Spatial springs move things (position, size, shape); effects springs change
 * how they look (color, opacity) and never overshoot.
 *
 * @category models
 * @since 0.1.0
 */
export interface MotionScheme {
  readonly fastSpatial: Spring
  readonly defaultSpatial: Spring
  readonly slowSpatial: Spring
  readonly fastEffects: Spring
  readonly defaultEffects: Spring
  readonly slowEffects: Spring
}

const effects = {
  fastEffects: { stiffness: 3800, dampingRatio: 1 },
  defaultEffects: { stiffness: 1600, dampingRatio: 1 },
  slowEffects: { stiffness: 800, dampingRatio: 1 }
} as const

/**
 * The expressive motion scheme: spatial springs overshoot and settle, for
 * hero moments and most interactions.
 *
 * @category tokens
 * @since 0.1.0
 */
export const expressive: MotionScheme = {
  fastSpatial: { stiffness: 800, dampingRatio: 0.6 },
  defaultSpatial: { stiffness: 380, dampingRatio: 0.8 },
  slowSpatial: { stiffness: 200, dampingRatio: 0.8 },
  ...effects
}

/**
 * The standard motion scheme: spatial springs barely overshoot, for
 * utilitarian products.
 *
 * @category tokens
 * @since 0.1.0
 */
export const standard: MotionScheme = {
  fastSpatial: { stiffness: 1400, dampingRatio: 0.9 },
  defaultSpatial: { stiffness: 700, dampingRatio: 0.9 },
  slowSpatial: { stiffness: 300, dampingRatio: 0.9 },
  ...effects
}

/**
 * The position of a spring released at 0 with no velocity, towards 1, at
 * time `t` seconds.
 *
 * @category utils
 * @since 0.1.0
 */
export const position = (spring: Spring, t: number): number => {
  const omega = Math.sqrt(spring.stiffness)
  const zeta = spring.dampingRatio
  if (zeta < 1) {
    const omegaD = omega * Math.sqrt(1 - zeta * zeta)
    const decay = Math.exp(-zeta * omega * t)
    return 1 - decay * (Math.cos(omegaD * t) + ((zeta * omega) / omegaD) * Math.sin(omegaD * t))
  }
  if (zeta === 1) return 1 - Math.exp(-omega * t) * (1 + omega * t)
  const s1 = -omega * (zeta - Math.sqrt(zeta * zeta - 1))
  const s2 = -omega * (zeta + Math.sqrt(zeta * zeta - 1))
  return 1 + (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s1 - s2)
}

/**
 * The time in seconds after which the spring stays within `threshold` of its
 * target: the duration of a transition that follows it.
 *
 * @category utils
 * @since 0.1.0
 */
export const settlingTime = (spring: Spring, threshold = 0.001): number => {
  const step = 1 / 1000
  let last = 0
  for (let t = 0; t < 10; t += step) {
    if (Math.abs(position(spring, t) - 1) > threshold) last = t
    else if (t - last > 0.1) break
  }
  return Math.ceil((last + step) * 1000) / 1000
}

const round = (n: number, digits: number) => {
  const f = 10 ** digits
  return Math.round(n * f) / f
}

/**
 * A spring as CSS: a `linear()` timing function sampled from the exact
 * solution, and the duration in milliseconds it takes to settle.
 *
 * Points are kept where the curve bends, so a short `linear()` follows it to
 * within a fraction of a pixel on a large move.
 *
 * @category utils
 * @since 0.1.0
 */
export const toCss = (spring: Spring, threshold = 0.001): { readonly easing: string; readonly durationMs: number } => {
  const duration = settlingTime(spring, threshold)
  const samples = 240
  const points: Array<readonly [number, number]> = []
  for (let i = 0; i <= samples; i++) {
    const p = i / samples
    points.push([p, i === samples ? 1 : position(spring, p * duration)])
  }
  // Ramer–Douglas–Peucker: keep the fewest points whose polyline stays within
  // `tolerance` of every sample.
  const tolerance = 0.001
  const keep = new Set<number>([0, points.length - 1])
  const simplify = (from: number, to: number) => {
    const [ax, ay] = points[from]!
    const [bx, by] = points[to]!
    let worst = -1
    let worstError = tolerance
    for (let i = from + 1; i < to; i++) {
      const [x, y] = points[i]!
      const error = Math.abs(ay + ((by - ay) * (x - ax)) / (bx - ax) - y)
      if (error > worstError) {
        worst = i
        worstError = error
      }
    }
    if (worst >= 0) {
      keep.add(worst)
      simplify(from, worst)
      simplify(worst, to)
    }
  }
  simplify(0, points.length - 1)
  const kept = [...keep].toSorted((a, b) => a - b).map((i) => points[i]!)
  const easing = `linear(${kept
    .map(([x, y], i) => (i === 0 ? "0" : i === kept.length - 1 ? "1" : `${round(y, 4)} ${round(x * 100, 2)}%`))
    .join(", ")})`
  return { easing, durationMs: Math.round(duration * 1000) }
}

/**
 * The easing curves of Material 3, as CSS timing functions.
 *
 * @category tokens
 * @since 0.1.0
 */
export const easing = {
  emphasized: "cubic-bezier(0.2, 0, 0, 1)",
  emphasizedDecelerate: "cubic-bezier(0.05, 0.7, 0.1, 1)",
  emphasizedAccelerate: "cubic-bezier(0.3, 0, 0.8, 0.15)",
  standard: "cubic-bezier(0.2, 0, 0, 1)",
  standardDecelerate: "cubic-bezier(0, 0, 0, 1)",
  standardAccelerate: "cubic-bezier(0.3, 0, 1, 1)",
  legacy: "cubic-bezier(0.4, 0, 0.2, 1)",
  legacyDecelerate: "cubic-bezier(0, 0, 0.2, 1)",
  legacyAccelerate: "cubic-bezier(0.4, 0, 1, 1)",
  linear: "cubic-bezier(0, 0, 1, 1)"
} as const

/**
 * The duration tokens of Material 3, in milliseconds.
 *
 * @category tokens
 * @since 0.1.0
 */
export const duration = {
  short1: 50,
  short2: 100,
  short3: 150,
  short4: 200,
  medium1: 250,
  medium2: 300,
  medium3: 350,
  medium4: 400,
  long1: 450,
  long2: 500,
  long3: 550,
  long4: 600,
  extraLong1: 700,
  extraLong2: 800,
  extraLong3: 900,
  extraLong4: 1000
} as const
