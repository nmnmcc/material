// Data tables as a user meets them: the named table, sorting, selection,
// pagination, and a table a query loads a page at a time. Behaviour from
// spec/extended/data-tables/accessibility.md.
import { layer } from "@effect/vitest"
import { Effect, Option, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import {
  DataTable,
  type DataTableColumn,
  DataTableRequest,
  initialRequest,
  pageOf
} from "../../src/extended/components/DataTable/DataTable.ts"

interface Dessert {
  readonly name: string
  readonly calories: number
}

const desserts: ReadonlyArray<Dessert> = [
  { name: "Frozen yogurt", calories: 159 },
  { name: "Ice cream sandwich", calories: 237 },
  { name: "Eclair", calories: 262 },
  { name: "Cupcake", calories: 305 },
  { name: "Gingerbread", calories: 356 }
]

const columns: ReadonlyArray<DataTableColumn<Dessert>> = [
  { id: "name", header: "Dessert", value: (row) => row.name, sortable: true },
  { id: "calories", header: "Calories", value: (row) => row.calories, numeric: true, sortable: true }
]

const Message = UiSchema.TaggedEnum({
  SelectedRows: { ids: Schema.Array(Schema.String) },
  RequestedRows: { request: DataTableRequest }
})

/** A table of rows in hand, and one served a page at a time from the caller's request. */
const Demo = Html.component({
  name: "Demo",
  model: Schema.Struct({ selected: Schema.Array(Schema.String), request: DataTableRequest }),
  message: Message
}).make({
  init: () => ({ selected: [], request: initialRequest({ pageSize: 2 }) }),
  update: {
    SelectedRows: ($, { ids }) => $.evolve({ selected: () => ids }),
    RequestedRows: ($, { request }) => $.evolve({ request: () => request })
  },
  view: (h, model) =>
    h.div(
      h.div.attr("data-test", "local").children(
        DataTable(h, {
          key: "local",
          label: "Desserts",
          columns,
          rows: desserts,
          rowId: (row) => row.name,
          selected: model.selected,
          onSelect: (ids) => Message.SelectedRows({ ids }),
          pageSize: 2,
          pageSizes: [2, 5],
          locale: "en-US"
        })
      ),
      h.div.attr("data-test", "remote").children(
        DataTable(h, {
          key: "remote",
          label: "Remote desserts",
          columns,
          result: AsyncResult.success(pageOf(desserts, columns, model.request)),
          request: model.request,
          onRequest: (request) => Message.RequestedRows({ request }),
          rowId: (row) => row.name,
          locale: "en-US"
        })
      )
    )
})

const local = Locator.attr("data-test", "local")
const remote = Locator.attr("data-test", "remote")
const header = (name: string, root: Locator.Locator) =>
  HtmlLocator.role("columnheader", { name }).pipe(Locator.inside(root))
const sortButton = (name: string, root: Locator.Locator) =>
  HtmlLocator.role("button", { name }).pipe(Locator.inside(root))
const rowHeader = (name: string, root: Locator.Locator) =>
  HtmlLocator.role("rowheader", { name }).pipe(Locator.inside(root))
const range = (root: Locator.Locator) => HtmlLocator.role("status").pipe(Locator.inside(root))

layer(TestHost.layer(), { buildPerTest: true })("DataTable", (it) => {
  it.effect("names the table by its caption, and heads each row with its first column", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(HtmlLocator.role("table", { name: "Desserts" })).toExist()
      yield* play.expect(rowHeader("Frozen yogurt", local)).toExist()
      yield* play.expect(HtmlLocator.role("cell", { name: "159" }).pipe(Locator.inside(local))).toExist()
    })
  )

  it.effect("sorts ascending, descending, then not at all, and says so on the header", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.click(sortButton("Calories", local))
      yield* play.expect(header("Calories", local)).toHaveAttribute("aria-sort", "ascending")
      yield* play.expect(rowHeader("Frozen yogurt", local)).toExist()
      yield* play.click(sortButton("Calories", local))
      yield* play.expect(header("Calories", local)).toHaveAttribute("aria-sort", "descending")
      yield* play.expect(rowHeader("Gingerbread", local)).toExist()
      yield* play.expect(rowHeader("Frozen yogurt", local)).toBeAbsent()
      yield* play.click(sortButton("Calories", local))
      yield* play.expect(header("Calories", local).pipe(Locator.and(Locator.attr("aria-sort")))).toBeAbsent()
    })
  )

  it.effect("pages through the rows and reads the range", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(range(local)).toHaveText("1–2 of 5")
      yield* play.expect(sortButton("Previous page", local)).toHaveAttribute("disabled")
      yield* play.click(sortButton("Next page", local))
      yield* play.expect(range(local)).toHaveText("3–4 of 5")
      yield* play.expect(rowHeader("Eclair", local)).toExist()
      yield* play.click(sortButton("Last page", local))
      yield* play.expect(range(local)).toHaveText("5–5 of 5")
      yield* play.expect(sortButton("Next page", local)).toHaveAttribute("disabled")
      // A new sort goes back to the first page.
      yield* play.click(sortButton("Dessert", local))
      yield* play.expect(range(local)).toHaveText("1–2 of 5")
      yield* play.expect(rowHeader("Cupcake", local)).toExist()
    })
  )

  it.effect("selects a row by its checkbox or a press on it, and every row of the page from the header", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      const box = (name: string) => HtmlLocator.role("checkbox", { name }).pipe(Locator.inside(local))
      yield* play.click(box("Select Frozen yogurt"))
      yield* play.expect(box("Select Frozen yogurt")).toHaveAttribute("aria-checked", "true")
      yield* play.expect(box("Select all rows on this page")).toHaveAttribute("aria-checked", "mixed")
      // A press on the row's other cells toggles it too.
      yield* play.click(HtmlLocator.role("cell", { name: "237" }).pipe(Locator.inside(local)))
      yield* play.expect(box("Select Ice cream sandwich")).toHaveAttribute("aria-checked", "true")
      yield* play.expect(box("Select all rows on this page")).toHaveAttribute("aria-checked", "true")
      yield* play.click(box("Select all rows on this page"))
      yield* play.expect(box("Select Frozen yogurt")).toHaveAttribute("aria-checked", "false")
      yield* play.expect(box("Select Ice cream sandwich")).toHaveAttribute("aria-checked", "false")
    })
  )

  it.effect("asks the caller for each page and sort of a query's rows", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(range(remote)).toHaveText("1–2 of 5")
      yield* play.click(sortButton("Next page", remote))
      yield* play.expect(range(remote)).toHaveText("3–4 of 5")
      yield* play.expect(rowHeader("Eclair", remote)).toExist()
      yield* play.click(sortButton("Calories", remote))
      yield* play.expect(header("Calories", remote)).toHaveAttribute("aria-sort", "ascending")
      yield* play.expect(range(remote)).toHaveText("1–2 of 5")
      // The table it doesn't own is left alone.
      yield* play.expect(range(local)).toHaveText("1–2 of 5")
    })
  )
})

