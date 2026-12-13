/**
 * Shapes: the 35 shapes of the Material shape library, and morphing between
 * any two.
 *
 * @see https://m3.material.io/styles/shape
 *
 * **Anatomy** `Shape` is an `<svg class="md-shape">` with one path in the
 * current color; `MorphingShape` adds a mount that springs to a new shape.
 *
 * **Behaviour** Shapes are rounded polygons turned into cubic curves. A morph
 * matches corners of like convexity, cuts both outlines into as many curves
 * and interpolates them; progress outside 0 to 1 extrapolates for overshoot.
 * The geometry is pure and cached.
 *
 * **Accessibility** Decorative unless `label` makes it an image.
 *
 * **Deviations** The algorithms are androidx `graphics-shapes` and the shape
 * parameters Compose's `MaterialShapes`: the site gives no geometry.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { MorphingShape, path } from "@nmnmcc/material/Shapes"
 *
 * const PostMessage = UiSchema.TaggedEnum({ ClickedLike: {} })
 *
 * export const Post = Html.component({
 *   name: "Post",
 *   model: Schema.Struct({ liked: Schema.Boolean }),
 *   message: PostMessage
 * }).make({
 *   init: () => ({ liked: false }),
 *   update: { ClickedLike: ($) => $.evolve({ liked: !$.model.liked }) },
 *   view: (h, model) =>
 *     h.button
 *       .on("click", PostMessage.ClickedLike())
 *       .children(MorphingShape(h, { shape: model.liked ? "heart" : "circle", size: 40, label: "Like" }))
 * })
 *
 * // The same shapes as SVG path data, for any other drawing.
 * export const heartPath = path("heart", { width: 48, height: 48 })
 * ```
 *
 * @since 0.1.0
 */
import { Effect, Schema, Stream } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"
import * as Motion from "../../Motion.ts"

// ---------------------------------------------------------------------------
// Points and cubics
// ---------------------------------------------------------------------------

/**
 * A point in the plane.
 *
 * @category schemas
 * @since 0.1.0
 */
export const Point = Schema.Struct({ x: Schema.Finite, y: Schema.Finite })

/**
 * A point given by its `x` and `y` coordinates.
 *
 * @category models
 * @since 0.1.0
 */
export type Point = typeof Point.Type

/**
 * One cubic Bézier curve as its eight coordinates: the first anchor, the
 * two control points and the second anchor,
 * `[a0x, a0y, c0x, c0y, c1x, c1y, a1x, a1y]`.
 *
 * @category models
 * @since 0.1.0
 */
export type Cubic = readonly [number, number, number, number, number, number, number, number]

/** Two points closer than this are the same, within roundoff. */
const DistanceEpsilon = 1e-4
const AngleEpsilon = 1e-6

const pt = (x: number, y: number): Point => ({ x, y })
const add = (a: Point, b: Point) => pt(a.x + b.x, a.y + b.y)
const sub = (a: Point, b: Point) => pt(a.x - b.x, a.y - b.y)
const mul = (a: Point, k: number) => pt(a.x * k, a.y * k)
const div = (a: Point, k: number) => pt(a.x / k, a.y / k)
const dot = (a: Point, b: Point) => a.x * b.x + a.y * b.y
const len = (a: Point) => Math.hypot(a.x, a.y)
const rotate90 = (a: Point) => pt(-a.y, a.x)
const lerp = (a: number, b: number, t: number) => (1 - t) * a + t * b
const lerpPoint = (a: Point, b: Point, t: number) => pt(lerp(a.x, b.x, t), lerp(a.y, b.y, t))
/** The unit vector along `a`, or zero for a zero vector (which the callers rule out). */
const direction = (a: Point) => {
  const d = len(a)
  return d > 0 ? div(a, d) : pt(0, 0)
}
/** `num % mod`, always positive. */
const positiveModulo = (num: number, mod: number) => ((num % mod) + mod) % mod

const cubicOf = (a0: Point, c0: Point, c1: Point, a1: Point): Cubic => [a0.x, a0.y, c0.x, c0.y, c1.x, c1.y, a1.x, a1.y]

/**
 * The point of `cubic` at parameter `t`.
 *
 * @category utils
 * @since 0.1.0
 */
export const pointOnCubic = (c: Cubic, t: number): Point => {
  const u = 1 - t
  const a = u * u * u
  const b = 3 * t * u * u
  const d = 3 * t * t * u
  const e = t * t * t
  return pt(c[0] * a + c[2] * b + c[4] * d + c[6] * e, c[1] * a + c[3] * b + c[5] * d + c[7] * e)
}

const zeroLength = (c: Cubic) => Math.abs(c[0] - c[6]) < DistanceEpsilon && Math.abs(c[1] - c[7]) < DistanceEpsilon

/** A straight line as a cubic, with its control points at thirds. */
const straightLine = (x0: number, y0: number, x1: number, y1: number): Cubic => [
  x0,
  y0,
  lerp(x0, x1, 1 / 3),
  lerp(y0, y1, 1 / 3),
  lerp(x0, x1, 2 / 3),
  lerp(y0, y1, 2 / 3),
  x1,
  y1
]

/**
 * The cubic approximating the shorter circular arc around `center` from
 * `(x0, y0)` to `(x1, y1)`, which are equally far from it.
 */
const circularArc = (cx: number, cy: number, x0: number, y0: number, x1: number, y1: number): Cubic => {
  const p0d = direction(pt(x0 - cx, y0 - cy))
  const p1d = direction(pt(x1 - cx, y1 - cy))
  const r0 = rotate90(p0d)
  const r1 = rotate90(p1d)
  const clockwise = dot(r0, pt(x1 - cx, y1 - cy)) >= 0
  const cosa = dot(p0d, p1d)
  if (cosa > 0.999) return straightLine(x0, y0, x1, y1)
  const k =
    ((((Math.hypot(x0 - cx, y0 - cy) * 4) / 3) * (Math.sqrt(2 * (1 - cosa)) - Math.sqrt(1 - cosa * cosa))) /
      (1 - cosa)) *
    (clockwise ? 1 : -1)
  return [x0, y0, x0 + r0.x * k, y0 + r0.y * k, x1 - r1.x * k, y1 - r1.y * k, x1, y1]
}

/**
 * Splits `cubic` at parameter `t` into two cubics (de Casteljau).
 *
 * @category utils
 * @since 0.1.0
 */
export const splitCubic = (c: Cubic, t: number): readonly [Cubic, Cubic] => {
  const u = 1 - t
  const p = pointOnCubic(c, t)
  return [
    [
      c[0],
      c[1],
      c[0] * u + c[2] * t,
      c[1] * u + c[3] * t,
      c[0] * u * u + c[2] * 2 * u * t + c[4] * t * t,
      c[1] * u * u + c[3] * 2 * u * t + c[5] * t * t,
      p.x,
      p.y
    ],
    [
      p.x,
      p.y,
      c[2] * u * u + c[4] * 2 * u * t + c[6] * t * t,
      c[3] * u * u + c[5] * 2 * u * t + c[7] * t * t,
      c[4] * u + c[6] * t,
      c[5] * u + c[7] * t,
      c[6],
      c[7]
    ]
  ]
}

const mapCubic = (c: Cubic, f: (value: number, index: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7) => number): Cubic => [
  f(c[0], 0),
  f(c[1], 1),
  f(c[2], 2),
  f(c[3], 3),
  f(c[4], 4),
  f(c[5], 5),
  f(c[6], 6),
  f(c[7], 7)
]

const reverseCubic = (c: Cubic): Cubic => [c[6], c[7], c[4], c[5], c[2], c[3], c[0], c[1]]

/**
 * A box as `[left, top, right, bottom]`.
 *
 * @category models
 * @since 0.1.0
 */
export type Bounds = readonly [number, number, number, number]

/**
 * The bounds of a cubic: exact, from the roots of its derivative, or
 * `approximate`, the box of its anchors and control points.
 */
