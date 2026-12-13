import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Badge, BadgeAnchor } from "@nmnmcc/material/Badge"
import { Button } from "@nmnmcc/material/Button"
import { Icon } from "@nmnmcc/material/Icon"

const Message = UiSchema.TaggedEnum({ ReceivedMail: {}, ClickedRead: {} })

export const Example = Html.component({
  name: "BadgeExample",
  model: Schema.Struct({ unread: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ unread: 3 }),
  update: {
    ReceivedMail: ($) => $.evolve({ unread: (unread) => unread + 1 }),
    ClickedRead: ($) => $.evolve({ unread: () => 0 })
  },
  view: (h, model) =>
    h.div(
      BadgeAnchor(h, {
        badge: model.unread === 0 ? null : Badge(h, { value: model.unread, label: `${model.unread} unread` }),
        children: [Icon(h, "mail")]
      }),
      Button(h, { label: "Receive", color: "tonal", onPress: Message.ReceivedMail() }),
      Button(h, { label: "Mark all read", color: "text", onPress: Message.ClickedRead() })
    )
})
