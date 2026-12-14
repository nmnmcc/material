/**
 * The physics of a scroll field's fling, ported from Compose Material 3's
 * `ScrollField`, a `VerticalPager` driven by `ScrollFieldDefaults.flingBehavior`
 * (`PagerDefaults.flingBehavior`): the release velocity from Compose's
 * `VelocityTracker1D` (`Lsq2`), the approach on Android's spline decay
 * (`SplineBasedFloatDecayAnimationSpec`), and the snap on the pager's spring
 * (`Spring.StiffnessMediumLow`, critically damped), choosing the value with
 * `calculateFinalSnappingBound`. Pure: positions in, positions out, in CSS
 * pixels, which are dp.
 *
 * @see https://cs.android.com/androidx/platform/frameworks/support/+/androidx-main:compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/ScrollField.kt
 * @see https://cs.android.com/androidx/platform/frameworks/support/+/androidx-main:compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/gestures/snapping/PagerSnapLayoutInfoProvider.kt
 */
import type * as Motion from "../../../Motion.ts"

// ---------- Velocity: Compose's VelocityTracker1D with Lsq2 ----------

/** A position on the scroll axis at a time in milliseconds. */
export interface Sample {
  readonly time: number
  readonly position: number
}

// VelocityTracker.kt: samples older than the horizon, or after a pause, are
// not part of the motion that ends now.
const HORIZON_MS = 100
const STOPPED_MS = 40
const HISTORY = 20

/** Android's `ViewConfiguration.MAXIMUM_FLING_VELOCITY`, 8000dp/s. */
export const MAX_FLING_VELOCITY = 8000

/** Android's `ViewConfiguration.TOUCH_SLOP`, 8dp, which Compose reads as `touchSlop`. */
export const TOUCH_SLOP = 8

/** Compose's `pointerSlop` for a mouse: the touch slop scaled by 0.125dp / 18dp. */
export const MOUSE_SLOP = (TOUCH_SLOP * 0.125) / 18

const dot = (u: ReadonlyArray<number>, v: ReadonlyArray<number>) => u.reduce((sum, value, i) => sum + value * v[i]!, 0)

/** Least squares of `degree`, by Gram-Schmidt as `polyFitLeastSquares`: the coefficients, constant first. */
const polyFit = (x: ReadonlyArray<number>, y: ReadonlyArray<number>, degree: number): Array<number> => {
  const m = x.length
  const n = Math.min(degree, m - 1) + 1
  const a = Array.from({ length: n }, () => Array.from({ length: m }, () => 0))
  for (let h = 0; h < m; h++) {
    a[0]![h] = 1
    for (let i = 1; i < n; i++) a[i]![h] = a[i - 1]![h]! * x[h]!
  }
  const q: Array<Array<number>> = []
  const r: Array<Array<number>> = []
  for (let j = 0; j < n; j++) {
    const w = a[j]!.slice()
    for (let i = 0; i < j; i++) {
      const d = dot(w, q[i]!)
      for (let h = 0; h < m; h++) w[h] = w[h]! - d * q[i]![h]!
    }
    const inverse = 1 / Math.max(Math.sqrt(dot(w, w)), 1e-6)
    for (let h = 0; h < m; h++) w[h] = w[h]! * inverse
    q.push(w)
    r.push(Array.from({ length: n }, (_, i) => (i < j ? 0 : dot(w, a[i]!))))
  }
  const coefficients = Array.from({ length: n }, () => 0)
  for (let i = n - 1; i >= 0; i--) {
    let c = dot(q[i]!, y)
    for (let j = n - 1; j > i; j--) c -= r[i]![j]! * coefficients[j]!
    coefficients[i] = c / r[i]![i]!
  }
  return coefficients
}

/**
 * The velocity in units per second at the newest sample, fitted to the
 * samples of the last 100ms that follow on without a 40ms pause, at most 20,
 * and held within `max`.
 */