const cubicBounds = (c: Cubic, approximate: boolean): Bounds => {
  if (zeroLength(c)) return [c[0], c[1], c[0], c[1]]
  let minX = Math.min(c[0], c[6])
  let minY = Math.min(c[1], c[7])
  let maxX = Math.max(c[0], c[6])
  let maxY = Math.max(c[1], c[7])
  if (approximate) {
    return [
      Math.min(minX, c[2], c[4]),
      Math.min(minY, c[3], c[5]),
      Math.max(maxX, c[2], c[4]),
      Math.max(maxY, c[3], c[5])
    ]
  }
  // The derivative is a quadratic: solve it per axis.
  const extend = (axis: 0 | 1) => {
    const p0 = c[axis]
    const p1 = c[axis + 2]!
    const p2 = c[axis + 4]!
    const p3 = c[axis + 6]!
    const a = -p0 + 3 * p1 - 3 * p2 + p3
    const b = 2 * p0 - 4 * p1 + 2 * p2
    const k = -p0 + p1
    const roots: Array<number> = []
    if (Math.abs(a) < DistanceEpsilon) {
      if (b !== 0) roots.push(-k / b)
    } else {
      const disc = b * b - 4 * a * k
      if (disc >= 0) {
        roots.push((-b + Math.sqrt(disc)) / (2 * a), (-b - Math.sqrt(disc)) / (2 * a))
      }
    }
    for (const t of roots) {
      if (t < 0 || t > 1) continue
      const v = axis === 0 ? pointOnCubic(c, t).x : pointOnCubic(c, t).y
      if (axis === 0) {
        minX = Math.min(minX, v)
        maxX = Math.max(maxX, v)
      } else {
        minY = Math.min(minY, v)
        maxY = Math.max(maxY, v)
      }
    }
  }
  extend(0)
  extend(1)
  return [minX, minY, maxX, maxY]
}

// ---------------------------------------------------------------------------
// Corner rounding and features
// ---------------------------------------------------------------------------

/**
 * How a vertex is rounded. `radius` is the radius of the circular arc at
 * the corner, in the polygon's own units; `0` keeps the corner sharp.
 * `smoothing`, from 0 to 1, extends the rounding with flanking curves from
 * the arc to the sides: 0 is a pure circular arc, 1 leaves no arc at all.
 *
 * @category schemas
 * @since 0.1.0
 */
export const CornerRounding = Schema.Struct({ radius: Schema.Finite, smoothing: Schema.Finite })

/**
 * The radius and smoothing of one rounded vertex.
 *
 * @category models
 * @since 0.1.0
 */
export type CornerRounding = typeof CornerRounding.Type

/**
 * A sharp corner.
 *
 * @category utils
 * @since 0.1.0
 */
export const unrounded: CornerRounding = { radius: 0, smoothing: 0 }

const rounding = (radius: number, smoothing = 0): CornerRounding => ({ radius, smoothing })

/**
 * A run of an outline: a corner, rounded or not, which the morph matches
 * with corners of the same convexity, or the edge between two corners.
 *
 * @category models
 * @since 0.1.0
 */
export type Feature =
  | { readonly _tag: "Edge"; readonly cubics: ReadonlyArray<Cubic> }
  | { readonly _tag: "Corner"; readonly cubics: ReadonlyArray<Cubic>; readonly convex: boolean }

/**
 * A closed outline of cubics, grouped into features, around a center.
 *
 * @category models
 * @since 0.1.0
 */
export interface RoundedPolygon {
  readonly features: ReadonlyArray<Feature>
  readonly center: Point
  /** The outline, with zero-length curves dropped, starting halfway through the first corner. */
  readonly cubics: ReadonlyArray<Cubic>
}

/**
 * Flattens features into the outline's cubics. A first corner of three
 * cubics is split in its middle so the outline starts there, zero-length
 * curves are dropped, and the last curve ends exactly where the first
 * begins.
 */
const flatten = (features: ReadonlyArray<Feature>, center: Point): ReadonlyArray<Cubic> => {
  const out: Array<Cubic> = []
  let first: Cubic | undefined
  let last: Cubic | undefined
  let splitStart: ReadonlyArray<Cubic> | undefined
  let splitEnd: ReadonlyArray<Cubic> | undefined
  const head = features[0]
  if (head !== undefined && head.cubics.length === 3) {
    const [start, end] = splitCubic(head.cubics[1]!, 0.5)
    splitStart = [head.cubics[0]!, start]
    splitEnd = [end, head.cubics[2]!]
  }
  for (let i = 0; i <= features.length; i++) {
    let run: ReadonlyArray<Cubic>
    if (i === 0 && splitEnd !== undefined) run = splitEnd
    else if (i === features.length) {
      if (splitStart === undefined) break
      run = splitStart
    } else run = features[i]!.cubics
    for (const c of run) {
      if (!zeroLength(c)) {
        if (last !== undefined) out.push(last)
        last = c
        if (first === undefined) first = c
      } else if (last !== undefined) {
        // Keep the outline continuous across dropped curves.
        last = [last[0], last[1], last[2], last[3], last[4], last[5], c[6], c[7]]
      }
    }
  }
  if (last !== undefined && first !== undefined) {
    out.push([last[0], last[1], last[2], last[3], last[4], last[5], first[0], first[1]])
  } else {
    out.push([center.x, center.y, center.x, center.y, center.x, center.y, center.x, center.y])
  }
  return out
}

/**
 * A polygon from its features and center.
 *
 * @category utils
 * @since 0.1.0
 */
export const fromFeatures = (features: ReadonlyArray<Feature>, center?: Point): RoundedPolygon => {
  const c = center ?? averageOf(features.flatMap((f) => f.cubics.map((cubic) => pt(cubic[0], cubic[1]))))
  return { features, center: c, cubics: flatten(features, c) }
}

const averageOf = (points: ReadonlyArray<Point>): Point => {
  let x = 0
  let y = 0
  for (const p of points) {
    x += p.x
    y += p.y
  }
  return pt(x / points.length, y / points.length)
}

/** The rounding of one corner: what it would like to cut, then its cubics for what it may cut. */
const roundedCorner = (p0: Point, p1: Point, p2: Point, r: CornerRounding) => {
  const v01 = sub(p0, p1)
  const v21 = sub(p2, p1)
  const d01 = len(v01)
  const d21 = len(v21)
  const valid = d01 > 0 && d21 > 0
  const d1 = valid ? div(v01, d01) : pt(0, 0)
  const d2 = valid ? div(v21, d21) : pt(0, 0)
  const cornerRadius = valid ? r.radius : 0
  const smoothing = valid ? r.smoothing : 0
  const cosAngle = valid ? dot(d1, d2) : 0
  const sinAngle = valid ? Math.sqrt(Math.max(0, 1 - cosAngle * cosAngle)) : 0
  // How far along each side the rounding circle touches it: tan(A/2) = radius / cut.
  const expectedRoundCut = valid && sinAngle > 1e-3 ? (cornerRadius * (cosAngle + 1)) / sinAngle : 0
  // Smoothing extends the cut: 0 keeps it, 1 doubles it.
  const expectedCut = (1 + smoothing) * expectedRoundCut

  const actualSmoothing = (allowedCut: number) =>
    allowedCut > expectedCut
      ? smoothing
      : allowedCut > expectedRoundCut
        ? (smoothing * (allowedCut - expectedRoundCut)) / (expectedCut - expectedRoundCut)
        : 0

  // The curve from the (cut) straight side onto the circle.
  const flanking = (
    roundCut: number,
    smooth: number,
    corner: Point,
    sideStart: Point,
    circleIntersection: Point,
    otherIntersection: Point,
    center: Point,
    radius: number
  ): Cubic => {
    const sideDirection = direction(sub(sideStart, corner))
    const curveStart = add(corner, mul(sideDirection, roundCut * (1 + smooth)))
    // Cut a part of the arc proportional to the smoothing.
    const p = lerpPoint(circleIntersection, div(add(circleIntersection, otherIntersection), 2), smooth)
    const curveEnd = add(center, mul(direction(sub(p, center)), radius))
    const tangent = rotate90(sub(curveEnd, center))
    const anchorEnd = lineIntersection(sideStart, sideDirection, curveEnd, tangent) ?? circleIntersection
    const anchorStart = div(add(curveStart, mul(anchorEnd, 2)), 3)
    return cubicOf(curveStart, anchorStart, anchorEnd, curveEnd)
  }

  const cubics = (allowedCut0: number, allowedCut1: number): ReadonlyArray<Cubic> => {
    const allowedCut = Math.min(allowedCut0, allowedCut1)
    if (expectedRoundCut < DistanceEpsilon || allowedCut < DistanceEpsilon || cornerRadius < DistanceEpsilon) {
      return [straightLine(p1.x, p1.y, p1.x, p1.y)]
    }
    const roundCut = Math.min(allowedCut, expectedRoundCut)
    const smoothing0 = actualSmoothing(allowedCut0)
    const smoothing1 = actualSmoothing(allowedCut1)
    const radius = (cornerRadius * roundCut) / expectedRoundCut
    const centerDistance = Math.sqrt(radius * radius + roundCut * roundCut)
    const center = add(p1, mul(direction(div(add(d1, d2), 2)), centerDistance))
    const intersection0 = add(p1, mul(d1, roundCut))
    const intersection2 = add(p1, mul(d2, roundCut))
    const flank0 = flanking(roundCut, smoothing0, p1, p0, intersection0, intersection2, center, radius)
    const flank2 = reverseCubic(flanking(roundCut, smoothing1, p1, p2, intersection2, intersection0, center, radius))
    return [flank0, circularArc(center.x, center.y, flank0[6], flank0[7], flank2[0], flank2[1]), flank2]
  }

  return { expectedRoundCut, expectedCut, cubics }
}

