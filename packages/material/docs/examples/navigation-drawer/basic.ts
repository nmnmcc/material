import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NavigationDrawer } from "@nmnmcc/material/NavigationDrawer"

const Message = UiSchema.TaggedEnum({ SelectedFolder: { folder: Schema.String } })

export const Example = Html.component({
  name: "NavigationDrawerExample",
  model: Schema.Struct({ folder: Schema.String }),
  message: Message
}).make({
  init: () => ({ folder: "inbox" }),
  update: {
    SelectedFolder: ($, { folder }) => $.evolve({ folder: () => folder })
  },
  view: (h, model) =>
    h.div.style({ alignItems: "flex-start" }).children(
      NavigationDrawer(h, {
        label: "Mail",
        headline: "Mail",
        value: model.folder,
        sections: [
          {
            destinations: [
              { value: "inbox", label: "Inbox", icon: "inbox", badge: "24", badgeLabel: "24 unread" },
              { value: "sent", label: "Sent", icon: "send" },
              { value: "favorites", label: "Favorites", icon: "favorite" }
            ]
          },
          {
            header: "Labels",
            destinations: [
              { value: "family", label: "Family", icon: "label" },
              { value: "work", label: "Work", icon: "label" }
            ]
          }
        ],
        onSelect: (folder) => Message.SelectedFolder({ folder })
      }),
      h.p(`Showing ${model.folder}`)
    )
})
