import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { InteractiveList, List, ListIcon, ListItemButton } from "@nmnmcc/material/List"

const Message = UiSchema.TaggedEnum({ ClickedMailbox: { id: Schema.String } })

const mailboxes = [
  { id: "inbox", headline: "Inbox", icon: "inbox", count: "24" },
  { id: "starred", headline: "Starred", icon: "star", count: undefined },
  { id: "sent", headline: "Sent", icon: "send", count: undefined },
  { id: "spam", headline: "Spam", icon: "report", count: undefined, disabled: true }
]

export const Example = Html.component({
  name: "ListActions",
  model: Schema.Struct({ open: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: "inbox" }),
  update: { ClickedMailbox: ($, { id }) => $.evolve({ open: () => id }) },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", width: "320px" }).children(
      InteractiveList(h, {
        key: "mailboxes",
        props: { items: mailboxes },
        view: (list) =>
          List(h, { element: list.list(h.ul), label: "Mailboxes" }).children(
            mailboxes.map((mailbox) =>
              ListItemButton(h, {
                element: list.item(h.button, mailbox),
                headline: mailbox.headline,
                leading: [ListIcon(h, mailbox.icon, { filled: model.open === mailbox.id })],
                trailingText: mailbox.count,
                selected: model.open === mailbox.id,
                disabled: mailbox.disabled,
                onPress: Message.ClickedMailbox({ id: mailbox.id })
              }).key(mailbox.id)
            )
          )
      })
    )
})
