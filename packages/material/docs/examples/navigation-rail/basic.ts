import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ExtendedFab } from "@nmnmcc/material/Fab"
import { NavigationRail } from "@nmnmcc/material/NavigationRail"

const Message = UiSchema.TaggedEnum({
  SelectedFolder: { folder: Schema.String },
  ToggledRail: { expanded: Schema.Boolean }
})

export const Example = Html.component({
  name: "NavigationRailExample",
  model: Schema.Struct({ folder: Schema.String, expanded: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ folder: "inbox", expanded: false }),
  update: {
    SelectedFolder: ($, { folder }) => $.evolve({ folder: () => folder }),
    ToggledRail: ($, { expanded }) => $.evolve({ expanded: () => expanded })
  },
  view: (h, model) =>
    h.div.style({ height: "560px", alignItems: "stretch" }).children(
      NavigationRail(h, {
        label: "Mail",
        value: model.folder,
        expanded: model.expanded,
        menu: { label: "Navigation menu", onToggle: (expanded) => Message.ToggledRail({ expanded }) },
        fab: (expanded) => [ExtendedFab(h, { icon: "edit", label: "Compose", expanded })],
        sections: [
          {
            destinations: [
              { value: "inbox", label: "Inbox", icon: "inbox", badge: "3", badgeLabel: "3 unread" },
              { value: "sent", label: "Sent", icon: "send" },
              { value: "drafts", label: "Drafts", icon: "draft" }
            ]
          },
          { header: "Labels", destinations: [{ value: "work", label: "Work", icon: "label" }] }
        ],
        onSelect: (folder) => Message.SelectedFolder({ folder })
      }),
      h.p(`Showing ${model.folder}`)
    )
})
