import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { Checkbox } from "@nmnmcc/material/Checkbox"
import { Dialog } from "@nmnmcc/material/Dialog"
import { List, ListItemLabel, ListMonogram } from "@nmnmcc/material/List"

const Message = UiSchema.TaggedEnum({
  ClickedShare: {},
  ToggledContact: { name: Schema.String, on: Schema.Boolean },
  ClosedDialog: {}
})

const contacts = ["Alex", "Blake", "Casey", "Drew"]

export const Example = Html.component({
  name: "DialogListExample",
  model: Schema.Struct({ open: Schema.Boolean, picked: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, picked: ["Alex"] }),
  update: {
    ClickedShare: ($) => $.evolve({ open: () => true }),
    ToggledContact: ($, { name, on }) =>
      $.evolve({ picked: (picked) => (on ? [...picked, name] : picked.filter((x) => x !== name)) }),
    ClosedDialog: ($) => $.evolve({ open: () => false })
  },
  view: (h, model) =>
    h.div(
      Button(h, { label: "Share", icon: "share", onPress: Message.ClickedShare() }),
      h.span(`Shared with ${model.picked.join(", ") || "nobody"}`),
      Dialog(h, {
        props: {
          open: model.open,
          headline: "Share with",
          supportingText: "Pick who can see this album.",
          flush: true
        },
        slots: {
          content: List(h, { style: "baseline", label: "Contacts" }).children(
            contacts.map((name) =>
              ListItemLabel(h, {
                headline: name,
                leading: [ListMonogram(h, { initial: name[0]! })],
                trailing: [
                  Checkbox(h, {
                    key: name,
                    checked: model.picked.includes(name),
                    onToggle: (on) => Message.ToggledContact({ name, on })
                  })
                ]
              }).key(name)
            )
          ),
          actions: [Button(h, { label: "Done", color: "text", onPress: Message.ClosedDialog() })]
        },
        onEmit: { RequestedClose: () => Message.ClosedDialog(), Settled: () => undefined }
      })
    )
})
