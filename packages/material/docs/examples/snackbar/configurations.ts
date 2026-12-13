import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SnackbarSurface } from "@nmnmcc/material/Snackbar"

export const Example = Html.component({
  name: "SnackbarConfigurations",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div.style({ flexDirection: "column", alignItems: "flex-start" }).children(
      SnackbarSurface(h, { message: "Message sent" }),
      SnackbarSurface(h, { message: "Conversation archived", action: "Undo" }),
      SnackbarSurface(h, { message: "You're offline", showClose: true }),
      SnackbarSurface(h, {
        message: "Storage is almost full. Free up space to keep backing up photos.",
        action: "Manage storage",
        longerAction: true,
        showClose: true
      }).style({ maxWidth: "344px" })
    )
})