/** Where the line through `p0` along `d0` meets the line through `p1` along `d1`, if they meet. */
const lineIntersection = (p0: Point, d0: Point, p1: Point, d1: Point): Point | undefined => {
  const rotated = rotate90(d1)
  const den = dot(d0, rotated)
  if (Math.abs(den) < DistanceEpsilon) return undefined
  const num = dot(sub(p1, p0), rotated)
  if (Math.abs(den) < DistanceEpsilon * Math.abs(num)) return undefined
  return add(p0, mul(d0, num / den))
}

/** Whether the turn at `current` is convex, for an outline in screen orientation. */
const isConvex = (previous: Point, current: Point, next: Point) => {
  const a = sub(current, previous)
  const b = sub(next, current)
  return a.x * b.y - a.y * b.x > 0
}

/**
 * Options of {@link roundedPolygon}: one `rounding` for every vertex, or
 * `perVertexRounding` with one per vertex, and the `center` (the average of
 * the vertices by default).
 *
 * @category models
 * @since 0.1.0
 */
export interface PolygonOptions {
  readonly rounding?: CornerRounding | undefined
  readonly perVertexRounding?: ReadonlyArray<CornerRounding> | undefined
  readonly center?: Point | undefined
}

/**
 * A polygon through `vertices`, in order, with each corner rounded.
 *
 * Each side first gives both of its corners the cut their radius needs; a
 * side too short for both shrinks the two in proportion. Space left over
 * goes to smoothing.
 *
 * @category utils
 * @since 0.1.0
 */
export const roundedPolygon = (vertices: ReadonlyArray<Point>, options: PolygonOptions = {}): RoundedPolygon => {
  const n = vertices.length
  const at = (i: number) => vertices[((i % n) + n) % n]!
  const roundingAt = (i: number) => options.perVertexRounding?.[i] ?? options.rounding ?? unrounded
  const corners = vertices.map((v, i) => roundedCorner(at(i - 1), v, at(i + 1), roundingAt(i)))
  // For side i (corner i to corner i + 1): the share of the round cut and of
  // the smoothing cut both corners may take.
  const adjusts = vertices.map((v, i) => {
    const next = (i + 1) % n
    const roundCut = corners[i]!.expectedRoundCut + corners[next]!.expectedRoundCut
    const cut = corners[i]!.expectedCut + corners[next]!.expectedCut
    const side = len(sub(v, at(i + 1)))
    if (roundCut > side) return [side / roundCut, 0] as const
    if (cut > side) return [1, (side - roundCut) / (cut - roundCut)] as const
    return [1, 1] as const
  })
  const cornerCubics = corners.map((corner, i) => {
    const allowed = [0, 1].map((delta) => {
      const [roundRatio, cutRatio] = adjusts[(i + n - 1 + delta) % n]!
      return corner.expectedRoundCut * roundRatio + (corner.expectedCut - corner.expectedRoundCut) * cutRatio
    })
    return corner.cubics(allowed[0]!, allowed[1]!)
  })
  const features: Array<Feature> = []
  for (let i = 0; i < n; i++) {
    const here = cornerCubics[i]!
    const next = cornerCubics[(i + 1) % n]!
    features.push({ _tag: "Corner", cubics: here, convex: isConvex(at(i - 1), at(i), at(i + 1)) })
    const end = here[here.length - 1]!
    features.push({ _tag: "Edge", cubics: [straightLine(end[6], end[7], next[0]![0], next[0]![1])] })
  }
  return fromFeatures(features, options.center ?? averageOf(vertices))
}

const radial = (radius: number, angle: number, center: Point = pt(0, 0)) =>
  pt(Math.cos(angle) * radius + center.x, Math.sin(angle) * radius + center.y)

/**
 * A regular polygon of `numVertices` vertices on a circle of `radius`
 * (1 by default) around `center`, the first on the positive x axis.
 *
 * @category utils
 * @since 0.1.0
 */
export const regularPolygon = (
  numVertices: number,
  options: PolygonOptions & { readonly radius?: number | undefined } = {}
): RoundedPolygon => {
  const center = options.center ?? pt(0, 0)
  const vertices = Array.from({ length: numVertices }, (_, i) =>
    radial(options.radius ?? 1, (Math.PI / numVertices) * 2 * i, center)
  )
  return roundedPolygon(vertices, { ...options, center })
}

/**
 * A circle of `radius`: a regular polygon of `numVertices` (8 by default)
 * whose corners are rounded into it.
 *
 * @category utils
 * @since 0.1.0
 */
export const circle = (
  options: { readonly numVertices?: number; readonly radius?: number; readonly center?: Point } = {}
): RoundedPolygon => {
  const numVertices = options.numVertices ?? 8
  const radius = options.radius ?? 1
  return regularPolygon(numVertices, {
    radius: radius / Math.cos(Math.PI / numVertices),
    rounding: rounding(radius),
    center: options.center
  })
}

/**
 * A rectangle of `width` × `height` (2 × 2 by default) around `center`.
 *
 * @category utils
 * @since 0.1.0
 */
export const rectangle = (
  options: PolygonOptions & { readonly width?: number; readonly height?: number } = {}
): RoundedPolygon => {
  const c = options.center ?? pt(0, 0)
  const w = (options.width ?? 2) / 2
  const h = (options.height ?? 2) / 2
  return roundedPolygon([pt(c.x + w, c.y + h), pt(c.x - w, c.y + h), pt(c.x - w, c.y - h), pt(c.x + w, c.y - h)], {
    ...options,
    center: c
  })
}

/**
 * A star of `numVerticesPerRadius` points: vertices alternate between
 * `radius` (1) and `innerRadius` (0.5), with `rounding` on the outer ones
 * and `innerRounding` (the same by default) on the inner ones.
 *
 * @category utils
 * @since 0.1.0
 */
export const star = (
  numVerticesPerRadius: number,
  options: PolygonOptions & {
    readonly radius?: number
    readonly innerRadius?: number
    readonly innerRounding?: CornerRounding
  } = {}
): RoundedPolygon => {
  const center = options.center ?? pt(0, 0)
  const radius = options.radius ?? 1
  const innerRadius = options.innerRadius ?? 0.5
  const vertices: Array<Point> = []
  for (let i = 0; i < numVerticesPerRadius; i++) {
    vertices.push(radial(radius, (Math.PI / numVerticesPerRadius) * 2 * i, center))
    vertices.push(radial(innerRadius, (Math.PI / numVerticesPerRadius) * (2 * i + 1), center))
  }
  const outer = options.rounding ?? unrounded
  const perVertexRounding =
    options.perVertexRounding ??
    (options.innerRounding === undefined
      ? undefined
      : vertices.map((_, i) => (i % 2 === 0 ? outer : options.innerRounding!)))
  return roundedPolygon(vertices, { rounding: outer, perVertexRounding, center })
}

/**
 * A pill of `width` × `height` (2 × 1 by default): a rectangle whose short
 * sides are semicircles.
 *
 * @category utils
 * @since 0.1.0
 */
export const pill = (
  options: {
    readonly width?: number
    readonly height?: number
    readonly smoothing?: number
    readonly center?: Point
  } = {}
): RoundedPolygon => {
  const w = options.width ?? 2
  const h = options.height ?? 1
  return rectangle({
    width: w,
    height: h,
    rounding: rounding(Math.min(w, h) / 2, options.smoothing ?? 0),
    center: options.center
  })
}

// ---------------------------------------------------------------------------
// Transforms and bounds
// ---------------------------------------------------------------------------

