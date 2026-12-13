// Split button sizes, corners and menu against
// https://m3.material.io/components/split-button/specs
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

// Height, leading start/end padding, icon gap, leading icon, outer and inner
// corner, trailing width, chevron size, label size.
const sizes = {
  extraSmall: {
    height: 32,
    start: 12,
    end: 10,
    gap: 4,
    icon: 20,
    outer: 16,
    inner: 4,
    trailing: 48,
    chevron: 22,
    font: 14
  },
  small: { height: 40, start: 16, end: 12, gap: 8, icon: 20, outer: 20, inner: 4, trailing: 48, chevron: 22, font: 14 },
  medium: {
    height: 56,
    start: 24,
    end: 24,
    gap: 8,
    icon: 24,
    outer: 28,
    inner: 4,
    trailing: 56,
    chevron: 26,
    font: 16
  },
  large: {
    height: 96,
    start: 48,
    end: 48,
    gap: 12,
    icon: 32,
    outer: 48,
    inner: 8,
    trailing: 96,
    chevron: 38,
    font: 24
  },
  extraLarge: {
    height: 136,
    start: 64,
    end: 64,
    gap: 16,
    icon: 40,
    outer: 68,
    inner: 12,
    trailing: 136,
    chevron: 50,
    font: 32
  }
} as const

// Container and content colors in the light baseline.
const colors = {
  filled: { container: "#6750a4", content: "#ffffff" },
  tonal: { container: "#e8def8", content: "#4a4458" },
  elevated: { container: "#f7f2fa", content: "#6750a4" },
  outlined: { container: "#00000000", content: "#49454f" }
} as const

const leading = (demo: string) => `[data-demo="${demo}"] .md-split-button__leading`
const trailing = (demo: string) => `[data-demo="${demo}"] .md-split-button__trailing`

