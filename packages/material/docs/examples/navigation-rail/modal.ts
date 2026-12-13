import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { NavigationRail } from "@nmnmcc/material/NavigationRail"

const Message = UiSchema.TaggedEnum({
  SelectedFolder: { folder: Schema.String },
  ToggledRail: { expanded: Schema.Boolean }
})

export const Example = Html.component({
  name: "NavigationRailModal",
  model: Schema.Struct({ folder: Schema.String, expanded: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ folder: "inbox", expanded: false }),
  update: {
    // Picking a destination also closes the modal rail.
    SelectedFolder: ($, { folder }) => $.evolve({ folder: () => folder, expanded: () => false }),
    ToggledRail: ($, { expanded }) => $.evolve({ expanded: () => expanded })
  },
  view: (h, model) =>
    h.div(
      Button(h, {
        label: "Open navigation",
        icon: "menu",
        color: "tonal",
        onPress: Message.ToggledRail({ expanded: true })
      }),
      h.span(`Showing ${model.folder}`),
      NavigationRail(h, {
        label: "Mail",
        value: model.folder,
        expanded: model.expanded,
        modal: true,
        hideWhenCollapsed: true,
        menu: { label: "Navigation menu", onToggle: (expanded) => Message.ToggledRail({ expanded }) },
        sections: [
          {
            destinations: [
              { value: "inbox", label: "Inbox", icon: "inbox" },
              { value: "sent", label: "Sent", icon: "send" },
              { value: "trash", label: "Trash", icon: "delete" }
            ]
          }
        ],
        onSelect: (folder) => Message.SelectedFolder({ folder })
      })
    )
})
