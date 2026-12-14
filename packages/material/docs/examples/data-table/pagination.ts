import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { DataTable, type DataTableColumn } from "@nmnmcc/material/extended/DataTable"

interface Commit {
  readonly id: string
  readonly author: string
  readonly files: number
  readonly lines: number
}

const authors = ["Ana", "Ben", "Chen", "Dara", "Eli"]

const commits: ReadonlyArray<Commit> = Array.from({ length: 23 }, (_, i) => ({
  id: (0x3f2a1 + i * 7919).toString(16),
  author: authors[(i * 3) % authors.length]!,
  files: 1 + ((i * 5) % 9),
  lines: 12 + ((i * 137) % 480)
}))

const columns: ReadonlyArray<DataTableColumn<Commit>> = [
  { id: "id", header: "Commit", value: (row) => row.id },
  { id: "author", header: "Author", value: (row) => row.author, sortable: true },
  { id: "files", header: "Files", value: (row) => row.files, numeric: true, sortable: true },
  { id: "lines", header: "Lines changed", value: (row) => row.lines, numeric: true, sortable: true }
]

const total = (pick: (row: Commit) => number) => commits.reduce((sum, row) => sum + pick(row), 0)

export const Example = Html.component({ name: "DataTablePagination", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.style({ width: "100%" }).children(
      DataTable(h, {
        label: "Commits",
        columns,
        rows: commits,
        rowId: (row) => row.id,
        initialSort: { column: "lines", direction: "descending" },
        pageSize: 5,
        pageSizes: [5, 10, 25],
        footer: {
          id: "Total",
          files: total((row) => row.files).toLocaleString("en-US"),
          lines: total((row) => row.lines).toLocaleString("en-US")
        },
        density: -1,
        locale: "en-US"
      })
    )
})
