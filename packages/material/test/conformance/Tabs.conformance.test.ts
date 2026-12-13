// Tabs: heights, indicator, colors, badges and scrolling against
// https://m3.material.io/components/tabs/specs.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const selected = (demo: string) => `[data-demo="${demo}"] [role="tab"][aria-selected="true"]`
const unselected = (demo: string) => `[data-demo="${demo}"] [role="tab"][aria-selected="false"]`
const indicator = (demo: string) => `[data-demo="${demo}"] .md-tabs__indicator[data-placed]`

layer(Gallery.layer)("Tabs conformance", (it) => {
  it.effect("primary: 64dp with icon and label, 48dp otherwise, title small", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tabs")
      for (const [demo, height] of [
        ["primary-stacked", 64],
        ["primary-label", 48],
        ["primary-icon", 48],
        ["secondary-label", 48],
        ["secondary-inline", 48]
      ] as const) {
        const tab = yield* g.box(selected(demo))
        assert.strictEqual(tab.height, height, demo)
      }
      const s = yield* g.style(selected("primary-label"), [
        "padding-left",
        "font-size",
        "line-height",
        "color",
        "background-color"
      ])
      assert.strictEqual(px(s["padding-left"]), 16)
      assert.strictEqual(px(s["font-size"]), 14)
      assert.strictEqual(px(s["line-height"]), 20)
      assert.strictEqual(hex(s.color), "#6750a4", "selected: primary")
      const off = yield* g.style(unselected("primary-label"), ["color"])
      assert.strictEqual(hex(off.color), "#49454f")
      const tab = yield* g.box(selected("primary-stacked"))
      const icon = yield* g.box(`${selected("primary-stacked")} .md-icon`)
      const label = yield* g.box(`${selected("primary-stacked")} .md-tabs__label`)
      assert.strictEqual(icon.y - tab.y, 10, "icon 10dp from the top")
      assert.strictEqual(label.y - icon.y - 24, 2, "label 2dp under the icon")
      const bar = yield* g.style(`[data-demo="primary-label"] .md-tabs__bar`, ["background-color"])
      assert.strictEqual(hex(bar["background-color"]), "#fef7ff")
    })
  )

  it.effect("primary indicator: 3dp, rounded top, the content's width less 2dp each side", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tabs")
      for (const demo of ["primary-stacked", "primary-label", "primary-icon"]) {
        const bar = yield* g.box(indicator(demo))
        const content = yield* g.box(`${selected(demo)} .md-tabs__content`)
        const tab = yield* g.box(selected(demo))
        assert.strictEqual(bar.height, 3, demo)
        const width = Math.max(24, content.width - 4)
        assert.ok(Math.abs(bar.width - width) < 0.5, `${demo} width`)
        assert.ok(Math.abs(bar.x - (content.x + (content.width - width) / 2)) < 0.5, `${demo} x`)
        assert.ok(Math.abs(bar.y + 3 - (tab.y + tab.height)) < 0.5, `${demo} at the bottom`)
      }
      const s = yield* g.style(indicator("primary-label"), [
        "background-color",
        "border-top-left-radius",
        "border-bottom-left-radius"
      ])
      assert.strictEqual(hex(s["background-color"]), "#6750a4")
      assert.strictEqual(px(s["border-top-left-radius"]), 3)
      assert.strictEqual(px(s["border-bottom-left-radius"]), 0)
    })
  )

  it.effect("secondary: on-surface label, 2dp indicator across the tab", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tabs")
      const tab = yield* g.box(selected("secondary-label"))
      const bar = yield* g.box(indicator("secondary-label"))
      assert.strictEqual(bar.height, 2)
      assert.ok(Math.abs(bar.width - tab.width) < 0.5)
      assert.ok(Math.abs(bar.x - tab.x) < 0.5)
      const s = yield* g.style(selected("secondary-label"), ["color"])
      assert.strictEqual(hex(s.color), "#1d1b20")
      const inline = yield* g.style(`${selected("secondary-inline")} .md-tabs__content`, ["column-gap"])
      assert.strictEqual(px(inline["column-gap"]), 8)
      const divider = yield* g.style(
        `[data-demo="secondary-label"] .md-tabs__bar`,
        ["height", "background-color"],
        "::before"
      )
      assert.strictEqual(px(divider.height), 1)
      assert.strictEqual(hex(divider["background-color"]), "#cac4d0")
    })
  )

  it.effect("badges: 6dp on the icon at (18, 0), 4dp after a label", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tabs")
      const icon = yield* g.box(`[data-demo="primary-stacked"] .md-tabs__icon:has(.md-tabs__badge)`)
      const badge = yield* g.box(`[data-demo="primary-stacked"] .md-tabs__badge`)
      assert.deepStrictEqual([badge.x - icon.x, badge.y - icon.y, badge.width, badge.height], [18, 0, 6, 6])
      const label = yield* g.box(`[data-demo="primary-label"] [role="tab"]:has(.md-tabs__badge) .md-tabs__label`)
      const after = yield* g.box(`[data-demo="primary-label"] .md-tabs__badge`)
      assert.ok(Math.abs(after.x - (label.x + label.width) - 4) < 0.5)
      const s = yield* g.style(`[data-demo="primary-label"] .md-tabs__badge`, ["background-color"])
      assert.strictEqual(hex(s["background-color"]), "#b3261e")
    })
  )

  it.effect("the theming properties make a pill behind the label", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tabs")
      const set = `[data-demo="secondary-inline"]`
      yield* Effect.promise(() =>
        g.page.locator(`${set} .md-tabs`).evaluate((node) => {
          const style = node.style
          style.setProperty("--md-tabs-height", "40px")
          style.setProperty("--md-tabs-indicator-height", "100%")
          style.setProperty("--md-tabs-indicator-shape", "20px")
          style.setProperty("--md-tabs-indicator-color", "rgb(232, 222, 248)")
        })
      )
      const tab = yield* g.box(selected("secondary-inline"))
      const bar = yield* g.box(indicator("secondary-inline"))
      assert.deepStrictEqual([bar.height, bar.width, tab.height], [40, tab.width, 40])
      const stateLayer = yield* g.style(`${selected("secondary-inline")} > .md-ripple`, ["border-top-left-radius"])
      assert.strictEqual(px(stateLayer["border-top-left-radius"]), 20)
      const top = yield* Effect.promise(() =>
        g.page.locator(`${selected("secondary-inline")} .md-tabs__label`).evaluate((node) => {
          const box = node.getBoundingClientRect()
          return document.elementFromPoint(box.x + 2, box.y + box.height / 2)?.closest("[role=tab]") !== null
        })
      )
      assert.ok(top, "the label is above the pill")
    })
  )

  it.effect("large badges, and an indicator of at least 24dp", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tabs")
      const icon = yield* g.box(`[data-demo="primary-counted"] .md-tabs__icon`)
      const badge = yield* g.box(`[data-demo="primary-counted"] .md-badge--large`)
      assert.deepStrictEqual([badge.x - icon.x, badge.y - icon.y, badge.height], [12, -2, 16])
      const bar = yield* g.box(indicator("primary-icon"))
      assert.strictEqual(bar.width, 24)
      const content = yield* g.box(`${selected("primary-icon")} .md-tabs__content`)
      assert.ok(Math.abs(bar.x + 12 - (content.x + content.width / 2)) < 0.5, "centred")
    })
  )

  it.effect("scrollable tabs start 52dp in and are 90dp wide at least", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tabs")
      const list = yield* g.box(`[data-demo="primary-scrollable"] [role="tablist"]`)
      const first = yield* g.box(`[data-demo="primary-scrollable"] [role="tab"]`)
      assert.strictEqual(first.x - list.x, 52)
      assert.ok(first.width >= 90)
    })
  )

  it.effect("a picked tab of a scrollable set scrolls to the middle", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tabs")
      const set = `[data-demo="primary-scrollable"]`
      yield* Effect.promise(() => g.page.locator(`${set} [role="tab"]`, { hasText: "Reviews" }).click())
      yield* Effect.promise(() => g.page.waitForTimeout(800))
      const list = yield* g.box(`${set} [role="tablist"]`)
      const tab = yield* g.box(selected("primary-scrollable"))
      assert.ok(Math.abs(tab.x + tab.width / 2 - (list.x + list.width / 2)) < 1.5)
    })
  )

  it.effect("the indicator follows a press; manual activation selects with Space", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tabs")
      yield* Effect.promise(() =>
        g.page.locator(`[data-demo="secondary-label"] [role="tab"]`, { hasText: "Explore" }).click()
      )
      yield* Effect.promise(() => g.page.waitForTimeout(100))
      const tab = yield* g.box(selected("secondary-label"))
      const bar = yield* g.box(indicator("secondary-label"))
      assert.ok(Math.abs(bar.x - tab.x) < 0.5)
      const panels = g.page.locator(`[data-demo="panels"]`)
      yield* Effect.promise(() => panels.locator(`[role="tab"]`, { hasText: "Flights" }).focus())
      yield* Effect.promise(() => g.page.keyboard.press("ArrowRight"))
      assert.strictEqual(yield* Effect.promise(() => panels.locator(`[role="tabpanel"]`).innerText()), "Panel: flights")
      // Every frame of the switch draws one panel: the old one leaves as the new one arrives.
      const [counts] = yield* Effect.all(
        [
          Effect.promise(() =>
            panels.evaluate(
              (root) =>
                new Promise<Array<number>>((resolve) => {
                  const drawn: Array<number> = []
                  const sample = () => {
                    drawn.push(
                      [...root.querySelectorAll(`[role="tabpanel"]`)].filter(
                        (panel) => panel.getClientRects().length > 0
                      ).length
                    )
                    if (drawn.length < 30) requestAnimationFrame(sample)
                    else resolve(drawn)
                  }
                  requestAnimationFrame(sample)
                })
            )
          ),
          Effect.promise(() => g.page.keyboard.press(" "))
        ],
        { concurrency: "unbounded" }
      )
      assert.deepStrictEqual(counts, Array(30).fill(1))
      assert.strictEqual(yield* Effect.promise(() => panels.locator(`[role="tabpanel"]`).innerText()), "Panel: trips")
      const disabled = yield* g.style(`[data-demo="panels"] [role="tab"][data-disabled]`, ["color"])
      assert.strictEqual(hex(disabled.color), "#1d1b2061")
    })
  )
})
