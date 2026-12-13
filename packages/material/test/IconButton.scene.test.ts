// Icon button names, toggle state and events.
import { describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import { IconButton, LinkIconButton, ToggleIconButton } from "../src/components/IconButton/IconButton.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const DemoMessage = UiSchema.TaggedEnum({
  ClickedSearch: {},
  ToggledBookmark: { bookmarked: Schema.Boolean }
})

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ disabled: Schema.Boolean, soft: Schema.Boolean }),
  model: Schema.Struct({ bookmarked: Schema.Boolean, searches: Schema.Finite }),
  message: DemoMessage
}).make({
  init: () => ({ bookmarked: false, searches: 0 }),
  update: {
    ClickedSearch: ($) => $.evolve({ searches: (n) => n + 1 }),
    ToggledBookmark: ($, { bookmarked }) => $.evolve({ bookmarked })
  },
  view: (h, model) =>
    h.div(
      IconButton(h, {
        icon: "search",
        ariaLabel: "Search",
        color: "filled",
        disabled: h.props.disabled,
        softDisabled: h.props.soft,
        onPress: DemoMessage.ClickedSearch()
      }),
      ToggleIconButton(h, {
        icon: "bookmark",
        selectedIcon: "bookmark_added",
        ariaLabel: "Bookmark",
        color: "tonal",
        selected: model.bookmarked,
        disabled: h.props.disabled,
        onToggle: (bookmarked) => DemoMessage.ToggledBookmark({ bookmarked })
      }),
      LinkIconButton(h, { icon: "help", ariaLabel: "Help", href: "/help", disabled: h.props.disabled }),
      h.output.children(`searches: ${model.searches}`)
    )
})

const search = HtmlLocator.role("button", { name: "Search" })
const bookmark = HtmlLocator.role("button", { name: "Bookmark" })
const help = HtmlLocator.role("link", { name: "Help" })

describe("IconButton", () => {
  it.effect("is named by its aria-label and sends its press", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: false, soft: false }), 3)
      s.expect(search)
        .toHaveAttribute("type", "button")
        .expect(search)
        .toHaveAttribute("aria-label", "Search")
        .click(search)
        .expect(Locator.text("searches: 1"))
        .toHaveText("searches: 1")
    })
  )

  it.effect("hides the icon ligature from assistive technology", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: false, soft: false }), 3)
      s.expect(Locator.className("md-icon-button__icon").pipe(Locator.inside(search))).toHaveAttribute(
        "aria-hidden",
        "true"
      )
    })
  )

  it.effect("sends nothing while disabled", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: true, soft: false }), 3)
      s.expect(search).toBeDisabled().expect(bookmark).toBeDisabled()
    })
  )

  it.effect("a soft-disabled button stays focusable with aria-disabled", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: true, soft: true }), 3)
      s.expect(search).toHaveAttribute("aria-disabled", "true").expect(search).toBeDisabled(false)
    })
  )

  it.effect("a toggle reports the value the user asked for and keeps its name", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: false, soft: false }), 3)
      s.expect(bookmark)
        .toHaveAttribute("aria-pressed", "false")
        .expect(Locator.text("bookmark"))
        .toHaveText("bookmark")
        .click(bookmark)
        .expect(bookmark)
        .toHaveAttribute("aria-pressed", "true")
        .expect(Locator.text("bookmark_added"))
        .toHaveText("bookmark_added")
        .click(bookmark)
        .expect(bookmark)
        .toHaveAttribute("aria-pressed", "false")
    })
  )

  it.effect("a disabled link icon button has no href", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: true, soft: false }), 3)
      s.expect(help).toHaveAttribute("aria-disabled", "true").expect(help).toHaveAttribute("href", false)
    })
  )
})
