import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToastProvider } from "effect/ui/kit"
import { Button } from "@nmnmcc/material/Button"
import { dismiss, show, SnackbarProviderProps, Snackbars } from "@nmnmcc/material/Snackbar"

const UploadMessage = UiSchema.TaggedEnum({ ClickedUpload: {}, ClickedFinish: {} })

const Uploads = Html.component({ name: "Uploads", model: Schema.Null, message: UploadMessage }).make({
  init: () => null,
  update: {
    ClickedUpload: ($) =>
      $.send(ToastProvider, show({ id: "photo-1", message: "Uploading photo 1 of 2", duration: "indefinite" }))
        .send(ToastProvider, show({ id: "photo-2", message: "Uploading photo 2 of 2", duration: "indefinite" }))
        .send(ToastProvider, show({ id: "done", message: "Uploads finished", showClose: true, duration: "long" })),
    ClickedFinish: ($) => $.send(ToastProvider, dismiss("photo-1")).send(ToastProvider, dismiss("photo-2"))
  },
  view: (h) =>
    h.div(
      Button(h, { label: "Upload two photos", color: "tonal", onPress: UploadMessage.ClickedUpload() }),
      Button(h, { label: "Finish uploads", color: "outlined", onPress: UploadMessage.ClickedFinish() })
    )
})

export const Example = Html.component({
  name: "SnackbarQueue",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    ToastProvider(h, {
      props: SnackbarProviderProps,
      view: (toastProvider) => h.div(Uploads(h, { key: "uploads" }), Snackbars(h, toastProvider))
    })
})
