// Adaptive dialog: full-screen in windows of compact width or height only,
// actions placed by role, and a swap that keeps the dialog open.
// https://m3.material.io/components/dialogs/guidelines (full-screen, adaptive design)
import { assert, describe, it, layer } from "@effect/vitest"
import { Effect, Layer, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay, TestMediaQueries } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { type Breakpoint, breakpoints, heightMediaQuery, mediaQuery } from "../../src/adaptive/Breakpoint.ts"
import { AdaptiveDialog, dialogVariant } from "../../src/adaptive/components/AdaptiveDialog/AdaptiveDialog.ts"

const EventMessage = UiSchema.TaggedEnum({ Opened: {}, Closed: {}, Saved: {} })

const Calendar = Html.component({
  name: "Calendar",
  model: Schema.Struct({ open: Schema.Boolean, log: Schema.String }),
  message: EventMessage
}).make({
  init: () => ({ open: true, log: "" }),
  update: {
    Opened: ($) => $.evolve({ open: true }),
    Closed: ($) => $.evolve({ open: false, log: (log) => `${log}closed;` }),
    Saved: ($) => $.evolve({ open: false, log: (log) => `${log}saved;` })
  },
  view: (h, model) =>
    h.div(
      h.output(`log: ${model.log}`),
      AdaptiveDialog(h, {
        open: model.open,
        headline: "New event",
        content: [h.p("Pick a time.")],
        confirm: { label: "Save", onPress: EventMessage.Saved() },
        dismiss: { label: "Cancel" },
        onClose: EventMessage.Closed()
      })
    )
})

// A window of medium height unless a test says otherwise.
const at = (breakpoint: Breakpoint) =>
  Effect.andThen(
    TestMediaQueries.set(heightMediaQuery("medium"), true),
    TestMediaQueries.set(mediaQuery(breakpoint), true)
  )
const fullScreen = HtmlLocator.role("dialog", { name: "New event" })
const basic = HtmlLocator.role("alertdialog", { name: "New event" })
const button = (name: string) => HtmlLocator.role("button", { name })

describe("dialogVariant", () => {
  it("full-screen in compact windows only, by width or by height", () => {
    assert.deepStrictEqual(
      breakpoints.map((breakpoint) => dialogVariant(breakpoint)),
      ["fullScreen", "basic", "basic", "basic", "basic"]
    )
    assert.deepStrictEqual(
      breakpoints.map((breakpoint) => dialogVariant(breakpoint, "compact")),
      ["fullScreen", "fullScreen", "fullScreen", "fullScreen", "fullScreen"]
    )
    assert.strictEqual(dialogVariant("expanded", "expanded"), "basic")
  })
})

layer(Layer.merge(TestHost.layer(), TestMediaQueries.layer), { buildPerTest: true })("AdaptiveDialog", (hosted) => {
  hosted.effect("compact: full-screen, Save in the top bar and the close button in place of Cancel", () =>
    Effect.gen(function* () {
      yield* at("compact")
      const play = yield* HtmlPlay.make(Calendar, {})
      yield* play.expect(fullScreen).toExist()
      yield* play.expect(button("Cancel")).toBeAbsent()
      yield* play.expect(Locator.inside(Locator.className("md-dialog__top-bar"), button("Save"))).toExist()
      yield* play.click(button("Close"))
      yield* play.expect(Locator.text("log: closed;")).toExist()
      yield* play.expect(fullScreen).toBeAbsent()
    })
  )

  hosted.effect("medium and up: basic, with Cancel then Save at the end", () =>
    Effect.gen(function* () {
      yield* at("medium")
      const play = yield* HtmlPlay.make(Calendar, {})
      yield* play.expect(basic).toExist()
      yield* play.expect(button("Close")).toBeAbsent()
      yield* play.expect(Locator.className("md-dialog__actions")).toHaveText("CancelSave")
      yield* play.click(button("Cancel"))
      yield* play.expect(Locator.text("log: closed;")).toExist()
    })
  )

  hosted.effect("a short window: full-screen even when wide", () =>
    Effect.gen(function* () {
      yield* TestMediaQueries.set(heightMediaQuery("compact"), true)
      yield* TestMediaQueries.set(mediaQuery("expanded"), true)
      const play = yield* HtmlPlay.make(Calendar, {})
      yield* play.expect(fullScreen).toExist()
    })
  )

  hosted.effect("the confirming action sends its own message", () =>
    Effect.gen(function* () {
      yield* at("expanded")
      const play = yield* HtmlPlay.make(Calendar, {})
      yield* play.click(button("Save"))
      yield* play.expect(Locator.text("log: saved;")).toExist()
    })
  )

  hosted.effect("stays open while the window crosses 600dp", () =>
    Effect.gen(function* () {
      yield* at("compact")
      const play = yield* HtmlPlay.make(Calendar, {})
      yield* play.expect(fullScreen).toExist()
      yield* TestMediaQueries.set(mediaQuery("compact"), false)
      yield* at("medium")
      yield* TestHost.settle
      yield* play.expect(basic).toExist()
      yield* play.expect(Locator.text("log: ")).toExist()
    })
  )
})
