import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NavigationBar } from "@nmnmcc/material/NavigationBar"

const Message = UiSchema.TaggedEnum({ SelectedPage: { page: Schema.String } })

export const Example = Html.component({
  name: "NavigationBarExample",
  model: Schema.Struct({ page: Schema.String }),
  message: Message
}).make({
  init: () => ({ page: "inbox" }),
  update: {
    SelectedPage: ($, { page }) => $.evolve({ page: () => page })
  },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", width: "100%", maxWidth: "412px" }).children(
      h.p(`Showing ${model.page}`),
      NavigationBar(h, {
        label: "Main",
        value: model.page,
        destinations: [
          { value: "inbox", label: "Inbox", icon: "inbox", badge: "3", badgeLabel: "3 unread" },
          { value: "chat", label: "Chat", icon: "chat_bubble", badge: true, badgeLabel: "new messages" },
          { value: "meet", label: "Meet", icon: "videocam" },
          { value: "settings", label: "Settings", icon: "settings" }
        ],
        onSelect: (page) => Message.SelectedPage({ page })
      })
    )
})
