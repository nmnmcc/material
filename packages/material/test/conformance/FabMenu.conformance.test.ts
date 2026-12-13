// FAB menu measurements, colors and keys against
// https://m3.material.io/components/fab-menu/specs
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px, type GalleryPage } from "./Gallery.ts"

// The closed FAB: side and corner radius.
const fabSizes = {
  default: { size: 56, radius: 16 },
  medium: { size: 80, radius: 20 },
  large: { size: 96, radius: 28 }
} as const

// Light baseline: items and closed FAB in the container role, the close button in the solid role.
const colors = {
  primary: { container: "#eaddff", onContainer: "#4f378b", solid: "#6750a4", onSolid: "#ffffff" },
  secondary: { container: "#e8def8", onContainer: "#4a4458", solid: "#625b71", onSolid: "#ffffff" },
  tertiary: { container: "#ffd8e4", onContainer: "#633b48", solid: "#7d5260", onSolid: "#ffffff" }
} as const

const settle = (g: GalleryPage) => Effect.promise(() => g.page.waitForTimeout(700))

layer(Gallery.layer)("FabMenu conformance", (it) => {
  it.effect("the closed FAB comes in the three FAB sizes and the container colors", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("fab-menu")
      // The open demo opens on load and moves focus into its menu: let it.
      yield* settle(g)
      for (const [color, spec] of Object.entries(colors)) {
        for (const [size, dims] of Object.entries(fabSizes)) {
          const fab = `[data-demo="closed-${color}-${size}"] .md-fab-menu__fab`
          const box = yield* g.box(fab)
          assert.strictEqual(box.width, dims.size, `${color} ${size} width`)
          assert.strictEqual(box.height, dims.size, `${color} ${size} height`)
          const s = yield* g.style(fab, ["border-top-left-radius", "background-color", "color"])
          assert.strictEqual(px(s["border-top-left-radius"]), dims.radius, `${size} radius`)
          assert.strictEqual(hex(s["background-color"]), spec.container, `${color} container`)
          assert.strictEqual(hex(s.color), spec.onContainer, `${color} content`)
        }
      }
    })
  )

  it.effect("open: a 56dp round close button and 56dp items, 4dp apart, 8dp above it", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("fab-menu")
      // The open demo opens on load and moves focus into its menu: let it.
      yield* settle(g)
      const close = `[data-demo="open-primary"] .md-fab-menu__fab`
      const button = yield* g.box(close)
      assert.strictEqual(button.width, 56)
      assert.strictEqual(button.height, 56)
      const s = yield* g.style(close, ["border-top-left-radius", "background-color", "color"])
      assert.strictEqual(px(s["border-top-left-radius"]), 28)
      assert.strictEqual(hex(s["background-color"]), colors.primary.solid)
      assert.strictEqual(hex(s.color), colors.primary.onSolid)
      const closeIcon = yield* g.box(`${close} .md-fab-menu__close-icon`)
      assert.strictEqual(closeIcon.width, 20)

      const items = g.page.locator(`[data-demo="open-primary"] .md-fab-menu__item`)
      assert.strictEqual(yield* Effect.promise(() => items.count()), 3)
      const boxes = yield* Effect.promise(() =>
        items.evaluateAll((els) =>
          els.map((el) => {
            const { bottom, height, right, top } = el.getBoundingClientRect()
            return { bottom, height, right, top }
          })
        )
      )
      for (const box of boxes) {
        assert.strictEqual(box.height, 56, "item height")
        assert.strictEqual(
          Math.round(box.right),
          Math.round(button.x + button.width),
          "items end-aligned with the button"
        )
      }
      assert.strictEqual(Math.round(boxes[1]!.top - boxes[0]!.bottom), 4, "item gap")
      assert.strictEqual(Math.round(button.y - boxes[2]!.bottom), 8, "menu to button gap")

      const item = `[data-demo="open-primary"] .md-fab-menu__item`
      const i = yield* g.style(item, [
        "border-top-left-radius",
        "padding-left",
        "padding-right",
        "column-gap",
        "color",
        "font-size",
        "line-height"
      ])
      const container = yield* g.style(item, ["background-color"], "::before")
      assert.strictEqual(px(i["border-top-left-radius"]), 28)
      assert.strictEqual(px(i["padding-left"]), 24)
      assert.strictEqual(px(i["padding-right"]), 24)
      assert.strictEqual(px(i["column-gap"]), 8)
      assert.strictEqual(px(i["font-size"]), 16)
      assert.strictEqual(px(i["line-height"]), 24)
      assert.strictEqual(hex(container["background-color"]), colors.primary.container)
      assert.strictEqual(hex(i.color), colors.primary.onContainer)
      const icon = yield* g.box(`${item} .md-icon`)
      assert.approximately(icon.width, 24, 0.01)
    })
  )

  it.effect("each color opens with its solid close button and container items", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("fab-menu")
      // The open demo opens on load and moves focus into its menu: let it.
      yield* settle(g)
      for (const [color, spec] of Object.entries(colors)) {
        const root = `[data-demo="closed-${color}-large"]`
        yield* Effect.promise(() => g.page.locator(`${root} .md-fab-menu__fab`).click())
        yield* settle(g)
        const close = yield* g.box(`${root} .md-fab-menu__fab`)
        assert.strictEqual(close.width, 56, `${color} close button`)
        const s = yield* g.style(`${root} .md-fab-menu__fab`, ["background-color"])
        assert.strictEqual(hex(s["background-color"]), spec.solid, `${color} close container`)
        const i = yield* g.style(`${root} .md-fab-menu__item`, ["color"])
        const container = yield* g.style(`${root} .md-fab-menu__item`, ["background-color"], "::before")
        assert.strictEqual(hex(container["background-color"]), spec.container, `${color} item container`)
        assert.strictEqual(hex(i.color), spec.onContainer, `${color} item content`)
        yield* Effect.promise(() => g.page.keyboard.press("Escape"))
        yield* settle(g)
      }
    })
  )

  // A font-size animation re-lays the glyph out each frame and rounds its
  // baseline to the pixel, so the icon hops up and down as the spring starts
  // and settles: the icons keep their layout size and only scale.
  it.effect("the FAB's icons scale in place, centred, while the button changes", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("fab-menu")
      yield* settle(g)
      const root = `[data-demo="many"]`
      yield* Effect.promise(() => g.page.locator(`${root} .md-fab-menu__fab`).scrollIntoViewIfNeeded())
      const sample = () =>
        g.page.evaluate((menu) => {
          const fab = document.querySelector(`${menu} .md-fab-menu__fab`)!.getBoundingClientRect()
          return [".md-fab-menu__fab-icon", ".md-fab-menu__close-icon"].map((part) => {
            const icon = document.querySelector<HTMLElement>(`${menu} ${part}`)!
            const box = icon.getBoundingClientRect()
            return {
              layout: icon.offsetHeight,
              dy: box.top + box.height / 2 - (fab.top + fab.height / 2),
              dx: box.left + box.width / 2 - (fab.left + fab.width / 2)
            }
          })
        }, root)
      // The large FAB: a 36dp icon that becomes a 20dp close icon.
      yield* Effect.promise(() => g.page.locator(`${root} .md-fab-menu__fab`).click())
      for (let frame = 0; frame < 12; frame++) {
        const [fabIcon, closeIcon] = yield* Effect.promise(sample)
        assert.strictEqual(fabIcon!.layout, 36, "the FAB's icon keeps its layout size")
        assert.strictEqual(closeIcon!.layout, 20, "the close icon keeps its layout size")
        for (const icon of [fabIcon!, closeIcon!]) {
          assert.approximately(icon.dy, 0, 0.05, "centred vertically")
          assert.approximately(icon.dx, 0, 0.05, "centred horizontally")
        }
        yield* Effect.promise(() => g.page.waitForTimeout(16))
      }
    })
  )

  it.effect("keyboard: focus stays on the button, Tab goes through the items, Escape returns", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("fab-menu")
      yield* settle(g)
      const fab = g.page.locator(`[data-demo="closed-secondary-default"] .md-fab-menu__fab`)
      const focused = () =>
        Effect.promise(() =>
          g.page.evaluate(
            () => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent ?? ""
          )
        )
      const press = (key: string) => Effect.promise(() => g.page.keyboard.press(key)).pipe(Effect.andThen(settle(g)))
      yield* Effect.promise(() => fab.focus())
      yield* press("Enter")
      assert.strictEqual(yield* Effect.promise(() => fab.getAttribute("aria-expanded")), "true")
      assert.strictEqual(yield* focused(), "Create")
      for (const label of ["First", "Second", "Third"]) {
        yield* press("Tab")
        assert.include(yield* focused(), label)
      }
      yield* press("Escape")
      assert.strictEqual(yield* Effect.promise(() => fab.getAttribute("aria-expanded")), "false")
      assert.strictEqual(yield* focused(), "Create")
    })
  )

  it.effect("picking an item reports it and closes the menu", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("fab-menu")
      // The open demo opens on load and moves focus into its menu: let it.
      yield* settle(g)
      const fab = g.page.locator(`[data-demo="closed-tertiary-medium"] .md-fab-menu__fab`)
      yield* Effect.promise(() => fab.click())
      yield* settle(g)
      yield* Effect.promise(() =>
        g.page.locator(`[data-demo="closed-tertiary-medium"] .md-fab-menu__item`, { hasText: "Second" }).click()
      )
      yield* settle(g)
      assert.strictEqual(yield* Effect.promise(() => fab.getAttribute("aria-expanded")), "false")
      const status = yield* Effect.promise(() => g.page.getByRole("status").last().textContent())
      assert.strictEqual(status, "Picked second")
    })
  )

  it.effect("the close button takes the FAB's top end corner; a disabled item is opaque", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("fab-menu")
      yield* settle(g)
      const fab = `[data-demo="many"] .md-fab-menu__fab`
      yield* Effect.promise(() => g.page.locator(fab).click())
      yield* settle(g)
      // The wrapper stays the closed FAB's box.
      const closed = yield* g.box(`[data-demo="many"] .md-fab-menu`)
      const open = yield* g.box(fab)
      assert.strictEqual(open.y, closed.y)
      assert.strictEqual(open.x + open.width, closed.x + closed.width)
      const disabled = yield* g.style(
        `[data-demo="many"] .md-fab-menu__item[data-disabled]`,
        ["background-color"],
        "::before"
      )
      assert.notMatch(disabled["background-color"], /\/|rgba/)
    })
  )
})
