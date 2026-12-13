// Divider thickness, color and insets against
// https://m3.material.io/components/divider/specs (md.comp.divider).
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

layer(Gallery.layer)("Divider conformance", (it) => {
  it.effect("horizontal: 1dp outline variant, insets 0 / 16 start / 16 both", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("dividers")
      for (const [inset, start, end] of [
        ["none", 0, 0],
        ["inset", 16, 0],
        ["middle", 16, 16]
      ] as const) {
        const frame = yield* g.box(`[data-demo="horizontal-${inset}"]`)
        const line = yield* g.box(`[data-demo="horizontal-${inset}"] .md-divider`)
        assert.strictEqual(frame.width, 320)
        assert.strictEqual(line.height, 1, `${inset} thickness`)
        assert.strictEqual(line.x - frame.x, start, `${inset} start inset`)
        assert.strictEqual(frame.x + frame.width - (line.x + line.width), end, `${inset} end inset`)
        const s = yield* g.style(`[data-demo="horizontal-${inset}"] .md-divider`, ["background-color"])
        assert.strictEqual(hex(s["background-color"]), "#cac4d0")
      }
    })
  )

  it.effect("vertical: 1dp, insets 0 / 16 top / 16 both", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("dividers")
      for (const [inset, top, bottom] of [
        ["none", 0, 0],
        ["inset", 16, 0],
        ["middle", 16, 16]
      ] as const) {
        const frame = yield* g.box(`[data-demo="vertical-${inset}"]`)
        const line = yield* g.box(`[data-demo="vertical-${inset}"] .md-divider`)
        assert.strictEqual(line.width, 1, `${inset} thickness`)
        assert.strictEqual(line.y - frame.y, top, `${inset} top inset`)
        assert.strictEqual(frame.y + frame.height - (line.y + line.height), bottom, `${inset} bottom inset`)
      }
      const role = yield* Effect.promise(() =>
        g.page.locator(`[data-demo="vertical-none"] .md-divider`).getAttribute("aria-orientation")
      )
      assert.strictEqual(role, "vertical")
    })
  )

  it.effect("with subhead: 16dp padding, 4dp gap, title small on-surface-variant", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("dividers")
      const block = yield* g.box(`[data-demo="subhead"] .md-divider-subhead`)
      assert.strictEqual(block.height, 25)
      const line = yield* g.box(`[data-demo="subhead"] .md-divider`)
      assert.strictEqual(line.x - block.x, 16)
      const label = yield* g.box(`[data-demo="subhead"] .md-divider-subhead__label`)
      assert.strictEqual(label.y - (line.y + line.height), 4)
      assert.strictEqual(label.height, 20)
      const s = yield* g.style(`[data-demo="subhead"] .md-divider-subhead__label`, [
        "color",
        "font-size",
        "font-weight"
      ])
      assert.strictEqual(hex(s.color), "#49454f")
      assert.strictEqual(px(s["font-size"]), 14)
      assert.strictEqual(s["font-weight"], "500")
    })
  )
})
