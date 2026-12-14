// Data table rows, header, selection, sorting, pagination and loading against
// spec/extended/data-tables/specs.md (md.comp.data-table, spec/extended/tokens).
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const basic = `[data-demo="basic"]`
const query = `[data-demo="query"]`

/** The heights of every row of a table, header first. */
const rowHeights = (g: Gallery["Service"], root: string) =>
  Effect.promise(() =>
    g.page
      .locator(`${root} tr`)
      .evaluateAll((rows) => rows.map((row) => Math.round(row.getBoundingClientRect().height * 100) / 100))
  )

layer(Gallery.layer)("DataTable conformance", (it) => {
  it.effect("rows: 56dp header, 52dp body, 1dp outline variant dividers, title small over body medium", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("data-tables")
      const [header, ...rows] = yield* rowHeights(g, basic)
      assert.strictEqual(header, 56)
      for (const row of rows.slice(0, 5)) assert.strictEqual(row, 52)
      const cell = yield* g.style(`${basic} .md-data-table__cell`, [
        "border-bottom-width",
        "border-bottom-color",
        "padding-left",
        "padding-right",
        "font-size",
        "line-height",
        "color"
      ])
      assert.strictEqual(px(cell["border-bottom-width"]), 1)
      assert.strictEqual(hex(cell["border-bottom-color"]), "#cac4d0")
      assert.strictEqual(px(cell["padding-left"]), 16)
      assert.strictEqual(px(cell["padding-right"]), 16)
      assert.strictEqual(px(cell["font-size"]), 14)
      assert.strictEqual(px(cell["line-height"]), 20)
      assert.strictEqual(hex(cell.color), "#1d1b20")
      const head = yield* g.style(`${basic} .md-data-table__sort`, ["font-size", "font-weight", "color"])
      assert.strictEqual(px(head["font-size"]), 14)
      assert.strictEqual(head["font-weight"], "500")
      assert.strictEqual(hex(head.color), "#1d1b20")
    })
  )

  it.effect("numbers: end aligned in tabular figures, the sort indicator before the header text", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("data-tables")
      const numeric = yield* g.style(`${basic} td.md-data-table__cell--numeric`, ["text-align", "font-variant-numeric"])
      assert.strictEqual(numeric["text-align"], "end")
      assert.strictEqual(numeric["font-variant-numeric"], "tabular-nums")
      const label = yield* g.box(`${basic} th.md-data-table__cell--numeric .md-data-table__sort-label`)
      const icon = yield* g.box(`${basic} th.md-data-table__cell--numeric .md-data-table__sort-icon`)
      assert.isBelow(icon.x, label.x)
      assert.strictEqual(icon.width, 18)
      assert.closeTo(label.x - (icon.x + icon.width), 4, 0.5)
    })
  )

  it.effect("selection: 18dp box 16dp from the start, the selected row in secondary container", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("data-tables")
      const row = yield* g.box(`${basic} tbody tr`)
      const box = yield* g.box(`${basic} tbody tr .md-checkbox__container`)
      assert.strictEqual(box.width, 18)
      assert.closeTo(box.x - row.x, 16, 0.5)
      const selected = yield* g.style(`${basic} tr[data-selected] .md-data-table__cell`, ["background-color", "color"])
      assert.strictEqual(hex(selected["background-color"]), "#e8def8")
      assert.strictEqual(hex(selected.color), "#4a4458")
    })
  )

  it.effect("sorting: the indicator shows on hover, sorts in on surface, and turns for descending", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("data-tables")
      const sort = `${basic} th:nth-child(3) .md-data-table__sort`
      const hidden = yield* g.style(`${sort} .md-data-table__sort-icon`, ["opacity"])
      assert.strictEqual(Number(hidden.opacity), 0)
      yield* Effect.promise(() => g.page.locator(sort).hover())
      yield* Effect.promise(() => g.page.waitForTimeout(400))
      const hovered = yield* g.style(`${sort} .md-data-table__sort-icon`, ["opacity", "color"])
      assert.strictEqual(Number(hovered.opacity), 1)
      assert.strictEqual(hex(hovered.color), "#49454f")
      yield* Effect.promise(() => g.page.locator(sort).click())
      yield* Effect.promise(() => g.page.locator(sort).click())
      yield* Effect.promise(() => g.page.waitForTimeout(600))
      const sorted = yield* g.style(`${sort} .md-data-table__sort-icon`, ["color", "rotate"])
      assert.strictEqual(hex(sorted.color), "#1d1b20")
      assert.strictEqual(sorted.rotate, "180deg")
      const aria = yield* Effect.promise(() => g.page.locator(`${basic} th:nth-child(3)`).getAttribute("aria-sort"))
      assert.strictEqual(aria, "descending")
    })
  )

  it.effect("pagination: 56dp, body small on surface variant, 40dp page size button that changes the page size", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("data-tables")
      const bar = yield* g.box(`${basic} .md-data-table__pagination`)
      assert.strictEqual(bar.height, 56)
      const range = yield* g.style(`${basic} .md-data-table__range`, ["font-size", "color"])
      assert.strictEqual(px(range["font-size"]), 12)
      assert.strictEqual(hex(range.color), "#49454f")
      const size = yield* g.box(`${basic} .md-data-table__page-size`)
      assert.strictEqual(size.height, 40)
      yield* Effect.promise(() => g.page.locator(`${basic} .md-data-table__page-size`).click())
      yield* Effect.promise(() => g.page.getByRole("menuitemradio", { name: "10" }).click())
      yield* Effect.promise(() => g.page.locator(`${basic} .md-data-table__range`).getByText("1–10 of 10").waitFor())
      const rows = yield* rowHeights(g, basic)
      assert.strictEqual(rows.length, 11)
    })
  )

  it.effect("density: each step takes 4dp from the header and the rows", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("data-tables")
      for (const [density, header, row] of [
        [-1, 52, 48],
        [-2, 48, 44],
        [-3, 44, 40]
      ] as const) {
        const [h, ...rows] = yield* rowHeights(g, `[data-demo="density${density}"]`)
        assert.strictEqual(h, header, `header at ${density}`)
        for (const r of rows) assert.strictEqual(r, row, `row at ${density}`)
      }
    })
  )

  it.effect("query: busy with a progress indicator while a page loads, then the page and its range", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("data-tables")
      // The demo's query answers after 800ms.
      yield* Effect.promise(() => g.page.locator(`${query} .md-data-table__range`).getByText("1–5 of 10").waitFor())
      yield* Effect.promise(() => g.page.locator(query).getByRole("button", { name: "Next page" }).click())
      const busy = yield* Effect.promise(() => g.page.locator(`${query} table`).getAttribute("aria-busy"))
      assert.strictEqual(busy, "true")
      const progress = yield* g.box(`${query} .md-data-table__progress`)
      const head = yield* g.box(`${query} thead`)
      assert.closeTo(progress.y + progress.height, head.y + head.height, 1)
      // The range follows the request at once; the rows follow the query.
      yield* Effect.promise(() => g.page.locator(`${query} .md-data-table__range`).getByText("6–10 of 10").waitFor())
      yield* Effect.promise(() => g.page.locator(query).getByRole("rowheader", { name: "Jelly bean" }).waitFor())
      const done = yield* Effect.promise(() => g.page.locator(`${query} table`).getAttribute("aria-busy"))
      assert.strictEqual(done, null)
    })
  )

  it.effect("dark: dividers, selected row and text take their dark roles", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("data-tables", { colorScheme: "dark" })
      const cell = yield* g.style(`${basic} .md-data-table__cell`, ["border-bottom-color", "color"])
      assert.strictEqual(hex(cell["border-bottom-color"]), "#49454f")
      assert.strictEqual(hex(cell.color), "#e6e0e9")
      const selected = yield* g.style(`${basic} tr[data-selected] .md-data-table__cell`, ["background-color"])
      assert.strictEqual(hex(selected["background-color"]), "#4a4458")
    })
  )
})
