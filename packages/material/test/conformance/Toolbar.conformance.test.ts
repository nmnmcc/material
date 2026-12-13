// Toolbar sizes, spacing, colors and states against md.comp.toolbar.* tokens.
// https://m3.material.io/components/toolbars/specs
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const bar = (demo: string) => `[data-demo="${demo}"] .md-toolbar`

layer(Gallery.layer)("Toolbar conformance", (it) => {
  it.effect("floating toolbars: 64dp, 8dp padding, 4dp gap, full corners, level 3", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("toolbars")
      for (const [color, container] of [
        ["standard", "#f3edf7"],
        ["vibrant", "#eaddff"]
      ] as const) {
        const selector = bar(`floating-${color}`)
        const box = yield* g.box(selector)
        assert.strictEqual(box.height, 64, `${color} height`)
        // 8 + 4 x (48dp slots) + 3 x 4dp gaps + 8
        assert.strictEqual(box.width, 8 + 4 * 48 + 3 * 4 + 8, `${color} width`)
        const s = yield* g.style(selector, [
          "padding-left",
          "padding-top",
          "column-gap",
          "border-top-left-radius",
          "background-color",
          "box-shadow"
        ])
        assert.strictEqual(px(s["padding-left"]), 8)
        assert.strictEqual(px(s["padding-top"]), 8)
        assert.strictEqual(px(s["column-gap"]), 4)
        assert.isAtLeast(px(s["border-top-left-radius"]), 32)
        assert.strictEqual(hex(s["background-color"]), container, `${color} container`)
        assert.notStrictEqual(s["box-shadow"], "none")
        const vertical = yield* g.box(bar(`floating-${color}-vertical`))
        assert.strictEqual(Math.round(vertical.width), 64, `${color} vertical width`)
      }
    })
  )

  it.effect("icon buttons: 40dp containers in 48dp slots, 24dp icons, toggle colors", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("toolbars")
      const standard = bar("floating-standard")
      const button = yield* g.box(`${standard} .md-toolbar-button`)
      assert.strictEqual(button.width, 40)
      assert.strictEqual(button.height, 40)
      const icon = yield* g.box(`${standard} .md-toolbar-button .md-icon`)
      assert.strictEqual(icon.width, 24)
      // Bold is selected, Italic is not.
      const selected = yield* g.style(`${standard} .md-toolbar-button[aria-pressed="true"]`, [
        "background-color",
        "color",
        "border-top-left-radius"
      ])
      assert.strictEqual(hex(selected["background-color"]), "#e8def8")
      assert.strictEqual(hex(selected.color), "#4a4458")
      // Full is the literal half height: 9999px would overshoot to a square
      // under the spring when it morphs to the pressed 8dp.
      assert.strictEqual(selected["border-top-left-radius"], "20px")
      const unselected = yield* g.style(`${standard} .md-toolbar-button[aria-pressed="false"]`, [
        "background-color",
        "color"
      ])
      assert.strictEqual(hex(unselected["background-color"]), "#00000000")
      assert.strictEqual(hex(unselected.color), "#49454f")
      const vibrant = bar("floating-vibrant")
      const vSelected = yield* g.style(`${vibrant} .md-toolbar-button[aria-pressed="true"]`, [
        "background-color",
        "color"
      ])
      assert.strictEqual(hex(vSelected["background-color"]), "#f3edf7")
      assert.strictEqual(hex(vSelected.color), "#1d1b20")
      const vUnselected = yield* g.style(`${vibrant} .md-toolbar-button[aria-pressed="false"]`, ["color"])
      assert.strictEqual(hex(vUnselected.color), "#4f378b")
    })
  )

  it.effect("toggle buttons: 40dp pills, 16dp padding, 8dp gap, label large", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("toolbars")
      const selector = `${bar("floating-standard-buttons")} .md-toolbar-toggle-button`
      const box = yield* g.box(selector)
      assert.strictEqual(box.height, 40)
      const s = yield* g.style(`${selector}[aria-pressed="false"]`, [
        "padding-left",
        "column-gap",
        "font-size",
        "line-height",
        "background-color",
        "color"
      ])
      assert.strictEqual(px(s["padding-left"]), 16)
      assert.strictEqual(px(s["column-gap"]), 8)
      assert.strictEqual(px(s["font-size"]), 14)
      assert.strictEqual(px(s["line-height"]), 20)
      assert.strictEqual(hex(s["background-color"]), "#f3edf7")
      assert.strictEqual(hex(s.color), "#49454f")
      const on = yield* g.style(`${selector}[aria-pressed="true"]`, ["background-color", "color"])
      assert.strictEqual(hex(on["background-color"]), "#e8def8")
      assert.strictEqual(hex(on.color), "#4a4458")
      const icon = yield* g.box(`${selector} .md-icon`)
      assert.strictEqual(icon.width, 20)
      const radius = yield* g.style(selector, ["border-top-left-radius"])
      assert.strictEqual(radius["border-top-left-radius"], "20px")
    })
  )

  it.effect("disabled items: on-surface at 38%", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("toolbars")
      const s = yield* g.style(`${bar("floating-standard-disabled")} .md-toolbar-button[aria-disabled="true"]`, [
        "color"
      ])
      assert.strictEqual(hex(s.color), "#1d1b2061")
    })
  )

  it.effect("FAB pairing: 56dp FAB in the toolbar's scheme, 8dp away", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("toolbars")
      const fab = yield* g.box(`[data-demo="fab-standard"] .md-toolbar-fab`)
      assert.strictEqual(fab.width, 56)
      assert.strictEqual(fab.height, 56)
      const s = yield* g.style(`[data-demo="fab-standard"] .md-toolbar-fab`, [
        "border-top-left-radius",
        "background-color",
        "color",
        "box-shadow"
      ])
      assert.strictEqual(px(s["border-top-left-radius"]), 16)
      assert.strictEqual(hex(s["background-color"]), "#e8def8")
      assert.strictEqual(hex(s.color), "#4a4458")
      assert.notStrictEqual(s["box-shadow"], "none")
      const vibrant = yield* g.style(`[data-demo="fab-vibrant"] .md-toolbar-fab`, ["background-color", "color"])
      assert.strictEqual(hex(vibrant["background-color"]), "#ffd8e4")
      assert.strictEqual(hex(vibrant.color), "#633b48")
      // md.comp.toolbar.floating.fab.medium: 80dp, corner large-increased (20dp), 28dp icon.
      const medium = yield* g.box(`[data-demo="fab-medium"] .md-toolbar-fab`)
      assert.strictEqual(medium.width, 80)
      assert.strictEqual(medium.height, 80)
      const mediumStyle = yield* g.style(`[data-demo="fab-medium"] .md-toolbar-fab`, ["border-top-left-radius"])
      assert.strictEqual(px(mediumStyle["border-top-left-radius"]), 20)
      const mediumIcon = yield* g.box(`[data-demo="fab-medium"] .md-toolbar-fab .md-icon`)
      assert.strictEqual(mediumIcon.width, 28)
      const toolbar = yield* g.box(`[data-demo="fab-standard"] .md-toolbar`)
      assert.strictEqual(fab.x - (toolbar.x + toolbar.width), 8)
      const collapsed = yield* g.box(`[data-demo="fab-collapsed"] .md-toolbar-frame__collapsible`)
      assert.strictEqual(collapsed.width, 0)
      // The toolbar clips its own items in both states (they never spill
      // past the FAB mid-way), and the track never clips the toolbar's shadow.
      for (const demo of ["fab-standard", "fab-collapsed"]) {
        const t = yield* g.style(`[data-demo="${demo}"] .md-toolbar`, ["overflow-x", "padding-left"])
        assert.strictEqual(t["overflow-x"], "clip", demo)
        const track = yield* g.style(`[data-demo="${demo}"] .md-toolbar-frame__collapsible`, ["overflow-x"])
        assert.strictEqual(track["overflow-x"], "visible", demo)
      }
      const shut = yield* g.style(`[data-demo="fab-collapsed"] .md-toolbar`, ["padding-left"])
      assert.strictEqual(px(shut["padding-left"]), 0)
    })
  )

  it.effect("docked toolbars: 64dp, 16dp padding, items centred 32dp apart, no corners or shadow", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("toolbars")
      for (const [color, container] of [
        ["standard", "#f3edf7"],
        ["vibrant", "#eaddff"]
      ] as const) {
        const selector = bar(`docked-${color}`)
        const box = yield* g.box(selector)
        assert.strictEqual(box.height, 64)
        assert.strictEqual(box.width, 412)
        const s = yield* g.style(selector, ["padding-left", "border-top-left-radius", "box-shadow", "background-color"])
        assert.strictEqual(px(s["padding-left"]), 16)
        assert.strictEqual(px(s["border-top-left-radius"]), 0)
        assert.strictEqual(s["box-shadow"], "none")
        assert.strictEqual(hex(s["background-color"]), container)
        const slots = yield* Effect.promise(() =>
          g.page.locator(`${selector} .md-toolbar-button`).evaluateAll((els) =>
            els.map((el) => {
              const r = el.getBoundingClientRect()
              return r.x - 4
            })
          )
        )
        // md.comp.toolbar.docked.container.max-spacing: 48dp slots 32dp apart.
        assert.deepStrictEqual(
          slots.slice(1).map((x, i) => Math.round(x - slots[i]!)),
          [80, 80, 80]
        )
        // Centred: equal room on both sides.
        const left = slots[0]! - box.x
        const right = box.x + box.width - (slots[3]! + 48)
        assert.strictEqual(Math.round(left), Math.round(right))
      }
    })
  )

  it.effect("emphasis: filled and tonal icon buttons; narrow and wide widths", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("toolbars")
      const root = bar("emphasis-standard")
      const filled = yield* g.style(`${root} .md-toolbar-button--filled:not([aria-disabled="true"])`, [
        "background-color",
        "color"
      ])
      assert.strictEqual(hex(filled["background-color"]), "#6750a4")
      assert.strictEqual(hex(filled.color), "#ffffff")
      const tonal = yield* g.style(`${root} .md-toolbar-button--tonal`, ["background-color", "color"])
      assert.strictEqual(hex(tonal["background-color"]), "#e8def8")
      assert.strictEqual(hex(tonal.color), "#4a4458")
      assert.strictEqual((yield* g.box(`${root} .md-toolbar-button--narrow`)).width, 32)
      assert.strictEqual((yield* g.box(`${root} .md-toolbar-button--wide`)).width, 52)
      const off = yield* g.style(`${root} .md-toolbar-button--filled[aria-disabled="true"]`, ["background-color"])
      assert.strictEqual(hex(off["background-color"]), "#1d1b201a")
      const flat = yield* g.style(bar("flat-standard"), ["box-shadow"])
      assert.strictEqual(flat["box-shadow"], "none")
    })
  )

  it.effect("hidden toolbars slide out of their window", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("toolbars")
      yield* Effect.promise(() => g.page.locator('[data-demo="hidden-toggle"] .md-checkbox').click())
      yield* Effect.promise(() => g.page.waitForTimeout(400))
      for (const demo of ["docked", "floating"]) {
        const stage = yield* g.box(`[data-demo="${demo}-hidden-stage"]`)
        const toolbar = yield* g.box(`[data-demo="${demo}-hidden"] .md-toolbar`)
        assert.isAtLeast(toolbar.y, stage.y + stage.height, demo)
      }
    })
  )
})
