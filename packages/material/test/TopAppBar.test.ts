// TopAppBar: scroll reducer, heading and actions, collapse state, search bar, filled action.
import { assert, describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import {
  expandedHeight,
  initialTopAppBarScroll,
  scrollTopAppBar,
  TopAppBar,
  TopAppBarScroll
} from "../src/components/TopAppBar/TopAppBar.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

describe("scrollTopAppBar", () => {
  it("knows each bar's expanded height", () => {
    assert.strictEqual(expandedHeight({ variant: "small" }), 64)
    assert.strictEqual(expandedHeight({ variant: "search" }), 64)
    assert.strictEqual(expandedHeight({ variant: "medium" }), 112)
    assert.strictEqual(expandedHeight({ variant: "medium", subtitle: "S" }), 136)
    assert.strictEqual(expandedHeight({ variant: "large" }), 120)
    assert.strictEqual(expandedHeight({ variant: "large", subtitle: "S" }), 152)
  })

  it("pinned keeps the bar, only tracking the position", () => {
    assert.deepStrictEqual(scrollTopAppBar(initialTopAppBarScroll, 300, { variant: "large" }), { top: 300, offset: 0 })
  })

  it("exitUntilCollapsed collapses with the content, then stays", () => {
    const options = { variant: "large", behavior: "exitUntilCollapsed" } as const
    assert.deepStrictEqual(scrollTopAppBar(initialTopAppBarScroll, 20, options), { top: 20, offset: 20 })
    assert.deepStrictEqual(scrollTopAppBar(initialTopAppBarScroll, 500, options), { top: 500, offset: 56 })
    assert.deepStrictEqual(scrollTopAppBar({ top: 500, offset: 56 }, 10, options), { top: 10, offset: 10 })
    // An overscroll bounce is the top.
    assert.deepStrictEqual(scrollTopAppBar(initialTopAppBarScroll, -30, options), { top: 0, offset: 0 })
  })

  it("enterAlways leaves on the way down and comes back on the way up", () => {
    const options = { variant: "small", behavior: "enterAlways" } as const
    let s = scrollTopAppBar(initialTopAppBarScroll, 40, options)
    assert.deepStrictEqual(s, { top: 40, offset: 40 })
    s = scrollTopAppBar(s, 400, options)
    assert.deepStrictEqual(s, { top: 400, offset: 64 })
    s = scrollTopAppBar(s, 380, options)
    assert.deepStrictEqual(s, { top: 380, offset: 44 })
    // A two-row bar collapses rather than leaving.
    const medium = scrollTopAppBar(initialTopAppBarScroll, 400, { variant: "medium", behavior: "enterAlways" })
    assert.deepStrictEqual(medium, { top: 400, offset: 48 })
  })
})

const DemoMessage = UiSchema.TaggedEnum({ Pressed: { label: Schema.String } })

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({
    variant: Schema.Literals(["search", "small", "medium", "large"]),
    scroll: TopAppBarScroll
  }),
  model: Schema.Struct({ last: Schema.String }),
  message: DemoMessage
}).make({
  init: () => ({ last: "" }),
  update: { Pressed: ($, { label }) => $.evolve({ last: () => label }) },
  view: (h, model) =>
    h.div(
      TopAppBar(h, {
        variant: h.props.variant,
        title: "Inbox",
        subtitle: "3 unread",
        search: { placeholder: "Search mail", onPress: DemoMessage.Pressed({ label: "search" }) },
        navigation: { icon: "menu", label: "Open navigation", onPress: DemoMessage.Pressed({ label: "menu" }) },
        actions: [{ icon: "more_vert", label: "More options", onPress: DemoMessage.Pressed({ label: "more" }) }],
        avatar: { label: "Account", monogram: "A", onPress: DemoMessage.Pressed({ label: "account" }) },
        scroll: h.props.scroll
      }),
      h.output.children(`last: ${model.last}`)
    )
})

const banner = Locator.className("md-top-app-bar")
const surface = Locator.className("md-top-app-bar__surface")

describe("TopAppBar", () => {
  it.effect("draws a heading, a named navigation button, actions and avatar", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { variant: "large", scroll: initialTopAppBarScroll }), 3)
      s.expect(HtmlLocator.role("heading", { name: "Inbox" }))
        .toHaveAttribute("aria-level", "1")
        .expect(banner)
        .toHaveAttribute("data-scrolled", false)
        .expect(banner)
        .toHaveStyle({ height: "152px" })
        .expect(surface)
        .toHaveStyle({ "--_collapsed": "0" })
        .click(HtmlLocator.role("button", { name: "Open navigation" }))
        .expect(Locator.text("last: menu"))
        .toExist()
        .click(HtmlLocator.role("button", { name: "More options" }))
        .expect(Locator.text("last: more"))
        .toExist()
        .click(HtmlLocator.role("button", { name: "Account" }))
        .expect(Locator.text("last: account"))
        .toExist()
    })
  )

  it.effect("collapses and fills when the content scrolls", () =>
    Effect.gen(function* () {
      const scroll = scrollTopAppBar(initialTopAppBarScroll, 44, {
        variant: "large",
        subtitle: "3 unread",
        behavior: "exitUntilCollapsed"
      })
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { variant: "large", scroll }), 3)
      s.expect(banner)
        .toHaveAttribute("data-scrolled", "")
        .expect(surface)
        .toHaveStyle({ height: "108px", "--_collapsed": "0.5" })
    })
  )

  it.effect("a search app bar is a button that opens search", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(
        yield* HtmlScene.make(Demo, { variant: "search", scroll: initialTopAppBarScroll }),
        4
      )
      s.expect(HtmlLocator.role("heading"))
        .toBeAbsent()
        .click(HtmlLocator.role("button", { name: "Inbox" }))
        .expect(Locator.text("last: search"))
        .toExist()
    })
  )

  it.effect("a search bar can hold a trailing action of its own", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Inner, {}), 3)
      s.click(HtmlLocator.role("button", { name: "Search by voice" }))
        .expect(Locator.text("last: voice"))
        .toExist()
        .click(HtmlLocator.role("button", { name: "Mail" }))
        .expect(Locator.text("last: search"))
        .toExist()
    })
  )

  it.effect("a filled action replaces the trailing icons", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Inner, {}), 3)
      s.expect(HtmlLocator.role("button", { name: "Compose" }))
        .toHaveAttribute("class", /md-toolbar-button--tonal/)
        .expect(HtmlLocator.role("button", { name: "More options" }))
        .toBeAbsent()
    })
  )
})

const Inner = Html.component({
  name: "Inner",
  model: Schema.Struct({ last: Schema.String }),
  message: DemoMessage
}).make({
  init: () => ({ last: "" }),
  update: { Pressed: ($, { label }) => $.evolve({ last: () => label }) },
  view: (h, model) =>
    h.div(
      TopAppBar(h, {
        variant: "search",
        title: "Mail",
        search: {
          placeholder: "Search mail",
          onPress: DemoMessage.Pressed({ label: "search" }),
          trailing: { icon: "mic", label: "Search by voice", onPress: DemoMessage.Pressed({ label: "voice" }) }
        }
      }),
      TopAppBar(h, {
        title: "Draft",
        headingLevel: 2,
        actions: [{ icon: "more_vert", label: "More options" }],
        emphasis: { icon: "edit", label: "Compose", style: "tonal" }
      }),
      h.output.children(`last: ${model.last}`)
    )
})
