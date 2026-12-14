// Navigation suite scaffold: which navigation each breakpoint draws, the rail's
// expanded state, the FAB and the destination count.
// https://m3.material.io/foundations/layout/breakpoints (swappable components),
// https://m3.material.io/components/navigation-bar/guidelines and
// https://m3.material.io/components/navigation-rail/guidelines (adaptive design).
import { assert, describe, it, layer } from "@effect/vitest"
import { Effect, Exit, Layer, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay, TestMediaQueries } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import {
  type Breakpoint,
  compactWindow,
  heightMediaQuery,
  mediaQuery,
  MediumPanes,
  type WindowInfo
} from "../../src/adaptive/Breakpoint.ts"
import {
  type NavigationSuiteDestination,
  NavigationSuiteExpandFrom,
  NavigationSuiteScaffold,
  NavigationSuiteScaffoldProps,
  navigationSuiteType
} from "../../src/adaptive/components/NavigationSuiteScaffold/NavigationSuiteScaffold.ts"

const destinations: ReadonlyArray<NavigationSuiteDestination> = [
  { value: "inbox", label: "Inbox", icon: "inbox" },
  { value: "sent", label: "Sent", icon: "send" },
  { value: "trash", label: "Trash", icon: "delete" }
]

const AppMessage = UiSchema.TaggedEnum({ SelectedPage: { page: Schema.String }, PressedCompose: {} })

const App = Html.component({
  name: "App",
  props: Schema.Struct({
    medium: MediumPanes,
    expandFrom: Schema.optional(NavigationSuiteExpandFrom),
    hideNavigation: Schema.optional(Schema.Boolean)
  }),
  model: Schema.Struct({ page: Schema.String, composed: Schema.Finite }),
  message: AppMessage
}).make({
  init: () => ({ page: "inbox", composed: 0 }),
  update: {
    SelectedPage: ($, { page }) => $.evolve({ page }),
    PressedCompose: ($) => $.evolve({ composed: (n) => n + 1 })
  },
  view: (h, model) =>
    NavigationSuiteScaffold(h, {
      props: {
        label: "Mail",
        value: model.page,
        destinations,
        fab: { icon: "edit", label: "Compose" },
        medium: h.props.medium,
        expandFrom: h.props.expandFrom,
        hideNavigation: h.props.hideNavigation
      },
      slots: { content: h.output(`page: ${model.page}, composed: ${model.composed}`) },
      onEmit: {
        RequestedSelect: ({ value }) => AppMessage.SelectedPage({ page: value }),
        PressedFab: () => AppMessage.PressedCompose()
      }
    })
})

const at = (breakpoint: Breakpoint) => TestMediaQueries.set(mediaQuery(breakpoint), true)
const leave = (breakpoint: Breakpoint) => TestMediaQueries.set(mediaQuery(breakpoint), false)
const bar = Locator.className("md-navigation-bar")
const rail = Locator.className("md-navigation-rail")
const menu = HtmlLocator.role("button", { name: "Menu" })
const modalRail = HtmlLocator.role("dialog", { name: "Mail" })

const propsWith = (count: number) => ({
  label: "Mail",
  value: null,
  destinations: Array.from({ length: count }, (_, i) => ({ value: `${i}`, label: `${i}`, icon: "inbox" }))
})

// A window of medium height, changed by `patch`.
const windowWith = (patch: Partial<WindowInfo>): WindowInfo => ({ ...compactWindow, height: "medium", ...patch })

describe("NavigationSuiteScaffold props", () => {
  it("takes three to five destinations, which the bar, the only form with a limit, can show", () => {
    const decode = Schema.decodeUnknownExit(NavigationSuiteScaffoldProps)
    assert.isTrue(Exit.isFailure(decode(propsWith(2))))
    assert.isTrue(Exit.isSuccess(decode(propsWith(3))))
    assert.isTrue(Exit.isSuccess(decode(propsWith(5))))
    assert.isTrue(Exit.isFailure(decode(propsWith(6))))
  })

  // Compose's navigationSuiteType: a bar for compact width, compact height or
  // the tabletop posture; a rail otherwise.
  it("a bar in windows of compact width or height and in the tabletop posture, a rail otherwise", () => {
    assert.strictEqual(navigationSuiteType(windowWith({}), "single"), "bar")
    assert.strictEqual(navigationSuiteType(windowWith({ breakpoint: "medium" }), "single"), "rail")
    assert.strictEqual(navigationSuiteType(windowWith({ breakpoint: "medium" }), "split"), "bar")
    assert.strictEqual(navigationSuiteType(windowWith({ breakpoint: "expanded", height: "compact" }), "single"), "bar")
    assert.strictEqual(
      navigationSuiteType(windowWith({ breakpoint: "large", posture: { tabletop: true, hinges: [] } }), "single"),
      "bar"
    )
    assert.strictEqual(
      navigationSuiteType(windowWith({ breakpoint: "extraLarge", height: "expanded" }), "single"),
      "rail"
    )
  })
})

