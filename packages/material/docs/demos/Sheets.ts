import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Html as H } from "effect/ui/html"
import { DrawerSnapPoint } from "effect/ui/kit"
import { BottomSheet } from "@nmnmcc/material/BottomSheet"
import { Button } from "@nmnmcc/material/Button"
import { Icon } from "@nmnmcc/material/Icon"
import { SideSheet } from "@nmnmcc/material/SideSheet"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const Which = Schema.Literals([
  "bottomModal",
  "bottomTall",
  "bottomDetents",
  "bottomStandard",
  "sideModal",
  "sideStart",
  "sideDetached"
])
type Which = typeof Which.Type

const SheetsDemoMessage = UiSchema.TaggedEnum({
  ClickedOpen: { which: Which },
  ClickedDismiss: {},
  RequestedCloseSheet: { reason: Schema.String },
  SnappedSheet: { snapPoint: DrawerSnapPoint },
  ToggledStandardSide: {},
  ClickedBack: {}
})

const shareTargets = ["Messages", "Mail", "Drive", "Photos", "Keep", "Calendar", "Contacts", "Chat"]
const icons = ["sms", "mail", "add_to_drive", "photo", "lightbulb", "event", "person", "chat"]

const paragraph = <M>(h: Html.H<M>, text: string) =>
  h.p.class(className("bodyMedium")).style({ margin: "0 0 16px" }).children(text)

// Demo-only content for the sheets: a grid of share targets.
const targets = <M>(h: Html.H<M>, count: number) =>
  h.div
    .style({ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "24px 8px", padding: "8px 16px 24px" })
    .children(
      shareTargets.slice(0, count).map((name, i) =>
        h.div
          .key(name)
          .style({ display: "grid", justifyItems: "center", gap: "8px" })
          .children(
            h.span
              .style({
                display: "grid",
                placeItems: "center",
                width: "56px",
                height: "56px",
                borderRadius: "16px",
                background: "var(--md-sys-color-secondary-container)",
                color: "var(--md-sys-color-on-secondary-container)"
              })
              .children(Icon(h, icons[i]!)),
            h.span.class(className("labelMedium")).style({ color: "var(--md-sys-color-on-surface)" }).children(name)
          )
      )
    )

// Demo-only content that makes a sheet taller than half the window, or than all of it.
const conversations = <M>(h: Html.H<M>, count: number) =>
  h.div
    .style({ padding: "0 16px 24px" })
    .children(...Array.from({ length: count }, (_, i) => paragraph(h, `Recent conversation ${i + 1}`)))

