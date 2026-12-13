// Text fields: sizes, colors and states against
// https://m3.material.io/components/text-fields/specs and the
// md.comp.filled-text-field and md.comp.outlined-text-field tokens.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

// Colors change with the effects springs, which reduced motion keeps: let
// them settle before reading a color that just changed.
const settle = Effect.flatMap(Gallery, (g) => Effect.promise(() => g.page.waitForTimeout(400)))

const field = (id: string) => `[data-demo="${id}"] .md-text-field`
const container = (id: string) => `${field(id)} .md-text-field__container`

// Light baseline roles.
const light = {
  surfaceContainerHighest: "#e6e0e9",
  onSurface: "#1d1b20",
  onSurfaceVariant: "#49454f",
  outline: "#79747e",
  primary: "#6750a4",
  error: "#b3261e"
} as const

layer(Gallery.layer)("TextField conformance", (it) => {
  it.effect("filled: 56dp container, extra-small top corners, 1dp indicator", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("text-fields")
      const box = yield* g.box(container("filled-enabled"))
      assert.strictEqual(box.height, 56)
      assert.strictEqual(box.width, 210)
      const s = yield* g.style(container("filled-enabled"), [
        "background-color",
        "border-top-left-radius",
        "border-bottom-left-radius",
        "padding-left",
        "padding-right"
      ])
      assert.strictEqual(hex(s["background-color"]), light.surfaceContainerHighest)
      assert.strictEqual(px(s["border-top-left-radius"]), 4)
      assert.strictEqual(px(s["border-bottom-left-radius"]), 0)
      assert.strictEqual(px(s["padding-left"]), 16)
      assert.strictEqual(px(s["padding-right"]), 16)
      const indicator = yield* g.style(`${field("filled-enabled")} .md-text-field__active-indicator`, [
        "height",
        "background-color"
      ])
      assert.strictEqual(px(indicator.height), 1)
      assert.strictEqual(hex(indicator["background-color"]), light.onSurfaceVariant)
    })
  )

  it.effect("filled: resting label body large, floated label body small at 8dp, input at 24dp", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("text-fields")
      const resting = yield* g.style(`${field("filled-enabled")} .md-text-field__label-text`, [
        "font-size",
        "line-height",
        "color"
      ])
      assert.strictEqual(px(resting["font-size"]), 16)
      assert.strictEqual(px(resting["line-height"]), 24)
      assert.strictEqual(hex(resting.color), light.onSurfaceVariant)
      const root = yield* g.box(container("filled-populated"))
      const floated = yield* g.box(`${field("filled-populated")} .md-text-field__floating-label`)
      const floatedStyle = yield* g.style(`${field("filled-populated")} .md-text-field__floating-label`, [
        "font-size",
        "line-height"
      ])
      assert.strictEqual(floated.y - root.y, 8)
      assert.strictEqual(px(floatedStyle["font-size"]), 12)
      assert.strictEqual(px(floatedStyle["line-height"]), 16)
      const input = yield* g.box(`${field("filled-populated")} .md-text-field__input`)
      assert.strictEqual(input.y - root.y, 24)
      assert.strictEqual(input.height, 24)
      assert.strictEqual(input.x - root.x, 16)
    })
  )

  it.effect("outlined: 1dp outline, 4dp corners, label on the top edge in a notch", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("text-fields")
      const box = yield* g.box(container("outlined-enabled"))
      assert.strictEqual(box.height, 56)
      const start = yield* g.style(`${field("outlined-enabled")} .md-text-field__outline-start`, [
        "border-top-width",
        "border-top-color",
        "border-top-left-radius"
      ])
      assert.strictEqual(px(start["border-top-width"]), 1)
      assert.strictEqual(hex(start["border-top-color"]), light.outline)
      assert.strictEqual(px(start["border-top-left-radius"]), 4)
      const bg = yield* g.style(container("outlined-enabled"), ["background-color"])
      assert.strictEqual(hex(bg["background-color"]), "#00000000")
      const root = yield* g.box(container("outlined-populated"))
      const label = yield* g.box(`${field("outlined-populated")} .md-text-field__floating-label`)
      // Centered on the top edge: 16dp line from -8 to 8, text at 16dp.
      assert.strictEqual(label.y - root.y, -8)
      assert.strictEqual(label.x - root.x, 16)
      const notch = yield* g.style(`${field("outlined-populated")} .md-text-field__outline-notch`, [
        "padding-left",
        "padding-right"
      ])
      assert.strictEqual(px(notch["padding-left"]), 4)
      assert.strictEqual(px(notch["padding-right"]), 4)
    })
  )

  it.effect("icons: 48dp slots, text 52dp from the edge", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("text-fields")
      for (const style of ["filled", "outlined"]) {
        const root = yield* g.box(container(`${style}-both`))
        const leading = yield* g.box(`${field(`${style}-both`)} .md-text-field__leading`)
        const trailing = yield* g.box(`${field(`${style}-both`)} .md-text-field__trailing`)
        const label = yield* g.box(`${field(`${style}-both`)} .md-text-field__label-text`)
        assert.strictEqual(leading.x - root.x, 0, `${style} leading x`)
        assert.strictEqual(leading.width, 48, `${style} leading slot`)
        assert.strictEqual(root.x + root.width - (trailing.x + trailing.width), 0, `${style} trailing x`)
        assert.strictEqual(trailing.width, 48, `${style} trailing slot`)
        assert.strictEqual(label.x - root.x, 52, `${style} text x`)
        const icon = yield* g.style(`${field(`${style}-both`)} .md-text-field__leading .md-icon`, [
          "color",
          "font-size"
        ])
        assert.strictEqual(hex(icon.color), light.onSurfaceVariant, `${style} icon color`)
        assert.strictEqual(px(icon["font-size"]), 24, `${style} icon size`)
      }
    })
  )

  it.effect("supporting text and counter: body small, 4dp below, 16dp in", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("text-fields")
      const root = yield* g.box(container("filled-counter"))
      const supporting = yield* g.box(`${field("filled-counter")} .md-text-field__supporting-text`)
      const s = yield* g.style(`${field("filled-counter")} .md-text-field__supporting`, [
        "font-size",
        "line-height",
        "color",
        "padding-top"
      ])
      assert.strictEqual(px(s["font-size"]), 12)
      assert.strictEqual(px(s["line-height"]), 16)
      assert.strictEqual(hex(s.color), light.onSurfaceVariant)
      assert.strictEqual(supporting.y - (root.y + root.height), 4)
      assert.strictEqual(supporting.x - root.x, 16)
      const counter = yield* g.box(`${field("filled-counter")} .md-text-field__counter`)
      assert.strictEqual(root.x + root.width - (counter.x + counter.width), 16)
    })
  )

  it.effect("error: error indicator, label, icon and supporting text", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("text-fields")
      const indicator = yield* g.style(`${field("filled-error")} .md-text-field__active-indicator`, [
        "background-color"
      ])
      assert.strictEqual(hex(indicator["background-color"]), light.error)
      const label = yield* g.style(`${field("filled-error")} .md-text-field__floating-label`, ["color"])
      assert.strictEqual(hex(label.color), light.error)
      const icon = yield* g.style(`${field("filled-error")} .md-text-field__error-icon`, ["color"])
      assert.strictEqual(hex(icon.color), light.error)
      const supporting = yield* g.style(`${field("filled-error")} .md-text-field__supporting-text`, ["color"])
      assert.strictEqual(hex(supporting.color), light.error)
      const outline = yield* g.style(`${field("outlined-error")} .md-text-field__outline-start`, ["border-top-color"])
      assert.strictEqual(hex(outline["border-top-color"]), light.error)
    })
  )

  it.effect("disabled: on-surface 4% container, 38% content and indicator, 12% outline", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("text-fields")
      const filled = yield* g.style(container("filled-disabled"), ["background-color"])
      assert.strictEqual(hex(filled["background-color"]), "#1d1b200a")
      const indicator = yield* g.style(`${field("filled-disabled")} .md-text-field__active-indicator`, [
        "background-color"
      ])
      assert.strictEqual(hex(indicator["background-color"]), "#1d1b2061")
      const outline = yield* g.style(`${field("outlined-disabled")} .md-text-field__outline-start`, [
        "border-top-color"
      ])
      assert.strictEqual(hex(outline["border-top-color"]), "#1d1b201f")
    })
  )

  it.effect("focus: 3dp primary indicator and outline, primary label, primary caret", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("text-fields")
      yield* Effect.promise(() => g.page.locator(`${field("filled-populated")} input`).focus())
      yield* settle
      const indicator = yield* g.style(`${field("filled-populated")} .md-text-field__active-indicator`, [
        "height",
        "background-color"
      ])
      assert.strictEqual(px(indicator.height), 3)
      assert.strictEqual(hex(indicator["background-color"]), light.primary)
      const label = yield* g.style(`${field("filled-populated")} .md-text-field__floating-label`, ["color"])
      assert.strictEqual(hex(label.color), light.primary)
      const caret = yield* g.style(`${field("filled-populated")} input`, ["caret-color"])
      assert.strictEqual(hex(caret["caret-color"]), light.primary)

      yield* Effect.promise(() => g.page.locator(`${field("outlined-enabled")} input`).focus())
      yield* settle
      const outline = yield* g.style(`${field("outlined-enabled")} .md-text-field__outline-start`, [
        "border-top-width",
        "border-top-color"
      ])
      assert.strictEqual(px(outline["border-top-width"]), 3)
      assert.strictEqual(hex(outline["border-top-color"]), light.primary)
      // The empty field's label floats when focused.
      const floated = yield* g.style(`${field("outlined-enabled")} .md-text-field__floating-label`, ["opacity"])
      assert.strictEqual(floated.opacity, "1")
    })
  )

  it.effect("date and time: one trailing icon, the browser's picker button under it", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("text-fields")
      for (const id of ["filled-type-date", "outlined-type-time"]) {
        const icons = yield* Effect.promise(() => g.page.locator(`${field(id)} .md-icon`).count())
        assert.strictEqual(icons, 1, `${id} icons`)
        const root = yield* g.box(container(id))
        const trailing = yield* g.box(`${field(id)} .md-text-field__trailing`)
        assert.strictEqual(root.x + root.width - (trailing.x + trailing.width), 0, `${id} trailing slot`)
        // The input reaches under the slot, so the picker button there takes the pointer.
        const input = yield* g.box(`${field(id)} input`)
        assert.strictEqual(input.x + input.width, trailing.x + trailing.width, `${id} input end`)
        yield* Effect.promise(() => g.page.locator(field(id)).scrollIntoViewIfNeeded())
        const hit = yield* Effect.promise(() =>
          g.page.locator(`${field(id)} .md-text-field__trailing`).evaluate((slot) => {
            const r = slot.getBoundingClientRect()
            return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.tagName
          })
        )
        assert.strictEqual(hit, "INPUT", `${id} picker button under the icon`)
        const icon = yield* g.style(`${field(id)} .md-text-field__picker-icon`, ["color"])
        assert.strictEqual(hex(icon.color), light.onSurfaceVariant, `${id} icon color`)
      }
    })
  )

  it.effect("dark: container and roles follow the dark scheme", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("text-fields", { colorScheme: "dark" })
      yield* settle
      const s = yield* g.style(container("filled-enabled"), ["background-color"])
      assert.strictEqual(hex(s["background-color"]), "#36343b")
      const indicator = yield* g.style(`${field("filled-error")} .md-text-field__active-indicator`, [
        "background-color"
      ])
      assert.strictEqual(hex(indicator["background-color"]), "#f2b8b5")
    })
  )
})
