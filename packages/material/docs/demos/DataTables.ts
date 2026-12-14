import { Effect, Schema } from "effect"
import { Component, Query, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  DataTable,
  type DataTableColumn,
  DataTablePage,
  DataTableRequest,
  initialRequest,
  pageOf
} from "@nmnmcc/material/extended/DataTable"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const Dessert = Schema.Struct({
  name: Schema.String,
  calories: Schema.Finite,
  fat: Schema.Finite,
  carbs: Schema.Finite,
  protein: Schema.Finite
})
type Dessert = typeof Dessert.Type

const desserts: ReadonlyArray<Dessert> = [
  { name: "Frozen yogurt", calories: 159, fat: 6, carbs: 24, protein: 4 },
  { name: "Ice cream sandwich", calories: 237, fat: 9, carbs: 37, protein: 4.3 },
  { name: "Eclair", calories: 262, fat: 16, carbs: 24, protein: 6 },
  { name: "Cupcake", calories: 305, fat: 3.7, carbs: 67, protein: 4.3 },
  { name: "Gingerbread", calories: 356, fat: 16, carbs: 49, protein: 3.9 },
  { name: "Jelly bean", calories: 375, fat: 0, carbs: 94, protein: 0 },
  { name: "Lollipop", calories: 392, fat: 0.2, carbs: 98, protein: 0 },
  { name: "Honeycomb", calories: 408, fat: 3.2, carbs: 87, protein: 6.5 },
  { name: "Donut", calories: 452, fat: 25, carbs: 51, protein: 4.9 },
  { name: "KitKat", calories: 518, fat: 26, carbs: 65, protein: 7 }
]

const columns: ReadonlyArray<DataTableColumn<Dessert>> = [
  { id: "name", header: "Dessert", value: (row) => row.name, sortable: true },
  { id: "calories", header: "Calories", value: (row) => row.calories, numeric: true, sortable: true },
  { id: "fat", header: "Fat (g)", value: (row) => row.fat, numeric: true, sortable: true },
  { id: "carbs", header: "Carbs (g)", value: (row) => row.carbs, numeric: true },
  { id: "protein", header: "Protein (g)", value: (row) => row.protein, numeric: true }
]

/** Desserts a page at a time, after a pause, as a server would send them. */
class ListDesserts extends Query.Service<ListDesserts>()("demos/ListDesserts", {
  args: DataTableRequest,
  success: DataTablePage(Dessert),
  staleTime: "1 minute"
}) {
  static readonly layer = this.toLayer((request) =>
    Effect.sleep("800 millis").pipe(Effect.as(pageOf(desserts, columns, request, "en-US")))
  )
}

const Message = UiSchema.TaggedEnum({
  SelectedRows: { ids: Schema.Array(Schema.String) },
  RequestedRows: { request: DataTableRequest }
})

const frame = { width: "100%", maxWidth: "720px", minWidth: "0" } as const

const DataTablesDemoNoDeps = Html.component({
  name: "DataTablesDemo",
  model: Schema.Struct({ selected: Schema.Array(Schema.String), request: DataTableRequest }),
  message: Message,
  queries: { desserts: { query: ListDesserts, args: ({ model }) => model.request } }
}).make({
  init: () => ({ selected: ["Eclair"], request: initialRequest({ pageSize: 5 }) }),
  update: {
    SelectedRows: ($, { ids }) => $.evolve({ selected: () => ids }),
    RequestedRows: ($, { request }) => $.evolve({ request: () => request })
  },
  view: (h, model) => {
    const box = (name: string) => h.div.attr("data-demo", name).style(frame)
    return DemoPage(h, { title: "Data tables" }).children(
      DemoSection(h, {
        title: "Sortable and selectable",
        children: [
          box("basic").children(
            DataTable(h, {
              key: "basic",
              label: "Desserts",
              columns,
              rows: desserts,
              rowId: (row) => row.name,
              selected: model.selected,
              onSelect: (ids) => Message.SelectedRows({ ids }),
              pageSize: 5,
              pageSizes: [5, 10],
              locale: "en-US"
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Density",
        children: ([-1, -2, -3] as const).map((density) =>
          box(`density${density}`).children(
            DataTable(h, {
              key: `density${density}`,
              label: `Desserts at density ${density}`,
              columns: columns.slice(0, 3),
              rows: desserts.slice(0, 3),
              rowId: (row) => row.name,
              density,
              footer: { name: "Total", calories: "658", fat: "31" },
              locale: "en-US"
            })
          )
        )
      }),
      DemoSection(h, {
        title: "Loaded a page at a time",
        children: [
          box("query").children(
            DataTable(h, {
              key: "query",
              label: "Desserts from the server",
              columns,
              result: h.queries.desserts,
              request: model.request,
              onRequest: (request) => Message.RequestedRows({ request }),
              rowId: (row) => row.name,
              pageSizes: [5, 10],
              locale: "en-US"
            })
          )
        ]
      })
    )
  }
})

export const DataTablesDemo = DataTablesDemoNoDeps.pipe(Component.provide(ListDesserts.layer))
