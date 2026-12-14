import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { AdaptiveDialog } from "@nmnmcc/material/adaptive/AdaptiveDialog"
import { AdaptiveMenu } from "@nmnmcc/material/adaptive/AdaptiveMenu"
import { Button } from "@nmnmcc/material/Button"

const Message = UiSchema.TaggedEnum({
  ChangedMenu: { open: Schema.Boolean },
  PickedSort: { order: Schema.String },
  ClickedNew: {},
  ClosedDialog: {},
  SavedEvent: {}
})

// A bottom sheet and a full-screen dialog in compact windows; a menu and a
// basic dialog from medium up.
export const Example = Html.component({
  name: "AdaptiveMenuAndDialogExample",
  model: Schema.Struct({ sorting: Schema.Boolean, order: Schema.String, editing: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ sorting: false, order: "date", editing: false }),
  update: {
    ChangedMenu: ($, { open }) => $.evolve({ sorting: () => open }),
    PickedSort: ($, { order }) => $.evolve({ sorting: () => false, order: () => order }),
    ClickedNew: ($) => $.evolve({ editing: () => true }),
    ClosedDialog: ($) => $.evolve({ editing: () => false }),
    SavedEvent: ($) => $.evolve({ editing: () => false })
  },
  view: (h, model) =>
    h.div(
      AdaptiveMenu(h, {
        open: model.sorting,
        label: "Sort by",
        trigger: Button(h, { label: `Sort by ${model.order}`, icon: "sort", color: "tonal" }),
        items: [
          { value: "date", label: "Date", icon: "calendar_today" },
          { value: "sender", label: "Sender", icon: "person" },
          { value: "size", label: "Size", icon: "straighten", supportingText: "Largest first" }
        ],
        onOpenChange: (open) => Message.ChangedMenu({ open }),
        onPick: (order) => Message.PickedSort({ order })
      }),
      Button(h, { label: "New event", icon: "add", onPress: Message.ClickedNew() }),
      AdaptiveDialog(h, {
        open: model.editing,
        headline: "New event",
        content: [h.p("Pick a time and invite people.")],
        confirm: { label: "Save", onPress: Message.SavedEvent() },
        dismiss: { label: "Cancel" },
        onClose: Message.ClosedDialog()
      })
    )
})
