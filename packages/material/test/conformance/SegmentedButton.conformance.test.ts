// Segmented button measurements, colors and selection against
// https://m3.material.io/components/segmented-buttons/specs
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const segment = (demo: string, n: number) => `[data-demo="${demo}"] .md-segmented-button__segment:nth-child(${n})`

// Waits for the springs under `selector` to settle.
const settle = (page: import("playwright").Page, selector: string) =>
  Effect.promise(() =>
    page
      .locator(selector)
      .first()
      .evaluate((root) =>
        Promise.all(root.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => undefined)
      )
  )

layer(Gallery.layer)("SegmentedButton conformance", (it) => {
  it.effect("segments: 40dp, equal widths, overlapping 1dp outlines, pill ends", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("segmented-buttons")
      for (const count of [2, 3, 4, 5]) {
        const demo = `segments-${count}`
        const boxes = []
        for (let n = 1; n <= count; n++) boxes.push(yield* g.box(segment(demo, n)))
        for (const [i, box] of boxes.entries()) {
          assert.strictEqual(box.height, 40, `${demo} height`)
          assert.approximately(box.width, boxes[0]!.width, 0.01, `${demo} equal widths`)
          if (i > 0) assert.approximately(box.x, boxes[i - 1]!.x + boxes[i - 1]!.width - 1, 0.01, `${demo} 1dp overlap`)
        }
        const first = yield* g.style(segment(demo, 1), [
          "border-top-left-radius",
          "border-bottom-left-radius",
          "border-top-right-radius"
        ])
        assert.strictEqual(px(first["border-top-left-radius"]), 20)
        assert.strictEqual(px(first["border-bottom-left-radius"]), 20)
        assert.strictEqual(px(first["border-top-right-radius"]), 0)
        const last = yield* g.style(segment(demo, count), ["border-top-right-radius", "border-top-left-radius"])
        assert.strictEqual(px(last["border-top-right-radius"]), 20)
        assert.strictEqual(px(last["border-top-left-radius"]), 0)
      }
      const middle = yield* g.style(segment("segments-3", 2), [
        "border-top-left-radius",
        "border-top-right-radius",
        "border-top-width",
        "border-top-color",
        "padding-left",
        "padding-right",
        "font-size",
        "line-height",
        "font-weight",
        "color",
        "background-color"
      ])
      assert.strictEqual(px(middle["border-top-left-radius"]), 0)
      assert.strictEqual(px(middle["border-top-right-radius"]), 0)
      assert.strictEqual(px(middle["border-top-width"]), 1)
      assert.strictEqual(hex(middle["border-top-color"]), "#79747e")
      // 12dp at least: an unselected segment keeps the checkmark's 26dp too.
      assert.strictEqual(px(middle["padding-left"]), 25)
      assert.strictEqual(px(middle["padding-right"]), 25)
      assert.strictEqual(px(middle["font-size"]), 14)
      assert.strictEqual(px(middle["line-height"]), 20)
      assert.strictEqual(middle["font-weight"], "500")
      assert.strictEqual(hex(middle.color), "#1d1b20")
      assert.strictEqual(hex(middle["background-color"]), "#00000000")
    })
  )

  it.effect("density takes 4dp off per step, keeping a 48dp touch target", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("segmented-buttons")
      for (const [density, height] of [
        [0, 40],
        [1, 36],
        [2, 32],
        [3, 28]
      ] as const) {
        const box = yield* g.box(segment(`density-${density}`, 2))
        assert.strictEqual(box.height, height, `density -${density}`)
        const target = yield* g.box(`${segment(`density-${density}`, 2)} > .md-touch-target`)
        assert.strictEqual(target.height, 48, `density -${density} touch target`)
      }
    })
  )

  it.effect("selected: secondary container, checkmark before the label or in place of the icon", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("segmented-buttons")
      yield* settle(g.page, "article")
      const selected = yield* g.style(segment("segments-3", 1), ["background-color", "color"])
      assert.strictEqual(hex(selected["background-color"]), "#e8def8")
      assert.strictEqual(hex(selected.color), "#4a4458")
      const padded = yield* g.style(segment("segments-3", 1), ["padding-left", "padding-right"])
      assert.strictEqual(px(padded["padding-left"]), 12)
      assert.strictEqual(px(padded["padding-right"]), 12)

      // Label only: an 18dp check, 8dp before the label.
      const check = yield* g.box(`${segment("segments-3", 1)} .md-segmented-button__check`)
      const label = yield* g.box(`${segment("segments-3", 1)} .md-segmented-button__label`)
      assert.strictEqual(check.width, 18)
      assert.strictEqual(Math.round(label.x - (check.x + check.width)), 8)
      const none = yield* g.box(`${segment("segments-3", 2)} .md-segmented-button__check`)
      assert.strictEqual(none.width, 0)

      // Label and icon: the check takes the icon's place.
      const walkIcon = yield* g.box(`${segment("icons", 1)} .md-segmented-button__icon`)
      const walkCheck = yield* g.box(`${segment("icons", 1)} .md-segmented-button__check`)
      assert.strictEqual(walkIcon.x, walkCheck.x, "one slot")
      assert.strictEqual(walkCheck.width, 18)
      const transitIcon = yield* g.box(`${segment("icons", 2)} .md-segmented-button__icon`)
      assert.strictEqual(transitIcon.width, 18)
      assert.strictEqual(transitIcon.height, 18)

      // Icon only: check and icon side by side, 8dp apart.
      const onlyCheck = yield* g.box(`${segment("icon-only", 1)} .md-segmented-button__check`)
      const onlyIcon = yield* g.box(`${segment("icon-only", 1)} .md-segmented-button__icon`)
      assert.strictEqual(onlyCheck.width, 18)
      assert.strictEqual(onlyIcon.width, 18)
      assert.strictEqual(Math.round(onlyIcon.x - (onlyCheck.x + onlyCheck.width)), 8)
    })
  )

  it.effect("selecting never changes the group's width, mid-spring either", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      for (const id of ["icon-only", "icons", "segments-3"]) {
        yield* g.open("segmented-buttons")
        yield* Effect.promise(() => g.page.emulateMedia({ reducedMotion: "no-preference" }))
        const group = `[data-demo="${id}"] .md-segmented-button`
        const before = (yield* g.box(group)).width
        yield* Effect.promise(() => g.page.locator(segment(id, 2)).click())
        for (const wait of [0, 40, 60, 100, 400]) {
          yield* Effect.promise(() => g.page.waitForTimeout(wait))
          assert.approximately((yield* g.box(group)).width, before, 0.5, `${id} after ${wait}ms`)
        }
      }
    })
  )

  it.effect("disabled: outline on-surface 12%, content 38%", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("segmented-buttons")
      const s = yield* g.style(segment("disabled-segment", 3), ["border-top-color", "color"])
      assert.strictEqual(hex(s["border-top-color"]), "#1d1b201f")
      assert.strictEqual(hex(s.color), "#1d1b2061")
    })
  )

  it.effect("dark scheme colors", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("segmented-buttons", { colorScheme: "dark" })
      yield* settle(g.page, "article")
      const selected = yield* g.style(segment("segments-3", 1), ["background-color", "color", "border-top-color"])
      assert.strictEqual(hex(selected["background-color"]), "#4a4458")
      assert.strictEqual(hex(selected.color), "#e8def8")
      assert.strictEqual(hex(selected["border-top-color"]), "#938f99")
    })
  )

  it.effect("the icon keeps its 8dp gap from the label right to left", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("segmented-buttons")
      yield* Effect.promise(() => g.page.evaluate(() => (document.documentElement.dir = "rtl")))
      const icon = yield* g.box(`${segment("icons", 2)} .md-segmented-button__icon`)
      const label = yield* g.box(`${segment("icons", 2)} .md-segmented-button__label`)
      assert.approximately(icon.x - (label.x + label.width), 8, 0.5)
    })
  )
})
