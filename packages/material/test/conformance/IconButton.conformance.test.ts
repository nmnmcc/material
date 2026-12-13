// Icon button sizes, widths, shapes and colors against
// https://m3.material.io/components/icon-buttons/specs
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

// Height, narrow/default/wide widths, icon, square and pressed radius, outline width.
const sizes = {
  extraSmall: { height: 32, widths: [28, 32, 40], icon: 20, square: 12, pressed: 8, outline: 1 },
  small: { height: 40, widths: [32, 40, 52], icon: 24, square: 12, pressed: 8, outline: 1 },
  medium: { height: 56, widths: [48, 56, 72], icon: 24, square: 16, pressed: 12, outline: 1 },
  large: { height: 96, widths: [64, 96, 128], icon: 32, square: 28, pressed: 16, outline: 2 },
  extraLarge: { height: 136, widths: [104, 136, 184], icon: 40, square: 28, pressed: 16, outline: 3 }
} as const
const widths = ["narrow", "default", "wide"] as const

// Container and icon colors in the light baseline: plain, toggle unselected, toggle selected.
const colors = {
  filled: { container: "#6750a4", content: "#ffffff" },
  tonal: { container: "#e8def8", content: "#4a4458" },
  outlined: { container: "#00000000", content: "#49454f" },
  standard: { container: "#00000000", content: "#49454f" }
} as const
const toggles = {
  filled: { off: ["#f3edf7", "#49454f"], on: ["#6750a4", "#ffffff"] },
  tonal: { off: ["#e8def8", "#4a4458"], on: ["#625b71", "#ffffff"] },
  outlined: { off: ["#00000000", "#49454f"], on: ["#322f35", "#f5eff7"] },
  standard: { off: ["#00000000", "#49454f"], on: ["#00000000", "#6750a4"] }
} as const