const Loading = Html.component({ name: "Loading", model: Schema.Null, message: Message }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div(
      DataTable(h, {
        key: "initial",
        label: "First load",
        columns,
        result: AsyncResult.initial<{ rows: ReadonlyArray<Dessert>; total: number }>(true),
        request: initialRequest({ pageSize: 2 }),
        onRequest: (request) => Message.RequestedRows({ request }),
        rowId: (row) => row.name
      }),
      h.div.attr("data-test", "waiting").children(
        DataTable(h, {
          key: "waiting",
          label: "Next page",
          columns,
          result: AsyncResult.success(pageOf(desserts, columns, initialRequest({ pageSize: 2 })), { waiting: true }),
          request: { sort: null, page: 1, pageSize: 2 },
          onRequest: (request) => Message.RequestedRows({ request }),
          rowId: (row) => row.name
        })
      ),
      DataTable(h, {
        key: "failed",
        label: "Failed",
        columns,
        result: AsyncResult.fail("offline"),
        request: initialRequest({ pageSize: 2 }),
        onRequest: (request) => Message.RequestedRows({ request }),
        rowId: (row) => row.name
      })
    )
})

layer(TestHost.layer(), { buildPerTest: true })("DataTable loading", (it) => {
  it.effect("marks the table busy while a page loads, and keeps the last page shown", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Loading, {})
      yield* play.expect(HtmlLocator.role("table", { name: "First load" })).toHaveAttribute("aria-busy", "true")
      yield* play.expect(HtmlLocator.role("cell", { name: "Loading rows" })).toExist()
      const waiting = HtmlLocator.role("table", { name: "Next page" })
      yield* play.expect(waiting).toHaveAttribute("aria-busy", "true")
      yield* play.expect(rowHeader("Frozen yogurt", waiting)).toExist()
      yield* play
        .expect(
          HtmlLocator.role("progressbar", { name: "Loading rows" }).pipe(
            Locator.inside(Locator.attr("data-test", "waiting"))
          )
        )
        .toExist()
    })
  )

  it.effect("says when the rows couldn't be loaded", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Loading, {})
      yield* play.expect(HtmlLocator.role("alert")).toHaveText("The rows couldn't be loaded.")
      yield* play
        .expect(HtmlLocator.role("table", { name: "Failed" }).pipe(Locator.and(Locator.attr("aria-busy"))))
        .toBeAbsent()
    })
  )
})

/** A page that fails after one loaded, and rows whose ids collide with the header's own keys. */
const Edges = Html.component({ name: "Edges", model: Schema.Null, message: Message }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div(
      DataTable(h, {
        key: "refused",
        label: "Refused",
        columns,
        result: AsyncResult.failWithPrevious("offline", {
          previous: Option.some(AsyncResult.success(pageOf(desserts, columns, initialRequest({ pageSize: 2 }))))
        }),
        request: { sort: null, page: 1, pageSize: 2 },
        onRequest: (request) => Message.RequestedRows({ request }),
        rowId: (row) => row.name
      }),
      DataTable(h, {
        key: "ids",
        label: "Ids",
        columns,
        rows: desserts.slice(0, 2),
        rowId: (row) => (row.name === "Frozen yogurt" ? "all" : "select"),
        selected: [],
        onSelect: (ids) => Message.SelectedRows({ ids })
      })
    )
})

layer(TestHost.layer(), { buildPerTest: true })("DataTable edges", (it) => {
  it.effect("announces a page that fails after one loaded, in place of the stale rows", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Edges, {})
      const refused = HtmlLocator.role("table", { name: "Refused" })
      yield* play
        .expect(HtmlLocator.role("alert").pipe(Locator.inside(refused)))
        .toHaveText("The rows couldn't be loaded.")
      yield* play.expect(rowHeader("Frozen yogurt", refused)).toBeAbsent()
    })
  )

  it.effect("renders rows whatever their ids, even the header checkbox's", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Edges, {})
      const ids = HtmlLocator.role("table", { name: "Ids" })
      yield* play.expect(rowHeader("Frozen yogurt", ids)).toExist()
      yield* play.expect(HtmlLocator.role("checkbox", { name: "Select Ice cream sandwich" })).toExist()
    })
  )
})
