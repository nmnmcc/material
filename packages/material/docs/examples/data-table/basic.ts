import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DataTable, type DataTableColumn } from "@nmnmcc/material/extended/DataTable"

interface Dessert {
  readonly name: string
  readonly calories: number
  readonly fat: number
  readonly carbs: number
  readonly protein: number
}

const desserts: ReadonlyArray<Dessert> = [
  { name: "Frozen yogurt", calories: 159, fat: 6, carbs: 24, protein: 4 },
  { name: "Ice cream sandwich", calories: 237, fat: 9, carbs: 37, protein: 4.3 },
  { name: "Eclair", calories: 262, fat: 16, carbs: 24, protein: 6 },
  { name: "Cupcake", calories: 305, fat: 3.7, carbs: 67, protein: 4.3 },
  { name: "Gingerbread", calories: 356, fat: 16, carbs: 49, protein: 3.9 }
]

const columns: ReadonlyArray<DataTableColumn<Dessert>> = [
  { id: "name", header: "Dessert (100g serving)", value: (row) => row.name, sortable: true },
  { id: "calories", header: "Calories", value: (row) => row.calories, numeric: true, sortable: true },
  { id: "fat", header: "Fat (g)", value: (row) => row.fat, numeric: true, sortable: true },
  { id: "carbs", header: "Carbs (g)", value: (row) => row.carbs, numeric: true, sortable: true },
  { id: "protein", header: "Protein (g)", value: (row) => row.protein, numeric: true, sortable: true }
]

const Message = UiSchema.TaggedEnum({ SelectedRows: { ids: Schema.Array(Schema.String) } })

export const Example = Html.component({
  name: "DataTableExample",
  model: Schema.Struct({ selected: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ selected: ["Eclair"] }),
  update: { SelectedRows: ($, { ids }) => $.evolve({ selected: () => ids }) },
  view: (h, model) =>
    h.div.style({ width: "100%" }).children(
      DataTable(h, {
        label: "Nutrition of desserts",
        columns,
        rows: desserts,
        rowId: (row) => row.name,
        selected: model.selected,
        onSelect: (ids) => Message.SelectedRows({ ids }),
        locale: "en-US"
      })
    )
})
