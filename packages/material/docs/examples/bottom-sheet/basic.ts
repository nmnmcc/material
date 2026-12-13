import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { BottomSheet } from "@nmnmcc/material/BottomSheet"
import { Button } from "@nmnmcc/material/Button"
import { List, ListIcon, ListItemButton } from "@nmnmcc/material/List"

const Message = UiSchema.TaggedEnum({ ClickedShare: {}, PickedTarget: { target: Schema.String }, ClosedSheet: {} })

const targets = [
  { id: "Messages", icon: "chat" },
  { id: "Email", icon: "mail" },
  { id: "Copy link", icon: "link" }
]

export const Example = Html.component({
  name: "BottomSheetExample",
  model: Schema.Struct({ open: Schema.Boolean, shared: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, shared: "Not shared yet" }),
  update: {
    ClickedShare: ($) => $.evolve({ open: () => true }),
    PickedTarget: ($, { target }) => $.evolve({ open: () => false, shared: () => `Shared by ${target}` }),
    ClosedSheet: ($) => $.evolve({ open: () => false })
  },
  view: (h, model) =>
    h.div(
      Button(h, { label: "Share", icon: "share", onPress: Message.ClickedShare() }),
      h.span(model.shared),
      BottomSheet(h, {
        props: { open: model.open, label: "Share" },
        slots: {
          content: List(h, { label: "Share to" }).children(
            targets.map((target) =>
              ListItemButton(h, {
                headline: target.id,
                leading: [ListIcon(h, target.icon)],
                onPress: Message.PickedTarget({ target: target.id })
              }).key(target.id)
            )
          )
        },
        onEmit: { RequestedClose: () => Message.ClosedSheet(), Snapped: () => undefined, Settled: () => undefined }
      })
    )
})
