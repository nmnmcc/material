import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TreeView, type TreeItem } from "@nmnmcc/material/extended/TreeView"

const places: ReadonlyArray<TreeItem> = [
  {
    id: "europe",
    label: "Europe",
    children: [
      {
        id: "france",
        label: "France",
        children: [
          { id: "paris", label: "Paris" },
          { id: "lyon", label: "Lyon" }
        ]
      },
      {
        id: "italy",
        label: "Italy",
        children: [
          { id: "rome", label: "Rome" },
          { id: "milan", label: "Milan" }
        ]
      }
    ]
  },
  {
    id: "asia",
    label: "Asia",
    children: [
      {
        id: "japan",
        label: "Japan",
        children: [
          { id: "tokyo", label: "Tokyo" },
          { id: "kyoto", label: "Kyoto" }
        ]
      }
    ]
  }
]

const Message = UiSchema.TaggedEnum({ CheckedPlaces: { ids: Schema.Array(Schema.String) } })

export const Example = Html.component({
  name: "TreeViewCheckboxesExample",
  model: Schema.Struct({ checked: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ checked: ["italy", "rome", "milan"] }),
  update: { CheckedPlaces: ($, { ids }) => $.evolve({ checked: () => ids }) },
  view: (h, model) =>
    h.div.style({ width: "100%", maxWidth: "360px" }).children(
      TreeView(h, {
        label: "Destinations",
        items: places,
        initialExpanded: ["europe", "italy"],
        selection: "multiple",
        selected: model.checked,
        onSelect: (ids) => Message.CheckedPlaces({ ids })
      })
    )
})
