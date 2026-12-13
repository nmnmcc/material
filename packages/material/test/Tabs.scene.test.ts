// Tabs: roles, keys, activation, badges and events.
import { describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Tabs as KitTabs, TabsEvents } from "effect/ui/kit"
import { Locator } from "effect/ui/testing"
import { PlaceTabIndicator, type Tab, Tabs } from "../src/components/Tabs/Tabs.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const tabs: ReadonlyArray<Tab> = [
  { value: "flights", label: "Flights", icon: "flight" },
  { value: "hotels", label: "Hotels", icon: "hotel", badge: true, badgeLabel: "new" },
  { value: "cars", label: "Cars", icon: "directions_car", disabled: true }
]

const TabsMessage = UiSchema.TaggedEnum({ Selected: { value: Schema.String } })

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({
    variant: Schema.Literals(["primary", "secondary"]),
    iconOnly: Schema.Boolean,
    activation: Schema.Literals(["automatic", "manual"])
  }),
  model: Schema.Struct({ value: Schema.String }),
  message: TabsMessage
}).make({
  init: () => ({ value: "flights" }),
  update: { Selected: ($, { value }) => $.evolve({ value: () => value }) },
  view: (h, model) =>
    h.div(
      Tabs(h, {
        label: "Travel",
        value: model.value,
        tabs: h.props.iconOnly ? tabs.map((tab) => ({ ...tab, iconOnly: true })) : tabs,
        variant: h.props.variant,
        activation: h.props.activation,
        onSelect: (value) => TabsMessage.Selected({ value }),
        panel: (value) => [h.p.children(`Panel ${value}`)]
      }),
      h.output.children(`current: ${model.value}`)
    )
})

const indicator = Locator.className("md-tabs__indicator")
const flights = HtmlLocator.role("tab", { name: "Flights" })
const hotels = HtmlLocator.role("tab", { name: "Hotels, new" })
const cars = HtmlLocator.role("tab", { name: "Cars" })

const scene = (props: typeof Demo.props.Type, value = "flights", content = true) =>
  Effect.map(HtmlScene.make(Demo, props), (s) =>
    acknowledgeRipples(s, 3).expectMount(indicator, PlaceTabIndicator({ value, content }))
  )

describe("Tabs", () => {
  it.effect("is a named tab list whose selected tab shows its panel", () =>
    Effect.gen(function* () {
      const s = yield* scene({ variant: "primary", iconOnly: false, activation: "automatic" })
      s.expect(HtmlLocator.role("tablist", { name: "Travel" }))
        .toExist()
        .expect(flights)
        .toHaveAttribute("aria-selected", "true")
        .expect(hotels)
        .toHaveAttribute("aria-selected", "false")
        .expect(HtmlLocator.role("tabpanel"))
        .toHaveText("Panel flights")
        .expect(Locator.className("md-tabs--stacked"))
        .toExist()
        .expect(Locator.className("md-tabs__badge"))
        .toHaveAttribute("aria-hidden", "true")
    })
  )

  it.effect("selecting a tab asks the caller to select it", () =>
    Effect.gen(function* () {
      const s = yield* scene({ variant: "secondary", iconOnly: false, activation: "automatic" }, "flights", false)
      s.childEmit(KitTabs, TabsEvents.Selected({ value: "hotels", activationDirection: "right" }))
        .expect(Locator.text("current: hotels"))
        .toExist()
        .expectMount(indicator, PlaceTabIndicator({ value: "hotels", content: false }))
        .expect(hotels)
        .toHaveAttribute("aria-selected", "true")
        .expect(HtmlLocator.role("tabpanel"))
        .toHaveText("Panel hotels")
    })
  )

  it.effect("a disabled tab can't be selected", () =>
    Effect.gen(function* () {
      const s = yield* scene({ variant: "primary", iconOnly: false, activation: "automatic" })
      s.expect(cars).toHaveAttribute("data-disabled", "")
    })
  )

  it.effect("icon-only tabs are named by their labels", () =>
    Effect.gen(function* () {
      const s = yield* scene({ variant: "primary", iconOnly: true, activation: "automatic" })
      s.expect(flights)
        .toHaveAttribute("aria-label", "Flights")
        .expect(hotels)
        .toHaveAttribute("aria-label", "Hotels, new")
        .expect(Locator.className("md-tabs__label"))
        .toBeAbsent()
    })
  )
})

const Counted = Html.component({
  name: "Counted",
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div(
      Tabs(h, {
        label: "Mail",
        value: "inbox",
        tabs: [{ value: "inbox", label: "Inbox", badge: "3" }]
      })
    )
})

describe("Tabs badges", () => {
  it.effect("a large badge is part of the tab's name", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Counted, {}), 1).expectMount(
        indicator,
        PlaceTabIndicator({ value: "inbox", content: true })
      )
      s.expect(HtmlLocator.role("tab", { name: "Inbox, 3" }))
        .toExist()
        .expect(Locator.className("md-badge--large"))
        .toHaveAttribute("aria-hidden", "true")
    })
  )
})
