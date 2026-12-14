// Loading indicator sizes and colors (md.comp.loading-indicator):
// https://m3.material.io/components/loading-indicator/specs
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

// Container and active indicator colors, light and dark baselines.
const colors = {
  light: { indicator: "#6750a4", container: "#eaddff", containedIndicator: "#4f378b" },
  dark: { indicator: "#d0bcff", container: "#4f378b", containedIndicator: "#eaddff" }
} as const

layer(Gallery.layer)("LoadingIndicator conformance", (it) => {
  it.effect("a 48dp container, full round, with the shape centred in it", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("loading-indicator")
      for (const demo of ["indeterminate", "indeterminate-contained", "determinate-0.5", "determinate-contained-1"]) {
        const box = yield* g.box(`[data-demo="${demo}"]`)
        assert.strictEqual(box.width, 48, `${demo} width`)
        assert.strictEqual(box.height, 48, `${demo} height`)
        const svg = yield* g.box(`[data-demo="${demo}"] svg`)
        assert.strictEqual(svg.width, 48, `${demo} drawing`)
        const s = yield* g.style(`[data-demo="${demo}"]`, ["border-top-left-radius"])
        assert.isAtLeast(px(s["border-top-left-radius"]), 24, `${demo} full round`)
      }
    })
  )

  it.effect("the shape stays inside the 38dp active indicator, at Compose's size", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("loading-indicator")
      const container = yield* g.box(`[data-demo="indeterminate"]`)
      const shape = yield* g.box(`[data-demo="indeterminate"] path`)
      // Every shape is scaled so the widest still fits the 38dp as it turns.
      assert.isAtLeast(shape.width, 30)
      assert.isAtMost(shape.width, 34)
      assert.isAtLeast(shape.height, 30)
      assert.isAtMost(shape.height, 34)
      assert.isAtMost(Math.abs(shape.x + shape.width / 2 - (container.x + 24)), 1, "centred horizontally")
      assert.isAtMost(Math.abs(shape.y + shape.height / 2 - (container.y + 24)), 1, "centred vertically")
      // Determinate at 0: a circle filling the scaled indicator.
      const circle = yield* g.box(`[data-demo="determinate-0"] path`)
      assert.isAtMost(Math.abs(circle.width - circle.height), 0.5)
      assert.isAtMost(circle.width, 38)
    })
  )

  for (const scheme of ["light", "dark"] as const) {
    it.effect(`colors match the ${scheme} baseline`, () =>
      Effect.gen(function* () {
        const g = yield* Gallery
        yield* g.open("loading-indicator", { colorScheme: scheme })
        const spec = colors[scheme]
        const plain = yield* g.style(`[data-demo="indeterminate"] path`, ["fill"])
        assert.strictEqual(hex(plain.fill), spec.indicator)
        const bare = yield* g.style(`[data-demo="indeterminate"]`, ["background-color"])
        assert.strictEqual(hex(bare["background-color"]), "#00000000")
        const contained = yield* g.style(`[data-demo="indeterminate-contained"]`, ["background-color"])
        assert.strictEqual(hex(contained["background-color"]), spec.container)
        const containedShape = yield* g.style(`[data-demo="indeterminate-contained"] path`, ["fill"])
        assert.strictEqual(hex(containedShape.fill), spec.containedIndicator)
      })
    )
  }

  it.effect("holds still with reduced motion, and reports its value when determinate", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("loading-indicator")
      const d = () => Effect.promise(() => g.page.locator(`[data-demo="indeterminate"] path`).getAttribute("d"))
      const first = yield* d()
      // It draws on animation frames: given two dozen, it would have moved.
      yield* g.frames(24)
      assert.strictEqual(yield* d(), first)
      const role = yield* Effect.promise(() =>
        g.page.locator(`[data-demo="determinate-0.5"]`).getAttribute("aria-valuenow")
      )
      assert.strictEqual(role, "50")
    })
  )

  it.effect("morphs and turns on animation frames without reduced motion", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("loading-indicator")
      yield* Effect.promise(() => g.page.emulateMedia({ reducedMotion: "no-preference" }))
      const path = `[data-demo="indeterminate"] path`
      const shape = yield* Effect.promise(() =>
        g.page.locator(path).evaluate((p) => `${p.getAttribute("d")}|${p.getAttribute("transform")}`)
      )
      yield* g.until(
        ([selector, before]) => {
          const p = document.querySelector(selector)
          return `${p?.getAttribute("d")}|${p?.getAttribute("transform")}` !== before
        },
        [path, shape] as const
      )
    })
  )
})
