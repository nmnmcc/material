import { Effect, Layer, Schema } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Toaster, ToasterRelay, ToastProvider } from "effect/ui/kit"
import { Button } from "@nmnmcc/material/Button"
import {
  post,
  show,
  type SnackbarData,
  SnackbarProviderProps,
  Snackbars,
  SnackbarSurface
} from "@nmnmcc/material/Snackbar"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const oneLine = "Single-line snackbar"
const twoLines = "Two-line snackbar with a longer message that wraps"

const previews: ReadonlyArray<{
  readonly demo: string
  readonly message: string
  readonly action?: string
  readonly showClose?: boolean
  readonly longerAction?: boolean
}> = [
  { demo: "one-line", message: oneLine },
  { demo: "one-line-close", message: oneLine, showClose: true },
  { demo: "one-line-action", message: oneLine, action: "Action" },
  { demo: "one-line-action-close", message: oneLine, action: "Action", showClose: true },
  { demo: "two-lines", message: twoLines },
  { demo: "two-lines-close", message: twoLines, showClose: true },
  { demo: "two-lines-action", message: twoLines, action: "Action" },
  { demo: "two-lines-action-close", message: twoLines, action: "Action", showClose: true },
  { demo: "longer-action", message: twoLines, action: "Longer action", longerAction: true },
  { demo: "longer-action-close", message: twoLines, action: "Longer action", longerAction: true, showClose: true }
]

// ---------- Controls, inside the provider's closure ----------

const examples: ReadonlyArray<{ readonly label: string; readonly data: SnackbarData }> = [
  { label: "Message", data: { id: "sent", message: "Message sent" } },
  { label: "With action", data: { id: "archived", message: "Conversation archived", action: "Undo" } },
  { label: "With close", data: { id: "offline", message: "You're offline", showClose: true, duration: "long" } },
  {
    label: "Longer action",
    data: {
      id: "storage",
      message: "Storage is almost full. Free up space to keep backing up photos.",
      action: "Manage storage",
      longerAction: true,
      showClose: true
    }
  }
]

const ControlsMessage = UiSchema.TaggedEnum({
  ClickedShow: { index: Schema.Finite },
  ClickedQueue: {},
  ClickedPost: {},
  SucceededPost: {}
})

// A stand-in for a background service: it posts through the Toaster, with
// no component in sight, after a second of "syncing".
class SyncInBackground extends Command.Service<SyncInBackground>()("gallery/SyncInBackground", {
  success: ControlsMessage
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const toaster = yield* Toaster
      return () =>
        Effect.sleep("1 second").pipe(
          Effect.andThen(post({ id: "synced", message: "Sync finished in the background" })),
          Effect.provideService(Toaster, toaster),
          Effect.as(ControlsMessage.SucceededPost())
        )
    })
  )
}

const SnackbarControls = Html.component({
  name: "SnackbarControls",
  model: Schema.Null,
  message: ControlsMessage
}).make({
  init: () => null,
  update: {
    ClickedShow: ($, { index }) => {
      const example = examples[index]
      return example === undefined ? $.model : $.send(ToastProvider, show(example.data))
    },
    ClickedQueue: ($) =>
      $.send(ToastProvider, show({ id: "queue-1", message: "First of three, shown first" }))
        .send(ToastProvider, show({ id: "queue-2", message: "Second, shown when the first has left" }))
        .send(ToastProvider, show({ id: "queue-3", message: "Third and last", action: "OK" })),
    ClickedPost: ($) => $.run(SyncInBackground.make()),
    SucceededPost: ($) => $.model
  },
  view: (h) =>
    h.div.class("demo-row").children(
      examples.map((example, index) =>
        Button(h, { label: example.label, color: "tonal", onPress: ControlsMessage.ClickedShow({ index }) }).attr(
          "data-demo",
          `show-${example.data.id}`
        )
      ),
      Button(h, { label: "Queue three", color: "outlined", onPress: ControlsMessage.ClickedQueue() }).attr(
        "data-demo",
        "show-queue"
      ),
      Button(h, { label: "Post from a service", color: "outlined", onPress: ControlsMessage.ClickedPost() }).attr(
        "data-demo",
        "show-service"
      )
    )
})

// ---------- The page ----------

const SnackbarDemoMessage = UiSchema.TaggedEnum({
  DismissedSnackbar: { id: Schema.String },
  PerformedSnackbarAction: { id: Schema.String }
})

const SnackbarDemoNoDeps = Html.component({
  name: "SnackbarDemo",
  model: Schema.Struct({ log: Schema.String }),
  message: SnackbarDemoMessage
}).make({
  init: () => ({ log: "Nothing yet" }),
  update: {
    DismissedSnackbar: ($, { id }) => $.evolve({ log: `Dismissed ${id}` }),
    PerformedSnackbarAction: ($, { id }) => $.evolve({ log: `Action on ${id}` })
  },
  view: (h, model) =>
    DemoPage(h, { title: "Snackbar" }).children(
      DemoSection(h, {
        title: "Configurations",
        children: previews.map(({ demo, ...options }) =>
          SnackbarSurface(h, options).attr("data-demo", demo).style({ width: "344px" })
        )
      }),
      ToastProvider(h, {
        key: "snackbars",
        props: SnackbarProviderProps,
        onEmit: { Dismissed: ({ id }) => SnackbarDemoMessage.DismissedSnackbar({ id }) },
        view: (toastProvider) =>
          h.section.class("demo-section").children(
            h.h2.class(className("titleLarge")).children("Show, queue and dismiss"),
            SnackbarControls(h, { key: "controls" }),
            h.p
              .class(className("bodyMedium"))
              .attr("role", "status")
              .attr("data-demo", "snackbar-log")
              .children(`Last event: ${model.log}`),
            ToasterRelay(h, { key: "relay" }),
            Snackbars(h, toastProvider, {
              onAction: (id) => SnackbarDemoMessage.PerformedSnackbarAction({ id })
            })
          )
      })
    )
})

export const SnackbarDemo = SnackbarDemoNoDeps.pipe(
  Component.provide(SyncInBackground.layer.pipe(Layer.provideMerge(Toaster.layer)))
)
