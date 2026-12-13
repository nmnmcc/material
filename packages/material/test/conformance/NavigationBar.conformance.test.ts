// Navigation bar sizes, type and colors against
// https://m3.material.io/components/navigation-bar/specs (md.comp.nav-bar).
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const current = (demo: string) => `[data-demo="${demo}"] [aria-current="page"]`
const other = (demo: string) => `[data-demo="${demo}"] .md-navigation-item:not([aria-current])`

layer(Gallery.layer)("NavigationBar conformance", (it) => {
  it.effect("vertical items: 64dp surface-container bar, 56 x 32 indicator", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-bar")
      const bar = yield* g.box(`[data-demo="vertical-3"] .md-navigation-bar`)
      assert.strictEqual(bar.height, 64)
      const barStyle = yield* g.style(`[data-demo="vertical-3"] .md-navigation-bar`, ["background-color"])
      assert.strictEqual(hex(barStyle["background-color"]), "#f3edf7")
      const item = yield* g.box(current("vertical-3"))
      const indicator = yield* g.box(`${current("vertical-3")} .md-navigation-item__indicator`)
      assert.deepStrictEqual([indicator.width, indicator.height], [56, 32])
      assert.strictEqual(indicator.y - item.y, 6, "indicator 6dp from the top")
      assert.ok(Math.abs(indicator.x - item.x - (item.width - 56) / 2) < 0.05, "indicator centred")
      const fill = yield* g.style(
        `${current("vertical-3")} .md-navigation-item__indicator`,
        ["background-color", "border-top-left-radius"],
        "::before"
      )
      assert.strictEqual(hex(fill["background-color"]), "#e8def8")
      assert.strictEqual(px(fill["border-top-left-radius"]), 16)
      const icon = yield* g.box(`${current("vertical-3")} .md-icon`)
      assert.strictEqual(icon.width, 24)
      assert.strictEqual(icon.y - item.y, 10, "icon 10dp from the top")
      const iconStyle = yield* g.style(`${current("vertical-3")} .md-navigation-item__icon`, ["color"])
      assert.strictEqual(hex(iconStyle.color), "#4a4458")
      const label = yield* g.style(`${current("vertical-3")} .md-navigation-item__label`, [
        "color",
        "font-size",
        "line-height"
      ])
      assert.strictEqual(hex(label.color), "#625b71", "current label: secondary")
      assert.strictEqual(px(label["font-size"]), 12)
      assert.strictEqual(px(label["line-height"]), 16)
      const labelBox = yield* g.box(`${current("vertical-3")} .md-navigation-item__label`)
      assert.strictEqual(labelBox.y - item.y, 42, "label 4dp under the indicator")
      const inactive = yield* g.style(`${other("vertical-3")} .md-navigation-item__label`, ["color"])
      assert.strictEqual(hex(inactive.color), "#49454f")
      const inactiveIcon = yield* g.style(`${other("vertical-3")} .md-navigation-item__icon`, ["color"])
      assert.strictEqual(hex(inactiveIcon.color), "#49454f")
    })
  )

  it.effect("badges: 6dp small and 16dp large, error colored, on the icon", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-bar")
      const small = yield* g.box(`[data-demo="vertical-3"] .md-badge--small`)
      assert.deepStrictEqual([small.width, small.height], [6, 6])
      const large = `[data-demo="vertical-3"] .md-navigation-item__icon .md-badge--large`
      const largeBox = yield* g.box(large)
      assert.strictEqual(largeBox.height, 16)
      assert.strictEqual(largeBox.width, 16)
      const icon = yield* g.box(`[data-demo="vertical-3"] .md-navigation-item__icon:has(.md-badge--large)`)
      assert.deepStrictEqual([largeBox.x - icon.x, largeBox.y - icon.y], [12, -2])
      const s = yield* g.style(large, ["background-color", "color", "font-size"])
      assert.strictEqual(hex(s["background-color"]), "#b3261e")
      assert.strictEqual(hex(s.color), "#ffffff")
      assert.strictEqual(px(s["font-size"]), 11)
    })
  )

  it.effect("horizontal items: 40dp pill, 20dp corners, kit padding per count", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-bar")
      const item = yield* g.box(current("horizontal-3"))
      const indicator = yield* g.box(`${current("horizontal-3")} .md-navigation-item__indicator`)
      assert.strictEqual(indicator.height, 40)
      assert.strictEqual(indicator.y - item.y, 12)
      const fill = yield* g.style(
        `${current("horizontal-3")} .md-navigation-item__indicator`,
        ["border-top-left-radius"],
        "::before"
      )
      assert.strictEqual(px(fill["border-top-left-radius"]), 20)
      const body = yield* g.style(`${current("horizontal-3")} .md-navigation-item__body`, [
        "padding-left",
        "column-gap"
      ])
      assert.strictEqual(px(body["padding-left"]), 16)
      assert.strictEqual(px(body["column-gap"]), 4)
      const label = yield* g.style(`${current("horizontal-3")} .md-navigation-item__label`, ["color"])
      assert.strictEqual(hex(label.color), "#4a4458", "current label: on-secondary-container")
      // Fixed item widths, the rest at the ends (Compose's ShortNavigationBar).
      for (const [count, share] of [
        [3, 0.2],
        [4, 0.15],
        [5, 0.1],
        [6, 0.05]
      ] as const) {
        const list = yield* g.style(`[data-demo="horizontal-${count}"] .md-navigation-bar__list`, [
          "padding-left",
          "column-gap"
        ])
        assert.ok(Math.abs(px(list["padding-left"]) - 741 * share) < 0.5, `${count} items`)
        assert.ok(list["column-gap"] === "normal" || px(list["column-gap"]) === 0)
      }
      const hover = yield* g.style(`${other("horizontal-3")} .md-ripple`, ["background-color"], "::before")
      assert.strictEqual(hex(hover["background-color"]), "#4a4458", "state layers are on-secondary-container")
    })
  )

  it.effect("a press moves the current destination; links carry aria-current", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-bar")
      yield* Effect.promise(() => g.page.locator(`[data-demo="vertical-3"] button`, { hasText: "Chat" }).click())
      const label = yield* g.style(current("vertical-3"), ["color"])
      assert.ok(label.color !== "")
      const text = yield* Effect.promise(() => g.page.locator(current("vertical-3")).first().innerText())
      assert.match(text, /Chat/)
      const link = yield* Effect.promise(() => g.page.locator(`[data-demo="links"] a[aria-current="page"]`).innerText())
      assert.match(link, /Bar/)
    })
  )

  it.effect("dark scheme", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-bar", { colorScheme: "dark" })
      const bar = yield* g.style(`[data-demo="vertical-3"] .md-navigation-bar`, ["background-color"])
      assert.strictEqual(hex(bar["background-color"]), "#211f26")
      const fill = yield* g.style(
        `${current("vertical-3")} .md-navigation-item__indicator`,
        ["background-color"],
        "::before"
      )
      assert.strictEqual(hex(fill["background-color"]), "#4a4458")
    })
  )
})
