// Data table foundations: the spec tokens, densities, sorting and paging.
// Values from spec/extended/data-tables/specs.md.
import { readFileSync } from "node:fs"
import { assert, describe, it } from "@effect/vitest"
import {
  heights,
  initialRequest,
  nextSort,
  pageCount,
  pageOf,
  sortRows,
  spec,
  withPageSize
} from "../../src/extended/components/DataTable/DataTable.ts"

interface Token {
  readonly reference?: string
  readonly value?: string | number
}

const tokens: Readonly<Record<string, Token>> = JSON.parse(
  readFileSync(new URL("../../spec/extended/tokens/md.comp.data-table.json", import.meta.url), "utf8")
).tokens

const token = (name: string) => tokens[`md.comp.data-table.${name}`]?.value

describe("DataTable spec", () => {
  it("matches every measurement token", () => {
    const pairs: ReadonlyArray<readonly [string, number]> = [
      ["header.container.height", spec.headerHeight],
      ["row.container.height", spec.rowHeight],
      ["footer.container.height", spec.footerHeight],
      ["density.step", spec.densityStep],
      ["cell.leading-space", spec.cellPadding],
      ["cell.trailing-space", spec.cellPadding],
      ["divider.thickness", spec.dividerThickness],
      ["checkbox.size", spec.checkboxSize],
      ["sort-icon.size", spec.sortIconSize],
      ["sort-icon.space", spec.sortIconSpace],
      ["pagination.container.height", spec.paginationHeight],
      ["pagination.padding", spec.paginationPadding],
      ["pagination.page-size.height", spec.pageSizeHeight]
    ]
    for (const [name, value] of pairs) assert.strictEqual(token(name), value, name)
  })

  it("takes the divider, selected and state colors from Material roles", () => {
    assert.strictEqual(tokens["md.comp.data-table.divider.color"]?.reference, "md.comp.divider.color")
    assert.strictEqual(
      tokens["md.comp.data-table.selected.container.color"]?.reference,
      "md.comp.list.list-item.selected.container.color"
    )
    assert.strictEqual(tokens["md.comp.data-table.header.label-text.type"]?.reference, "md.sys.typescale.title-small")
    assert.strictEqual(tokens["md.comp.data-table.row.label-text.type"]?.reference, "md.sys.typescale.body-medium")
  })

  it("takes 4dp from every row per step of density", () => {
    assert.deepStrictEqual(([0, -1, -2, -3] as const).map(heights), [
      { header: 56, row: 52 },
      { header: 52, row: 48 },
      { header: 48, row: 44 },
      { header: 44, row: 40 }
    ])
  })
})

const columns = [
  { id: "name", value: (row: { name: string; kcal: number | null }) => row.name },
  { id: "kcal", value: (row: { name: string; kcal: number | null }) => row.kcal }
]
const rows = [
  { name: "Eclair", kcal: 262 },
  { name: "Cupcake", kcal: 305 },
  { name: "Donut 10", kcal: null },
  { name: "Donut 9", kcal: 452 },
  { name: "Frozen yogurt", kcal: 159 }
]
const names = (list: ReadonlyArray<{ name: string }>) => list.map((row) => row.name)

describe("DataTable sorting", () => {
  it("sorts text by collation, with numbers in it compared as numbers", () => {
    assert.deepStrictEqual(names(sortRows(rows, columns, { column: "name", direction: "ascending" }, "en")), [
      "Cupcake",
      "Donut 9",
      "Donut 10",
      "Eclair",
      "Frozen yogurt"
    ])
  })

  it("sorts numbers, and puts empty values last either way", () => {
    assert.deepStrictEqual(names(sortRows(rows, columns, { column: "kcal", direction: "descending" })), [
      "Donut 9",
      "Cupcake",
      "Eclair",
      "Frozen yogurt",
      "Donut 10"
    ])
    assert.strictEqual(names(sortRows(rows, columns, { column: "kcal", direction: "ascending" })).at(-1), "Donut 10")
  })

  it("keeps the order without a sort or for an unknown column", () => {
    assert.strictEqual(sortRows(rows, columns, null), rows)
    assert.strictEqual(sortRows(rows, columns, { column: "fat", direction: "ascending" }), rows)
  })

  it("cycles a column ascending, descending, unsorted, and goes back to the first page", () => {
    const start = { ...initialRequest({ pageSize: 2 }), page: 2 }
    const ascending = nextSort(start, "kcal")
    assert.deepStrictEqual(ascending, { sort: { column: "kcal", direction: "ascending" }, page: 0, pageSize: 2 })
    const descending = nextSort(ascending, "kcal")
    assert.strictEqual(descending.sort?.direction, "descending")
    assert.strictEqual(nextSort(descending, "kcal").sort, null)
    // Another column starts ascending.
    assert.deepStrictEqual(nextSort(descending, "name").sort, { column: "name", direction: "ascending" })
  })
})

describe("DataTable paging", () => {
  it("counts pages, at least one", () => {
    assert.deepStrictEqual([pageCount(0, 10), pageCount(10, 10), pageCount(11, 10), pageCount(42, null)], [1, 1, 2, 1])
  })

  it("serves a sorted page and the total, keeping the page within the rows", () => {
    const request = { sort: { column: "kcal", direction: "ascending" } as const, page: 1, pageSize: 2 }
    assert.deepStrictEqual(pageOf(rows, columns, request), {
      rows: [rows[1]!, rows[3]!],
      total: 5
    })
    assert.deepStrictEqual(names(pageOf(rows, columns, { ...request, page: 9 }).rows), ["Donut 10"])
    assert.strictEqual(pageOf(rows, columns, initialRequest({})).rows.length, 5)
  })

  it("keeps the first row shown when the page size changes", () => {
    // Rows 21–30 shown; at 25 a page, row 21 is on the first page.
    assert.strictEqual(withPageSize({ sort: null, page: 2, pageSize: 10 }, 25).page, 0)
    assert.strictEqual(withPageSize({ sort: null, page: 3, pageSize: 10 }, 5).page, 6)
  })
})
