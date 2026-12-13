import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToastProvider } from "effect/ui/kit"
import { Button } from "@nmnmcc/material/Button"
import { show, SnackbarProviderProps, Snackbars } from "@nmnmcc/material/Snackbar"

const InboxMessage = UiSchema.TaggedEnum({ ClickedArchive: {} })

// A component inside the provider shows a snackbar by sending it a request.
const Inbox = Html.component({ name: "Inbox", model: Schema.Null, message: InboxMessage }).make({
  init: () => null,
  update: {
    ClickedArchive: ($) =>
      $.send(ToastProvider, show({ id: "archived", message: "Conversation archived", action: "Undo" }))
  },
  view: (h) => Button(h, { label: "Archive", icon: "archive", onPress: InboxMessage.ClickedArchive() })
})

const Message = UiSchema.TaggedEnum({ ClickedUndo: {}, DismissedSnackbar: { id: Schema.String } })

export const Example = Html.component({
  name: "SnackbarExample",
  model: Schema.Struct({ status: Schema.String }),
  message: Message
}).make({
  init: () => ({ status: "" }),
  update: {
    ClickedUndo: ($) => $.evolve({ status: () => "Archive undone" }),
    DismissedSnackbar: ($, { id }) => $.evolve({ status: () => `Dismissed "${id}"` })
  },
  view: (h, model) =>
    ToastProvider(h, {
      props: SnackbarProviderProps,
      onEmit: { Dismissed: ({ id }) => Message.DismissedSnackbar({ id }) },
      view: (toastProvider) =>
        h.div(
          Inbox(h, { key: "inbox" }),
          h.span(model.status),
          Snackbars(h, toastProvider, { onAction: () => Message.ClickedUndo() })
        )
    })
})