layer(Gallery.layer)("IconButton conformance", (it) => {
  it.effect("sizes, widths and shapes match the spec", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("icon-buttons")
      for (const [size, spec] of Object.entries(sizes)) {
        for (const [i, width] of widths.entries()) {
          const round = `[data-demo="filled-${size}-${width}-round"]`
          const box = yield* g.box(round)
          assert.strictEqual(box.height, spec.height, `${size} height`)
          assert.strictEqual(box.width, spec.widths[i], `${size} ${width} width`)
          const r = yield* g.style(round, ["border-top-left-radius"])
          assert.strictEqual(px(r["border-top-left-radius"]), spec.height / 2, `${size} ${width} round radius`)
          const sq = yield* g.style(`[data-demo="filled-${size}-${width}-square"]`, ["border-top-left-radius"])
          assert.strictEqual(px(sq["border-top-left-radius"]), spec.square, `${size} ${width} square radius`)
        }
        const icon = yield* g.box(`[data-demo="filled-${size}-default-round"] .md-icon`)
        assert.strictEqual(icon.width, spec.icon, `${size} icon`)
        const outline = yield* g.style(`[data-demo="outlined-${size}-default-round"]`, [
          "border-top-width",
          "border-top-color"
        ])
        assert.strictEqual(px(outline["border-top-width"]), spec.outline, `${size} outline width`)
        assert.strictEqual(hex(outline["border-top-color"]), "#cac4d0", `${size} outline color`)
      }
    })
  )

  it.effect("small sizes keep a 48dp touch target", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("icon-buttons")
      for (const size of ["extraSmall", "small"]) {
        const target = yield* g.box(`[data-demo="filled-${size}-narrow-round"] .md-touch-target`)
        assert.isAtLeast(target.width, 48, `${size} target width`)
        assert.isAtLeast(target.height, 48, `${size} target height`)
      }
    })
  )

  it.effect("pressed buttons morph to the pressed corner", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("icon-buttons")
      for (const [size, spec] of Object.entries(sizes)) {
        for (const shape of ["round", "square"]) {
          const selector = `[data-demo="tonal-${size}-default-${shape}"]`
          yield* Effect.promise(() => g.page.locator(selector).scrollIntoViewIfNeeded())
          const box = yield* g.box(selector)
          yield* Effect.promise(() => g.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2))
          yield* Effect.promise(() => g.page.mouse.down())
          const r = yield* g.style(selector, ["border-top-left-radius"])
          yield* Effect.promise(() => g.page.mouse.up())
          assert.strictEqual(px(r["border-top-left-radius"]), spec.pressed, `${size} ${shape} pressed radius`)
        }
      }
    })
  )

  it.effect("colors match the light baseline", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("icon-buttons")
      for (const [color, spec] of Object.entries(colors)) {
        const s = yield* g.style(`[data-demo="${color}-small-default-round"]`, ["background-color", "color"])
        assert.strictEqual(hex(s["background-color"]), spec.container, `${color} container`)
        assert.strictEqual(hex(s.color), spec.content, `${color} icon`)
      }
    })
  )

  it.effect("toggles change color and swap shape when selected", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("icon-buttons")
      for (const [color, spec] of Object.entries(toggles)) {
        const off = yield* g.style(`[data-demo="toggle-${color}-small-round"]`, [
          "background-color",
          "color",
          "border-top-left-radius"
        ])
        assert.deepStrictEqual([hex(off["background-color"]), hex(off.color)], [...spec.off], `${color} unselected`)
        assert.strictEqual(px(off["border-top-left-radius"]), 20, `${color} unselected round radius`)
        const on = yield* g.style(`[data-demo="toggle-${color}-selected"]`, [
          "background-color",
          "color",
          "border-top-left-radius"
        ])
        assert.deepStrictEqual([hex(on["background-color"]), hex(on.color)], [...spec.on], `${color} selected`)
        assert.strictEqual(px(on["border-top-left-radius"]), 12, `${color} selected round becomes square`)
        const icon = yield* g.style(`[data-demo="toggle-${color}-selected"] .md-icon`, ["font-variation-settings"])
        assert.match(icon["font-variation-settings"], /"FILL" 1/, `${color} selected icon fills`)
      }
      const square = `[data-demo="toggle-tonal-small-square"]`
      yield* Effect.promise(() => g.page.locator(square).click())
      yield* Effect.promise(() => g.page.mouse.move(0, 0))
      yield* Effect.promise(() => g.page.locator(`${square}[aria-pressed="true"]`).waitFor())
      const squareOn = (yield* g.style(square, ["border-top-left-radius"]))["border-top-left-radius"]
      assert.strictEqual(px(squareOn), 20, "selected square becomes round")
    })
  )

  it.effect("disabled buttons use on-surface at 10% and 38%", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("icon-buttons")
      for (const color of ["filled", "tonal"]) {
        const s = yield* g.style(`[data-demo="${color}-disabled"]`, ["background-color", "color"])
        assert.strictEqual(hex(s["background-color"]), "#1d1b201a", `${color} disabled container`)
        assert.strictEqual(hex(s.color), "#1d1b2061", `${color} disabled icon`)
      }
      const outlined = yield* g.style(`[data-demo="outlined-disabled"]`, ["background-color", "border-top-color"])
      assert.strictEqual(hex(outlined["background-color"]), "#00000000")
      assert.strictEqual(hex(outlined["border-top-color"]), "#cac4d0")
      for (const color of ["filled", "tonal", "outlined"]) {
        const s = yield* g.style(`[data-demo="toggle-${color}-selected-disabled"]`, ["background-color", "color"])
        assert.strictEqual(hex(s["background-color"]), "#1d1b201a", `${color} selected disabled container`)
        assert.strictEqual(hex(s.color), "#1d1b2061", `${color} selected disabled icon`)
      }
      const standard = yield* g.style(`[data-demo="toggle-standard-selected-disabled"]`, ["background-color", "color"])
      assert.strictEqual(hex(standard["background-color"]), "#00000000")
      assert.strictEqual(hex(standard.color), "#1d1b2061")
    })
  )
})
