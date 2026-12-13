// Badge sizes, placement and colors against
// https://m3.material.io/components/badges/specs (md.comp.badge).
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

layer(Gallery.layer)("Badge conformance", (it) => {
  it.effect("small badge: 6dp error dot", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("badges")
      const box = yield* g.box(`[data-demo="small"]`)
      assert.strictEqual(box.width, 6)
      assert.strictEqual(box.height, 6)
      const s = yield* g.style(`[data-demo="small"]`, ["background-color", "border-top-left-radius"])
      assert.strictEqual(hex(s["background-color"]), "#b3261e")
      assert.isAtLeast(px(s["border-top-left-radius"]), 3, "fully round")
    })
  )

  it.effect("large badge: 16dp tall, 4dp padding, min 16, max 34, label small on error", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("badges")
      const one = yield* g.box(`[data-demo="large-1"]`)
      assert.strictEqual(one.height, 16)
      assert.strictEqual(one.width, 16, "a single digit keeps the 16dp minimum")
      const max = yield* g.box(`[data-demo="large-max"]`)
      assert.strictEqual(max.height, 16)
      assert.isAtMost(max.width, 34, "max width")
      const s = yield* g.style(`[data-demo="large-2"]`, [
        "background-color",
        "color",
        "padding-left",
        "padding-right",
        "font-size",
        "line-height",
        "font-weight",
        "letter-spacing"
      ])
      assert.strictEqual(hex(s["background-color"]), "#b3261e")
      assert.strictEqual(hex(s.color), "#ffffff")
      assert.strictEqual(px(s["padding-left"]), 4)
      assert.strictEqual(px(s["padding-right"]), 4)
      assert.strictEqual(px(s["font-size"]), 11)
      assert.strictEqual(px(s["line-height"]), 16)
      assert.strictEqual(s["font-weight"], "500")
      assert.strictEqual(px(s["letter-spacing"]), 0.5)
      const text = yield* Effect.promise(() => g.page.locator(`[data-demo="large-max"]`).textContent())
      assert.strictEqual(text, "999+")
    })
  )

  it.effect("placement on a 24dp icon matches the rail item", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("badges")
      // Rail: icon at (16,4); small badge at (34,4) → 18dp right of the icon's
      // start, flush with its top; large at (28,2) → 12dp right, 2dp above.
      const icon = yield* g.box(`[data-demo="nav-small"] .md-badge-anchor`)
      const small = yield* g.box(`[data-demo="nav-small"] .md-badge`)
      assert.strictEqual(small.x - icon.x, 18)
      assert.strictEqual(small.y - icon.y, 0)
      const icon2 = yield* g.box(`[data-demo="nav-large"] .md-badge-anchor`)
      const large = yield* g.box(`[data-demo="nav-large"] .md-badge`)
      assert.strictEqual(large.x - icon2.x, 12)
      assert.strictEqual(large.y - icon2.y, -2)
    })
  )
})
