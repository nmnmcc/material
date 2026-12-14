// Bottom sheet: roles, names, handle keys, requests, and the cap at half the
// window of a modal sheet without detents
// (https://m3.material.io/components/bottom-sheets/guidelines, Visibility).
import { describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Drawer, DrawerEvents } from "effect/ui/kit"
import { Locator } from "effect/ui/testing"
import {
  BottomSheet,
  BottomSheetEvents,
  BottomSheetMessage,
  MeasureBottomSheet
} from "../src/components/BottomSheet/BottomSheet.ts"

const handle = HtmlLocator.role("button", { name: "Drag handle" })
const content = Locator.className("md-bottom-sheet__content")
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
      s.expectMount(content, MeasureBottomSheet())
        .expect(HtmlLocator.role("dialog", { name: "Share" }))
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

  it.effect("a modal sheet no taller than half the window opens at its height; the handle closes it", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(BottomSheet, { open: true, label: "Share" })
      s.mounted(content, MeasureBottomSheet, BottomSheetMessage.MeasuredSheet({ tall: false }))
        .expect(HtmlLocator.role("status"))
        .toBeAbsent()
        // A click on the grip, where the release lands on the sheet, asks to close.
        .fire(Locator.className("md-bottom-sheet__grip"), "pointerdown", { button: 0, x: 10, y: 10 })
        .fire(HtmlLocator.role("dialog"), "pointerup", { x: 11, y: 10 })
        .emitted(BottomSheetEvents.RequestedClose({ reason: "close-press" }))
    })
  )

  it.effect("a taller modal sheet opens at half the window and keeps its own two detents", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(BottomSheet, { open: true, label: "Share" })
      s.mounted(content, MeasureBottomSheet, BottomSheetMessage.MeasuredSheet({ tall: true }))
        .expect(HtmlLocator.role("status"))
        .toHaveText("Partially expanded")
        .keydown(handle, "ArrowUp")
        .emitted(BottomSheetEvents.Snapped({ snapPoint: 1 }))
        .expect(HtmlLocator.role("status"))
        .toHaveText("Expanded")
        // A swipe the drawer reports moves it too.
        .childEmit(Drawer, DrawerEvents.Snapped({ snapPoint: 0.5 }))
        .emitted(BottomSheetEvents.Snapped({ snapPoint: 0.5 }))
        .expect(HtmlLocator.role("status"))
        .toHaveText("Partially expanded")
        .keydown(handle, "End")
        .emitted(BottomSheetEvents.Snapped({ snapPoint: 1 }))
        // Once closed, it opens at half the window again.
        .childEmit(Drawer, DrawerEvents.Settled({ open: false }))
        .emitted(BottomSheetEvents.Settled({ open: false }))
        .expect(HtmlLocator.role("status"))
        .toHaveText("Partially expanded")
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
