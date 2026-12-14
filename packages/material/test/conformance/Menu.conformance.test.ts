// Menus: sizes, shapes, colour roles and placement.
// https://m3.material.io/components/menus/specs and md.comp.menus, md.comp.menu tokens.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px, settleMotion } from "./Gallery.ts"

const item = (menu: string, n = 1) => `[data-demo="${menu}"] > .md-menu-item:nth-of-type(${n})`

layer(Gallery.layer)("Menu conformance", (it) => {
  it.effect("an Expressive menu: large corners, 2dp list padding, 48dp items with a 44dp container", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      const menu = yield* g.style(`[data-demo="menu-standard-1"]`, [
        "border-top-left-radius",
        "padding-top",
        "padding-bottom",
        "background-color",
        "box-shadow",
        "min-width",
        "max-width"
      ])
      assert.strictEqual(px(menu["border-top-left-radius"]), 16)
      assert.strictEqual(px(menu["padding-top"]), 2)
      assert.strictEqual(px(menu["padding-bottom"]), 2)
      assert.strictEqual(hex(menu["background-color"]), "#f7f2fa")
      assert.match(menu["box-shadow"], /0px 1px 2px 0px.*0px 2px 6px 2px/, "level 2")
      assert.strictEqual(px(menu["min-width"]), 112)
      assert.strictEqual(px(menu["max-width"]), 280)

      const row = yield* g.box(item("menu-standard-1"))
      assert.strictEqual(row.height, 48, "item height")
      const container = yield* g.box(`${item("menu-standard-1")} > .md-menu-item__container`)
      assert.strictEqual(container.height, 44, "container height")
      assert.strictEqual(container.x - row.x, 4, "container inset")
      const c = yield* g.style(`${item("menu-standard-1")} > .md-menu-item__container`, [
        "padding-left",
        "padding-right",
        "column-gap",
        "border-top-left-radius",
        "color"
      ])
      assert.strictEqual(px(c["padding-left"]), 12)
      assert.strictEqual(px(c["padding-right"]), 12)
      assert.strictEqual(px(c["column-gap"]), 8)
      assert.strictEqual(px(c["border-top-left-radius"]), 12, "the first item rounds its top")
      const second = yield* g.style(`${item("menu-standard-1", 2)} > .md-menu-item__container`, [
        "border-top-left-radius"
      ])
      assert.strictEqual(px(second["border-top-left-radius"]), 4)
      const end = yield* g.style(`${item("menu-standard-1", 6)} > .md-menu-item__container`, [
        "border-top-left-radius",
        "border-bottom-left-radius"
      ])
      assert.deepStrictEqual([px(end["border-top-left-radius"]), px(end["border-bottom-left-radius"])], [4, 12])
      assert.strictEqual(hex(c.color), "#1d1b20")
      const icon = yield* g.box(`${item("menu-standard-1")} .md-menu-item__leading`)
      assert.strictEqual(icon.width, 20, "leading icon")
      const trailing = yield* g.box(`${item("menu-standard-1")} .md-menu-item__trailing-icon`)
      assert.strictEqual(trailing.width, 20, "trailing icon")
      const label = yield* g.style(`${item("menu-standard-1")} .md-menu-item__label`, [
        "font-size",
        "line-height",
        "font-weight"
      ])
      assert.strictEqual(px(label["font-size"]), 14)
      assert.strictEqual(px(label["line-height"]), 20)
      assert.strictEqual(label["font-weight"], "500")
      const leadingColor = yield* g.style(`${item("menu-standard-1")} .md-menu-item__leading`, ["color"])
      assert.strictEqual(hex(leadingColor.color), "#49454f")
    })
  )

  it.effect("sections: 2dp apart, small corners inside and large at the ends", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      const menu = yield* g.style(`[data-demo="menu-standard-3"]`, ["background-color", "row-gap", "box-shadow"])
      assert.strictEqual(hex(menu["background-color"]), "#00000000")
      assert.strictEqual(px(menu["row-gap"]), 2)
      assert.strictEqual(menu["box-shadow"], "none")
      const groups = `[data-demo="menu-standard-3"] > .md-menu__group`
      const first = yield* g.style(`${groups}:nth-child(1)`, [
        "border-top-left-radius",
        "border-bottom-left-radius",
        "background-color",
        "padding-top"
      ])
      assert.strictEqual(px(first["border-top-left-radius"]), 16)
      assert.strictEqual(px(first["border-bottom-left-radius"]), 8)
      assert.strictEqual(hex(first["background-color"]), "#f7f2fa")
      assert.strictEqual(px(first["padding-top"]), 2)
      const middle = yield* g.style(`${groups}:nth-child(2)`, ["border-top-left-radius", "border-bottom-left-radius"])
      assert.strictEqual(px(middle["border-top-left-radius"]), 8)
      assert.strictEqual(px(middle["border-bottom-left-radius"]), 8)
      const last = yield* g.style(`${groups}:nth-child(3)`, ["border-top-left-radius", "border-bottom-left-radius"])
      assert.strictEqual(px(last["border-top-left-radius"]), 8)
      assert.strictEqual(px(last["border-bottom-left-radius"]), 16)
      const a = yield* g.box(`${groups}:nth-child(1)`)
      const b = yield* g.box(`${groups}:nth-child(2)`)
      assert.strictEqual(b.y - (a.y + a.height), 2, "gap between sections")
      const label = yield* g.box(`${groups}:nth-child(2) > .md-menu__label`)
      assert.strictEqual(label.height, 32, "section label")
      const labelStyle = yield* g.style(`${groups}:nth-child(2) > .md-menu__label`, ["color", "font-size"])
      assert.strictEqual(hex(labelStyle.color), "#49454f")
      assert.strictEqual(px(labelStyle["font-size"]), 14)
    })
  )

  it.effect("vibrant menus sit on tertiary container", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      const menu = yield* g.style(`[data-demo="menu-vibrant-1"]`, ["background-color"])
      assert.strictEqual(hex(menu["background-color"]), "#ffd8e4")
      const c = yield* g.style(`${item("menu-vibrant-1")} > .md-menu-item__container`, ["color"])
      assert.strictEqual(hex(c.color), "#633b48")
      const label = yield* g.style(`[data-demo="menu-vibrant-3"] > .md-menu__group:nth-child(2) > .md-menu__label`, [
        "color"
      ])
      assert.strictEqual(hex(label.color), "#633b48")
    })
  )

  it.effect("a selected item fills and morphs to medium corners; disabled content is 38%", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      for (const [color, container, content] of [
        ["standard", "#ffd8e4", "#633b48"],
        ["vibrant", "#7d5260", "#ffffff"]
      ] as const) {
        const selected = yield* g.style(`[data-demo="item-${color}-selected"] > .md-menu-item__container`, [
          "background-color",
          "border-top-left-radius",
          "color"
        ])
        assert.strictEqual(hex(selected["background-color"]), container, `${color} selected container`)
        assert.strictEqual(px(selected["border-top-left-radius"]), 12, `${color} selected shape`)
        assert.strictEqual(hex(selected.color), content, `${color} selected content`)
        const label = yield* g.style(`[data-demo="item-${color}-disabled"] .md-menu-item__text`, ["opacity"])
        assert.strictEqual(Number(label.opacity), 0.38, `${color} disabled`)
      }
      const badge = yield* g.style(`[data-demo="item-standard-badge"] .md-menu-item__badge`, [
        "background-color",
        "color",
        "height",
        "font-size"
      ])
      assert.strictEqual(hex(badge["background-color"]), "#eaddff")
      assert.strictEqual(hex(badge.color), "#4f378b")
      assert.strictEqual(px(badge.height), 16)
      assert.strictEqual(px(badge["font-size"]), 11)
      const trailing = yield* g.style(`[data-demo="item-standard-enabled"] .md-menu-item__trailing-text`, [
        "color",
        "font-size"
      ])
      assert.strictEqual(hex(trailing.color), "#49454f")
      assert.strictEqual(px(trailing["font-size"]), 14)
    })
  )

  it.effect("baseline menus: extra-small corners, 8dp list padding, items 48 to 36dp", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      for (const [density, height] of [
        [0, 48],
        [1, 44],
        [2, 40],
        [3, 36]
      ] as const) {
        const demo = `menu-baseline-${density}`
        const menu = yield* g.style(`[data-demo="${demo}"]`, [
          "border-top-left-radius",
          "padding-top",
          "background-color"
        ])
        assert.strictEqual(px(menu["border-top-left-radius"]), 4)
        assert.strictEqual(px(menu["padding-top"]), 8)
        assert.strictEqual(hex(menu["background-color"]), "#f3edf7")
        const row = yield* g.box(item(demo))
        assert.strictEqual(row.height, height, `density -${density}`)
        const c = yield* g.style(`${item(demo)} > .md-menu-item__container`, ["padding-left", "column-gap"])
        assert.strictEqual(px(c["padding-left"]), 12)
        assert.strictEqual(px(c["column-gap"]), 12)
        const icon = yield* g.box(`${item(demo)} .md-menu-item__leading`)
        assert.strictEqual(icon.width, 24)
        const label = yield* g.style(`${item(demo)} .md-menu-item__label`, ["font-size", "line-height"])
        assert.strictEqual(px(label["font-size"]), 14)
        assert.strictEqual(px(label["line-height"]), 20)
      }
      const selected = yield* g.style(`${item("menu-baseline-0", 3)} > .md-menu-item__container`, ["background-color"])
      assert.strictEqual(hex(selected["background-color"]), "#e8def8")
    })
  )

  it.effect("an anchored menu opens below the start of its trigger, keyboard ready", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      yield* Effect.promise(() => g.page.locator(`[data-demo="edit-trigger"]`).scrollIntoViewIfNeeded())
      yield* Effect.promise(() => g.page.click(`[data-demo="edit-trigger"]`))
      yield* Effect.promise(() => g.page.locator(`[data-demo="edit-menu"][data-open]`).first().waitFor())
      const trigger = yield* g.box(`[data-demo="edit-trigger"]`)
      const menu = yield* g.box(`[data-demo="edit-menu"]`)
      assert.strictEqual(Math.round(menu.y), Math.round(trigger.y + trigger.height), "below the trigger")
      assert.strictEqual(Math.round(menu.x), Math.round(trigger.x), "start-aligned")
      yield* Effect.promise(() => g.page.keyboard.press("ArrowDown"))
      const focused = yield* Effect.promise(() => g.page.evaluate(() => document.activeElement?.getAttribute("role")))
      assert.strictEqual(focused, "menuitem")
      yield* Effect.promise(() => g.page.keyboard.press("Escape"))
      yield* Effect.promise(() => g.page.locator(`[data-demo="edit-menu"]`).first().waitFor({ state: "hidden" }))
    })
  )

  it.effect("an open menu's trigger is pressed; keyboard focus draws a 3dp ring inside the item", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      yield* Effect.promise(async () => {
        await g.page.locator(`[data-demo="edit-trigger"]`).focus()
        await g.page.keyboard.press("Enter")
        await g.page.locator(`[data-demo="edit-menu"][data-open]`).first().waitFor()
        await settleMotion(g.page)
      })
      const stateLayer = yield* g.style(`[data-demo="edit-trigger"] > .md-ripple`, ["opacity"], "::before")
      assert.strictEqual(Number(stateLayer.opacity), 0.1)
      const ring = yield* g.style(
        `[data-demo="edit-menu"] .md-menu-item:focus-visible > .md-menu-item__container`,
        ["border-top-width", "top", "opacity"],
        "::after"
      )
      assert.deepStrictEqual([ring["border-top-width"], ring.top, ring.opacity], ["3px", "0px", "1"])
      yield* Effect.promise(async () => {
        await g.page.keyboard.press("End")
        await g.page.keyboard.press("ArrowRight")
        await g.page.locator(`[data-demo="share-menu"][data-open]`).first().waitFor()
        await settleMotion(g.page)
      })
      const parent = yield* g.style(`[data-demo="edit-menu"]`, ["border-top-left-radius"])
      const child = yield* g.style(`[data-demo="share-menu"]`, ["border-top-left-radius"])
      assert.deepStrictEqual([parent["border-top-left-radius"], child["border-top-left-radius"]], ["8px", "16px"])
    })
  )

  it.effect("a right click opens a context menu at the pointer", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      const area = g.page.locator(`[data-demo="context-area"]`)
      yield* Effect.promise(() => area.scrollIntoViewIfNeeded())
      const box = yield* g.box(`[data-demo="context-area"]`)
      yield* Effect.promise(async () => {
        await g.page.mouse.click(box.x + 40, box.y + 20, { button: "right" })
        await g.page.getByRole("menu", { name: "File" }).waitFor()
        await settleMotion(g.page)
      })
      const menu = yield* Effect.promise(async () => (await g.page.getByRole("menu", { name: "File" }).boundingBox())!)
      // The kit places it a few pixels over the pointer, as native menus do.
      assert.closeTo(menu.x, box.x + 40, 6)
      assert.closeTo(menu.y, box.y + 20, 6)
      yield* Effect.promise(async () => {
        await g.page.keyboard.press("Escape")
        await g.page.getByRole("menu", { name: "File" }).waitFor({ state: "hidden" })
      })
    })
  )

  it.effect("a menu used as a select is at least as wide as its field", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      yield* Effect.promise(() => g.page.locator(`[data-demo="select-trigger"]`).scrollIntoViewIfNeeded())
      yield* Effect.promise(() => g.page.click(`[data-demo="select-trigger"]`))
      yield* Effect.promise(() => g.page.locator(`[data-demo="select-menu"][data-open]`).first().waitFor())
      const field = yield* g.box(`[data-demo="select-trigger"]`)
      const menu = yield* g.box(`[data-demo="select-menu"]`)
      assert.strictEqual(Math.round(menu.width), Math.round(field.width))
      assert.strictEqual(Math.round(menu.y), Math.round(field.y + field.height))
    })
  )
})
