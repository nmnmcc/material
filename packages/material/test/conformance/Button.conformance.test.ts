// Button sizes, shapes, colors and states against
// https://m3.material.io/components/buttons/specs
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

// Height, horizontal padding, gap, icon size, round and square radius, label size and line height.
const sizes = {
  extraSmall: { height: 32, padding: 12, gap: 4, icon: 20, round: 16, square: 12, font: 14, line: 20 },
  small: { height: 40, padding: 16, gap: 8, icon: 20, round: 20, square: 12, font: 14, line: 20 },
  medium: { height: 56, padding: 24, gap: 8, icon: 24, round: 28, square: 16, font: 16, line: 24 },
  large: { height: 96, padding: 48, gap: 12, icon: 32, round: 48, square: 28, font: 24, line: 32 },
  extraLarge: { height: 136, padding: 64, gap: 16, icon: 40, round: 68, square: 28, font: 32, line: 40 }
} as const

// Container and label colors in the light baseline.
const colors = {
  filled: { container: "#6750a4", content: "#ffffff" },
  tonal: { container: "#e8def8", content: "#4a4458" },
  elevated: { container: "#f7f2fa", content: "#6750a4" },
  outlined: { container: "#00000000", content: "#49454f" },
  text: { container: "#00000000", content: "#6750a4" }
} as const

layer(Gallery.layer)("Button conformance", (it) => {
  it.effect("sizes and shapes match the spec", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("buttons")
      for (const [size, spec] of Object.entries(sizes)) {
        const round = `[data-demo="filled-${size}-round"]`
        const box = yield* g.box(round)
        assert.strictEqual(box.height, spec.height, `${size} height`)
        const s = yield* g.style(round, [
          "padding-left",
          "padding-right",
          "column-gap",
          "border-top-left-radius",
          "font-size",
          "line-height"
        ])
        assert.strictEqual(px(s["padding-left"]), spec.padding, `${size} padding`)
        assert.strictEqual(px(s["column-gap"]), spec.gap, `${size} gap`)
        assert.strictEqual(px(s["border-top-left-radius"]), spec.round, `${size} round radius`)
        assert.strictEqual(px(s["font-size"]), spec.font, `${size} label size`)
        assert.strictEqual(px(s["line-height"]), spec.line, `${size} line height`)
        const icon = yield* g.box(`${round} .md-icon`)
        assert.strictEqual(icon.width, spec.icon, `${size} icon`)
        const square = yield* g.style(`[data-demo="filled-${size}-square"]`, ["border-top-left-radius"])
        assert.strictEqual(px(square["border-top-left-radius"]), spec.square, `${size} square radius`)
      }
    })
  )

  it.effect("colors match the light baseline", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("buttons")
      for (const [color, spec] of Object.entries(colors)) {
        const s = yield* g.style(`[data-demo="${color}-small-round"]`, ["background-color", "color"])
        assert.strictEqual(hex(s["background-color"]), spec.container, `${color} container`)
        assert.strictEqual(hex(s.color), spec.content, `${color} content`)
      }
      const outline = yield* g.style(`[data-demo="outlined-small-round"]`, ["border-top-color", "border-top-width"])
      assert.strictEqual(hex(outline["border-top-color"]), "#cac4d0")
      assert.strictEqual(px(outline["border-top-width"]), 1)
    })
  )

  it.effect("disabled buttons use on-surface at 10% and 38%", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("buttons")
      const s = yield* g.style(`[data-demo="filled-disabled"]`, ["background-color", "color"])
      assert.strictEqual(hex(s["background-color"]), "#1d1b201a")
      assert.strictEqual(hex(s.color), "#1d1b2061")
    })
  )

  it.effect("the state layer covers the outline, and a pressed filled button rests flat", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("buttons")
      const outlined = `[data-demo="outlined-large-round"]`
      const button = yield* g.box(outlined)
      const stateLayer = yield* g.box(`${outlined} > .md-ripple`)
      assert.deepStrictEqual(stateLayer, button)
      const filled = g.page.locator(`[data-demo="filled-small-round"]`)
      const shadow = () => g.style(`[data-demo="filled-small-round"]`, ["box-shadow"])
      yield* Effect.promise(() => filled.hover())
      yield* Effect.promise(() => g.page.waitForTimeout(400))
      assert.notStrictEqual((yield* shadow())["box-shadow"].includes("3px"), false, "hovered: level 1")
      yield* Effect.promise(() => g.page.mouse.down())
      yield* Effect.promise(() => g.page.waitForTimeout(400))
      const pressed = (yield* shadow())["box-shadow"]
      assert.notInclude(pressed, "0.3)", "pressed: level 0")
      yield* Effect.promise(() => g.page.mouse.up())
    })
  )

  it.effect("outlines are 1, 1, 1, 2 and 3dp; disabled text and outlined buttons keep the container", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("buttons")
      for (const [size, width] of [
        ["extraSmall", 1],
        ["small", 1],
        ["medium", 1],
        ["large", 2],
        ["extraLarge", 3]
      ] as const) {
        const s = yield* g.style(`[data-demo="outlined-${size}-round"]`, ["border-top-width"])
        assert.strictEqual(px(s["border-top-width"]), width, size)
      }
      for (const color of ["text", "outlined"]) {
        const s = yield* g.style(`[data-demo="${color}-disabled"]`, ["background-color"])
        assert.strictEqual(hex(s["background-color"]), "#1d1b201a", color)
      }
    })
  )
})
