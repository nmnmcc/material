import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { InteractiveList, List, ListIcon, ListItem } from "@nmnmcc/material/List"

const Message = UiSchema.TaggedEnum({ SelectedSizes: { selected: Schema.Array(Schema.String) } })

const sizes = [{ id: "Small" }, { id: "Medium" }, { id: "Large" }, { id: "Family", disabled: true }]

export const Example = Html.component({
  name: "ListSelection",
  model: Schema.Struct({ selected: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ selected: ["Medium"] }),
  update: { SelectedSizes: ($, { selected }) => $.evolve({ selected: () => selected }) },
  view: (h, model) =>
    h.div
      .style({
        width: "320px",
        padding: "16px",
        borderRadius: "var(--md-sys-shape-corner-extra-large)",
        backgroundColor: "var(--md-sys-color-surface-container)"
      })
      .children(
        InteractiveList(h, {
          key: "sizes",
          props: { items: sizes, selection: "single", selected: model.selected },
          onEmit: { Selected: ({ selected }) => Message.SelectedSizes({ selected }) },
          view: (list) =>
            List(h, { element: list.list(h.ul), variant: "segmented", label: "Pizza size" })
              .style({ flex: "1" })
              .children(
                sizes.map((size) =>
                  ListItem(h, {
                    element: list.option(h.li, size),
                    headline: size.id,
                    leading: [ListIcon(h, "local_pizza")],
                    trailing: list.isSelected(size.id) ? [ListIcon(h, "check")] : [],
                    selected: list.isSelected(size.id),
                    disabled: size.disabled
                  }).key(size.id)
                )
              )
        })
      )
})