/**
 * The polygon with every point mapped by `f`, features and convexity kept.
 *
 * @category utils
 * @since 0.1.0
 */
export const transform = (polygon: RoundedPolygon, f: (p: Point) => Point): RoundedPolygon => {
  const map = (c: Cubic): Cubic => {
    const a0 = f(pt(c[0], c[1]))
    const c0 = f(pt(c[2], c[3]))
    const c1 = f(pt(c[4], c[5]))
    const a1 = f(pt(c[6], c[7]))
    return cubicOf(a0, c0, c1, a1)
  }
  return fromFeatures(
    polygon.features.map((feature): Feature => ({ ...feature, cubics: feature.cubics.map(map) })),
    f(polygon.center)
  )
}

/**
 * The polygon rotated by `degrees` about the origin, clockwise on screen
 * (y pointing down), as Compose's `Matrix.rotateZ`.
 *
 * @category utils
 * @since 0.1.0
 */
export const rotate = (polygon: RoundedPolygon, degrees: number): RoundedPolygon => {
  const a = (degrees * Math.PI) / 180
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  return transform(polygon, (p) => pt(p.x * cos - p.y * sin, p.x * sin + p.y * cos))
}

/**
 * The polygon scaled by `sx` and `sy` about the origin.
 *
 * @category utils
 * @since 0.1.0
 */
export const scale = (polygon: RoundedPolygon, sx: number, sy: number = sx): RoundedPolygon =>
  transform(polygon, (p) => pt(p.x * sx, p.y * sy))

/**
 * The bounds of an outline: exact, or `approximate`, the box of every
 * anchor and control point (what a canvas path reports as its bounds).
 *
 * @category utils
 * @since 0.1.0
 */
export const cubicsBounds = (cubics: ReadonlyArray<Cubic>, approximate = true): Bounds => {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const c of cubics) {
    const b = cubicBounds(c, approximate)
    minX = Math.min(minX, b[0])
    minY = Math.min(minY, b[1])
    maxX = Math.max(maxX, b[2])
    maxY = Math.max(maxY, b[3])
  }
  return [minX, minY, maxX, maxY]
}

/**
 * The bounds of the polygon: exact, or `approximate` (the default, as in
 * `graphics-shapes`), the box of every anchor and control point.
 *
 * @category utils
 * @since 0.1.0
 */
export const bounds = (polygon: RoundedPolygon, approximate = true): Bounds => cubicsBounds(polygon.cubics, approximate)

/**
 * The square around the center that holds the polygon in any rotation.
 *
 * @category utils
 * @since 0.1.0
 */
export const maxBounds = (polygon: RoundedPolygon): Bounds => {
  const { x: cx, y: cy } = polygon.center
  let max = 0
  for (const c of polygon.cubics) {
    const mid = pointOnCubic(c, 0.5)
    max = Math.max(max, (c[0] - cx) ** 2 + (c[1] - cy) ** 2, (mid.x - cx) ** 2 + (mid.y - cy) ** 2)
  }
  const d = Math.sqrt(max)
  return [cx - d, cy - d, cx + d, cy + d]
}

/**
 * The polygon moved and scaled into the unit square, centred along its
 * shorter side.
 *
 * The outline itself touches the square: unlike `graphics-shapes`, which
 * fits the box of the control points, so a shape with long control points
 * (the arrow's smoothed tip, 11% beyond its curve) draws smaller than its
 * box. Shapes fill their frames by their outlines. Pass
 * `approximate: true` for the control-point fit.
 *
 * @category utils
 * @since 0.1.0
 */
export const normalize = (polygon: RoundedPolygon, approximate = false): RoundedPolygon => {
  const [left, top, right, bottom] = bounds(polygon, approximate)
  const width = right - left
  const height = bottom - top
  const side = Math.max(width, height)
  const ox = (side - width) / 2 - left
  const oy = (side - height) / 2 - top
  return transform(polygon, (p) => pt((p.x + ox) / side, (p.y + oy) / side))
}

// ---------------------------------------------------------------------------
// Measuring outlines
// ---------------------------------------------------------------------------

/**
 * The arc length of a cubic along three chords, or, given a length `m`,
 * the parameter where it is reached: within 1.5% of the true length on a
 * circular arc, the worst case of the shapes here.
 */
const closestProgressTo = (c: Cubic, threshold: number): readonly [number, number] => {
  const segments = 3
  let total = 0
  let remainder = threshold
  let prev = pt(c[0], c[1])
  for (let i = 1; i <= segments; i++) {
    const progress = i / segments
    const point = pointOnCubic(c, progress)
    const segment = len(sub(point, prev))
    if (segment >= remainder) {
      const t = segment === 0 ? progress - 1 / segments : progress - (1 - remainder / segment) / segments
      return [t, threshold]
    }
    remainder -= segment
    total += segment
    prev = point
  }
  return [1, total]
}

const measureCubic = (c: Cubic) => closestProgressTo(c, Infinity)[1]
const findCubicCutPoint = (c: Cubic, m: number) => closestProgressTo(c, m)[0]

interface MeasuredCubic {
  readonly cubic: Cubic
  readonly start: number
  readonly end: number
  readonly size: number
}

interface ProgressableFeature {
  readonly progress: number
  readonly feature: Feature
}

interface MeasuredPolygon {
  readonly cubics: ReadonlyArray<MeasuredCubic>
  readonly features: ReadonlyArray<ProgressableFeature>
}

const measured = (cubic: Cubic, start: number, end: number): MeasuredCubic => ({
  cubic,
  start,
  end,
  size: measureCubic(cubic)
})

/** Measured cubics from the outline progress at each cubic's ends, empty ones dropped. */
const measuredPolygonOf = (
  features: ReadonlyArray<ProgressableFeature>,
  cubics: ReadonlyArray<Cubic>,
  outlineProgress: ReadonlyArray<number>
): MeasuredPolygon => {
  const out: Array<MeasuredCubic> = []
  let start = 0
  for (let i = 0; i < cubics.length; i++) {
    if (outlineProgress[i + 1]! - outlineProgress[i]! > DistanceEpsilon) {
      out.push(measured(cubics[i]!, start, outlineProgress[i + 1]!))
      start = outlineProgress[i + 1]!
    }
  }
  // Dropped cubics at the end must not leave the outline short of 1.
  const last = out[out.length - 1]
  if (last !== undefined) out[out.length - 1] = { ...last, end: 1 }
  return { cubics: out, features }
}

const measurePolygon = (polygon: RoundedPolygon): MeasuredPolygon => {
  const cubics: Array<Cubic> = []
  const featureCubic: Array<readonly [Feature, number]> = []
  for (const feature of polygon.features) {
    feature.cubics.forEach((c, i) => {
      // A corner is represented by its middle cubic.
      if (feature._tag === "Corner" && i === Math.floor(feature.cubics.length / 2)) {
        featureCubic.push([feature, cubics.length])
      }
      cubics.push(c)
    })
  }
  const measures = [0]
  for (const c of cubics) measures.push(measures[measures.length - 1]! + measureCubic(c))
  const total = measures[measures.length - 1]!
  const outlineProgress = measures.map((m) => m / total)
  const features = featureCubic.map(([feature, ix]) => ({
    progress: positiveModulo((outlineProgress[ix]! + outlineProgress[ix + 1]!) / 2, 1),
    feature
  }))
  return measuredPolygonOf(features, cubics, outlineProgress)
}

/** Cuts a measured cubic at an outline progress inside it. */
const cutAtProgress = (mc: MeasuredCubic, progress: number): readonly [MeasuredCubic, MeasuredCubic] => {
  const bounded = Math.min(Math.max(progress, mc.start), mc.end)
  const relative = mc.end > mc.start ? (bounded - mc.start) / (mc.end - mc.start) : 0
  const t = Math.min(Math.max(findCubicCutPoint(mc.cubic, relative * mc.size), 0), 1)
  const [c1, c2] = splitCubic(mc.cubic, t)
  return [measured(c1, mc.start, bounded), measured(c2, bounded, mc.end)]
}

