// Bottom sheet: roles, names, handle keys and requests.
import { describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Drawer, DrawerEvents } from "effect/ui/kit"
import { Locator } from "effect/ui/testing"
import { BottomSheet, BottomSheetEvents } from "../src/components/BottomSheet/BottomSheet.ts"

const handle = HtmlLocator.role("button", { name: "Drag handle" })
const detents = { open: true, label: "Share", snapPoints: [0.5, 1], snapPoint: 0.5 } as const

describe("BottomSheet", () => {
  it.effect("is a modal dialog named by its label, with the content slot", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(
        BottomSheet,
        { open: true, label: "Share" },
        {
          slots: (h) => ({ content: h.el("p", "Pick a target") })
        }
      )
      s.expect(HtmlLocator.role("dialog", { name: "Share" }))
        .toHaveAttribute("aria-modal", "true")
        .expect(Locator.text("Pick a target"))
        .toExist()
        .expect(Locator.className("md-bottom-sheet__scrim"))
        .toExist()
        // Without detents the handle closes the sheet.
        .expect(handle)
        .toHaveAttribute("type", "button")
        .expect(HtmlLocator.role("status"))
        .toBeAbsent()
    })
  )

  it.effect("a standard sheet has no scrim and isn't modal", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(BottomSheet, { open: true, label: "Now playing", modal: false })
      s.expect(Locator.className("md-bottom-sheet--standard"))
        .toExist()
        .expect(Locator.className("md-bottom-sheet__scrim"))
        .toBeAbsent()
    })
  )

  it.effect("with detents the handle is a button that announces the detent", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(BottomSheet, detents)
      s.expect(handle)
        .toHaveAttribute("type", "button")
        .expect(HtmlLocator.role("status"))
        .toHaveText("Partially expanded")
    })
  )

  it.effect("arrow keys on the handle move one detent", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(BottomSheet, detents)
      s.keydown(handle, "ArrowUp")
        .emitted(BottomSheetEvents.Snapped({ snapPoint: 1 }))
        // Already at the lowest detent: ArrowDown asks nothing.
        .keydown(handle, "ArrowDown")
        .keydown(handle, "End")
        .emitted(BottomSheetEvents.Snapped({ snapPoint: 1 }))
    })
  )

  it.effect("at the tallest detent the status says expanded", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(BottomSheet, { ...detents, snapPoint: 1, snapLabels: ["Half", "Full"] })
      s.expect(HtmlLocator.role("status"))
        .toHaveText("Full")
        .keydown(handle, "ArrowDown")
        .emitted(BottomSheetEvents.Snapped({ snapPoint: 0.5 }))
    })
  )

  it.effect("passes swipes and close requests to the caller", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(BottomSheet, detents)
      s.childEmit(Drawer, DrawerEvents.RequestedClose({ reason: "swipe" }))
        .emitted(BottomSheetEvents.RequestedClose({ reason: "swipe" }))
        .childEmit(Drawer, DrawerEvents.Snapped({ snapPoint: 1 }))
        .emitted(BottomSheetEvents.Snapped({ snapPoint: 1 }))
    })
  )
})
