// FAB and extended FAB sizes, type, colors and elevation against
// https://m3.material.io/components/floating-action-button/specs and /extended-fab/specs
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

// FAB: side, corner radius and icon.
const fabSizes = {
  small: { size: 40, radius: 12, icon: 24 },
  default: { size: 56, radius: 16, icon: 24 },
  medium: { size: 80, radius: 20, icon: 28 },
  large: { size: 96, radius: 28, icon: 36 }
} as const

// Extended FAB: height, radius, horizontal padding, icon-label gap, icon, label size and line height.
const extendedSizes = {
  small: { height: 56, radius: 16, padding: 16, gap: 8, icon: 24, font: 16, line: 24 },
  medium: { height: 80, radius: 20, padding: 26, gap: 12, icon: 28, font: 22, line: 28 },
  large: { height: 96, radius: 28, padding: 28, gap: 16, icon: 36, font: 24, line: 32 }
} as const

// Container and content colors in the light baseline.
const colors = {
  primaryContainer: { container: "#eaddff", content: "#4f378b" },
  secondaryContainer: { container: "#e8def8", content: "#4a4458" },
  tertiaryContainer: { container: "#ffd8e4", content: "#633b48" },
  primary: { container: "#6750a4", content: "#ffffff" },
  secondary: { container: "#625b71", content: "#ffffff" },
  tertiary: { container: "#7d5260", content: "#ffffff" },
  surface: { container: "#ece6f0", content: "#6750a4" }
} as const

// M3/Elevation Light/3 and /4: key and ambient shadows.
const level3 = ["0px 1px 3px 0px", "0px 4px 8px 3px"]
const level4 = ["0px 2px 3px 0px", "0px 6px 10px 4px"]
const hasShadows = (shadow: string, parts: ReadonlyArray<string>) => parts.every((part) => shadow.includes(part))

layer(Gallery.layer)("Fab conformance", (it) => {
  it.effect("FAB sizes, corners and icons match the spec", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("fab")
      for (const [size, spec] of Object.entries(fabSizes)) {
        const fab = `[data-demo="fab-primaryContainer-${size}"]`
        const box = yield* g.box(fab)
        assert.strictEqual(box.width, spec.size, `${size} width`)
        assert.strictEqual(box.height, spec.size, `${size} height`)
        const s = yield* g.style(fab, ["border-top-left-radius"])
        assert.strictEqual(px(s["border-top-left-radius"]), spec.radius, `${size} radius`)
        const icon = yield* g.box(`${fab} .md-icon`)
        assert.strictEqual(icon.width, spec.icon, `${size} icon`)
      }
    })
  )

  it.effect("colors match the light baseline", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("fab")
      for (const [color, spec] of Object.entries(colors)) {
        for (const demo of [`fab-${color}-default`, `extended-${color}-small`]) {
          const s = yield* g.style(`[data-demo="${demo}"]`, ["background-color", "color"])
          assert.strictEqual(hex(s["background-color"]), spec.container, `${demo} container`)
          assert.strictEqual(hex(s.color), spec.content, `${demo} content`)
        }
      }
    })
  )

  it.effect("elevation is level 3, level 4 while hovered", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("fab")
      const fab = `[data-demo="fab-primary-default"]`
      const rest = yield* g.style(fab, ["box-shadow"])
      assert.isTrue(hasShadows(rest["box-shadow"], level3), rest["box-shadow"])
      yield* Effect.promise(() => g.page.hover(fab))
      yield* Effect.promise(() => g.page.waitForTimeout(400))
      const hovered = yield* g.style(fab, ["box-shadow"])
      assert.isTrue(hasShadows(hovered["box-shadow"], level4), hovered["box-shadow"])
    })
  )

  it.effect("extended FAB sizes, padding, gap and type match the spec", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("fab")
      for (const [size, spec] of Object.entries(extendedSizes)) {
        const fab = `[data-demo="extended-primaryContainer-${size}"]`
        const box = yield* g.box(fab)
        assert.strictEqual(box.height, spec.height, `${size} height`)
        const s = yield* g.style(fab, [
          "padding-left",
          "padding-right",
          "border-top-left-radius",
          "font-size",
          "line-height"
        ])
        assert.strictEqual(px(s["padding-left"]), spec.padding, `${size} padding start`)
        assert.strictEqual(px(s["padding-right"]), spec.padding, `${size} padding end`)
        assert.strictEqual(px(s["border-top-left-radius"]), spec.radius, `${size} radius`)
        assert.strictEqual(px(s["font-size"]), spec.font, `${size} label size`)
        assert.strictEqual(px(s["line-height"]), spec.line, `${size} line height`)
        const icon = yield* g.box(`${fab} .md-icon`)
        assert.strictEqual(icon.width, spec.icon, `${size} icon`)
        const label = yield* g.box(`${fab} .md-fab__label-box`)
        assert.strictEqual(Math.round(label.x - (icon.x + icon.width)), spec.gap, `${size} gap`)
      }
    })
  )

  it.effect("a collapsed extended FAB is exactly the FAB of its size, and expands again", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("fab")
      for (const [size, spec] of Object.entries(extendedSizes)) {
        const box = yield* g.box(`[data-demo="extended-collapsed-${size}"]`)
        assert.approximately(box.width, spec.height, 0.01, `${size} collapsed width`)
        assert.strictEqual(box.height, spec.height, `${size} collapsed height`)
        const name = yield* Effect.promise(() =>
          g.page.locator(`[data-demo="extended-collapsed-${size}"]`).evaluate((el) => el.textContent)
        )
        assert.include(name, "Compose", `${size} keeps its label as its name`)
      }
      const toggle = `[data-demo="extended-toggle-small"]`
      assert.isAbove((yield* g.box(toggle)).width, 56)
      yield* Effect.promise(() => g.page.getByRole("button", { name: "Expanded" }).click())
      yield* Effect.promise(() => g.page.waitForTimeout(100))
      assert.strictEqual((yield* g.box(toggle)).width, 56)
      yield* Effect.promise(() => g.page.getByRole("button", { name: "Expanded" }).click())
      yield* Effect.promise(() => g.page.waitForTimeout(100))
      assert.isAbove((yield* g.box(toggle)).width, 56)
    })
  )

  it.effect("FAB icons are filled", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("fab")
      const s = yield* g.style(`[data-demo="fab-primary-default"] .md-icon`, ["font-variation-settings"])
      assert.include(s["font-variation-settings"], '"FILL" 1')
    })
  )
})