export const velocityOf = (samples: ReadonlyArray<Sample>, max = MAX_FLING_VELOCITY): number => {
  const newest = samples.at(-1)
  if (newest === undefined) return 0
  const time: Array<number> = []
  const position: Array<number> = []
  let previous = newest
  for (let i = samples.length - 1; i >= 0 && time.length < HISTORY; i--) {
    const sample = samples[i]!
    const age = newest.time - sample.time
    const gap = Math.abs(sample.time - previous.time)
    previous = sample
    if (age > HORIZON_MS || gap > STOPPED_MS) break
    time.push(-age)
    position.push(sample.position)
  }
  if (time.length < 2) return 0
  const velocity = (polyFit(time, position, 2)[1] ?? 0) * 1000
  return Number.isFinite(velocity) ? Math.min(Math.max(velocity, -max), max) : 0
}

// ---------- Decay: Android's fling spline ----------

const INFLECTION = 0.35
const START_TENSION = 0.5
const END_TENSION = 1
const P1 = START_TENSION * INFLECTION
const P2 = 1 - END_TENSION * (1 - INFLECTION)
const SPLINE_SAMPLES = 100
const DECELERATION_RATE = Math.log(0.78) / Math.log(0.9)
// ViewConfiguration.getScrollFriction(), and FlingCalculator's physical
// coefficient (gravity, inches per meter, 160 dpi, 0.84) at one dp per pixel.
const FRICTION = 0.015
const PHYSICAL = 9.80665 * 39.37 * 160 * 0.84

/** `AndroidFlingSpline`'s distance at each hundredth of the fling's time. */
const SPLINE = (() => {
  const positions = Array.from({ length: SPLINE_SAMPLES + 1 }, () => 0)
  let xMin = 0
  for (let i = 0; i < SPLINE_SAMPLES; i++) {
    const alpha = i / SPLINE_SAMPLES
    let xMax = 1
    let x = 0
    let coef = 0
    for (;;) {
      x = xMin + (xMax - xMin) / 2
      coef = 3 * x * (1 - x)
      const tx = coef * ((1 - x) * P1 + x * P2) + x * x * x
      if (Math.abs(tx - alpha) < 1e-5) break
      if (tx > alpha) xMax = x
      else xMin = x
    }
    positions[i] = coef * ((1 - x) * START_TENSION + x) + x * x * x
  }
  positions[SPLINE_SAMPLES] = 1
  return positions
})()

const splineDeceleration = (velocity: number) => Math.log((INFLECTION * Math.abs(velocity)) / (FRICTION * PHYSICAL))

/** How far a fling at `velocity` carries on the spline decay, signed. */
export const decayDistance = (velocity: number): number =>
  velocity === 0
    ? 0
    : Math.sign(velocity) *
      FRICTION *
      PHYSICAL *
      Math.exp((DECELERATION_RATE / (DECELERATION_RATE - 1)) * splineDeceleration(velocity))

/** How long, in seconds, a fling at `velocity` takes to stop. */
const decayDuration = (velocity: number): number =>
  velocity === 0 ? 0 : Math.exp(splineDeceleration(velocity) / (DECELERATION_RATE - 1))

interface State {
  readonly value: number
  readonly velocity: number
}

/** The spline decay from 0 at `velocity`, `t` seconds in. */
const decayAt = (velocity: number, t: number): State => {
  const duration = decayDuration(velocity)
  const distance = Math.abs(decayDistance(velocity))
  const progress = duration > 0 ? Math.min(Math.max(t / duration, 0), 1) : 1
  const index = Math.floor(SPLINE_SAMPLES * progress)
  let distanceCoefficient = 1
  let velocityCoefficient = 0
  if (index < SPLINE_SAMPLES) {
    const low = SPLINE[index]!
    velocityCoefficient = (SPLINE[index + 1]! - low) * SPLINE_SAMPLES
    distanceCoefficient = low + (progress - index / SPLINE_SAMPLES) * velocityCoefficient
  }
  const sign = Math.sign(velocity)
  return {
    value: distance * sign * distanceCoefficient,
    velocity: duration > 0 ? (velocityCoefficient * sign * distance) / duration : 0
  }
}

// ---------- Springs with an initial velocity ----------

/** Compose's `PagerDefaults.flingBehavior` snap: `spring(stiffness = StiffnessMediumLow)`, no bounce, 1px threshold. */
export const SNAP_SPRING: Motion.Spring = { stiffness: 400, dampingRatio: 1 }
const SNAP_THRESHOLD = 1

