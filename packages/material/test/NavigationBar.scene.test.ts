// Navigation bar: landmark, current item, badges and links.
import { describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import { NavigationBar, type NavigationDestination } from "../src/components/NavigationBar/NavigationBar.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const destinations: ReadonlyArray<NavigationDestination> = [
  { value: "home", label: "Home", icon: "home" },
  { value: "inbox", label: "Inbox", icon: "inbox", badge: "3", badgeLabel: "3 unread" },
  { value: "chat", label: "Chat", icon: "chat", badge: true, badgeLabel: "new" }
]

const BarMessage = UiSchema.TaggedEnum({ Selected: { value: Schema.String } })

const Bar = Html.component({
  name: "Bar",
  props: Schema.Struct({ layout: Schema.Literals(["vertical", "horizontal"]), links: Schema.Boolean }),
  model: Schema.Struct({ value: Schema.String }),
  message: BarMessage
}).make({
  init: () => ({ value: "home" }),
  update: { Selected: ($, { value }) => $.evolve({ value: () => value }) },
  view: (h, model) =>
    h.div(
      NavigationBar(h, {
        label: "Main",
        layout: h.props.layout,
        value: model.value,
        destinations: h.props.links ? destinations.map((d) => ({ ...d, href: `/${d.value}` })) : destinations,
        onSelect: (value) => BarMessage.Selected({ value })
      }),
      h.output.children(`current: ${model.value}`)
    )
})

const nav = HtmlLocator.role("navigation", { name: "Main" })
const home = HtmlLocator.role("button", { name: "Home" })
const inbox = HtmlLocator.role("button", { name: "Inbox 3 unread" })
const chat = HtmlLocator.role("button", { name: "Chat new" })

describe("NavigationBar", () => {
  it.effect("is a navigation landmark whose current destination has aria-current", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Bar, { layout: "vertical", links: false }), 3)
      s.expect(nav)
        .toExist()
        .expect(Locator.className("md-navigation-bar--vertical"))
        .toExist()
        .expect(home)
        .toHaveAttribute("aria-current", "page")
        .expect(home)
        .toHaveAttribute("type", "button")
        .expect(inbox)
        .toHaveAttribute("aria-current", false)
    })
  )

  it.effect("a press on a destination asks to select it", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Bar, { layout: "horizontal", links: false }), 3)
      s.expect(Locator.className("md-navigation-bar--horizontal"))
        .toExist()
        .click(chat)
        .expect(Locator.text("current: chat"))
        .toExist()
        .expect(chat)
        .toHaveAttribute("aria-current", "page")
        .expect(home)
        .toHaveAttribute("aria-current", false)
    })
  )

  it.effect("badges are hidden from assistive technology and described in the name", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Bar, { layout: "vertical", links: false }), 3)
      const large = Locator.className("md-badge--large").pipe(
        Locator.inside(Locator.className("md-navigation-item__icon"))
      )
      s.expect(large)
        .toHaveAttribute("aria-hidden", "true")
        .expect(large)
        .toHaveText("3")
        .expect(Locator.className("md-badge--small"))
        .toHaveAttribute("aria-hidden", "true")
    })
  )

  it.effect("destinations with an href are links, the current one with aria-current", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Bar, { layout: "vertical", links: true }), 3)
      s.expect(HtmlLocator.role("link", { name: "Home" }))
        .toHaveAttribute("aria-current", "page")
        .expect(HtmlLocator.role("link", { name: "Home" }))
        .toHaveAttribute("href", "/home")
        .expect(HtmlLocator.role("link", { name: "Inbox 3 unread" }))
        .toHaveAttribute("aria-current", false)
        .expect(HtmlLocator.role("button", { name: "Home" }))
        .toBeAbsent()
    })
  )
})
