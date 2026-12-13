// Navigation rail: landmark, sections, menu, badges and the modal rail.
import { describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Drawer, DrawerEvents } from "effect/ui/kit"
import { Locator } from "effect/ui/testing"
import type { NavigationSection } from "../src/components/NavigationBar/NavigationBar.ts"
import { NavigationRail } from "../src/components/NavigationRail/NavigationRail.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const sections: ReadonlyArray<NavigationSection> = [
  {
    destinations: [
      { value: "inbox", label: "Inbox", icon: "inbox", badge: "3", badgeLabel: "3 unread" },
      { value: "outbox", label: "Outbox", icon: "outbox" }
    ]
  },
  { header: "Labels", destinations: [{ value: "work", label: "Work", icon: "label" }] }
]

const RailMessage = UiSchema.TaggedEnum({
  Selected: { value: Schema.String },
  Toggled: { expanded: Schema.Boolean }
})

const Rail = Html.component({
  name: "Rail",
  props: Schema.Struct({ modal: Schema.Boolean, expanded: Schema.Boolean }),
  model: Schema.Struct({ value: Schema.String, expanded: Schema.NullOr(Schema.Boolean) }),
  message: RailMessage
}).make({
  init: () => ({ value: "inbox", expanded: null }),
  update: {
    Selected: ($, { value }) => $.evolve({ value: () => value }),
    Toggled: ($, { expanded }) => $.evolve({ expanded: () => expanded })
  },
  view: (h, model) =>
    h.div(
      NavigationRail(h, {
        label: "Mail",
        sections,
        value: model.value,
        expanded: model.expanded ?? h.props.expanded,
        modal: h.props.modal,
        menu: { label: "Navigation menu", onToggle: (expanded) => RailMessage.Toggled({ expanded }) },
        onSelect: (value) => RailMessage.Selected({ value })
      }),
      h.output.children(`current: ${model.value}, expanded: ${String(model.expanded)}`)
    )
})

const menu = HtmlLocator.role("button", { name: "Navigation menu" })
const inbox = HtmlLocator.role("button", { name: "Inbox 3 unread" })
const work = HtmlLocator.role("button", { name: "Work" })

describe("NavigationRail", () => {
  it.effect("is a navigation landmark with grouped destinations", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Rail, { modal: false, expanded: false }), 4)
      s.expect(HtmlLocator.role("navigation", { name: "Mail" }))
        .toHaveAttribute("data-expanded", false)
        .expect(HtmlLocator.role("list", { name: "Labels" }))
        .toExist()
        .expect(Locator.className("md-navigation-rail__section-header"))
        .toHaveAttribute("aria-hidden", "true")
        .expect(inbox)
        .toHaveAttribute("aria-current", "page")
        .expect(work)
        .toHaveAttribute("aria-current", false)
    })
  )

  it.effect("a press on a destination asks to select it", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Rail, { modal: false, expanded: true }), 4)
      s.click(work)
        .expect(Locator.text("current: work, expanded: null"))
        .toExist()
        .expect(work)
        .toHaveAttribute("aria-current", "page")
    })
  )

  it.effect("the menu button reports the state asked for and tells whether the rail is expanded", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Rail, { modal: false, expanded: false }), 4)
      s.expect(menu)
        .toHaveAttribute("aria-expanded", "false")
        .click(menu)
        .expect(Locator.text("current: inbox, expanded: true"))
        .toExist()
        .expect(menu)
        .toHaveAttribute("aria-expanded", "true")
        .expect(HtmlLocator.role("navigation", { name: "Mail" }))
        .toHaveAttribute("data-expanded", "")
        .click(menu)
        .expect(Locator.text("current: inbox, expanded: false"))
        .toExist()
    })
  )

  it.effect("a modal rail opens an expanded rail in a dialog and asks to close it", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Rail, { modal: true, expanded: true }), 8)
      s.expect(HtmlLocator.role("dialog", { name: "Mail" }))
        .toHaveAttribute("aria-modal", "true")
        .expect(Locator.className("md-navigation-rail__scrim"))
        .toExist()
        .childEmit(Drawer, "rail-modal", DrawerEvents.RequestedClose({ reason: "escape-key" }))
        .expect(Locator.text("current: inbox, expanded: false"))
        .toExist()
        .expect(HtmlLocator.role("dialog", { name: "Mail" }))
        .toBeAbsent()
    })
  )

  it.effect("draws badges with Badge, and the expanded label without reading it twice", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Rail, { modal: false, expanded: true }), 4)
      s.expect(inbox)
        .toExist()
        .expect(Locator.className("md-badge").pipe(Locator.inside(Locator.className("md-navigation-item__icon"))))
        .toHaveAttribute("aria-hidden", "true")
        .expect(Locator.text("Inbox"))
        .toExist()
    })
  )
})
