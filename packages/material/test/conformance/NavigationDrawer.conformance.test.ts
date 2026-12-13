// Navigation drawer sizes, colors and states against
// https://m3.material.io/components/navigation-drawer/specs.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

// Safari leaves buttons out of Tab unless Option is held.
const tabKey = process.env["GALLERY_BROWSER"] === "webkit" ? "Alt+Tab" : "Tab"

const drawer = `[data-demo="standard"] .md-navigation-drawer`
const current = `${drawer} [aria-current="page"]`
const other = `${drawer} .md-navigation-drawer__item:not([aria-current])`

layer(Gallery.layer)("NavigationDrawer conformance", (it) => {
  it.effect("360dp surface sheet, 12dp padding, 16dp end corners", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-drawer")
      const box = yield* g.box(drawer)
      assert.strictEqual(box.width, 360)
      const s = yield* g.style(drawer, ["padding-left", "padding-top", "background-color", "border-top-left-radius"])
      assert.strictEqual(px(s["padding-left"]), 12)
      assert.strictEqual(px(s["padding-top"]), 12)
      assert.strictEqual(hex(s["background-color"]), "#fef7ff")
      assert.strictEqual(px(s["border-top-left-radius"]), 0)
      const headline = yield* g.box(`${drawer} .md-navigation-drawer__headline`)
      assert.strictEqual(headline.height, 56)
      const header = yield* g.box(`${drawer} .md-navigation-drawer__section-header`)
      assert.strictEqual(header.height, 56)
      const headerStyle = yield* g.style(`${drawer} .md-navigation-drawer__section-header`, [
        "padding-left",
        "font-size",
        "line-height",
        "color"
      ])
      assert.strictEqual(px(headerStyle["padding-left"]), 16)
      assert.strictEqual(px(headerStyle["font-size"]), 14)
      assert.strictEqual(px(headerStyle["line-height"]), 20)
      assert.strictEqual(hex(headerStyle.color), "#49454f")
    })
  )

  it.effect("items: 56dp pills, 16/24dp padding, 12dp gap, secondary container when current", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-drawer")
      const item = yield* g.box(current)
      assert.deepStrictEqual([item.width, item.height], [336, 56])
      const s = yield* g.style(current, [
        "padding-left",
        "padding-right",
        "column-gap",
        "border-top-left-radius",
        "background-color",
        "color",
        "font-size",
        "font-weight"
      ])
      assert.strictEqual(px(s["padding-left"]), 16)
      assert.strictEqual(px(s["padding-right"]), 24)
      assert.strictEqual(px(s["column-gap"]), 12)
      assert.ok(px(s["border-top-left-radius"]) >= 28, "full corners")
      assert.strictEqual(hex(s["background-color"]), "#e8def8")
      assert.strictEqual(hex(s.color), "#4a4458")
      assert.strictEqual(px(s["font-size"]), 14)
      const icon = yield* g.box(`${current} .md-icon`)
      assert.deepStrictEqual([icon.x - item.x, icon.width], [16, 24])
      const inactive = yield* g.style(other, ["background-color", "color", "font-weight"])
      assert.strictEqual(hex(inactive["background-color"]), "#00000000")
      assert.strictEqual(hex(inactive.color), "#49454f")
      assert.ok(Number(s["font-weight"]) > Number(inactive["font-weight"]), "current label emphasized")
      const trailing = yield* g.box(`${current} .md-navigation-drawer__trailing`)
      assert.strictEqual(item.x + item.width - (trailing.x + trailing.width), 24, "trailing text at the end")
      const noIcon = yield* g.style(`[data-demo="no-icons"] .md-navigation-drawer__item`, ["padding-left"])
      assert.strictEqual(px(noIcon["padding-left"]), 24)
    })
  )

  it.effect("inactive items turn on-surface on hover; focus sits inside the item", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-drawer")
      yield* Effect.promise(() => g.page.locator(other).first().hover())
      yield* Effect.promise(() => g.page.waitForTimeout(600))
      const s = yield* g.style(other, ["color", "outline-offset"])
      assert.strictEqual(hex(s.color), "#1d1b20")
      yield* Effect.promise(() => g.page.locator(current).focus())
      yield* Effect.promise(() => g.page.keyboard.press(tabKey.replace("Tab", "Shift+Tab")))
      yield* Effect.promise(() => g.page.keyboard.press(tabKey))
      const ring = yield* g.style(current, ["outline-offset"])
      assert.strictEqual(px(ring["outline-offset"]), -3)
    })
  )

  it.effect("sections are divided by a 1dp outline-variant line inset 16dp", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-drawer")
      const divider = `${drawer} .md-navigation-drawer__section + .md-navigation-drawer__section`
      const s = yield* g.style(divider, ["height", "background-color", "margin-left", "margin-right"], "::before")
      assert.strictEqual(px(s.height), 1)
      assert.strictEqual(hex(s["background-color"]), "#cac4d0")
      assert.strictEqual(px(s["margin-left"]), 16)
      assert.strictEqual(px(s["margin-right"]), 16)
    })
  )

  it.effect("modal: a dialog at the start edge on a scrim, closed by Escape", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("navigation-drawer")
      yield* Effect.promise(() => g.page.locator(`[data-demo="open-modal"]`).click())
      yield* Effect.promise(() => g.page.waitForTimeout(300))
      const popup = `.md-navigation-drawer__popup`
      const box = yield* g.box(popup)
      assert.deepStrictEqual([box.x, box.width], [0, 360])
      const sheet = yield* g.style(`${popup} .md-navigation-drawer`, [
        "border-top-left-radius",
        "border-top-right-radius",
        "box-shadow"
      ])
      assert.strictEqual(px(sheet["border-top-left-radius"]), 0)
      assert.strictEqual(px(sheet["border-top-right-radius"]), 16)
      assert.notStrictEqual(sheet["box-shadow"], "none")
      const scrim = yield* g.style(`.md-navigation-drawer__scrim`, ["background-color", "opacity"])
      assert.strictEqual(hex(scrim["background-color"]), "#000000")
      assert.strictEqual(Number(scrim.opacity), 0.32)
      const focused = yield* Effect.promise(() =>
        g.page.evaluate(() => document.activeElement?.closest(".md-navigation-drawer__popup") !== null)
      )
      assert.ok(focused, "focus moves into the drawer")
      yield* Effect.promise(() => g.page.keyboard.press("Escape"))
      yield* Effect.promise(() => g.page.waitForTimeout(600))
      assert.strictEqual(yield* Effect.promise(() => g.page.locator(popup).count()), 0)
    })
  )
})