export const SheetsDemo = H.component({
  name: "SheetsDemo",
  model: Schema.Struct({
    open: Schema.NullOr(Which),
    snapPoint: DrawerSnapPoint,
    standardSide: Schema.Boolean,
    log: Schema.String
  }),
  message: SheetsDemoMessage
}).make({
  init: () => ({ open: null, snapPoint: 0.5, standardSide: true, log: "" }),
  update: {
    ClickedOpen: ($, { which }) => $.evolve({ open: which, snapPoint: 0.5 }),
    ClickedDismiss: ($) => $.evolve({ open: null, log: "Closed by an action" }),
    // The standard bottom sheet stays: it refuses a swipe down.
    RequestedCloseSheet: ($, { reason }) =>
      $.model.open === "bottomStandard" && reason === "swipe"
        ? $.evolve({ log: "Refused a close request: swipe" })
        : $.evolve({ open: null, log: `Closed on request: ${reason}` }),
    SnappedSheet: ($, { snapPoint }) => $.evolve({ snapPoint, log: `Snapped to ${snapPoint}` }),
    ToggledStandardSide: ($) => $.evolve({ standardSide: (open) => !open }),
    ClickedBack: ($) => $.evolve({ log: "Back pressed" })
  },
  view: (h, model) => {
    const open = (which: Which, label: string) =>
      Button(h, { label, color: "tonal", onPress: SheetsDemoMessage.ClickedOpen({ which }) }).attrs({
        "data-demo": `open-${which}`
      })
    const close = (label: string, color: "filled" | "outlined" | "text" = "filled") =>
      Button(h, { label, color, onPress: SheetsDemoMessage.ClickedDismiss() })
    const onEmitBottom = {
      RequestedClose: ({ reason }: { readonly reason: string }) => SheetsDemoMessage.RequestedCloseSheet({ reason }),
      Snapped: ({ snapPoint }: { readonly snapPoint: DrawerSnapPoint }) =>
        SheetsDemoMessage.SnappedSheet({ snapPoint }),
      Settled: () => undefined
    }
    const onEmitSide = {
      RequestedClose: ({ reason }: { readonly reason: string }) => SheetsDemoMessage.RequestedCloseSheet({ reason }),
      RequestedBack: () => SheetsDemoMessage.ClickedBack(),
      Settled: () => undefined
    }
    const sideActions = [close("Save"), close("Cancel", "outlined")]
    const sideContent = [
      paragraph(h, "Side sheets show secondary content anchored to the side of the screen."),
      paragraph(h, "Swipe toward the edge, press Escape or the scrim, or use the close button to dismiss.")
    ]
    return DemoPage(h, { title: "Sheets" }).children(
      DemoSection(h, {
        title: "Bottom sheets",
        children: [
          open("bottomModal", "Modal"),
          open("bottomTall", "Modal, tall content"),
          open("bottomDetents", "Modal with detents"),
          open("bottomStandard", "Standard")
        ]
      }),
      DemoSection(h, {
        title: "Side sheets",
        children: [
          open("sideModal", "Modal"),
          open("sideStart", "Modal, start, with back"),
          open("sideDetached", "Detached"),
          Button(h, {
            label: model.standardSide ? "Hide standard sheet" : "Show standard sheet",
            color: "outlined",
            onPress: SheetsDemoMessage.ToggledStandardSide()
          }).attrs({ "data-demo": "toggle-standard-side" })
        ]
      }),
      DemoSection(h, {
        title: "Standard side sheet",
        children: [
          h.div
            .attr("data-demo", "standard-side-frame")
            .style({
              display: "flex",
              width: "900px",
              maxWidth: "100%",
              height: "480px",
              border: "1px solid var(--md-sys-color-outline-variant)",
              borderRadius: "12px",
              overflow: "hidden"
            })
            .children(
              h.div
                .style({ flex: "1", padding: "24px", minWidth: "0" })
                .children(paragraph(h, "Page content. The standard side sheet sits beside it and pushes it aside.")),
              SideSheet(h, {
                key: "standard",
                props: { open: model.standardSide, modal: false, headline: "Title" },
                slots: { content: sideContent, actions: sideActions },
                onEmit: {
                  RequestedClose: () => SheetsDemoMessage.ToggledStandardSide(),
                  RequestedBack: () => undefined,
                  Settled: () => undefined
                }
              })
            )
        ]
      }),
      h.p.attr("role", "status").attr("data-demo", "log").children(model.log),
      BottomSheet(h, {
        key: "bottomModal",
        props: { open: model.open === "bottomModal", label: "Share" },
        slots: { content: targets(h, 8) },
        onEmit: onEmitBottom
      }),
      // Taller than half the window and without detents: it opens at half and keeps its own.
      BottomSheet(h, {
        key: "bottomTall",
        props: { open: model.open === "bottomTall", label: "Share" },
        slots: { content: [targets(h, 8), conversations(h, 32)] },
        onEmit: onEmitBottom
      }),
      BottomSheet(h, {
        key: "bottomDetents",
        props: {
          open: model.open === "bottomDetents",
          label: "Share",
          snapPoints: [0.5, 1],
          snapPoint: model.snapPoint
        },
        slots: {
          content: [targets(h, 8), conversations(h, 16)]
        },
        onEmit: onEmitBottom
      }),
      BottomSheet(h, {
        key: "bottomStandard",
        props: { open: model.open === "bottomStandard", label: "Now playing", modal: false },
        slots: {
          content: h.div
            .style({ padding: "0 24px 24px" })
            .children(
              paragraph(h, "A standard bottom sheet leaves the page usable. Swiping it down is refused here."),
              close("Close")
            )
        },
        onEmit: onEmitBottom
      }),
      SideSheet(h, {
        key: "sideModal",
        props: { open: model.open === "sideModal", headline: "Title" },
        slots: { content: sideContent, actions: sideActions },
        onEmit: onEmitSide
      }),
      SideSheet(h, {
        key: "sideStart",
        props: { open: model.open === "sideStart", headline: "Title", side: "start", showBack: true },
        slots: { content: sideContent, actions: sideActions },
        onEmit: onEmitSide
      }),
      SideSheet(h, {
        key: "sideDetached",
        props: { open: model.open === "sideDetached", headline: "Title", detached: true },
        slots: { content: sideContent, actions: sideActions },
        onEmit: onEmitSide
      })
    )
  }
})
