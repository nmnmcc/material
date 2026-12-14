// Feed layout and adaptive menu: the feed's column width and region, and the
// menu that is a bottom sheet in compact windows and a menu from medium up.
// https://m3.material.io/foundations/layout/canonical-examples/feed and
// https://m3.material.io/foundations/layout/breakpoints (supplemental selection)
import { layer } from "@effect/vitest"
import { Effect, Layer, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay, TestMediaQueries } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { type Breakpoint, mediaQuery } from "../../src/adaptive/Breakpoint.ts"
import { AdaptiveMenu } from "../../src/adaptive/components/AdaptiveMenu/AdaptiveMenu.ts"
import { FeedLayout } from "../../src/adaptive/components/FeedLayout/FeedLayout.ts"
import { Button } from "../../src/components/Button/Button.ts"

const News = Html.component({ name: "News", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    FeedLayout(h, {
      minItemWidth: 280,
      label: "Stories",
      items: ["Tides", "Dunes"].map((story) => h.article.key(story).children(story))
    })
})

const ShareMessage = UiSchema.TaggedEnum({ ChangedMenu: { open: Schema.Boolean }, Shared: { to: Schema.String } })

const Share = Html.component({
  name: "Share",
  model: Schema.Struct({ open: Schema.Boolean, to: Schema.String }),
  message: ShareMessage
}).make({
  init: () => ({ open: false, to: "nobody" }),
  update: {
    ChangedMenu: ($, { open }) => $.evolve({ open }),
    Shared: ($, { to }) => $.evolve({ open: false, to })
  },
  view: (h, model) =>
    h.div(
      AdaptiveMenu(h, {
        open: model.open,
        label: "Share",
        trigger: Button(h, { label: "Share", icon: "share", color: "tonal" }),
        items: [
          { value: "mail", label: "Email", icon: "mail" },
          { value: "link", label: "Copy link", icon: "link", supportingText: "Anyone with it can open" },
          { value: "print", label: "Print", disabled: true }
        ],
        onOpenChange: (open) => ShareMessage.ChangedMenu({ open }),
        onPick: (to) => ShareMessage.Shared({ to })
      }),
      h.output(`shared with ${model.to}`)
    )
})

const at = (breakpoint: Breakpoint) => TestMediaQueries.set(mediaQuery(breakpoint), true)
const trigger = HtmlLocator.role("button", { name: "Share" })

layer(Layer.merge(TestHost.layer(), TestMediaQueries.layer), { buildPerTest: true })("FeedLayout", (hosted) => {
  hosted.effect("is a named region whose columns are at least minItemWidth wide", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(News, {})
      const feed = HtmlLocator.role("region", { name: "Stories" })
      yield* play.expect(feed).toHaveAttribute("class", "md-feed-layout")
      yield* play.expect(feed).toHaveAttribute("style", /--_min-item-width: ?280px/)
      yield* play.expect(HtmlLocator.role("article")).toHaveCount(2)
    })
  )
})

layer(Layer.merge(TestHost.layer(), TestMediaQueries.layer), { buildPerTest: true })("AdaptiveMenu", (hosted) => {
  hosted.effect("compact: the trigger opens a modal bottom sheet of list rows", () =>
    Effect.gen(function* () {
      yield* at("compact")
      const play = yield* HtmlPlay.make(Share, {})
      yield* play.expect(trigger).toHaveAttribute("aria-haspopup", "dialog")
      yield* play.expect(trigger).toHaveAttribute("aria-expanded", "false")
      yield* play.click(trigger)
      yield* play.expect(trigger).toHaveAttribute("aria-expanded", "true")
      const sheet = HtmlLocator.role("dialog", { name: "Share" })
      yield* play.expect(sheet).toExist()
      yield* play.expect(Locator.inside(sheet, HtmlLocator.role("list", { name: "Share" }))).toExist()
      yield* play.expect(HtmlLocator.role("button", { name: /Print/ })).toHaveAttribute("disabled", "")
      yield* play.click(HtmlLocator.role("button", { name: /Copy link/ }))
      yield* play.expect(Locator.text("shared with link")).toExist()
      yield* play.expect(trigger).toHaveAttribute("aria-expanded", "false")
    })
  )

  hosted.effect("medium: the trigger opens a menu of menu items", () =>
    Effect.gen(function* () {
      yield* at("medium")
      const play = yield* HtmlPlay.make(Share, {})
      yield* play.click(trigger)
      yield* play.expect(trigger).toHaveAttribute("aria-expanded", "true")
      // The kit names the menu by its trigger.
      const menu = HtmlLocator.role("menu")
      yield* play.expect(menu).toHaveAttribute("class", /md-menu/)
      yield* play.expect(HtmlLocator.role("menuitem", { name: /Print/ })).toHaveAttribute("aria-disabled", "true")
      yield* play.click(HtmlLocator.role("menuitem", { name: /Email/ }))
      yield* play.expect(Locator.text("shared with mail")).toExist()
      yield* play.expect(menu).toBeAbsent()
    })
  )
})