/** The same outline, starting at outline progress `cut`. */
const cutAndShift = (mp: MeasuredPolygon, cut: number): MeasuredPolygon => {
  if (cut < DistanceEpsilon) return mp
  const n = mp.cubics.length
  const targetIndex = Math.max(
    0,
    mp.cubics.findIndex((c) => cut >= c.start && cut <= c.end)
  )
  const [b1, b2] = cutAtProgress(mp.cubics[targetIndex]!, cut)
  const cubics: Array<Cubic> = [b2.cubic]
  for (let i = 1; i < n; i++) cubics.push(mp.cubics[(i + targetIndex) % n]!.cubic)
  cubics.push(b1.cubic)
  const outlineProgress: Array<number> = []
  for (let index = 0; index < n + 2; index++) {
    if (index === 0) outlineProgress.push(0)
    else if (index === n + 1) outlineProgress.push(1)
    else outlineProgress.push(positiveModulo(mp.cubics[(targetIndex + index - 1) % n]!.end - cut, 1))
  }
  const features = mp.features.map((f) => ({ progress: positiveModulo(f.progress - cut, 1), feature: f.feature }))
  return measuredPolygonOf(features, cubics, outlineProgress)
}

// ---------------------------------------------------------------------------
// Feature mapping
// ---------------------------------------------------------------------------

/** Whether `progress` lies in the range, which may wrap past 1. */
const progressInRange = (progress: number, from: number, to: number) =>
  to >= from ? progress >= from && progress <= to : progress >= from || progress <= to

/** The distance between two progress values, which wrap. */
const progressDistance = (a: number, b: number) => {
  const d = Math.abs(a - b)
  return Math.min(d, 1 - d)
}

/** Maps `x` through the piecewise-linear, wrapping mapping from `xs` to `ys`. */
const linearMap = (xs: ReadonlyArray<number>, ys: ReadonlyArray<number>, x: number) => {
  const n = xs.length
  let start = xs.findIndex((_, i) => progressInRange(x, xs[i]!, xs[(i + 1) % n]!))
  if (start < 0) start = 0
  const end = (start + 1) % n
  const sizeX = positiveModulo(xs[end]! - xs[start]!, 1)
  const sizeY = positiveModulo(ys[end]! - ys[start]!, 1)
  const position = sizeX < 0.001 ? 0.5 : positiveModulo(x - xs[start]!, 1) / sizeX
  return positiveModulo(ys[start]! + sizeY * position, 1)
}

interface DoubleMapper {
  readonly map: (x: number) => number
  readonly mapBack: (y: number) => number
}

const doubleMapper = (mapping: ReadonlyArray<readonly [number, number]>): DoubleMapper => {
  const xs = mapping.map((m) => m[0])
  const ys = mapping.map((m) => m[1])
  return { map: (x) => linearMap(xs, ys, x), mapBack: (y) => linearMap(ys, xs, y) }
}

const representativePoint = (feature: Feature): Point => {
  const first = feature.cubics[0]!
  const last = feature.cubics[feature.cubics.length - 1]!
  return pt((first[0] + last[6]) / 2, (first[1] + last[7]) / 2)
}

/**
 * Pairs the corners of two outlines, nearest first, keeping each corner in
 * one pair, corners of one convexity together, and the pairs in order
 * around both outlines (no crossings).
 */
const mapFeatures = (
  features1: ReadonlyArray<ProgressableFeature>,
  features2: ReadonlyArray<ProgressableFeature>
): ReadonlyArray<readonly [number, number]> => {
  const corners1 = features1.filter((f) => f.feature._tag === "Corner")
  const corners2 = features2.filter((f) => f.feature._tag === "Corner")
  const candidates: Array<{
    readonly distance: number
    readonly f1: ProgressableFeature
    readonly f2: ProgressableFeature
  }> = []
  for (const f1 of corners1) {
    for (const f2 of corners2) {
      const a = f1.feature
      const b = f2.feature
      if (a._tag === "Corner" && b._tag === "Corner" && a.convex !== b.convex) continue
      const d = sub(representativePoint(a), representativePoint(b))
      candidates.push({ distance: dot(d, d), f1, f2 })
    }
  }
  candidates.sort((a, b) => a.distance - b.distance)
  if (candidates.length === 0)
    return [
      [0, 0],
      [0.5, 0.5]
    ]
  if (candidates.length === 1) {
    const { f1, f2 } = candidates[0]!
    return [
      [f1.progress, f2.progress],
      [(f1.progress + 0.5) % 1, (f2.progress + 0.5) % 1]
    ]
  }
  const mapping: Array<readonly [number, number]> = []
  const used1 = new Set<ProgressableFeature>()
  const used2 = new Set<ProgressableFeature>()
  for (const { f1, f2 } of candidates) {
    if (used1.has(f1) || used2.has(f2)) continue
    // Sorted by the first progress: find where this pair goes.
    let insertion = mapping.findIndex((m) => m[0] >= f1.progress)
    if (insertion < 0) insertion = mapping.length
    if (mapping[insertion]?.[0] === f1.progress) continue
    const n = mapping.length
    if (n >= 1) {
      const [before1, before2] = mapping[(insertion + n - 1) % n]!
      const [after1, after2] = mapping[insertion % n]!
      // Features too close together make the mapping unstable.
      if (
        progressDistance(f1.progress, before1) < DistanceEpsilon ||
        progressDistance(f1.progress, after1) < DistanceEpsilon ||
        progressDistance(f2.progress, before2) < DistanceEpsilon ||
        progressDistance(f2.progress, after2) < DistanceEpsilon
      )
        continue
      // No new crossing.
      if (n > 1 && !progressInRange(f2.progress, before2, after2)) continue
    }
    mapping.splice(insertion, 0, [f1.progress, f2.progress])
    used1.add(f1)
    used2.add(f2)
  }
  return mapping
}

// ---------------------------------------------------------------------------
// Morph
// ---------------------------------------------------------------------------

/**
 * A morph between two polygons: pairs of cubics, the first of each from
 * the start shape and the second from the end shape, which interpolate.
 *
 * @category models
 * @since 0.1.0
 */
export interface Morph {
  readonly pairs: ReadonlyArray<readonly [Cubic, Cubic]>
}

/**
 * Builds the morph from `start` to `end`: measures both outlines, maps
 * their corners, rotates the end outline so the start's origin maps onto
 * it, and cuts curves until both have matching curves.
 *
 * @category utils
 * @since 0.1.0
 */
export const morph = (start: RoundedPolygon, end: RoundedPolygon): Morph => {
  const bs1 = measurePolygon(start)
  const measured2 = measurePolygon(end)
  const mapper = doubleMapper(mapFeatures(bs1.features, measured2.features))
  const cut2 = mapper.map(0)
  const bs2 = cutAndShift(measured2, cut2)
  const pairs: Array<readonly [Cubic, Cubic]> = []
  let i1 = 0
  let i2 = 0
  let b1 = bs1.cubics[i1++]
  let b2 = bs2.cubics[i2++]
  while (b1 !== undefined && b2 !== undefined) {
    const b1a = i1 === bs1.cubics.length ? 1 : b1.end
    const b2a = i2 === bs2.cubics.length ? 1 : mapper.mapBack(positiveModulo(b2.end + cut2, 1))
    const minb = Math.min(b1a, b2a)
    let seg1: MeasuredCubic
    let seg2: MeasuredCubic
    if (b1a > minb + AngleEpsilon) {
      ;[seg1, b1] = cutAtProgress(b1, minb)
    } else {
      seg1 = b1
      b1 = bs1.cubics[i1++]
    }
    if (b2a > minb + AngleEpsilon) {
      ;[seg2, b2] = cutAtProgress(b2, positiveModulo(mapper.map(minb) - cut2, 1))
    } else {
      seg2 = b2
      b2 = bs2.cubics[i2++]
    }
    pairs.push([seg1.cubic, seg2.cubic])
  }
  return { pairs }
}

/**
 * The morph's outline at `progress`: 0 is the start shape, 1 the end
 * shape; values just outside the range exaggerate the change, for a
 * spring's overshoot. The outline closes exactly.
 *
 * @category utils
 * @since 0.1.0
 */
export const morphCubics = (m: Morph, progress: number): ReadonlyArray<Cubic> => {
  const out = m.pairs.map(([a, b]) => mapCubic(a, (v, i) => lerp(v, b[i], progress)))
  const first = out[0]
  const last = out[out.length - 1]
  if (first !== undefined && last !== undefined) {
    out[out.length - 1] = [last[0], last[1], last[2], last[3], last[4], last[5], first[0], first[1]]
  }
  return out
}

/** The signed angle, in radians, turning from direction `a` to direction `b`. */
const turnBetween = (a: Point, b: Point) => Math.atan2(a.x * b.y - a.y * b.x, dot(a, b))

