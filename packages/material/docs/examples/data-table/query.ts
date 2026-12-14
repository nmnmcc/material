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

const Order = Schema.Struct({ id: Schema.String, customer: Schema.String, items: Schema.Int, total: Schema.Finite })
type Order = typeof Order.Type

const customers = ["Acme", "Globex", "Initech", "Umbrella", "Hooli", "Stark", "Wayne"]

/** What the server holds: 137 orders, which never all reach the browser. */
const orders: ReadonlyArray<Order> = Array.from({ length: 137 }, (_, i) => ({
  id: `#${10_400 + i}`,
  customer: customers[(i * 5) % customers.length]!,
  items: 1 + ((i * 7) % 12),
  total: Math.round(((i * 7919) % 90_000) + 1_200) / 100
}))

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

const columns: ReadonlyArray<DataTableColumn<Order>> = [
  { id: "id", header: "Order", value: (row) => row.id, sortable: true },
  { id: "customer", header: "Customer", value: (row) => row.customer, sortable: true },
  { id: "items", header: "Items", value: (row) => row.items, numeric: true, sortable: true },
  {
    id: "total",
    header: "Total",
    value: (row) => row.total,
    numeric: true,
    sortable: true,
    cell: (row) => usd.format(row.total)
  }
]

/**
 * One page of orders, keyed by the whole request: every page and sort is
 * cached on its own, so going back shows it at once. The fetcher stands in
 * for a server, which would sort and slice in its database.
 */
class ListOrders extends Query.Service<ListOrders>()("examples/ListOrders", {
  args: DataTableRequest,
  success: DataTablePage(Order),
  staleTime: "1 minute"
}) {
  static readonly layer = this.toLayer((request) =>
    Effect.sleep("600 millis").pipe(Effect.as(pageOf(orders, columns, request, "en-US")))
  )
}

const Message = UiSchema.TaggedEnum({ RequestedOrders: { request: DataTableRequest } })

const OrdersNoDeps = Html.component({
  name: "DataTableQuery",
  // The Model holds what the user asked for; the rows live in the query.
  model: Schema.Struct({ request: DataTableRequest }),
  message: Message,
  queries: {
    orders: { query: ListOrders, args: ({ model }) => model.request }
  }
}).make({
  init: () => ({ request: initialRequest({ pageSize: 10 }) }),
  update: { RequestedOrders: ($, { request }) => $.evolve({ request: () => request }) },
  view: (h, model) =>
    h.div.style({ width: "100%" }).children(
      DataTable(h, {
        label: "Orders",
        columns,
        // While the next page loads, the last one stays under a progress indicator.
        result: h.queries.orders,
        request: model.request,
        onRequest: (request) => Message.RequestedOrders({ request }),
        rowId: (row) => row.id,
        pageSizes: [10, 25, 50],
        locale: "en-US"
      })
    )
})

export const Example = OrdersNoDeps.pipe(Component.provide(ListOrders.layer))