/** A spring from `from` towards `to`, released at `velocity`, `t` seconds in. */
export const springAt = (spring: Motion.Spring, from: number, to: number, velocity: number, t: number): State => {
  const x0 = from - to
  const omega = Math.sqrt(spring.stiffness)
  const zeta = spring.dampingRatio
  if (zeta === 1) {
    const b = velocity + omega * x0
    const decay = Math.exp(-omega * t)
    return { value: to + (x0 + b * t) * decay, velocity: (b - omega * (x0 + b * t)) * decay }
  }
  if (zeta < 1) {
    const omegaD = omega * Math.sqrt(1 - zeta * zeta)
    const b = (zeta * omega * x0 + velocity) / omegaD
    const decay = Math.exp(-zeta * omega * t)
    const cos = Math.cos(omegaD * t)
    const sin = Math.sin(omegaD * t)
    return {
      value: to + decay * (x0 * cos + b * sin),
      velocity: decay * (-zeta * omega * (x0 * cos + b * sin) + omegaD * (b * cos - x0 * sin))
    }
  }
  const root = Math.sqrt(zeta * zeta - 1)
  const r1 = -omega * (zeta - root)
  const r2 = -omega * (zeta + root)
  const c2 = (velocity - r1 * x0) / (r2 - r1)
  const c1 = x0 - c2
  return {
    value: to + c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t),
    velocity: c1 * r1 * Math.exp(r1 * t) + c2 * r2 * Math.exp(r2 * t)
  }
}

// ---------- The fling ----------

/** The list as the pager lays it out: the item pitch, the viewport's height and the number of items. */
export interface FlingLayout {
  readonly pitch: number
  readonly viewport: number
  readonly count: number
}

/**
 * A fling: the scroll position `t` seconds in, where it comes to rest and
 * after how many seconds.
 */
