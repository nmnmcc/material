// Snackbars: data round trip, queue, timers and dismissal.
import { assert, describe, it, layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { ToastProvider } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import {
  dismiss,
  fromToast,
  onScreen,
  show,
  type SnackbarData,
  SnackbarProviderProps,
  Snackbars,
  toToast
} from "../src/components/Snackbar/Snackbar.ts"

const item = (id: string, transitionStatus?: "starting" | "ending") => ({
  id,
  transitionStatus,
  limited: false
})

describe("Snackbar data", () => {
  it("round-trips through a toast, untimed until it shows", () => {
    const data: SnackbarData = {
      id: "storage",
      message: "Storage is almost full",
      action: "Manage storage",
      showClose: true,
      longerAction: true,
      duration: "long"
    }
    const toast = toToast(data)
    assert.deepStrictEqual(toast, {
      id: "storage",
      title: "Storage is almost full",
      description: "Manage storage",
      type: "long close stacked",
      timeout: 0
    })
    assert.deepStrictEqual(fromToast(toast), data)
  })

  it("defaults to indefinite with an action and short without", () => {
    assert.strictEqual(toToast({ id: "a", message: "Archived", action: "Undo" }).type, "indefinite")
    assert.strictEqual(toToast({ id: "b", message: "Sent" }).type, "short")
    // A longer action without an action is no layout.
    assert.strictEqual(toToast({ id: "c", message: "Sent", longerAction: true }).type, "short")
  })

  it("builds the provider's requests", () => {
    assert.deepStrictEqual(show({ id: "a", message: "Sent" }), {
      _tag: "RequestedAdd",
      toast: { id: "a", title: "Sent", type: "short", timeout: 0 }
    })
    assert.deepStrictEqual(dismiss("a"), { _tag: "RequestedClose", id: "a" })
  })

  it("shows the oldest first, and nothing new while one leaves", () => {
    // Newest first, as the provider lists them.
    assert.deepStrictEqual(
      onScreen([item("c"), item("b"), item("a")]).map((t) => t.id),
      ["a"]
    )
    assert.deepStrictEqual(
      onScreen([item("c"), item("b"), item("a", "ending")]).map((t) => t.id),
      ["a"]
    )
    assert.deepStrictEqual(onScreen([]), [])
  })
})

// ---------- The host, mounted ----------

const AppMessage = UiSchema.TaggedEnum({
  ClickedShow: { index: Schema.Finite },
  DismissedSnackbar: { id: Schema.String },
  PerformedAction: { id: Schema.String }
})

const posts: ReadonlyArray<SnackbarData> = [
  { id: "sent", message: "Message sent" },
  { id: "archived", message: "Conversation archived", action: "Undo" },
  { id: "offline", message: "You're offline", showClose: true }
]

const Controls = Html.component({ name: "Controls", model: Schema.Null, message: AppMessage }).make({
  init: () => null,
  update: {
    ClickedShow: ($, { index }) => {
      const data = posts[index]
      return data === undefined ? $.model : $.send(ToastProvider, show(data))
    },
    DismissedSnackbar: ($) => $.model,
    PerformedAction: ($) => $.model
  },
  view: (h) =>
    h.div(
      posts.map((data, index) => h.button.on("click", AppMessage.ClickedShow({ index })).children(`Show ${data.id}`))
    )
})

const App = Html.component({
  name: "App",
  model: Schema.Struct({ log: Schema.Array(Schema.String) }),
  message: AppMessage
}).make({
  init: () => ({ log: [] }),
  update: {
    ClickedShow: ($) => $.model,
    DismissedSnackbar: ($, { id }) => $.evolve({ log: (log) => [...log, `dismissed ${id}`] }),
    PerformedAction: ($, { id }) => $.evolve({ log: (log) => [...log, `action ${id}`] })
  },
  view: (h, model) =>
    ToastProvider(h, {
      props: SnackbarProviderProps,
      onEmit: { Dismissed: ({ id }) => AppMessage.DismissedSnackbar({ id }) },
      view: (toastProvider) =>
        h.div(
          Controls(h, {}),
          h.output.children(model.log.join(", ")),
          Snackbars(h, toastProvider, { onAction: (id) => AppMessage.PerformedAction({ id }) })
        )
    })
})

const snackbar = (name: string) => HtmlLocator.role("dialog", { name })
const log = HtmlLocator.role("status")

layer(TestHost.layer(), { buildPerTest: true })("Snackbars", (hosted) => {
  hosted.effect("shows a snackbar in a polite live region, and its short duration starts once it shows", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(App, {})
      yield* play.click("Show sent")
      yield* play.expect(HtmlLocator.role("region", { name: "Notifications" })).toHaveAttribute("aria-live", "polite")
      yield* play.expect(snackbar("Message sent")).toHaveAttribute("class", /md-snackbar/)
      yield* play.expect(snackbar("Message sent")).toHaveAttribute("data-type", "short")
      yield* TestClock.adjust("3999 millis")
      yield* play.expect(snackbar("Message sent")).toExist()
      yield* TestClock.adjust("1 millis")
      yield* play.expect(snackbar("Message sent")).toHaveAttribute("data-ending-style", "")
      yield* play.expect(log).toHaveText("dismissed sent")
    })
  )

  hosted.effect("queues snackbars: the next shows once the first has gone", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(App, {})
      yield* play.click("Show sent")
      yield* play.click("Show offline")
      yield* play.expect(snackbar("Message sent")).toExist()
      yield* play.expect(snackbar("You're offline")).toBeAbsent()
    })
  )

  hosted.effect("an action stays until pressed, reports the press and dismisses", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(App, {})
      yield* play.click("Show archived")
      yield* play.expect(snackbar("Conversation archived")).toHaveAccessibleName("Conversation archived")
      yield* TestClock.adjust("60 seconds")
      yield* play.expect(snackbar("Conversation archived")).toHaveAttribute("data-ending-style", false)
      yield* play.click(HtmlLocator.role("button", { name: "Undo" }))
      yield* play.expect(log).toHaveText("dismissed archived, action archived")
    })
  )

  hosted.effect("the close affordance dismisses", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(App, {})
      yield* play.click("Show offline")
      yield* play.click(HtmlLocator.role("button", { name: "Dismiss" }))
      yield* play.expect(log).toHaveText("dismissed offline")
      yield* play.expect(Locator.className("md-snackbar__close")).toHaveAttribute("type", "button")
    })
  )
})
