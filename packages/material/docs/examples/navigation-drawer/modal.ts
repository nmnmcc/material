import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { NavigationDrawer } from "@nmnmcc/material/NavigationDrawer"

const Message = UiSchema.TaggedEnum({
  ClickedMenu: {},
  ClosedDrawer: {},
  SelectedFolder: { folder: Schema.String }
})

export const Example = Html.component({
  name: "NavigationDrawerModal",
  model: Schema.Struct({ folder: Schema.String, open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ folder: "inbox", open: false }),
  update: {
    ClickedMenu: ($) => $.evolve({ open: () => true }),
    ClosedDrawer: ($) => $.evolve({ open: () => false }),
    SelectedFolder: ($, { folder }) => $.evolve({ folder: () => folder, open: () => false })
  },
  view: (h, model) =>
    h.div(
      Button(h, { label: "Open navigation", icon: "menu", color: "tonal", onPress: Message.ClickedMenu() }),
      h.span(`Showing ${model.folder}`),
      NavigationDrawer(h, {
        label: "Mail",
        headline: "Mail",
        value: model.folder,
        modal: { open: model.open, onRequestClose: Message.ClosedDrawer() },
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