export interface FlingPlan {
  readonly end: number
  readonly duration: number
  readonly at: (t: number) => number
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** Toward `target` and no further, as Compose's `coerceToTarget`. */
const coerceToTarget = (value: number, target: number) =>
  target === 0 ? 0 : target > 0 ? Math.min(value, target) : Math.max(value, target)

/**
 * `calculateApproachOffset`: how far the decay may carry before the snap,
 * the distance from the first visible page to the target page less one page.
 */
const approachOffset = (layout: FlingLayout, top: number, velocity: number, limit: number): number => {
  const { count, pitch, viewport } = layout
  if (pitch <= 0 || velocity === 0) return 0
  const first = Math.max(0, Math.floor((top - viewport / 2 - pitch / 2) / pitch) + 1)
  const start = velocity < 0 ? first + 1 : first
  // Compose lets the target lie one page past the last, so the list's end
  // stops the approach there. Its scroll field never ends, so for a list
  // that does the same room is kept before the first value, or a fling
  // toward it would stop one value short.
  const target = clamp(start + Math.trunc(decayDistance(velocity) / pitch), -1, count)
  const corrected = clamp(clamp(target, start - limit, start + limit), -1, count)
  const approach = Math.max(Math.abs((corrected - start) * pitch) - pitch, 0)
  return approach * Math.sign(velocity)
}

/** How far the finger moved from press to release, zero for a wheel: Compose's `upDownDifference`. */
export interface Drag {
  readonly x: number
  readonly y: number
}

/** No finger: a wheel, a trackpad or a key. */
export const NO_DRAG: Drag = { x: 0, y: 0 }

/**
 * `calculateSnapOffset` and `calculateFinalSnappingBound`: the distance to the
 * value before or after `top`. Fast enough (400dp/s) it goes on in the
 * fling's direction; slower, the finger's travel in pages decides.
 */
export const snapOffset = (layout: FlingLayout, top: number, velocity: number, drag: Drag): number => {
  const { count, pitch } = layout
  if (pitch <= 0) return 0
  const max = (count - 1) * pitch
  let lower = Math.floor(top / pitch) * pitch - top
  let upper = Math.ceil(top / pitch) * pitch - top
  const gesture = Math.trunc(drag.x) !== 0 || Math.trunc(drag.y) !== 0
  // `isScrollingForward`: the finger's direction, or the fling's without one.
  const forward = gesture ? drag.y <= 0 : velocity >= 0
  if (top >= max) {
    upper = 0
    if (forward) lower = 0
  }
  if (top <= 0) {
    lower = 0
    if (!forward) upper = 0
  }
  if (Math.abs(velocity) >= 400) return velocity > 0 ? upper : lower
  const pages = drag.y / pitch
  const overflow = pages - Math.trunc(pages)
  // `positionThresholdFraction`: 56dp, or half a page if that is less.
  const threshold = Math.min(56, pitch / 2) / pitch
  if (Math.abs(overflow) > 0.5) return forward ? upper : lower
  if (Math.abs(pages) >= threshold) return forward ? lower : upper
  return Math.abs(lower) < Math.abs(upper) ? lower : upper
}

interface Phase {
  readonly duration: number
  readonly at: (t: number) => State
}

const STEP = 0.001

/** Runs `at` until `stop` holds or `end` passes, a millisecond at a time. */
const until = (at: (t: number) => State, end: number, stop: (state: State) => boolean): Phase => {
  for (let t = 0; t < end; t += STEP) {
    if (stop(at(t))) return { duration: t, at }
  }
  return { duration: end, at }
}

/** The time a spring from `from` to `to` at `velocity` stays within `threshold` of `to`. */
const springDuration = (spring: Motion.Spring, from: number, to: number, velocity: number, threshold: number) => {
  let last = 0
  for (let t = 0; t < 10; t += STEP) {
    if (Math.abs(springAt(spring, from, to, velocity, t).value - to) >= threshold) last = t
    else if (t - last > 0.1) break
  }
  return last + STEP
}

/**
 * Compose's `SnapFlingBehavior.performFling` for a pager of `layout.count`
 * items from scroll position `top`, released at `velocity` (px/s, positive
 * forward) after the finger moved `drag`. At most `limit` pages beyond the
 * first visible one, as `PagerSnapDistance.atMost`.
 */
export const planFling = (
  layout: FlingLayout,
  top: number,
  velocity: number,
  drag: Drag,
  limit = Number.POSITIVE_INFINITY
): FlingPlan => {
  const max = Math.max(0, (layout.count - 1) * layout.pitch)
  const inBounds = (value: number) => top + value >= 0 && top + value <= max
  const approach = approachOffset(layout, top, velocity, limit)

  // The approach: on the decay if it reaches that far, else on the snap spring.
  let first: Phase
  if (approach === 0) first = { duration: 0, at: () => ({ value: 0, velocity }) }
  else if (Math.abs(decayDistance(velocity)) >= Math.abs(approach)) {
    first = until(
      (t) => {
        const state = decayAt(velocity, t)
        return { value: coerceToTarget(state.value, approach), velocity: state.velocity }
      },
      decayDuration(velocity) + STEP,
      (state) => Math.abs(state.value) >= Math.abs(approach) || !inBounds(state.value)
    )
  } else {
    const end = springDuration(SNAP_SPRING, 0, approach, velocity, SNAP_THRESHOLD)
    first = until(
      (t) => {
        const state = springAt(SNAP_SPRING, 0, approach, velocity, t)
        return { value: coerceToTarget(state.value, approach), velocity: coerceToTarget(state.velocity, velocity) }
      },
      end,
      (state) => state.value === approach || !inBounds(state.value)
    )
  }
  const reached = first.at(first.duration)
  const from = clamp(top + reached.value, 0, max)
  const remaining = approach === 0 ? velocity : reached.velocity

  // The snap, which stops on the value it is going to rather than pass it.
  const snap = snapOffset(layout, from, remaining, drag)
  const second: Phase =
    snap === 0
      ? { duration: 0, at: () => ({ value: 0, velocity: 0 }) }
      : until(
          (t) => {
            const state = springAt(SNAP_SPRING, 0, snap, remaining, t)
            return { value: coerceToTarget(state.value, snap), velocity: state.velocity }
          },
          springDuration(SNAP_SPRING, 0, snap, remaining, SNAP_THRESHOLD),
          (state) => state.value === snap
        )
  const end = clamp(from + snap, 0, max)
  return {
    end,
    duration: first.duration + second.duration,
    at: (t) => {
      if (t < first.duration) return clamp(top + first.at(t).value, 0, max)
      const t2 = t - first.duration
      return t2 >= second.duration ? end : clamp(from + second.at(t2).value, 0, max)
    }
  }
}