/** The first of `points` away from the origin: a tangent that survives coincident control points. */
const tangent = (...points: ReadonlyArray<Point>) => points.find((p) => len(p) > DistanceEpsilon) ?? pt(0, 0)

/**
 * A polygon that traces `cubics`, a closed outline such as a morph midway,
 * so that another morph can start from it. Its corners are read from the
 * outline itself: curves and sharp turns bending one way, up to 70° each.
 *
 * @category utils
 * @since 0.1.0
 */
export const outlinePolygon = (cubics: ReadonlyArray<Cubic>): RoundedPolygon => {
  const curves = cubics.filter((c) => !zeroLength(c))
  const startTangent = (c: Cubic) =>
    tangent(pt(c[2] - c[0], c[3] - c[1]), pt(c[4] - c[0], c[5] - c[1]), pt(c[6] - c[0], c[7] - c[1]))
  const endTangent = (c: Cubic) =>
    tangent(pt(c[6] - c[4], c[7] - c[5]), pt(c[6] - c[2], c[7] - c[3]), pt(c[6] - c[0], c[7] - c[1]))
  const features: Array<Feature> = []
  let corner: { cubics: Array<Cubic>; convex: boolean; turn: number } | undefined
  const close = () => {
    if (corner !== undefined) features.push({ _tag: "Corner", cubics: corner.cubics, convex: corner.convex })
    corner = undefined
  }
  const bend = (c: Cubic, turn: number) => {
    const convex = turn > 0
    if (corner === undefined || corner.convex !== convex || corner.turn + Math.abs(turn) > (70 * Math.PI) / 180) {
      close()
      corner = { cubics: [c], convex, turn: Math.abs(turn) }
    } else {
      corner.cubics.push(c)
      corner.turn += Math.abs(turn)
    }
  }
  const slight = (3 * Math.PI) / 180
  curves.forEach((c, i) => {
    const previous = curves[(i + curves.length - 1) % curves.length]!
    // A sharp turn between two curves is a corner of no length.
    const joint = turnBetween(endTangent(previous), startTangent(c))
    if (Math.abs(joint) > slight) bend(straightLine(c[0], c[1], c[0], c[1]), joint)
    const turn = turnBetween(startTangent(c), endTangent(c))
    if (Math.abs(turn) > slight) bend(c, turn)
    else {
      close()
      features.push({ _tag: "Edge", cubics: [c] })
    }
  })
  close()
  return fromFeatures(features)
}

// ---------------------------------------------------------------------------
// The Material shapes
// ---------------------------------------------------------------------------

/**
 * The 35 shapes of the Material 3 Expressive shape set, in the order of
 * Compose's `MaterialShapes`.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ShapeName = Schema.Literals([
  "circle",
  "square",
  "slanted",
  "arch",
  "fan",
  "arrow",
  "semiCircle",
  "oval",
  "pill",
  "triangle",
  "diamond",
  "clamShell",
  "pentagon",
  "gem",
  "verySunny",
  "sunny",
  "cookie4Sided",
  "cookie6Sided",
  "cookie7Sided",
  "cookie9Sided",
  "cookie12Sided",
  "ghostish",
  "clover4Leaf",
  "clover8Leaf",
  "burst",
  "softBurst",
  "boom",
  "softBoom",
  "flower",
  "puffy",
  "puffyDiamond",
  "pixelCircle",
  "pixelTriangle",
  "bun",
  "heart"
])

/**
 * One of the 35 shapes of the Material 3 Expressive shape library.
 *
 * @category models
 * @since 0.1.0
 */
export type ShapeName = typeof ShapeName.Type

/**
 * Every shape name, in order.
 *
 * @category utils
 * @since 0.1.0
 */
export const shapeNames: ReadonlyArray<ShapeName> = ShapeName.literals

interface PointNRound {
  readonly o: Point
  readonly r: CornerRounding
}

const pr = (x: number, y: number, r: CornerRounding = unrounded): PointNRound => ({ o: pt(x, y), r })

const toRadians = (degrees: number) => (degrees / 360) * 2 * Math.PI
const angleDegrees = (p: Point) => (Math.atan2(p.y, p.x) * 180) / Math.PI

/**
 * Repeats a run of vertices `reps` times around `center`; with
 * `mirroring`, every other run is the mirror image, so the run describes
 * half a section.
 */
const doRepeat = (points: ReadonlyArray<PointNRound>, reps: number, center: Point, mirroring: boolean) => {
  const out: Array<PointNRound> = []
  if (mirroring) {
    const angles = points.map((p) => angleDegrees(sub(p.o, center)))
    const distances = points.map((p) => len(sub(p.o, center)))
    const actualReps = reps * 2
    const sectionAngle = 360 / actualReps
    for (let it = 0; it < actualReps; it++) {
      for (let index = 0; index < points.length; index++) {
        const i = it % 2 === 0 ? index : points.length - 1 - index
        if (i > 0 || it % 2 === 0) {
          const a = toRadians(
            sectionAngle * it + (it % 2 === 0 ? angles[i]! : sectionAngle - angles[i]! + 2 * angles[0]!)
          )
          out.push({ o: add(mul(pt(Math.cos(a), Math.sin(a)), distances[i]!), center), r: points[i]!.r })
        }
      }
    }
  } else {
    const np = points.length
    for (let it = 0; it < np * reps; it++) {
      const a = toRadians((Math.floor(it / np) * 360) / reps)
      const off = sub(points[it % np]!.o, center)
      out.push({
        o: add(pt(off.x * Math.cos(a) - off.y * Math.sin(a), off.x * Math.sin(a) + off.y * Math.cos(a)), center),
        r: points[it % np]!.r
      })
    }
  }
  return out
}

const customPolygon = (
  pnr: ReadonlyArray<PointNRound>,
  reps: number,
  options: { readonly center?: Point; readonly mirroring?: boolean } = {}
) => {
  const center = options.center ?? pt(0.5, 0.5)
  const points = doRepeat(pnr, reps, center, options.mirroring === true)
  return roundedPolygon(
    points.map((p) => p.o),
    { perVertexRounding: points.map((p) => p.r), center }
  )
}

const r15 = rounding(0.15)
const r20 = rounding(0.2)
const r30 = rounding(0.3)
const r50 = rounding(0.5)
const r100 = rounding(1)