layer(Layer.merge(TestHost.layer(), TestMediaQueries.layer), { buildPerTest: true })(
  "NavigationSuiteScaffold",
  (hosted) => {
    // Both forms are in the document; the stylesheet shows one per breakpoint
    // (the conformance spec measures which).
    hosted.effect("draws a bar of vertical items and a floating FAB for compact windows", () =>
      Effect.gen(function* () {
        yield* at("compact")
        const play = yield* HtmlPlay.make(App, { medium: "single" })
        yield* play.expect(bar).toHaveAttribute("class", /md-navigation-bar--vertical/)
        yield* play.expect(Locator.className("md-navigation-suite-scaffold__fab")).toExist()
        yield* play.click(Locator.inside(bar, HtmlLocator.role("button", { name: "Sent" })))
        yield* play.expect(Locator.text("page: sent, composed: 0")).toExist()
        yield* play.click(
          Locator.inside(
            Locator.className("md-navigation-suite-scaffold__fab"),
            HtmlLocator.role("button", { name: "Compose" })
          )
        )
        yield* play.expect(Locator.text("page: sent, composed: 1")).toExist()
      })
    )

    hosted.effect("with expandFrom the rail opens expanded there and up, and collapses below", () =>
      Effect.gen(function* () {
        yield* at("expanded")
        const play = yield* HtmlPlay.make(App, { medium: "single", expandFrom: "extraLarge" })
        yield* play.expect(rail).toHaveAttribute("data-expanded", false)
        yield* leave("expanded")
        yield* at("extraLarge")
        yield* TestHost.settle
        yield* play.expect(rail).toHaveAttribute("data-expanded", "")
        // The menu still collapses it, and it stays so while the window stays.
        yield* play.click(menu)
        yield* play.expect(rail).toHaveAttribute("data-expanded", false)
        yield* leave("extraLarge")
        yield* at("large")
        yield* TestHost.settle
        yield* play.expect(rail).toHaveAttribute("data-expanded", false)
        yield* leave("large")
        yield* at("extraLarge")
        yield* TestHost.settle
        yield* play.expect(rail).toHaveAttribute("data-expanded", "")
      })
    )

    hosted.effect("hideNavigation marks the navigation hidden", () =>
      Effect.gen(function* () {
        yield* at("compact")
        const play = yield* HtmlPlay.make(App, { medium: "single", hideNavigation: true })
        yield* play
          .expect(Locator.className("md-navigation-suite-scaffold"))
          .toHaveAttribute("data-navigation", "hidden")
      })
    )

    hosted.effect("draws a bar of horizontal items for medium windows", () =>
      Effect.gen(function* () {
        yield* at("medium")
        const play = yield* HtmlPlay.make(App, { medium: "split" })
        yield* play.expect(Locator.className("md-navigation-suite-scaffold")).toHaveAttribute("data-medium", "split")
        yield* play.expect(bar).toHaveAttribute("class", /md-navigation-bar--horizontal/)
      })
    )

    hosted.effect("draws a bar of horizontal items for windows of compact height", () =>
      Effect.gen(function* () {
        yield* at("expanded")
        yield* TestMediaQueries.set(heightMediaQuery("compact"), true)
        const play = yield* HtmlPlay.make(App, { medium: "single" })
        yield* play.expect(bar).toHaveAttribute("class", /md-navigation-bar--horizontal/)
      })
    )

    hosted.effect("in medium windows the rail expands over the page and closes on a pick", () =>
      Effect.gen(function* () {
        yield* at("medium")
        const play = yield* HtmlPlay.make(App, { medium: "single" })
        yield* play.expect(modalRail).toBeAbsent()
        yield* play.click(menu)
        yield* play.expect(modalRail).toHaveAttribute("aria-modal", "true")
        yield* play.click(Locator.inside(modalRail, HtmlLocator.role("button", { name: "Trash" })))
        yield* play.expect(Locator.text("page: trash, composed: 0")).toExist()
        yield* play.expect(modalRail).toBeAbsent()
      })
    )

    hosted.effect("from expanded windows up the rail expands beside the page and stays open", () =>
      Effect.gen(function* () {
        yield* at("expanded")
        const play = yield* HtmlPlay.make(App, { medium: "single" })
        yield* play.expect(rail).toHaveAttribute("data-expanded", false)
        yield* play.click(menu)
        yield* play.expect(modalRail).toBeAbsent()
        yield* play.expect(rail).toHaveAttribute("data-expanded", "")
        yield* play.click(Locator.inside(rail, HtmlLocator.role("button", { name: "Sent" })))
        yield* play.expect(Locator.text("page: sent, composed: 0")).toExist()
        yield* play.expect(rail).toHaveAttribute("data-expanded", "")
        // The rail's FAB is extended while the rail is.
        yield* play.click(Locator.inside(rail, HtmlLocator.role("button", { name: "Compose" })))
        yield* play.expect(Locator.text("page: sent, composed: 1")).toExist()
      })
    )

    hosted.effect("an expanded rail collapses when the window crosses to where it would cover the page", () =>
      Effect.gen(function* () {
        yield* at("large")
        const play = yield* HtmlPlay.make(App, { medium: "single" })
        yield* play.click(menu)
        yield* play.expect(rail).toHaveAttribute("data-expanded", "")
        // Large to extra-large keeps it: both are standard.
        yield* leave("large")
        yield* at("extraLarge")
        yield* TestHost.settle
        yield* play.expect(rail).toHaveAttribute("data-expanded", "")
        yield* leave("extraLarge")
        yield* at("medium")
        yield* TestHost.settle
        yield* play.expect(modalRail).toBeAbsent()
        yield* play.expect(menu).toHaveAttribute("aria-expanded", "false")
      })
    )
  }
)

