// Navigation rail sizes, colors and motion against
// https://m3.material.io/components/navigation-rail/specs (md.comp.nav-rail).
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px, settleMotion } from "./Gallery.ts"

const rail = (demo: string) => `[data-demo="${demo}"] .md-navigation-rail`
const current = (demo: string) => `${rail(demo)} [aria-current="page"]`

layer(Gallery.layer)("NavigationRail conformance", (it) => {
  it.effect("collapsed: 96dp, 44dp top padding, 96 x 64 items, 56 x 32 indicator", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-rail")
      const box = yield* g.box(rail("collapsed"))
      assert.strictEqual(box.width, 96)
      const s = yield* g.style(rail("collapsed"), ["padding-top", "padding-bottom", "row-gap", "background-color"])
      assert.strictEqual(px(s["padding-top"]), 44)
      assert.strictEqual(px(s["padding-bottom"]), 56)
      assert.strictEqual(px(s["row-gap"]), 40)
      assert.strictEqual(hex(s["background-color"]), "#fef7ff")
      const menu = yield* g.box(`${rail("collapsed")} .md-navigation-rail__menu`)
      assert.deepStrictEqual([menu.x - box.x, menu.y - box.y, menu.width, menu.height], [20, 44, 56, 56])
      const menuStyle = yield* g.style(`${rail("collapsed")} .md-navigation-rail__menu`, ["border-top-left-radius"])
      assert.strictEqual(px(menuStyle["border-top-left-radius"]), 16)
      const fab = yield* g.box(`${rail("collapsed")} .md-fab`)
      assert.deepStrictEqual([fab.x - box.x, fab.y - menu.y - 56, fab.width, fab.height], [20, 4, 56, 56])
      const item = yield* g.box(current("collapsed"))
      assert.deepStrictEqual([item.x - box.x, item.width, item.height], [0, 96, 64])
      const items = yield* Effect.promise(() =>
        g.page
          .locator(`${rail("collapsed")} .md-navigation-rail__item`)
          .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top))
      )
      assert.strictEqual(items[1]! - items[0]!, 68, "items 4dp apart")
      const indicator = yield* g.box(`${current("collapsed")} .md-navigation-item__indicator`)
      assert.deepStrictEqual(
        [indicator.x - item.x, indicator.y - item.y, indicator.width, indicator.height],
        [20, 6, 56, 32]
      )
      const icon = yield* g.box(`${current("collapsed")} .md-icon`)
      assert.deepStrictEqual([icon.x - item.x, icon.y - item.y], [36, 10])
      const label = yield* g.style(`${current("collapsed")} .md-navigation-item__label`, ["color", "font-size"])
      assert.strictEqual(hex(label.color), "#625b71")
      assert.strictEqual(px(label["font-size"]), 12)
      const labelBox = yield* g.box(`${current("collapsed")} .md-navigation-item__label`)
      assert.strictEqual(labelBox.y - item.y, 42)
      assert.ok(Math.abs(labelBox.x + labelBox.width / 2 - (item.x + 48)) < 0.5, "label centred")
    })
  )

  it.effect("collapsed without labels: 56 x 56 indicator", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-rail")
      const item = yield* g.box(current("collapsed-no-labels"))
      const indicator = yield* g.box(`${current("collapsed-no-labels")} .md-navigation-item__indicator`)
      assert.deepStrictEqual([indicator.y - item.y, indicator.width, indicator.height], [4, 56, 56])
      const icon = yield* g.box(`${current("collapsed-no-labels")} .md-icon`)
      assert.deepStrictEqual([icon.x - item.x, icon.y - item.y], [36, 20])
    })
  )

  it.effect("expanded: 220dp or more, 56dp items hugging, section headers", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-rail")
      const box = yield* g.box(rail("expanded"))
      assert.ok(box.width >= 220 && box.width <= 360, `width ${box.width}`)
      const s = yield* g.style(rail("expanded"), ["padding-left", "padding-top", "padding-bottom"])
      assert.deepStrictEqual([px(s["padding-left"]), px(s["padding-top"]), px(s["padding-bottom"])], [20, 44, 20])
      const item = yield* g.box(current("expanded"))
      assert.strictEqual(item.height, 56)
      assert.strictEqual(item.x - box.x, 20)
      const indicator = yield* g.box(`${current("expanded")} .md-navigation-item__indicator`)
      assert.deepStrictEqual([indicator.width, indicator.height], [item.width, 56])
      const fill = yield* g.style(
        `${current("expanded")} .md-navigation-item__indicator`,
        ["border-top-left-radius", "background-color"],
        "::before"
      )
      assert.strictEqual(px(fill["border-top-left-radius"]), 28)
      assert.strictEqual(hex(fill["background-color"]), "#e8def8")
      const icon = yield* g.box(`${current("expanded")} .md-icon`)
      assert.deepStrictEqual([icon.x - item.x, icon.y - item.y], [16, 16])
      const side = `${current("expanded")} .md-navigation-item__body > .md-navigation-item__side-label`
      const label = yield* g.style(side, ["color", "font-size", "line-height", "opacity"])
      assert.strictEqual(hex(label.color), "#4a4458")
      assert.strictEqual(px(label["font-size"]), 14)
      assert.strictEqual(px(label["line-height"]), 20)
      assert.strictEqual(Number(label.opacity), 1)
      const under = yield* g.style(`${current("expanded")} .md-navigation-item__label`, ["opacity"])
      assert.strictEqual(Number(under.opacity), 0)
      const labelBox = yield* g.box(side)
      assert.strictEqual(labelBox.x - item.x, 48, "label 8dp after the icon")
      const badge = yield* g.box(`${current("expanded")} .md-navigation-item__trailing-badge`)
      assert.strictEqual(badge.x - (labelBox.x + labelBox.width), 8, "badge 8dp after the label")
      assert.strictEqual(badge.height, 16)
      const header = yield* g.box(`${rail("expanded")} .md-navigation-rail__section-header`)
      assert.strictEqual(header.height, 28, "20dp of text, 8dp below")
      const headerStyle = yield* g.style(`${rail("expanded")} .md-navigation-rail__section-header`, [
        "padding-left",
        "font-size",
        "color"
      ])
      assert.strictEqual(px(headerStyle["padding-left"]), 16)
      assert.strictEqual(px(headerStyle["font-size"]), 14)
      assert.strictEqual(hex(headerStyle.color), "#49454f")
    })
  )

  it.effect("the footer sits at the bottom, centred on the icons, in the rail's color", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-rail")
      for (const demo of ["footer", "footer-expanded"]) {
        const box = yield* g.box(rail(demo))
        const footer = `${rail(demo)} .md-navigation-rail__footer`
        const button = yield* g.box(`${footer} button`)
        assert.strictEqual(button.x + button.width / 2 - box.x, 48, demo)
        const slot = yield* g.box(footer)
        assert.strictEqual(box.y + box.height - (slot.y + slot.height), 20, demo)
      }
      yield* Effect.promise(() =>
        g.page.locator(rail("footer")).evaluate((nav) => {
          nav.style.backgroundColor = "rgb(1, 2, 3)"
        })
      )
      const s = yield* g.style(`${rail("footer")} .md-navigation-rail__footer`, ["background-color"])
      assert.strictEqual(hex(s["background-color"]), "#010203")
    })
  )

  it.effect("the menu button expands and collapses the rail", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-rail")
      const menu = g.page.locator(`${rail("morph")} .md-navigation-rail__menu`)
      yield* Effect.promise(() => menu.click())
      yield* Effect.promise(() => g.page.waitForTimeout(100))
      const open = yield* g.box(rail("morph"))
      assert.ok(open.width >= 220)
      assert.strictEqual(yield* Effect.promise(() => menu.getAttribute("aria-expanded")), "true")
      yield* Effect.promise(() => menu.click())
      yield* Effect.promise(() => g.page.waitForTimeout(100))
      const closed = yield* g.box(rail("morph"))
      assert.strictEqual(closed.width, 96)
    })
  )

  it.effect("the width follows the spring without keyword sizes", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-rail")
      yield* Effect.promise(() => g.page.emulateMedia({ reducedMotion: "no-preference" }))
      const widths = yield* Effect.promise(() =>
        g.page.locator(rail("morph")).evaluate(async (nav) => {
          const item = nav.querySelector<HTMLElement>(".md-navigation-rail__item")!
          const size = () => [nav.getBoundingClientRect().width, item.getBoundingClientRect().width]
          nav.querySelector<HTMLElement>(".md-navigation-rail__menu")!.click()
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          const animations = nav.getAnimations({ subtree: true })
          for (const animation of animations) {
            animation.pause()
            animation.currentTime = 70
          }
          const mid = size()
          for (const animation of animations) animation.finish()
          return { mid, end: size(), keyword: getComputedStyle(nav).getPropertyValue("interpolate-size") }
        })
      )
      assert.ok(widths.keyword !== "allow-keywords")
      assert.ok(widths.mid[0]! > 96 && widths.mid[0]! < widths.end[0]!, `rail ${widths.mid[0]!} of ${widths.end[0]!}`)
      assert.ok(widths.mid[1]! > 96 && widths.mid[1]! < widths.end[1]!, `item ${widths.mid[1]!} of ${widths.end[1]!}`)
    })
  )

  it.effect("a rail hidden when collapsed slides in over the page, expanded", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-rail")
      yield* Effect.promise(() => g.page.locator(`[data-demo="open-hidden"]`).click())
      yield* Effect.promise(() => g.page.waitForTimeout(100))
      const popup = `.md-navigation-rail__popup--slide`
      const box = yield* g.box(popup)
      assert.strictEqual(box.x, 0)
      assert.ok(box.width >= 220)
      const item = yield* g.box(`${popup} .md-navigation-rail__item`)
      assert.strictEqual(item.height, 56)
    })
  )

  it.effect("modal: an expanded rail in a dialog on a scrim, closed by Escape", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-rail")
      yield* Effect.promise(() => g.page.emulateMedia({ reducedMotion: "no-preference" }))
      yield* Effect.promise(() => g.page.locator(`${rail("modal")} .md-navigation-rail__menu`).click())
      const popup = `.md-navigation-rail__popup`
      yield* Effect.promise(async () => {
        await g.page.locator(popup).waitFor()
        await settleMotion(g.page, ":root")
      })
      const box = yield* g.box(popup)
      assert.strictEqual(box.x, 0)
      assert.ok(box.width >= 220)
      const s = yield* g.style(popup, ["background-color", "border-top-right-radius"])
      assert.strictEqual(hex(s["background-color"]), "#f3edf7")
      assert.strictEqual(px(s["border-top-right-radius"]), 16)
      const scrim = yield* g.style(`.md-navigation-rail__scrim`, ["background-color", "opacity"])
      assert.strictEqual(hex(scrim["background-color"]), "#000000")
      assert.strictEqual(Number(scrim.opacity), 0.32)
      const role = yield* Effect.promise(() => g.page.locator(popup).getAttribute("role"))
      assert.strictEqual(role, "dialog")
      yield* Effect.promise(() => g.page.keyboard.press("Escape"))
      // It stays until the rail has shrunk (the spatial spring), then goes.
      yield* Effect.promise(() => g.page.waitForTimeout(250))
      assert.strictEqual(yield* Effect.promise(() => g.page.locator(popup).count()), 1)
      yield* Effect.promise(() => g.page.waitForTimeout(600))
      const count = yield* Effect.promise(() => g.page.locator(popup).count())
      assert.strictEqual(count, 0)
    })
  )
})
