// The shape library's rendering: https://m3.material.io/styles/shape
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex } from "./Gallery.ts"

layer(Gallery.layer)("Shapes conformance", (it) => {
  it.effect("each of the 35 shapes fills its box by its longer side", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("shapes")
      const sizes = yield* Effect.promise(() =>
        g.page.locator(`[data-demo^="shape-"] path`).evaluateAll((paths) =>
          paths.map((p) => {
            const b = p.getBoundingClientRect()
            return Math.max(b.width, b.height)
          })
        )
      )
      assert.strictEqual(sizes.length, 35)
      for (const size of sizes) assert.isAtMost(Math.abs(size - 96), 0.8)
    })
  )

  for (const [scheme, primary] of [
    ["light", "#6750a4"],
    ["dark", "#d0bcff"]
  ] as const) {
    it.effect(`shapes are filled with primary (${scheme})`, () =>
      Effect.gen(function* () {
        const g = yield* Gallery
        yield* g.open("shapes", { colorScheme: scheme })
        const s = yield* g.style(`[data-demo="shape-heart"] path`, ["fill"])
        assert.strictEqual(hex(s.fill), primary)
      })
    )
  }

  it.effect("clips an element to a shape, and morphs a shape to the next", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("shapes")
      const clip = yield* g.style(`[data-demo="clip-cookie9Sided"]`, ["clip-path"])
      assert.match(clip["clip-path"], /^path\(/)
      const d = () => Effect.promise(() => g.page.locator(`[data-demo="morphing"] path`).getAttribute("d"))
      const circle = yield* d()
      yield* Effect.promise(() => g.page.getByRole("button", { name: "Next" }).click())
      // Reduced motion: the shape changes at once.
      yield* Effect.promise(() => g.page.waitForTimeout(50))
      assert.notStrictEqual(yield* d(), circle)
      const label = yield* Effect.promise(() => g.page.locator(`[data-demo="morphing"]`).getAttribute("aria-label"))
      assert.strictEqual(label, "Square")
    })
  )
})