/** The shapes before normalization, with Compose's `MaterialShapes` parameters. */
const builders: { readonly [S in ShapeName]: () => RoundedPolygon } = {
  circle: () => circle({ numVertices: 10 }),
  square: () => rectangle({ width: 1, height: 1, rounding: r30 }),
  slanted: () => customPolygon([pr(0.926, 0.97, rounding(0.189, 0.811)), pr(-0.021, 0.967, rounding(0.187, 0.057))], 2),
  arch: () => rotate(regularPolygon(4, { perVertexRounding: [r100, r100, r20, r20] }), -135),
  fan: () =>
    customPolygon(
      [
        pr(1.004, 1, rounding(0.148, 0.417)),
        pr(0, 1, rounding(0.151)),
        pr(0, -0.003, rounding(0.148)),
        pr(0.978, 0.02, rounding(0.803))
      ],
      1
    ),
  arrow: () =>
    customPolygon(
      [
        pr(0.5, 0.892, rounding(0.313)),
        pr(-0.216, 1.05, rounding(0.207)),
        pr(0.499, -0.16, rounding(0.215, 1)),
        pr(1.225, 1.06, rounding(0.211))
      ],
      1
    ),
  semiCircle: () => rectangle({ width: 1.6, height: 1, perVertexRounding: [r20, r20, r100, r100] }),
  oval: () => rotate(scale(circle(), 1, 0.64), -45),
  pill: () =>
    customPolygon([pr(0.961, 0.039, rounding(0.426)), pr(1.001, 0.428), pr(1, 0.609, rounding(1))], 2, {
      mirroring: true
    }),
  triangle: () => rotate(regularPolygon(3, { rounding: r20 }), -90),
  diamond: () => customPolygon([pr(0.5, 1.096, rounding(0.151, 0.524)), pr(0.04, 0.5, rounding(0.159))], 2),
  clamShell: () =>
    customPolygon(
      [pr(0.171, 0.841, rounding(0.159)), pr(-0.02, 0.5, rounding(0.14)), pr(0.17, 0.159, rounding(0.159))],
      2
    ),
  pentagon: () =>
    customPolygon(
      [pr(0.5, -0.009, rounding(0.172)), pr(1.03, 0.365, rounding(0.164)), pr(0.828, 0.97, rounding(0.169))],
      1,
      { mirroring: true }
    ),
  gem: () =>
    customPolygon(
      [
        pr(0.499, 1.023, rounding(0.241, 0.778)),
        pr(-0.005, 0.792, rounding(0.208)),
        pr(0.073, 0.258, rounding(0.228)),
        pr(0.433, 0, rounding(0.491))
      ],
      1,
      { mirroring: true }
    ),
  verySunny: () => customPolygon([pr(0.5, 1.08, rounding(0.085)), pr(0.358, 0.843, rounding(0.085))], 8),
  sunny: () => star(8, { innerRadius: 0.8, rounding: r15 }),
  cookie4Sided: () => customPolygon([pr(1.237, 1.236, rounding(0.258)), pr(0.5, 0.918, rounding(0.233))], 4),
  cookie6Sided: () => customPolygon([pr(0.723, 0.884, rounding(0.394)), pr(0.5, 1.099, rounding(0.398))], 6),
  cookie7Sided: () => rotate(star(7, { innerRadius: 0.75, rounding: r50 }), -90),
  cookie9Sided: () => rotate(star(9, { innerRadius: 0.8, rounding: r50 }), -90),
  cookie12Sided: () => rotate(star(12, { innerRadius: 0.8, rounding: r50 }), -90),
  ghostish: () =>
    customPolygon(
      [
        pr(0.5, 0, rounding(1)),
        pr(1, 0, rounding(1)),
        pr(1, 1.14, rounding(0.254, 0.106)),
        pr(0.575, 0.906, rounding(0.253))
      ],
      1,
      { mirroring: true }
    ),
  clover4Leaf: () => customPolygon([pr(0.5, 0.074), pr(0.725, -0.099, rounding(0.476))], 4, { mirroring: true }),
  clover8Leaf: () => customPolygon([pr(0.5, 0.036), pr(0.758, -0.101, rounding(0.209))], 8),
  burst: () => customPolygon([pr(0.5, -0.006, rounding(0.006)), pr(0.592, 0.158, rounding(0.006))], 12),
  softBurst: () => customPolygon([pr(0.193, 0.277, rounding(0.053)), pr(0.176, 0.055, rounding(0.053))], 10),
  boom: () => customPolygon([pr(0.457, 0.296, rounding(0.007)), pr(0.5, -0.051, rounding(0.007))], 15),
  softBoom: () =>
    customPolygon(
      [
        pr(0.733, 0.454),
        pr(0.839, 0.437, rounding(0.532)),
        pr(0.949, 0.449, rounding(0.439, 1)),
        pr(0.998, 0.478, rounding(0.174))
      ],
      16,
      { mirroring: true }
    ),
  flower: () =>
    customPolygon([pr(0.37, 0.187), pr(0.416, 0.049, rounding(0.381)), pr(0.479, 0.001, rounding(0.095))], 8, {
      mirroring: true
    }),
  puffy: () =>
    scale(
      customPolygon(
        [
          pr(0.5, 0.053),
          pr(0.545, -0.04, rounding(0.405)),
          pr(0.67, -0.035, rounding(0.426)),
          pr(0.717, 0.066, rounding(0.574)),
          pr(0.722, 0.128),
          pr(0.777, 0.002, rounding(0.36)),
          pr(0.914, 0.149, rounding(0.66)),
          pr(0.926, 0.289, rounding(0.66)),
          pr(0.881, 0.346),
          pr(0.94, 0.344, rounding(0.126)),
          pr(1.003, 0.437, rounding(0.255))
        ],
        2,
        { mirroring: true }
      ),
      1,
      0.742
    ),
  puffyDiamond: () =>
    customPolygon([pr(0.87, 0.13, rounding(0.146)), pr(0.818, 0.357), pr(1, 0.332, rounding(0.853))], 4, {
      mirroring: true
    }),
  pixelCircle: () =>
    customPolygon(
      [
        pr(0.5, 0),
        pr(0.704, 0),
        pr(0.704, 0.065),
        pr(0.843, 0.065),
        pr(0.843, 0.148),
        pr(0.926, 0.148),
        pr(0.926, 0.296),
        pr(1, 0.296)
      ],
      2,
      { mirroring: true }
    ),
  pixelTriangle: () =>
    customPolygon(
      [
        pr(0.11, 0.5),
        pr(0.113, 0),
        pr(0.287, 0),
        pr(0.287, 0.087),
        pr(0.421, 0.087),
        pr(0.421, 0.17),
        pr(0.56, 0.17),
        pr(0.56, 0.265),
        pr(0.674, 0.265),
        pr(0.675, 0.344),
        pr(0.789, 0.344),
        pr(0.789, 0.439),
        pr(0.888, 0.439)
      ],
      1,
      { mirroring: true }
    ),
  bun: () =>
    customPolygon([pr(0.796, 0.5), pr(0.853, 0.518, r100), pr(0.992, 0.631, r100), pr(0.968, 1, r100)], 2, {
      mirroring: true
    }),
  heart: () =>
    customPolygon(
      [
        pr(0.5, 0.268, rounding(0.016)),
        pr(0.792, -0.066, rounding(0.958)),
        pr(1.064, 0.276, r100),
        pr(0.501, 0.946, rounding(0.129))
      ],
      1,
      { mirroring: true }
    )
}

const polygonCache = new Map<ShapeName, RoundedPolygon>()

/**
 * The named Material shape as a polygon normalized to the unit square.
 *
 * @category utils
 * @since 0.1.0
 */
export const polygon = (name: ShapeName): RoundedPolygon => {
  const cached = polygonCache.get(name)
  if (cached !== undefined) return cached
  const built = normalize(builders[name]())
  polygonCache.set(name, built)
  return built
}

const morphCache = new Map<string, Morph>()

/**
 * The morph between two named shapes, normalized. Morphs are cached, as
 * building one measures and maps both outlines.
 *
 * @category utils
 * @since 0.1.0
 */
export const shapeMorph = (from: ShapeName, to: ShapeName): Morph => {
  const key = `${from}>${to}`
  const cached = morphCache.get(key)
  if (cached !== undefined) return cached
  const built = morph(polygon(from), polygon(to))
  morphCache.set(key, built)
  return built
}

// ---------------------------------------------------------------------------
// SVG output
// ---------------------------------------------------------------------------

/**
 * The box to draw a unit-square outline into: `width` and `height`, 1 by
 * default, and an offset `x` and `y`.
 *
 * @category models
 * @since 0.1.0
 */
export interface Box {
  readonly width?: number | undefined
  readonly height?: number | undefined
  readonly x?: number | undefined
  readonly y?: number | undefined
}

const formatter = (size: number) => {
  const decimals = size >= 100 ? 2 : size >= 10 ? 3 : 4
  return (n: number) => {
    const s = n.toFixed(decimals).replace(/\.?0+$/, "")
    return s === "-0" ? "0" : s
  }
}

/**
 * SVG path data for an outline, scaled from the unit square into `box`.
 *
 * @category utils
 * @since 0.1.0
 */
export const toSvgPath = (cubics: ReadonlyArray<Cubic>, box: Box = {}): string => {
  const w = box.width ?? 1
  const h = box.height ?? 1
  const ox = box.x ?? 0
  const oy = box.y ?? 0
  const f = formatter(Math.max(w, h))
  const x = (v: number) => f(ox + v * w)
  const y = (v: number) => f(oy + v * h)
  const first = cubics[0]
  if (first === undefined) return ""
  const parts = [`M${x(first[0])} ${y(first[1])}`]
  for (const c of cubics) parts.push(`C${x(c[2])} ${y(c[3])} ${x(c[4])} ${y(c[5])} ${x(c[6])} ${y(c[7])}`)
  parts.push("Z")
  return parts.join("")
}

/**
 * SVG path data for a named shape filling `box` (the unit square by
 * default), as Compose's `RoundedPolygon.toShape` fills a component.
 *
 * @category utils
 * @since 0.1.0
 */
export const path = (name: ShapeName, box: Box = {}): string => toSvgPath(polygon(name).cubics, box)

/**
 * SVG path data for the morph between two named shapes at `progress`.
 *
 * @category utils
 * @since 0.1.0
 */
export const morphPath = (from: ShapeName, to: ShapeName, progress: number, box: Box = {}): string =>
  progress === 0
    ? path(from, box)
    : progress === 1
      ? path(to, box)
      : toSvgPath(morphCubics(shapeMorph(from, to), progress), box)

