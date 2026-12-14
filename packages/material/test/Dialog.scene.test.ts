// Dialog: roles, names and close requests.
import { describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Dialog as KitDialog, DialogEvents as DialogEventsKit } from "effect/ui/kit"
import { Locator } from "effect/ui/testing"
import { Dialog, DialogEvents, TrackScrollEdges } from "../src/components/Dialog/Dialog.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const scroller = Locator.className("md-dialog__scroller")

describe("Dialog", () => {
  it.effect("a basic dialog is an alertdialog named by its headline and described by its supporting text", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(
        Dialog,
        { open: true, headline: "Reset settings?", supportingText: "Preferences go back to their defaults." },
        { slots: (h) => ({ actions: [h.el("button", "Cancel"), h.el("button", "Accept")] }) }
      )
      s.expectMount(scroller, TrackScrollEdges())
        .expect(HtmlLocator.role("alertdialog", { name: "Reset settings?" }))
        .toHaveAttribute("aria-modal", "true")
        .expect(HtmlLocator.role("heading", { name: "Reset settings?" }))
        .toExist()
        .expect(Locator.text("Preferences go back to their defaults."))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Accept" }))
        .toExist()
    })
  )

  it.effect("draws nothing while closed", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Dialog, { open: false, headline: "Hidden" })
      s.expect(HtmlLocator.role("dialog")).toBeAbsent()
    })
  )

  it.effect("an alert dialog has the alertdialog role", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Dialog, { open: true, alert: true, icon: "delete", headline: "Discard draft?" })
      s.expectMount(scroller, TrackScrollEdges())
        .expect(HtmlLocator.role("alertdialog", { name: "Discard draft?" }))
        .toExist()
        .expect(Locator.className("md-dialog--hero"))
        .toExist()
    })
  )

  it.effect("a dialog without a headline takes its label", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Dialog, { open: true, label: "Pick a color" })
      s.expectMount(scroller, TrackScrollEdges())
        .expect(HtmlLocator.role("alertdialog", { name: "Pick a color" }))
        .toExist()
    })
  )

  it.effect("passes close requests to the caller, who decides", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Dialog, { open: true, headline: "Unsaved changes" })
      s.expectMount(scroller, TrackScrollEdges())
        .childEmit(KitDialog, DialogEventsKit.RequestedClose({ reason: "escape-key" }))
        .emitted(DialogEvents.RequestedClose({ reason: "escape-key" }))
        .childEmit(KitDialog, DialogEventsKit.RequestedClose({ reason: "outside-press" }))
        .emitted(DialogEvents.RequestedClose({ reason: "outside-press" }))
        // The dialog stays until the caller changes `open`.
        .expect(HtmlLocator.role("alertdialog", { name: "Unsaved changes" }))
        .toExist()
    })
  )

  it.effect("a full-screen dialog has a close button and the actions in its top bar", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(
        yield* HtmlScene.make(
          Dialog,
          { open: true, variant: "fullScreen", headline: "New event" },
          { slots: (h) => ({ actions: h.el("button", "Save") }) }
        ),
        1
      )
      s.expectMount(scroller, TrackScrollEdges())
        .expect(HtmlLocator.role("button", { name: "Close" }))
        .toHaveAttribute("type", "button")
        .expect(
          HtmlLocator.role("button", { name: "Save" }).pipe(Locator.inside(Locator.className("md-dialog__top-bar")))
        )
        .toExist()
        // Without buttons for it, the bottom action bar is empty and takes no room.
        .expect(Locator.className("md-dialog__action-bar"))
        .toHaveText("")
    })
  )

  // https://m3.material.io/components/dialogs/specs: the full-screen dialog's bottom action bar.
  it.effect("a full-screen dialog puts the actionBar slot in its bottom action bar", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(
        yield* HtmlScene.make(
          Dialog,
          { open: true, variant: "fullScreen", headline: "New event" },
          { slots: (h) => ({ actions: h.el("button", "Save"), actionBar: h.el("button", "Discard") }) }
        ),
        1
      )
      s.expectMount(scroller, TrackScrollEdges())
        .expect(
          HtmlLocator.role("button", { name: "Discard" }).pipe(
            Locator.inside(Locator.className("md-dialog__action-bar"))
          )
        )
        .toExist()
    })
  )
})