// The options a site's frame needs: a rail that doesn't expand, a footer in it,
// a FAB only where the rail is, and the document scrolling.
const SiteMessage = UiSchema.TaggedEnum({ PressedSearch: {}, ToggledDark: {} })

const Site = Html.component({
  name: "Site",
  model: Schema.Struct({ log: Schema.String }),
  message: SiteMessage
}).make({
  init: () => ({ log: "" }),
  update: {
    PressedSearch: ($) => $.evolve({ log: (log) => `${log}search;` }),
    ToggledDark: ($) => $.evolve({ log: (log) => `${log}dark;` })
  },
  view: (h, model) =>
    NavigationSuiteScaffold(h, {
      props: {
        label: "Main",
        value: "inbox",
        destinations,
        fab: { icon: "search", label: "Search", color: "tertiaryContainer", float: false },
        expandable: false,
        railFooter: true,
        scroll: "page"
      },
      slots: {
        content: h.output(`log: ${model.log}`),
        railFooter: h.button.attr("type", "button").on("click", SiteMessage.ToggledDark()).children("Dark")
      },
      onEmit: { RequestedSelect: () => undefined, PressedFab: () => SiteMessage.PressedSearch() }
    })
})

layer(Layer.merge(TestHost.layer(), TestMediaQueries.layer), { buildPerTest: true })(
  "NavigationSuiteScaffold options",
  (hosted) => {
    hosted.effect("a rail that doesn't expand has no menu button", () =>
      Effect.gen(function* () {
        yield* at("expanded")
        const play = yield* HtmlPlay.make(Site, {})
        yield* play.expect(menu).toBeAbsent()
        yield* play.expect(Locator.className("md-navigation-suite-scaffold")).toHaveAttribute("data-scroll", "page")
      })
    )

    hosted.effect("the rail footer holds the slot, and the FAB keeps its color and only the rail's place", () =>
      Effect.gen(function* () {
        yield* at("compact")
        const play = yield* HtmlPlay.make(Site, {})
        yield* play.expect(Locator.className("md-navigation-suite-scaffold__fab")).toBeAbsent()
        const footerButton = Locator.inside(
          Locator.className("md-navigation-rail__footer"),
          HtmlLocator.role("button", { name: "Dark" })
        )
        yield* play.click(footerButton)
        yield* play.expect(Locator.text("log: dark;")).toExist()
        const search = Locator.inside(rail, HtmlLocator.role("button", { name: "Search" }))
        yield* play.expect(search).toHaveAttribute("class", /md-fab--tertiary-container/)
        yield* play.click(search)
        yield* play.expect(Locator.text("log: dark;search;")).toExist()
      })
    )
  }
)