/**
 * A CSS `clip-path` value that clips an element of `width` × `height`
 * pixels to a named shape, for images and avatars.
 *
 * @category utils
 * @since 0.1.0
 */
export const clipPath = (name: ShapeName, width: number, height: number): string =>
  `path("${path(name, { width, height })}")`

// ---------------------------------------------------------------------------
// Views
// ---------------------------------------------------------------------------

/**
 * What a drawn shape takes: its `size` in CSS pixels (48 by default; the
 * shape fills the square), and `label` to make it an image with that
 * accessible name. Without a label the shape is decorative and hidden from
 * assistive technology.
 *
 * @category models
 * @since 0.1.0
 */
export interface ShapeOptions {
  readonly shape: ShapeName
  readonly size?: number | undefined
  readonly label?: string | undefined
}

const VIEW_BOX = 100

const svgFor = <M>(h: Html.H<M>, options: ShapeOptions) =>
  h.svg.class("md-shape").attrs({
    viewBox: `0 0 ${VIEW_BOX} ${VIEW_BOX}`,
    width: String(options.size ?? 48),
    height: String(options.size ?? 48),
    role: options.label === undefined ? undefined : "img",
    "aria-label": options.label,
    "aria-hidden": options.label === undefined ? "true" : undefined,
    "data-shape": options.shape
  })

/**
 * One Material shape, filled with the current color (primary unless the
 * caller sets `color`).
 *
 * @category components
 * @since 0.1.0
 */
export const Shape = <M>(h: Html.H<M>, options: ShapeOptions) =>
  svgFor(h, options).children(
    h.path.class("md-shape__path").attr("d", path(options.shape, { width: VIEW_BOX, height: VIEW_BOX }))
  )

/** Whether the user asked for reduced motion. */
const prefersReducedMotion = (node: Element) =>
  node.ownerDocument.defaultView?.matchMedia("(prefers-reduced-motion: reduce)").matches === true

/**
 * Where a spring is `t` seconds after it was at `x` from its target moving at
 * `v`: the distance left and the velocity.
 */
const springState = (spring: Motion.Spring, x: number, v: number, t: number): readonly [number, number] => {
  const omega = Math.sqrt(spring.stiffness)
  const zeta = spring.dampingRatio
  if (zeta < 1) {
    const decayRate = zeta * omega
    const omegaD = omega * Math.sqrt(1 - zeta * zeta)
    const b = (v + decayRate * x) / omegaD
    const decay = Math.exp(-decayRate * t)
    const cos = Math.cos(omegaD * t)
    const sin = Math.sin(omegaD * t)
    return [
      decay * (x * cos + b * sin),
      decay * ((b * omegaD - decayRate * x) * cos - (x * omegaD + decayRate * b) * sin)
    ]
  }
  if (zeta === 1) {
    const b = v + omega * x
    const decay = Math.exp(-omega * t)
    return [(x + b * t) * decay, (v - omega * b * t) * decay]
  }
  const root = omega * Math.sqrt(zeta * zeta - 1)
  const r1 = -zeta * omega + root
  const r2 = -zeta * omega - root
  const c1 = (v - r2 * x) / (r1 - r2)
  const c2 = x - c1
  return [c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t), c1 * r1 * Math.exp(r1 * t) + c2 * r2 * Math.exp(r2 * t)]
}

/** The morph a mounted shape is running: between two ends, towards one of them. */
interface Running {
  readonly morph: Morph
  /** The shapes at 0 and 1; `undefined` for an outline taken mid-morph. */
  readonly ends: readonly [ShapeName | undefined, ShapeName]
  readonly target: 0 | 1
  readonly spring: Motion.Spring
  /** When the spring started, its distance to the target and velocity then. */
  readonly start: number
  readonly x: number
  readonly v: number
}

/**
 * Morphs the path it is mounted on to each new `shape` with a spring. A
 * visual effect, not state: it writes the path's `d` on animation frames
 * and ends on the shape the view draws. A change mid-morph never jumps: back
 * to the shape being left, the spring turns round, keeping its velocity; to
 * a third shape, the morph starts from the outline on screen. With reduced
 * motion, the shape changes at once.
 *
 * @category mounts
 * @since 0.1.0
 */
export const AnimateShapeMorph = Mount.make(
  "AnimateShapeMorph",
  { args: { shape: ShapeName, stiffness: Schema.Finite, dampingRatio: Schema.Finite } },
  (node: SVGPathElement, args, changes) =>
    Effect.gen(function* () {
      const view = node.ownerDocument.defaultView
      if (view === null) return Component.noop
      let shape: ShapeName = args.shape
      let running: Running | undefined
      let frame = 0
      const box = { width: VIEW_BOX, height: VIEW_BOX }
      const stop = () => {
        if (frame !== 0) view.cancelAnimationFrame(frame)
        frame = 0
      }
      const finish = () => {
        stop()
        running = undefined
        node.setAttribute("d", path(shape, box))
      }
      /** The running morph's progress and velocity now. */
      const sample = (r: Running, now: number) => {
        const [x, v] = springState(r.spring, r.x, r.v, Math.max(0, now - r.start) / 1000)
        return { progress: r.target + x, x, v }
      }
      const draw = (r: Running, progress: number) =>
        node.setAttribute("d", toSvgPath(morphCubics(r.morph, progress), box))
      const tick = (now: number) => {
        if (running === undefined) return
        const { progress, v, x } = sample(running, now)
        if (Math.abs(x) < 0.001 && Math.abs(v) < 0.001 * Math.sqrt(running.spring.stiffness)) return finish()
        draw(running, progress)
        frame = view.requestAnimationFrame(tick)
      }
      const animate = (next: {
        readonly shape: ShapeName
        readonly stiffness: number
        readonly dampingRatio: number
      }) => {
        if (next.shape === shape) return
        const from = shape
        shape = next.shape
        if (prefersReducedMotion(node)) return finish()
        stop()
        const spring = { stiffness: next.stiffness, dampingRatio: next.dampingRatio }
        const now = view.performance.now()
        const previous = running
        if (previous === undefined) {
          running = { morph: shapeMorph(from, shape), ends: [from, shape], target: 1, spring, start: now, x: -1, v: 0 }
        } else {
          const { progress, v } = sample(previous, now)
          const end = previous.ends.indexOf(shape)
          running =
            end === 0 || end === 1
              ? { ...previous, target: end, spring, start: now, x: progress - end, v }
              : {
                  morph: morph(outlinePolygon(morphCubics(previous.morph, progress)), polygon(shape)),
                  ends: [undefined, shape],
                  target: 1,
                  spring,
                  start: now,
                  x: -1,
                  v: 0
                }
        }
        // The view has just drawn the final shape: redraw where the spring is.
        draw(running, running.target + running.x)
        frame = view.requestAnimationFrame(tick)
      }
      yield* Effect.addFinalizer(() => Effect.sync(stop))
      yield* Stream.runForEach(changes, (next) => Effect.sync(() => animate(next))).pipe(Effect.forkScoped)
      return Component.noop
    })
)

/**
 * A Material shape that morphs into the next one when `shape` changes,
 * following `spring` (the expressive default spatial spring unless given).
 *
 * @category components
 * @since 0.1.0
 */
export const MorphingShape = <M>(
  h: Html.H<M>,
  options: ShapeOptions & { readonly spring?: Motion.Spring | undefined }
) => {
  const spring = options.spring ?? Motion.expressive.defaultSpatial
  return svgFor(h, options).children(
    h.path
      .class("md-shape__path")
      .attr("d", path(options.shape, { width: VIEW_BOX, height: VIEW_BOX }))
      .onMount(AnimateShapeMorph({ shape: options.shape, ...spring }))
  )
}

/**
 * The morph between two Material shapes frozen at `progress` (0 is `from`,
 * 1 is `to`), for a morph the caller drives, such as by a gesture.
 *
 * @category components
 * @since 0.1.0
 */
export const MorphedShape = <M>(
  h: Html.H<M>,
  options: Omit<ShapeOptions, "shape"> & {
    readonly from: ShapeName
    readonly to: ShapeName
    readonly progress: number
  }
) =>
  svgFor(h, { ...options, shape: options.progress < 0.5 ? options.from : options.to }).children(
    h.path
      .class("md-shape__path")
      .attr("d", morphPath(options.from, options.to, options.progress, { width: VIEW_BOX, height: VIEW_BOX }))
  )
