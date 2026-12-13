// Navigation drawer: landmark, current item and the modal drawer.
import { describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Drawer, DrawerEvents } from "effect/ui/kit"
import { Locator } from "effect/ui/testing"
import type { NavigationSection } from "../src/components/NavigationBar/NavigationBar.ts"
import { NavigationDrawer } from "../src/components/NavigationDrawer/NavigationDrawer.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const sections: ReadonlyArray<NavigationSection> = [
  {
    header: "Mail",
    destinations: [
      { value: "inbox", label: "Inbox", icon: "inbox", badge: "24", badgeLabel: "24 unread" },
      { value: "sent", label: "Sent", icon: "send", href: "/sent" }
    ]
  },
  { header: "Labels", destinations: [{ value: "work", label: "Work", icon: "label", badge: true, badgeLabel: "new" }] }
]

const DrawerMessage = UiSchema.TaggedEnum({ Selected: { value: Schema.String }, Closed: {} })

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ modal: Schema.Boolean, icons: Schema.Boolean }),
  model: Schema.Struct({ value: Schema.String, open: Schema.Boolean }),
  message: DrawerMessage
}).make({
  init: () => ({ value: "inbox", open: true }),
  update: {
    Selected: ($, { value }) => $.evolve({ value: () => value }),
    Closed: ($) => $.evolve({ open: () => false })
  },
  view: (h, model) =>
    h.div(
      NavigationDrawer(h, {
        label: "Mail",
        headline: "Mail app",
        sections,
        value: model.value,
        icons: h.props.icons,
        onSelect: (value) => DrawerMessage.Selected({ value }),
        modal: h.props.modal ? { open: model.open, onRequestClose: DrawerMessage.Closed() } : undefined
      }),
      h.output.children(`current: ${model.value}, open: ${String(model.open)}`)
    )
})

const inbox = HtmlLocator.role("button", { name: "Inbox 24 unread" })
const work = HtmlLocator.role("button", { name: "Work new" })

describe("NavigationDrawer", () => {
  it.effect("is a navigation landmark with a headline, named sections and the current item", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { modal: false, icons: true }), 3)
      s.expect(HtmlLocator.role("navigation", { name: "Mail" }))
        .toExist()
        .expect(Locator.text("Mail app"))
        .toExist()
        .expect(HtmlLocator.role("list", { name: "Labels" }))
        .toExist()
        .expect(inbox)
        .toHaveAttribute("aria-current", "page")
        .expect(Locator.className("md-navigation-drawer__trailing"))
        .toHaveText("24")
        .expect(Locator.className("md-navigation-drawer__trailing"))
        .toHaveAttribute("aria-hidden", "true")
        .expect(HtmlLocator.role("link", { name: "Sent" }))
        .toHaveAttribute("href", "/sent")
    })
  )

  it.effect("a press on a button destination asks to select it", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { modal: false, icons: false }), 3)
      s.expect(Locator.className("md-navigation-drawer__icon"))
        .toBeAbsent()
        .click(work)
        .expect(Locator.text("current: work, open: true"))
        .toExist()
        .expect(work)
        .toHaveAttribute("aria-current", "page")
        .expect(inbox)
        .toHaveAttribute("aria-current", false)
    })
  )

  it.effect("a modal drawer is a dialog on a scrim that asks to close", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { modal: true, icons: true }), 3)
      s.expect(HtmlLocator.role("dialog", { name: "Mail" }))
        .toHaveAttribute("aria-modal", "true")
        .expect(Locator.className("md-navigation-drawer__scrim"))
        .toExist()
        .childEmit(Drawer, "drawer-modal", DrawerEvents.RequestedClose({ reason: "outside-press" }))
        .expect(Locator.text("current: inbox, open: false"))
        .toExist()
        .expect(HtmlLocator.role("dialog", { name: "Mail" }))
        .toBeAbsent()
    })
  )
})
