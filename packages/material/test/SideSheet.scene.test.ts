// Side sheet: roles, names and requests.
import { describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Drawer, DrawerEvents } from "effect/ui/kit"
import { Locator } from "effect/ui/testing"
import { ReadDirection, SideSheet, SideSheetEvents } from "../src/components/SideSheet/SideSheet.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const host = Locator.className("md-side-sheet-host")
const back = HtmlLocator.role("button", { name: "Back" })
const close = HtmlLocator.role("button", { name: "Close" })

describe("SideSheet", () => {
  it.effect("is a modal dialog named by its headline, with content and actions", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(
        yield* HtmlScene.make(
          SideSheet,
          { open: true, headline: "Filters" },
          {
            slots: (h) => ({ content: h.el("p", "Pick filters"), actions: h.el("button", "Apply") })
          }
        ),
        1
      )
      s.expectMount(host, ReadDirection())
        .expect(HtmlLocator.role("dialog", { name: "Filters" }))
        .toHaveAttribute("aria-modal", "true")
        .expect(HtmlLocator.role("heading", { name: "Filters" }))
        .toExist()
        .expect(Locator.text("Pick filters"))
        .toExist()
        .expect(
          HtmlLocator.role("button", { name: "Apply" }).pipe(
            Locator.inside(Locator.className("md-side-sheet__actions"))
          )
        )
        .toExist()
        .expect(close)
        .toHaveAttribute("type", "button")
        .expect(back)
        .toBeAbsent()
        .expect(Locator.className("md-side-sheet__scrim"))
        .toExist()
    })
  )

  it.effect("the back button asks the caller to go back", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(
        yield* HtmlScene.make(SideSheet, { open: true, headline: "Size", showBack: true, side: "start" }),
        2
      )
      s.expectMount(host, ReadDirection())
        .expect(Locator.className("md-side-sheet--start"))
        .toExist()
        .click(back)
        .emitted(SideSheetEvents.RequestedBack())
    })
  )

  it.effect("passes close requests to the caller", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(SideSheet, { open: true, headline: "Filters" }), 1)
      s.expectMount(host, ReadDirection())
        .childEmit(Drawer, DrawerEvents.RequestedClose({ reason: "close-press" }))
        .emitted(SideSheetEvents.RequestedClose({ reason: "close-press" }))
        .childEmit(Drawer, DrawerEvents.RequestedClose({ reason: "swipe" }))
        .emitted(SideSheetEvents.RequestedClose({ reason: "swipe" }))
    })
  )

  it.effect("a standard sheet sits in place, with no scrim and no modality", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(
        yield* HtmlScene.make(SideSheet, { open: true, headline: "Details", modal: false }),
        1
      )
      s.expectMount(host, ReadDirection())
        .expect(Locator.className("md-side-sheet--standard"))
        .toExist()
        .expect(Locator.className("md-side-sheet__scrim"))
        .toBeAbsent()
        .expect(close)
        .toExist()
        .expect(HtmlLocator.role("dialog", { name: "Details" }))
        .toHaveAttribute("aria-modal", false)
    })
  )

  it.effect("a detached modal sheet floats", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(
        yield* HtmlScene.make(SideSheet, { open: true, headline: "Filters", detached: true }),
        1
      )
      s.expectMount(host, ReadDirection()).expect(Locator.className("md-side-sheet--detached")).toExist()
    })
  )
})
