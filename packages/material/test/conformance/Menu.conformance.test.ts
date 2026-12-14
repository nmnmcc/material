// Menus: sizes, shapes, colour roles and placement, vertical and horizontal.
// https://m3.material.io/components/menus/specs and md.comp.menus, md.comp.menu tokens;
// the horizontal menu measures md.comp.menus.horizontal.* and md.comp.menus.{standard,vibrant}.icon-button.*.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px, settleMotion } from "./Gallery.ts"

// The thumb's colour, the first stop of the menu's background gradients.
const thumbColor = (image: string) => hex(/(?:rgba?|color)\([^()]*\)/.exec(image)?.[0] ?? "")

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

  it.effect("a horizontal menu: full corners, 8dp around 32dp items, 6dp and 12dp inside them", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      for (const [color, background, content] of [
        ["standard", "#f7f2fa", "#1d1b20"],
        ["vibrant", "#ffd8e4", "#633b48"]
      ] as const) {
        const demo = `[data-demo="menu-horizontal-${color}"]`
        const menu = yield* g.style(demo, [
          "flex-direction",
          "border-top-left-radius",
          "border-bottom-right-radius",
          "padding-top",
          "padding-bottom",
          "padding-left",
          "padding-right",
          "background-color",
          "box-shadow"
        ])
        assert.strictEqual(menu["flex-direction"], "row")
        // md.comp.menus.horizontal.container.shape: corner full.
        assert.isAtLeast(px(menu["border-top-left-radius"]), 24, `${color} full corners`)
        assert.isAtLeast(px(menu["border-bottom-right-radius"]), 24)
        // md.comp.menus.horizontal.container.{top,bottom}-space: 8dp; the ends keep the same.
        assert.deepStrictEqual(
          [menu["padding-top"], menu["padding-bottom"], menu["padding-left"], menu["padding-right"]].map(px),
          [8, 8, 8, 8]
        )
        assert.strictEqual(hex(menu["background-color"]), background, `${color} container`)
        assert.match(menu["box-shadow"], /0px 1px 2px 0px.*0px 2px 6px 2px/, "level 2")
        const box = yield* g.box(demo)
        assert.strictEqual(box.height, 48, `${color} container height`)
        const first = yield* g.box(item(`menu-horizontal-${color}`))
        const second = yield* g.box(item(`menu-horizontal-${color}`, 2))
        assert.strictEqual(first.height, 32, "item height: 6 + 20 + 6")
        assert.strictEqual(first.y - box.y, 8)
        assert.strictEqual(first.x - box.x, 8)
        assert.strictEqual(second.x, first.x + first.width, "items abut")
        assert.isAbove(second.x, first.x, "in a row")
        const c = yield* g.style(`${item(`menu-horizontal-${color}`)} > .md-menu-item__container`, [
          "padding-top",
          "padding-bottom",
          "padding-left",
          "padding-right",
          "border-top-left-radius",
          "color"
        ])
        // md.comp.menus.horizontal.menu-item.{top,bottom}-space 6dp, {leading,trailing}-space 12dp.
        assert.deepStrictEqual(
          [c["padding-top"], c["padding-bottom"], c["padding-left"], c["padding-right"]].map(px),
          [6, 6, 12, 12]
        )
        // md.comp.menus.menu-item.shape: extra-small at rest.
        assert.strictEqual(px(c["border-top-left-radius"]), 4)
        assert.strictEqual(hex(c.color), content, `${color} label`)
        const target = yield* g.box(`${item(`menu-horizontal-${color}`)} .md-touch-target`)
        assert.strictEqual(target.height, 48, "touch target")
      }
      const states = `menu-horizontal-standard-states`
      const withIcon = yield* g.style(`${item(states)} > .md-menu-item__container`, ["column-gap"])
      // md.comp.menus.horizontal.menu-item.between-space: 12dp.
      assert.strictEqual(px(withIcon["column-gap"]), 12)
      const icon = yield* g.box(`${item(states)} .md-menu-item__leading`)
      assert.strictEqual(icon.width, 20, "leading icon")
      const row = yield* g.box(item(states))
      assert.strictEqual(row.height, 32, "an item with an icon is 32dp too")
    })
  )

  it.effect("horizontal states: medium when hovered, selected medium, round when selected and hovered", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      for (const [color, container, content, hoveredIcon] of [
        ["standard", "#ffd8e4", "#633b48", "#49454f"],
        ["vibrant", "#7d5260", "#ffffff", "#7d5260"]
      ] as const) {
        const shape = (name: string) =>
          g.style(`[data-demo="horizontal-${color}-${name}"] > .md-menu-item__container`, [
            "border-top-left-radius",
            "border-bottom-right-radius",
            "background-color",
            "color"
          ])
        // md.comp.menus.horizontal.menu-item.hovered.shape: corner medium.
        const hovered = yield* shape("hovered")
        assert.strictEqual(px(hovered["border-top-left-radius"]), 12, `${color} hovered`)
        assert.strictEqual(px(hovered["border-bottom-right-radius"]), 12)
        const stateLayer = yield* g.style(
          `[data-demo="horizontal-${color}-hovered"] > .md-menu-item__container > .md-ripple`,
          ["opacity"],
          "::before"
        )
        assert.strictEqual(Number(stateLayer.opacity), 0.08, `${color} hover state layer`)
        // md.comp.menus.vibrant.menu-item.hovered.leading-icon.color: tertiary.
        const icon = yield* g.style(`[data-demo="horizontal-${color}-hovered"] .md-menu-item__leading`, ["color"])
        assert.strictEqual(hex(icon.color), hoveredIcon, `${color} hovered icon`)
        // md.comp.menus.menu-item.selected.shape: corner medium.
        const selected = yield* shape("selected")
        assert.strictEqual(px(selected["border-top-left-radius"]), 12, `${color} selected`)
        assert.strictEqual(hex(selected["background-color"]), container, `${color} selected container`)
        assert.strictEqual(hex(selected.color), content, `${color} selected content`)
        // md.comp.menus.horizontal.menu-item.selected.hovered.shape: corner full.
        const round = yield* shape("selected-hovered")
        assert.isAtLeast(px(round["border-top-left-radius"]), 16, `${color} selected hovered`)
        const disabled = yield* g.style(`[data-demo="horizontal-${color}-disabled"] .md-menu-item__text`, ["opacity"])
        assert.strictEqual(Number(disabled.opacity), 0.38, `${color} disabled`)
      }
    })
  )

  it.effect("icon-only items: 16dp around a 20dp icon, round when selected", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      for (const [color, background, icon, selectedContainer, selectedIcon] of [
        ["standard", "#f7f2fa", "#49454f", "#ffd8e4", "#633b48"],
        ["vibrant", "#ffd8e4", "#633b48", "#7d5260", "#ffffff"]
      ] as const) {
        const demo = `menu-horizontal-${color}-icons`
        const menu = yield* g.box(`[data-demo="${demo}"]`)
        const menuStyle = yield* g.style(`[data-demo="${demo}"]`, ["background-color"])
        assert.strictEqual(hex(menuStyle["background-color"]), background, `${color} container`)
        const first = yield* g.box(item(demo))
        const second = yield* g.box(item(demo, 2))
        // md.comp.menus.horizontal.icon-only.menu-item.*-space: 16dp around the 20dp icon.
        assert.deepStrictEqual([first.width, first.height], [52, 52], `${color} icon-only item`)
        assert.strictEqual(menu.height, 68, "8 + 52 + 8")
        assert.strictEqual(second.x, first.x + first.width)
        const c = yield* g.style(`${item(demo)} > .md-menu-item__container`, [
          "padding-top",
          "padding-left",
          "border-top-left-radius",
          "background-color"
        ])
        assert.deepStrictEqual([px(c["padding-top"]), px(c["padding-left"])], [16, 16])
        // md.comp.menus.horizontal.icon-only.menu-item.selected.shape: corner full.
        assert.isAtLeast(px(c["border-top-left-radius"]), 26, `${color} selected is round`)
        // md.comp.menus.{standard,vibrant}.icon-button.selected.container.color and .icon.color.
        assert.strictEqual(hex(c["background-color"]), selectedContainer, `${color} selected container`)
        const on = yield* g.style(`${item(demo)} .md-menu-item__leading`, ["color", "width"])
        assert.strictEqual(hex(on.color), selectedIcon, `${color} selected icon`)
        assert.strictEqual(px(on.width), 20)
        const off = yield* g.style(`${item(demo, 2)} .md-menu-item__leading`, ["color"])
        assert.strictEqual(hex(off.color), icon, `${color} icon`)
        const label = yield* g.box(`${item(demo)} .md-menu-item__label`)
        assert.isAtMost(label.width, 1, "the label is visually hidden")
      }
    })
  )

  it.effect("horizontal sections: 2dp apart, 4dp for icon-only items, full corners at the ends", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      for (const [demo, gap] of [
        ["menu-horizontal-groups", 2],
        ["menu-horizontal-icon-groups", 4]
      ] as const) {
        const groups = `[data-demo="${demo}"] > .md-menu__group`
        const menu = yield* g.style(`[data-demo="${demo}"]`, ["background-color", "box-shadow"])
        assert.strictEqual(hex(menu["background-color"]), "#00000000")
        assert.strictEqual(menu["box-shadow"], "none")
        const a = yield* g.box(`${groups}:nth-child(1)`)
        const b = yield* g.box(`${groups}:nth-child(2)`)
        // To 1/100dp: Firefox reports page coordinates in single precision.
        assert.strictEqual(Math.round((b.x - (a.x + a.width)) * 100) / 100, gap, `${demo} gap`)
        assert.strictEqual(a.y, b.y, "side by side")
        const radii = ["border-top-left-radius", "border-bottom-left-radius", "border-top-right-radius"] as const
        const first = yield* g.style(`${groups}:nth-child(1)`, [...radii, "padding-top", "background-color"])
        assert.isAtLeast(px(first["border-top-left-radius"]), 24, "start end is full")
        assert.isAtLeast(px(first["border-bottom-left-radius"]), 24)
        assert.strictEqual(px(first["border-top-right-radius"]), 8, "inner corner is small")
        assert.strictEqual(px(first["padding-top"]), 8)
        assert.strictEqual(hex(first["background-color"]), "#f7f2fa")
        const middle = yield* g.style(`${groups}:nth-child(2)`, radii)
        assert.deepStrictEqual(
          radii.map((r) => px(middle[r])),
          [8, 8, 8]
        )
        const last = yield* g.style(`${groups}:nth-child(3)`, ["border-top-left-radius", "border-top-right-radius"])
        assert.strictEqual(px(last["border-top-left-radius"]), 8)
        assert.isAtLeast(px(last["border-top-right-radius"]), 24, "end is full")
      }
      const divider = yield* g.box(`[data-demo="menu-horizontal-divider"] > .md-menu__divider`)
      assert.deepStrictEqual([divider.width, divider.height], [1, 24], "an upright divider, 12dp short of each edge")
    })
  )

  it.effect("an anchored horizontal menu opens below its trigger and moves with Right and Left", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      yield* Effect.promise(async () => {
        await g.page.locator(`[data-demo="format-trigger"]`).scrollIntoViewIfNeeded()
        await g.page.locator(`[data-demo="format-trigger"]`).focus()
        await g.page.keyboard.press("ArrowDown")
        await g.page.locator(`[data-demo="format-menu"][data-open]`).first().waitFor()
        await settleMotion(g.page)
      })
      const trigger = yield* g.box(`[data-demo="format-trigger"]`)
      const menu = yield* g.box(`[data-demo="format-menu"]`)
      assert.strictEqual(Math.round(menu.y), Math.round(trigger.y + trigger.height), "below the trigger")
      assert.strictEqual(Math.round(menu.x), Math.round(trigger.x), "start-aligned")
      const role = yield* g.style(`[data-demo="format-menu"]`, ["flex-direction"])
      assert.strictEqual(role["flex-direction"], "row")
      const focused = () =>
        Effect.promise(() =>
          g.page.evaluate(() => [document.activeElement?.getAttribute("role"), document.activeElement?.textContent])
        )
      assert.deepStrictEqual(yield* focused(), ["menuitemcheckbox", "format_boldBold"])
      yield* Effect.promise(() => g.page.keyboard.press("ArrowRight"))
      assert.deepStrictEqual(yield* focused(), ["menuitemcheckbox", "format_italicItalic"])
      yield* Effect.promise(() => g.page.keyboard.press("ArrowLeft"))
      assert.deepStrictEqual(yield* focused(), ["menuitemcheckbox", "format_boldBold"])
      // A focused selected icon-only item is round (md.comp.menus.horizontal.icon-only.menu-item.selected.shape).
      const ring = yield* g.style(`[data-demo="format-menu"] .md-menu-item:focus-visible > .md-menu-item__container`, [
        "border-top-left-radius"
      ])
      assert.isAtLeast(px(ring["border-top-left-radius"]), 26)
      yield* Effect.promise(async () => {
        await g.page.keyboard.press("Escape")
        await g.page.locator(`[data-demo="format-menu"]`).first().waitFor({ state: "hidden" })
      })
    })
  )

  // md.comp.menus.horizontal.icon-only.menu-item: a selected item is round, a focused one
  // has medium corners. The spring between them overshoots, so a full corner written as
  // 9999px would overshoot through zero and flash a square; half the 52dp item never does.
  it.effect("a horizontal item deselected springs from round to medium corners without squaring", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      const bold = `[data-demo="format-menu"] .md-menu-item:focus-visible > .md-menu-item__container`
      yield* Effect.promise(async () => {
        await g.page.locator(`[data-demo="format-trigger"]`).scrollIntoViewIfNeeded()
        await g.page.locator(`[data-demo="format-trigger"]`).focus()
        await g.page.keyboard.press("ArrowDown")
        await g.page.locator(`[data-demo="format-menu"][data-open]`).first().waitFor()
        await settleMotion(g.page)
      })
      const radius = () =>
        g.style(bold, ["border-top-left-radius"]).pipe(Effect.map((style) => px(style["border-top-left-radius"])))
      assert.strictEqual(yield* radius(), 26, "Bold, selected: round, half the 52dp item")
      yield* Effect.promise(() => g.page.keyboard.press("Space"))
      const radii: Array<number> = []
      for (let time = 0; time <= 600; time += 10) {
        yield* g.seek(`[data-demo="format-menu"]`, time)
        radii.push(yield* radius())
      }
      yield* g.finish(`[data-demo="format-menu"]`)
      assert.strictEqual(yield* radius(), 12, "focused: medium corners")
      assert.isAtLeast(Math.min(...radii), 8, `never near square: ${radii.join(", ")}`)
      yield* Effect.promise(async () => {
        await g.page.keyboard.press("Escape")
        await g.page.locator(`[data-demo="format-menu"]`).first().waitFor({ state: "hidden" })
      })
    })
  )

  // https://m3.material.io/components/menus/guidelines (Scrolling): "menus show a persistent
  // scrollbar". Its measurements are Compose Material 3's NonInteractiveScrollbarDefaults:
  // 4dp thick, outline at 70%, 24dp to 90% of the track.
  it.effect("a scrolling menu keeps a 4dp outline thumb at its end, with no pointer over it", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      const demo = `[data-demo="menu-scrolling-standard"]`
      yield* Effect.promise(async () => {
        await g.page.locator(demo).scrollIntoViewIfNeeded()
        await g.page.mouse.move(0, 0)
      })
      yield* g.settle()
      yield* g.frames(4)
      const thumb = () =>
        Effect.promise(() =>
          g.page.locator(demo).evaluate((node) => {
            const style = getComputedStyle(node)
            const read = (name: string) => Number.parseFloat(style.getPropertyValue(name))
            return {
              axis: node.getAttribute("data-scrollbar"),
              native: style.getPropertyValue("scrollbar-width"),
              image: style.backgroundImage,
              x: read("--_thumb-x"),
              y: read("--_thumb-y"),
              end: read("--_thumb-end-y") + 4,
              body: read("--_thumb-body-width"),
              width: node.clientWidth,
              height: node.clientHeight,
              content: node.scrollHeight
            }
          })
        )
      const top = yield* thumb()
      assert.strictEqual(top.axis, "y", "drawn while nothing hovers or scrolls")
      assert.strictEqual(top.native, "none", "the platform's own is hidden where this one is drawn")
      assert.strictEqual(thumbColor(top.image), "#79747eb3", "outline at 70%")
      assert.strictEqual(top.body, 4, "4dp thick")
      assert.strictEqual(top.x, top.width - 4, "at the end edge")
      assert.strictEqual(top.y, 16, "clear of the 16dp corner")
      const track = top.height - 32
      assert.closeTo(top.end - top.y, Math.max(24, (track * top.height) / top.content), 0.02, "length")
      yield* Effect.promise(() =>
        g.page.locator(demo).evaluate((node) => {
          node.scrollTop = node.scrollHeight
        })
      )
      yield* g.frames(2)
      const bottom = yield* thumb()
      assert.closeTo(bottom.end, bottom.height - 16, 0.02, "follows the scroll to the end")
      assert.strictEqual(bottom.axis, "y")
      const vibrant = yield* g.style(`[data-demo="menu-scrolling-vibrant"]`, ["background-image"])
      assert.strictEqual(thumbColor(vibrant["background-image"]), "#79747eb3", "outline on vibrant too")
    })
  )

  it.effect("a scrolling horizontal menu keeps its thumb at the bottom, clear of its round ends", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      const read = yield* Effect.promise(() =>
        g.page.locator(`[data-demo="menu-scrolling-horizontal"]`).evaluate((node) => {
          const style = getComputedStyle(node)
          return {
            axis: node.getAttribute("data-scrollbar"),
            x: Number.parseFloat(style.getPropertyValue("--_thumb-x")),
            y: Number.parseFloat(style.getPropertyValue("--_thumb-y")),
            height: node.clientHeight
          }
        })
      )
      assert.deepStrictEqual([read.axis, read.x, read.y], ["x", 24, read.height - 4])
    })
  )

  it.effect("an anchored menu that scrolls keeps its thumb as the keys scroll it", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      yield* Effect.promise(async () => {
        await g.page.locator(`[data-demo="font-trigger"]`).scrollIntoViewIfNeeded()
        await g.page.locator(`[data-demo="font-trigger"]`).focus()
        await g.page.keyboard.press("ArrowDown")
        await g.page.locator(`[data-demo="font-menu"][data-open]`).first().waitFor()
        await g.page.mouse.move(0, 0)
        await g.page.keyboard.press("End")
      })
      yield* g.settle()
      yield* g.frames(2)
      const read = yield* Effect.promise(() =>
        g.page.locator(`[data-demo="font-menu"]`).evaluate((node) => {
          const style = getComputedStyle(node)
          const track = node.clientHeight - 32
          const length = Math.max(24, (track * node.clientHeight) / node.scrollHeight)
          const fraction = node.scrollTop / (node.scrollHeight - node.clientHeight)
          return {
            axis: node.getAttribute("data-scrollbar"),
            y: Number.parseFloat(style.getPropertyValue("--_thumb-y")),
            expected: 16 + fraction * (track - length),
            scrolled: fraction > 0.9
          }
        })
      )
      assert.strictEqual(read.axis, "y")
      assert.isTrue(read.scrolled, "End scrolled the menu natively to its last item")
      assert.closeTo(read.y, read.expected, 0.02, "the thumb follows")
      yield* Effect.promise(async () => {
        await g.page.keyboard.press("Escape")
        await g.page.locator(`[data-demo="font-menu"]`).first().waitFor({ state: "hidden" })
      })
    })
  )

  it.effect("in forced colours the system's scrollbar shows instead", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("menus")
      yield* Effect.promise(() => g.page.emulateMedia({ forcedColors: "active" }))
      yield* g.frames(2)
      const width = yield* Effect.promise(() =>
        g.page
          .locator(`[data-demo="menu-scrolling-standard"]`)
          .first()
          .evaluate((el) => {
            const probe = document.createElement("div")
            probe.style.scrollbarWidth = "thin"
            document.body.append(probe)
            const observable = getComputedStyle(probe).scrollbarWidth === "thin"
            probe.remove()
            if (observable) return getComputedStyle(el).scrollbarWidth
            // Playwright's Firefox computes scrollbar-width: none for every
            // element, whatever the page says; read the cascade instead: the
            // last rule in effect that matches and sets it (the menu's rules
            // that do are of equal specificity).
            let value = ""
            const walk = (rules: CSSRuleList) => {
              for (const rule of rules) {
                if (rule instanceof CSSMediaRule) {
                  if (matchMedia(rule.conditionText).matches) walk(rule.cssRules)
                } else if (rule instanceof CSSStyleRule) {
                  const set = rule.style.getPropertyValue("scrollbar-width")
                  if (set !== "" && el.matches(rule.selectorText)) value = set
                }
              }
            }
            for (const sheet of document.styleSheets) walk(sheet.cssRules)
            return value
          })
      ).pipe(Effect.ensuring(Effect.promise(() => g.page.emulateMedia({ forcedColors: "none" }))))
      assert.strictEqual(width, "auto")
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
