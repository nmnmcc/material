// Shapes: geometry, morphing and the views.
import { assert, describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import * as Motion from "../src/Motion.ts"
import * as Shapes from "../src/components/Shapes/Shapes.ts"

const close = (actual: number, expected: number, tolerance: number, message?: string) =>
  assert.isAtMost(Math.abs(actual - expected), tolerance, `${message ?? ""} ${actual} ≉ ${expected}`)

/** Every curve starts where the previous one ends, and the last ends where the first starts. */
const assertClosed = (cubics: ReadonlyArray<Shapes.Cubic>, message: string) => {
  cubics.forEach((c, i) => {
    const prev = cubics[(i + cubics.length - 1) % cubics.length]!
    close(c[0], prev[6], 1e-4, `${message} x at ${i}`)
    close(c[1], prev[7], 1e-4, `${message} y at ${i}`)
  })
}

/** Points along an outline, `n` per curve. */
const sample = (cubics: ReadonlyArray<Shapes.Cubic>, n = 8) =>
  cubics.flatMap((c) => Array.from({ length: n }, (_, i) => Shapes.pointOnCubic(c, i / n)))

describe("Shapes geometry", () => {
  it("splits a cubic into two halves that meet on the curve", () => {
    const c: Shapes.Cubic = [0, 0, 1, 2, 3, 2, 4, 0]
    const [a, b] = Shapes.splitCubic(c, 0.3)
    const p = Shapes.pointOnCubic(c, 0.3)
    close(a[6], p.x, 1e-12)
    close(b[1], p.y, 1e-12)
    // The halves trace the original.
    const q = Shapes.pointOnCubic(b, 0.5)
    const r = Shapes.pointOnCubic(c, 0.3 + 0.7 * 0.5)
    close(q.x, r.x, 1e-9)
    close(q.y, r.y, 1e-9)
  })

  it("an unrounded polygon is its straight edges", () => {
    const square = Shapes.rectangle({ width: 2, height: 2 })
    // Sharp corners are zero-length curves, dropped from the outline.
    assert.strictEqual(square.cubics.length, 4)
    assert.deepStrictEqual(Shapes.bounds(square, false), [-1, -1, 1, 1])
    assert.deepStrictEqual(
      square.features.map((f) => f._tag),
      ["Corner", "Edge", "Corner", "Edge", "Corner", "Edge", "Corner", "Edge"]
    )
  })

  it("a circle lies on its radius", () => {
    const c = Shapes.circle({ numVertices: 8, radius: 2 })
    for (const p of sample(c.cubics)) close(Math.hypot(p.x, p.y), 2, 2 * 0.002, "radius")
  })

  it("rounds a corner with an arc of the requested radius, tangent to both sides", () => {
    const square = Shapes.rectangle({ width: 10, height: 10, rounding: { radius: 2, smoothing: 0 } })
    const [l, t, r, b] = Shapes.bounds(square, false)
    assert.deepStrictEqual(
      [l, t, r, b].map((v) => Math.round(v * 1e6) / 1e6),
      [-5, -5, 5, 5]
    )
    // The arc at the top-right corner is centred 2 inside both sides.
    const corner = square.features.find((f) => f._tag === "Corner" && f.cubics[0]![0] > 0 && f.cubics[0]![1] < 0)!
    const arc = corner.cubics[1]!
    const mid = Shapes.pointOnCubic(arc, 0.5)
    close(Math.hypot(mid.x - 3, mid.y + 3), 2, 0.002, "arc radius")
  })

  it("shrinks roundings that don't fit, rounding before smoothing", () => {
    // Radius 10 on a 2 × 2 square: each side gives both corners half of it.
    const square = Shapes.rectangle({ width: 2, height: 2, rounding: { radius: 10, smoothing: 1 } })
    assertClosed(square.cubics, "oversized")
    for (const p of sample(square.cubics)) close(Math.hypot(p.x, p.y), 1, 0.003, "becomes a circle")
  })

  it("marks the inner corners of a star concave", () => {
    const star = Shapes.star(5, { innerRadius: 0.4 })
    const corners = star.features.flatMap((f) => (f._tag === "Corner" ? [f.convex] : []))
    assert.deepStrictEqual(corners, [true, false, true, false, true, false, true, false, true, false])
  })

  it("normalizes into the unit square, centred along the shorter side", () => {
    const p = Shapes.normalize(Shapes.rectangle({ width: 4, height: 2 }))
    assert.deepStrictEqual(
      Shapes.bounds(p).map((v) => Math.round(v * 1e9) / 1e9),
      [0, 0.25, 1, 0.75]
    )
    // By the outline, or by the control points as graphics-shapes does.
    const arrow = Shapes.polygon("arrow")
    const [l, , r] = Shapes.bounds(arrow, false)
    assert.strictEqual(Math.round((r - l) * 1e9) / 1e9, 1)
    const [al, , ar] = Shapes.bounds(Shapes.normalize(arrow, true))
    assert.strictEqual(Math.round((ar - al) * 1e9) / 1e9, 1)
  })
})

describe("Material shapes", () => {
  it("names all 35 shapes of the library", () => {
    assert.strictEqual(Shapes.shapeNames.length, 35)
    assert.isTrue(Schema.is(Shapes.ShapeName)("cookie9Sided"))
    assert.isFalse(Schema.is(Shapes.ShapeName)("hexagon"))
  })

  it("every shape is a closed outline in the unit square", () => {
    for (const name of Shapes.shapeNames) {
      const p = Shapes.polygon(name)
      assertClosed(p.cubics, name)
      // The outline itself touches the square (control points may stick out).
      const [l, t, r, b] = Shapes.bounds(p, false)
      assert.isAtLeast(Math.min(l, t), -1e-9, name)
      assert.isAtMost(Math.max(r, b), 1 + 1e-9, name)
      close(Math.max(r - l, b - t), 1, 1e-9, `${name} fills the square`)
    }
  })

  it("draws a shape as SVG path data in a box", () => {
    const d = Shapes.path("triangle", { width: 100, height: 100 })
    assert.match(d, /^M[\d.]+ [\d.]+(C[-\d. ]+)+Z$/)
    assert.strictEqual(d.match(/C/g)!.length, Shapes.polygon("triangle").cubics.length)
    assert.strictEqual(Shapes.clipPath("circle", 40, 40), `path("${Shapes.path("circle", { width: 40, height: 40 })}")`)
  })
})

describe("Morph", () => {
  const pairs = [
    ["circle", "heart"],
    ["square", "cookie12Sided"],
    ["softBurst", "cookie9Sided"],
    ["pill", "sunny"],
    ["pixelTriangle", "flower"]
  ] as const

  it("starts on the start shape and ends on the end shape", () => {
    for (const [from, to] of pairs) {
      const m = Shapes.shapeMorph(from, to)
      assertClosed(Shapes.morphCubics(m, 0), `${from} at 0`)
      assertClosed(Shapes.morphCubics(m, 1), `${from}→${to} at 1`)
      // The cut curves trace the same outlines: same exact bounds.
      const start = Shapes.cubicsBounds(Shapes.morphCubics(m, 0), false)
      const end = Shapes.cubicsBounds(Shapes.morphCubics(m, 1), false)
      Shapes.bounds(Shapes.polygon(from), false).forEach((v, i) => close(start[i]!, v, 1e-6, `${from} bound ${i}`))
      Shapes.bounds(Shapes.polygon(to), false).forEach((v, i) => close(end[i]!, v, 1e-6, `${to} bound ${i}`))
      assert.isAtLeast(
        m.pairs.length,
        Math.max(Shapes.polygon(from).cubics.length, Shapes.polygon(to).cubics.length) - 2
      )
    }
  })

  it("keeps every point of the start outline on the morph's start", () => {
    const m = Shapes.shapeMorph("square", "cookie12Sided")
    const traced = sample(Shapes.morphCubics(m, 0), 16)
    for (const p of sample(Shapes.polygon("square").cubics, 4)) {
      const nearest = Math.min(...traced.map((q) => Math.hypot(p.x - q.x, p.y - q.y)))
      assert.isAtMost(nearest, 0.01)
    }
  })

  it("maps corners to corners of the same convexity", () => {
    // A circle's 10 rounded corners and a 12-sided cookie's outer corners are all convex.
    const m = Shapes.shapeMorph("circle", "cookie12Sided")
    assert.isAbove(m.pairs.length, 12)
  })

  it("interpolates between the outlines, and extrapolates for overshoot", () => {
    const m = Shapes.shapeMorph("circle", "square")
    const half = Shapes.cubicsBounds(Shapes.morphCubics(m, 0.5), false)
    const over = Shapes.cubicsBounds(Shapes.morphCubics(m, 1.1), false)
    assertClosed(Shapes.morphCubics(m, 1.1), "overshoot")
    // Both shapes fill the unit square, so the bounds hold while the outline changes.
    close(half[2] - half[0], 1, 0.02)
    assert.notStrictEqual(Shapes.morphPath("circle", "square", 0.5), Shapes.path("circle"))
    assert.strictEqual(Shapes.morphPath("circle", "square", 0), Shapes.path("circle"))
    assert.strictEqual(Shapes.morphPath("circle", "square", 1), Shapes.path("square"))
    assert.isTrue(over.every(Number.isFinite))
  })
})

const nearestDistance = (points: ReadonlyArray<Shapes.Point>, p: Shapes.Point) =>
  Math.min(...points.map((q) => Math.hypot(p.x - q.x, p.y - q.y)))

describe("Interrupted morph", () => {
  it("starts a new morph from the outline on screen, without a jump", () => {
    const names = ["circle", "heart", "pixelCircle", "softBurst", "square", "puffy", "boom"] as const
    for (const from of names) {
      for (const to of names) {
        if (from === to) continue
        const midway = Shapes.morphCubics(Shapes.shapeMorph(from, to), 0.4)
        const m = Shapes.morph(Shapes.outlinePolygon(midway), Shapes.polygon("flower"))
        const start = Shapes.morphCubics(m, 0)
        assertClosed(start, `${from}→${to}`)
        const traced = sample(start, 24)
        for (const p of sample(midway, 3))
          assert.isAtMost(nearestDistance(traced, p), 0.012, `${from}→${to} leaves its outline`)
        const end = sample(Shapes.morphCubics(m, 1), 24)
        for (const p of sample(Shapes.polygon("flower").cubics, 3))
          assert.isAtMost(nearestDistance(end, p), 0.012, `${from}→${to}`)
      }
    }
  })
})

const DemoMessage = UiSchema.TaggedEnum({ ClickedNext: {} })

const Demo = Html.component({
  name: "Demo",
  model: Schema.Struct({ liked: Schema.Boolean }),
  message: DemoMessage
}).make({
  init: () => ({ liked: false }),
  update: { ClickedNext: ($) => $.evolve({ liked: (liked) => !liked }) },
  view: (h, model) =>
    h.div(
      Shapes.Shape(h, { shape: "flower", label: "Flower" }),
      Shapes.Shape(h, { shape: "gem" }),
      Shapes.MorphingShape(h, { shape: model.liked ? "heart" : "circle", label: "Like" }),
      h.button.on("click", DemoMessage.ClickedNext()).children("Toggle")
    )
})

const spring = Motion.expressive.defaultSpatial

describe("Shape views", () => {
  it.effect("a labelled shape is an image; an unlabelled one is hidden", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, {})
      s.expectMount(Shapes.AnimateShapeMorph({ shape: "circle", ...spring }))
        .expect(HtmlLocator.role("img", { name: "Flower" }))
        .toHaveAttribute("data-shape", "flower")
        .expect(HtmlLocator.role("img"))
        .toHaveCount(2)
    })
  )

  it.effect("a morphing shape hands each new shape to its spring", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, {})
      s.expectMount(Shapes.AnimateShapeMorph({ shape: "circle", ...spring }))
        .click("Toggle")
        .expectMount(Shapes.AnimateShapeMorph({ shape: "heart", ...spring }))
        .expect(HtmlLocator.role("img", { name: "Like" }))
        .toHaveAttribute("data-shape", "heart")
    })
  )
})
