// BottomAppBar size, slots, FAB and hiding against md.comp.bottom-app-bar and the
// baseline diagram. https://m3.material.io/components/toolbars/specs#bottom-app-bar
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

layer(Gallery.layer)("BottomAppBar conformance", (it) => {
  it.effect("an 80dp surface container bar of adjacent 48dp actions and a 56dp FAB", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("app-bars")
      const root = '[data-demo="bottom-4"] .md-bottom-app-bar'
      const box = yield* g.box(root)
      assert.strictEqual(box.height, 80)
      assert.strictEqual(box.width, 412)
      const s = yield* g.style(root, ["background-color", "box-shadow", "padding-left", "padding-right"])
      assert.strictEqual(hex(s["background-color"]), "#f3edf7")
      assert.strictEqual(s["box-shadow"], "none")
      const buttons = yield* Effect.promise(() =>
        g.page.locator(`${root} .md-toolbar-button`).evaluateAll((els) =>
          els.map((el) => {
            const r = el.getBoundingClientRect()
            return { x: r.x, width: r.width, color: getComputedStyle(el).color }
          })
        )
      )
      assert.strictEqual(buttons.length, 4)
      // 40dp containers in adjacent 48dp slots, the first 4dp from the edge.
      assert.strictEqual(buttons[0]!.x - box.x, 4 + 4)
      assert.strictEqual(buttons[1]!.x - buttons[0]!.x, 48)
      assert.strictEqual(buttons[0]!.width, 40)
      assert.strictEqual(hex(buttons[0]!.color), "#49454f")
      const fab = yield* g.box(`${root} .md-bottom-app-bar__fab`)
      assert.strictEqual(fab.width, 56)
      assert.strictEqual(fab.height, 56)
      assert.strictEqual(box.x + box.width - (fab.x + fab.width), 16)
      assert.strictEqual(fab.y - box.y, 12)
      const f = yield* g.style(`${root} .md-bottom-app-bar__fab`, [
        "background-color",
        "color",
        "border-top-left-radius",
        "box-shadow"
      ])
      assert.strictEqual(hex(f["background-color"]), "#e8def8")
      assert.strictEqual(hex(f.color), "#4a4458")
      assert.strictEqual(px(f["border-top-left-radius"]), 16)
      assert.strictEqual(f["box-shadow"], "none")
    })
  )

  it.effect("hides while the content scrolls down and returns on the way up", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("app-bars")
      const frame = '[data-demo="bottom-live"]'
      const scroll = (top: number) =>
        Effect.promise(async () => {
          await g.page.locator(frame).evaluate((el, t) => el.scrollTo({ top: t, behavior: "instant" }), top)
          await g.page.waitForTimeout(300)
        })
      yield* scroll(300)
      const hidden = yield* Effect.promise(() =>
        g.page.locator(`${frame} .md-bottom-app-bar`).evaluate((el) => el.hasAttribute("data-hidden"))
      )
      assert.isTrue(hidden)
      yield* scroll(200)
      const shown = yield* Effect.promise(() =>
        g.page.locator(`${frame} .md-bottom-app-bar`).evaluate((el) => el.hasAttribute("data-hidden"))
      )
      assert.isFalse(shown)
      const bar = yield* g.box(`${frame} .md-bottom-app-bar`)
      const box = yield* g.box(frame)
      assert.strictEqual(bar.y + bar.height, box.y + box.height)
      // No overshoot: a spring that passes its target would lift the bar off
      // the bottom edge as it returns and show the content under it.
      const motion = yield* g.style(`${frame} .md-bottom-app-bar`, ["transition-timing-function"])
      assert.match(motion["transition-timing-function"], /^cubic-bezier/)
      // The top bar of the same page fills as the content scrolls under it.
      const top = yield* g.style(`${frame} .md-top-app-bar__surface`, ["background-color"])
      assert.strictEqual(hex(top["background-color"]), "#f3edf7")
    })
  )
})