layer(Gallery.layer)("SplitButton conformance", (it) => {
  it.effect("sizes, paddings and corners match the spec", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("split-buttons")
      for (const [size, spec] of Object.entries(sizes)) {
        const demo = `filled-${size}`
        const lead = yield* g.box(leading(demo))
        const trail = yield* g.box(trailing(demo))
        assert.strictEqual(lead.height, spec.height, `${size} leading height`)
        assert.strictEqual(trail.height, spec.height, `${size} trailing height`)
        assert.approximately(trail.width, spec.trailing, 0.01, `${size} trailing width`)
        assert.strictEqual(trail.x - (lead.x + lead.width), 2, `${size} gap between the buttons`)
        const l = yield* g.style(leading(demo), [
          "padding-left",
          "padding-right",
          "column-gap",
          "border-top-left-radius",
          "border-bottom-left-radius",
          "border-top-right-radius",
          "border-bottom-right-radius",
          "font-size"
        ])
        assert.strictEqual(px(l["padding-left"]), spec.start, `${size} leading start padding`)
        assert.strictEqual(px(l["padding-right"]), spec.end, `${size} leading end padding`)
        assert.strictEqual(px(l["column-gap"]), spec.gap, `${size} leading gap`)
        assert.strictEqual(px(l["border-top-left-radius"]), spec.outer, `${size} leading outer corner`)
        assert.strictEqual(px(l["border-bottom-left-radius"]), spec.outer, `${size} leading outer corner`)
        assert.strictEqual(px(l["border-top-right-radius"]), spec.inner, `${size} leading inner corner`)
        assert.strictEqual(px(l["border-bottom-right-radius"]), spec.inner, `${size} leading inner corner`)
        assert.strictEqual(px(l["font-size"]), spec.font, `${size} label size`)
        const icon = yield* g.box(`${leading(demo)} .md-icon`)
        assert.strictEqual(icon.width, spec.icon, `${size} leading icon`)
        const t = yield* g.style(trailing(demo), ["border-top-left-radius", "border-top-right-radius"])
        assert.strictEqual(px(t["border-top-left-radius"]), spec.inner, `${size} trailing inner corner`)
        assert.strictEqual(px(t["border-top-right-radius"]), spec.outer, `${size} trailing outer corner`)
        const chevron = yield* g.box(`${trailing(demo)} .md-split-button__chevron`)
        assert.approximately(chevron.width, spec.chevron, 0.01, `${size} chevron`)
      }
    })
  )

  it.effect("colors match the light baseline", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("split-buttons")
      for (const [color, spec] of Object.entries(colors)) {
        for (const part of [leading(`${color}-small`), trailing(`${color}-small`)]) {
          const s = yield* g.style(part, ["background-color", "color"])
          assert.strictEqual(hex(s["background-color"]), spec.container, `${color} container`)
          assert.strictEqual(hex(s.color), spec.content, `${color} content`)
        }
      }
      // Outlined: an outline-variant stroke as wide as the common button's.
      for (const size of ["small", "extraLarge"]) {
        const o = yield* g.style(trailing(`outlined-${size}`), ["border-top-color", "border-top-width"])
        assert.strictEqual(hex(o["border-top-color"]), "#cac4d0", `outlined ${size} stroke`)
        assert.strictEqual(
          px(o["border-top-width"]),
          { large: 2, extraLarge: 3 }[size] ?? 1,
          `outlined ${size} stroke width`
        )
      }
      // Elevated: level 1.
      const e = yield* g.style(leading("elevated-small"), ["box-shadow"])
      assert.include(e["box-shadow"], "0px 1px 2px 0px")
    })
  )

  it.effect("disabled split buttons use on-surface at 10% and 38%", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("split-buttons")
      for (const part of [leading("filled-disabled"), trailing("filled-disabled")]) {
        const s = yield* g.style(part, ["background-color", "color"])
        assert.strictEqual(hex(s["background-color"]), "#1d1b201a")
        assert.strictEqual(hex(s.color), "#1d1b2061")
      }
      const o = yield* g.style(trailing("outlined-disabled"), ["border-top-color"])
      assert.strictEqual(hex(o["border-top-color"]), "#cac4d0")
    })
  )

  it.effect("an open menu rounds the trailing button and turns the chevron over", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("split-buttons")
      const demo = "open-medium"
      const t = yield* g.style(trailing(demo), ["border-top-left-radius", "border-bottom-left-radius"])
      assert.strictEqual(px(t["border-top-left-radius"]), 28)
      assert.strictEqual(px(t["border-bottom-left-radius"]), 28)
      const c = yield* g.style(`${trailing(demo)} .md-split-button__chevron`, ["rotate", "translate"])
      assert.strictEqual(c.rotate, "180deg")
      // Closed, the chevron sits 2dp left of centre (13/17 in a 56dp button with a 26dp icon).
      const closed = yield* g.style(`${trailing("filled-medium")} .md-split-button__chevron`, ["translate"])
      assert.strictEqual(closed.translate, "-2px")
      const stateLayer = yield* g.style(`${trailing(demo)} > .md-ripple`, ["opacity"], "::before")
      assert.strictEqual(Number(stateLayer.opacity), 0.1)
    })
  )

  it.effect("hovered, the inner corners grow", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("split-buttons")
      // Hovered inner corner per size: 8, 12, 12, 20, 20.
      const hovered = { extraSmall: 8, small: 12, medium: 12, large: 20, extraLarge: 20 } as const
      for (const [size, inner] of Object.entries(hovered)) {
        yield* Effect.promise(() => g.page.hover(leading(`filled-${size}`)))
        const l = yield* g.style(leading(`filled-${size}`), ["border-top-right-radius"])
        assert.strictEqual(px(l["border-top-right-radius"]), inner, `${size} hovered leading`)
        yield* Effect.promise(() => g.page.hover(trailing(`filled-${size}`)))
        const t = yield* g.style(trailing(`filled-${size}`), ["border-top-left-radius"])
        assert.strictEqual(px(t["border-top-left-radius"]), inner, `${size} hovered trailing`)
      }
    })
  )

  // The menu itself is measured by Menu.conformance.test.ts.
  it.effect("the menu is the shared Expressive menu", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("split-buttons")
      const button = g.page.locator(trailing("tonal-small"))
      yield* Effect.promise(() => button.click())
      const popup = `.md-split-button .md-menu:popover-open, .md-split-button :popover-open .md-menu`
      yield* Effect.promise(() => g.page.locator(popup).first().waitFor())
      const p = yield* g.style(popup, ["border-top-left-radius", "background-color"])
      assert.strictEqual(px(p["border-top-left-radius"]), 16)
      assert.strictEqual(hex(p["background-color"]), "#f7f2fa")
      const item = yield* g.box(`.md-split-button :popover-open .md-menu-item__container`)
      assert.strictEqual(item.height, 44)
    })
  )

  it.effect("the trailing button opens the menu from the keyboard and Escape gives focus back", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("split-buttons")
      const button = g.page.locator(trailing("tonal-small"))
      yield* Effect.promise(() => button.focus())
      yield* Effect.promise(() => g.page.keyboard.press("ArrowDown"))
      yield* Effect.promise(() =>
        g.page.waitForFunction(
          (selector) => document.querySelector(selector)?.getAttribute("aria-expanded") === "true",
          trailing("tonal-small")
        )
      )
      const focused = yield* Effect.promise(() => g.page.evaluate(() => document.activeElement?.textContent ?? ""))
      assert.include(focused, "Schedule send")
      yield* Effect.promise(() => g.page.keyboard.press("Escape"))
      yield* Effect.promise(() =>
        g.page.waitForFunction(
          (selector) => document.querySelector(selector)?.getAttribute("aria-expanded") === "false",
          trailing("tonal-small")
        )
      )
      const back = yield* Effect.promise(() =>
        g.page.evaluate(
          (selector) => document.activeElement === document.querySelector(selector),
          trailing("tonal-small")
        )
      )
      assert.isTrue(back)
    })
  )

  it.effect("an open trailing button stays round while hovered", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("split-buttons")
      yield* Effect.promise(() => g.page.locator(trailing("filled-medium")).click())
      yield* Effect.promise(() => g.page.waitForTimeout(600))
      const s = yield* g.style(trailing("filled-medium"), ["border-top-left-radius", "border-top-right-radius"])
      assert.strictEqual(px(s["border-top-left-radius"]), 28)
      assert.strictEqual(px(s["border-top-right-radius"]), 28)
    })
  )
})
