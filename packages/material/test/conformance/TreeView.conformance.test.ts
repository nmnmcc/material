// Tree view items, indents, expand icon, checkboxes, selection, density, right
// to left and dark theme against spec/extended/tree-view/specs.md
// (md.comp.tree-view, spec/extended/tokens).
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

type Page = Gallery["Service"]["page"]

/** The box of an item's part, the item found by its accessible name. */
const partBox = (page: Page, demo: string, name: string, part: string) =>
  Effect.promise(async () => {
    const box = await page
      .locator(`[data-demo="${demo}"]`)
      .getByRole("treeitem", { name, exact: true })
      .locator(`> ${part}`)
      .first()
      .boundingBox()
    if (box === null) throw new Error(`no ${part} in ${name}`)
    return box
  })

/** The heights of every row of a tree that shows. */
const rowHeights = (page: Page, demo: string) =>
  Effect.promise(() =>
    page
      .locator(`[data-demo="${demo}"] .md-tree-view__row`)
      .evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().height).filter((height) => height > 0))
  )

layer(Gallery.layer)("TreeView conformance", (it) => {
  it.effect("items: 48dp, body large on surface, 16dp from the start plus 24dp a level, 20dp expand icon", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tree-views")
      const heights = yield* rowHeights(g.page, "files")
      assert.isAbove(heights.length, 5)
      for (const height of heights) assert.strictEqual(height, 48)
      const label = yield* g.style(`[data-demo="files"] .md-tree-view__label`, ["font-size", "line-height", "color"])
      assert.strictEqual(px(label["font-size"]), 16)
      assert.strictEqual(px(label["line-height"]), 24)
      assert.strictEqual(hex(label.color), "#1d1b20")
      for (const [name, level] of [
        ["src", 0],
        ["components", 1]
      ] as const) {
        const row = yield* partBox(g.page, "files", name, ".md-tree-view__row")
        const icon = yield* partBox(g.page, "files", name, ".md-tree-view__expand .md-tree-view__expand-icon")
        assert.strictEqual(icon.width, 20, name)
        assert.closeTo(icon.x - row.x, 16 + level * 24, 0.5, name)
        // A leading icon 4dp after the expand icon, the label 12dp after that.
        const leading = yield* partBox(g.page, "files", name, ".md-tree-view__row .md-tree-view__icon")
        assert.closeTo(leading.x - (icon.x + icon.width), 4, 0.5, name)
        const text = yield* partBox(g.page, "files", name, ".md-tree-view__row .md-tree-view__label")
        assert.closeTo(text.x - (leading.x + leading.width), 12, 0.5, name)
      }
    })
  )

  it.effect("expand: the icon turns a quarter and the group grows to its items' height", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tree-views")
      const docs = g.page.locator(`[data-demo="files"]`).getByRole("treeitem", { name: "docs", exact: true })
      assert.strictEqual(yield* Effect.promise(() => docs.getAttribute("aria-expanded")), "false")
      yield* Effect.promise(() => docs.locator("> .md-tree-view__expand").click())
      assert.strictEqual(yield* Effect.promise(() => docs.getAttribute("aria-expanded")), "true")
      yield* g.settle(`[data-demo="files"]`)
      const rotated = yield* Effect.promise(() =>
        docs.locator("> .md-tree-view__expand .md-tree-view__expand-icon").evaluate((el) => getComputedStyle(el).rotate)
      )
      assert.strictEqual(rotated, "90deg")
      const group = yield* Effect.promise(() =>
        docs.locator("> .md-tree-view__group").evaluate((el) => ({
          height: el.getBoundingClientRect().height,
          items: el.children.length
        }))
      )
      assert.strictEqual(group.height, group.items * 48)
      assert.isAbove(group.items, 0)
    })
  )

  it.effect("checkboxes: an 18dp box in a 20dp slot, 12dp before the label", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tree-views")
      const box = yield* partBox(g.page, "multiple", "Rome", ".md-tree-view__row .md-checkbox__container")
      assert.strictEqual(box.width, 18)
      assert.strictEqual(box.height, 18)
      const label = yield* partBox(g.page, "multiple", "Rome", ".md-tree-view__row .md-tree-view__label")
      assert.closeTo(label.x - (box.x + box.width), 1 + 12, 0.5)
      const named = (name: string) =>
        g.page.locator(`[data-demo="multiple"]`).getByRole("treeitem", { name, exact: true })
      const checked = (name: string) => Effect.promise(() => named(name).getAttribute("aria-checked"))
      // Italy is checked to begin with, so Europe shows mixed.
      assert.strictEqual(yield* checked("Europe"), "mixed")
      yield* Effect.promise(() => named("Italy").locator("> .md-tree-view__row .md-tree-view__label").click())
      assert.strictEqual(yield* checked("Italy"), "false")
      assert.strictEqual(yield* checked("Rome"), "false")
      assert.strictEqual(yield* checked("Europe"), "false")
    })
  )

  it.effect("selection: the selected item in secondary container with 16dp corners", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tree-views")
      const paris = g.page.locator(`[data-demo="single"]`).getByRole("treeitem", { name: "Paris", exact: true })
      yield* Effect.promise(() => paris.locator("> .md-tree-view__row .md-tree-view__label").click())
      assert.strictEqual(yield* Effect.promise(() => paris.getAttribute("aria-selected")), "true")
      // Away from the pointer, so the row shows selected rather than hovered.
      yield* Effect.promise(() => g.page.mouse.move(0, 0))
      yield* g.settle(`[data-demo="single"]`)
      const row = yield* g.style(`[data-demo="single"] [aria-selected="true"] > .md-tree-view__row`, [
        "background-color",
        "color",
        "border-top-left-radius"
      ])
      assert.strictEqual(hex(row["background-color"]), "#e8def8")
      assert.strictEqual(hex(row.color), "#4a4458")
      assert.strictEqual(px(row["border-top-left-radius"]), 16)
      const rest = yield* g.style(`[data-demo="single"] [aria-selected="false"] > .md-tree-view__row`, [
        "border-top-left-radius"
      ])
      assert.strictEqual(px(rest["border-top-left-radius"]), 4)
    })
  )

  it.effect("density: each step takes 4dp from every item", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tree-views")
      for (const [density, height] of [
        [-1, 44],
        [-2, 40],
        [-3, 36]
      ] as const) {
        const heights = yield* rowHeights(g.page, `density${density}`)
        assert.isAbove(heights.length, 1)
        for (const h of heights) assert.strictEqual(h, height, `at ${density}`)
      }
    })
  )

  it.effect("right to left: indents from the right, the icon points left and turns down", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tree-views")
      const row = yield* partBox(g.page, "rtl", "France", ".md-tree-view__row")
      const icon = yield* partBox(g.page, "rtl", "France", ".md-tree-view__expand .md-tree-view__expand-icon")
      assert.closeTo(row.x + row.width - (icon.x + icon.width), 16 + 24, 0.5)
      const turned = yield* g.style(
        `[data-demo="rtl"] [aria-expanded="true"] > .md-tree-view__expand .md-tree-view__expand-icon`,
        ["rotate", "scale"]
      )
      assert.strictEqual(turned.rotate, "-90deg")
      assert.strictEqual(turned.scale, "-1 1")
    })
  )

  it.effect("dark: the selected item takes the dark secondary container", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tree-views", { colorScheme: "dark" })
      const paris = g.page.locator(`[data-demo="single"]`).getByRole("treeitem", { name: "Paris", exact: true })
      yield* Effect.promise(() => paris.locator("> .md-tree-view__row .md-tree-view__label").click())
      yield* Effect.promise(() => g.page.mouse.move(0, 0))
      yield* g.settle(`[data-demo="single"]`)
      const row = yield* g.style(`[data-demo="single"] [aria-selected="true"] > .md-tree-view__row`, [
        "background-color",
        "color"
      ])
      assert.strictEqual(hex(row["background-color"]), "#4a4458")
      assert.strictEqual(hex(row.color), "#e8def8")
      const label = yield* g.style(`[data-demo="files"] .md-tree-view__label`, ["color"])
      assert.strictEqual(hex(label.color), "#e6e0e9")
    })
  )
})
