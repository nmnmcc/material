// List-detail and supporting pane scaffolds: what each closure gets at each
// breakpoint, the back action, the placeholder, the extra pane, the drag
// handle's semantics and the reading order.
// https://m3.material.io/foundations/layout/canonical-examples/list-detail and
// https://m3.material.io/foundations/layout/canonical-examples/supporting-pane
import { layer } from "@effect/vitest"
import { Effect, Layer, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay, TestMediaQueries } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { type Breakpoint, heightMediaQuery, mediaQuery } from "../../src/adaptive/Breakpoint.ts"
import { ListDetailPaneScaffold } from "../../src/adaptive/components/ListDetailPaneScaffold/ListDetailPaneScaffold.ts"
import { SupportingPaneScaffold } from "../../src/adaptive/components/SupportingPaneScaffold/SupportingPaneScaffold.ts"
import { TopAppBar } from "../../src/components/TopAppBar/TopAppBar.ts"

const MailMessage = UiSchema.TaggedEnum({
  Opened: { id: Schema.String },
  ClickedBack: {},
  OpenedInfo: {},
  ClosedInfo: {}
})

const Mail = Html.component({
  name: "Mail",
  props: Schema.Struct({ medium: Schema.Literals(["single", "split"]) }),
  model: Schema.Struct({ open: Schema.NullOr(Schema.String), info: Schema.Boolean }),
  message: MailMessage
}).make({
  init: () => ({ open: null, info: false }),
  update: {
    Opened: ($, { id }) => $.evolve({ open: () => id }),
    ClickedBack: ($) => $.evolve({ open: () => null }),
    OpenedInfo: ($) => $.evolve({ info: true }),
    ClosedInfo: ($) => $.evolve({ info: false })
  },
  view: (h, model) =>
    ListDetailPaneScaffold(h, {
      selected: model.open,
      medium: h.props.medium,
      onBack: MailMessage.ClickedBack(),
      list: (pane) => [
        h.ul
          .attr("aria-label", `list, selected: ${pane.selected ?? "none"}`)
          .children(
            ["a", "b"].map((id) =>
              h.li
                .key(id)
                .children(
                  h.button.attr("type", "button").on("click", MailMessage.Opened({ id })).children(`Mail ${id}`)
                )
            )
          )
      ],
      detail: (id, pane) => [
        TopAppBar(h, {
          title: `Reading ${id}`,
          navigation: pane.back,
          actions: [{ icon: "info", label: "Info", onPress: MailMessage.OpenedInfo() }]
        })
      ],
      placeholder: [h.p("Nothing selected")],
      listLabel: "Mail list",
      detailLabel: "Mail detail",
      extra: (pane) => [pane.sheet ? h.p("Info sheet") : TopAppBar(h, { title: "Info", navigation: pane.back })],
      extraOpen: model.info,
      extraLabel: "Mail info",
      onCloseExtra: MailMessage.ClosedInfo(),
      resizable: true
    })
})

const ArticleMessage = UiSchema.TaggedEnum({ OpenedNotes: {}, ClosedNotes: {} })

const Article = Html.component({
  name: "Article",
  props: Schema.Struct({ side: Schema.Literals(["start", "end"]) }),
  model: Schema.Struct({ notes: Schema.Boolean }),
  message: ArticleMessage
}).make({
  init: () => ({ notes: false }),
  update: {
    OpenedNotes: ($) => $.evolve({ notes: true }),
    ClosedNotes: ($) => $.evolve({ notes: false })
  },
  view: (h, model) =>
    SupportingPaneScaffold(h, {
      main: [h.h1("Main"), h.button.on("click", () => ArticleMessage.OpenedNotes()).children("Notes")],
      supporting: [h.h2("Related")],
      supportingLabel: "Related",
      side: h.props.side,
      extra: (pane) => [pane.sheet ? h.p("Notes sheet") : TopAppBar(h, { title: "Notes", navigation: pane.back })],
      extraOpen: model.notes,
      extraLabel: "Notes",
      onCloseExtra: ArticleMessage.ClosedNotes()
    })
})

const at = (breakpoint: Breakpoint) => TestMediaQueries.set(mediaQuery(breakpoint), true)
const back = HtmlLocator.role("button", { name: "Back" })
const listPane = Locator.className("md-list-detail-pane-scaffold__list")
const detailPane = Locator.className("md-list-detail-pane-scaffold__detail")
const extraPane = Locator.className("md-list-detail-pane-scaffold__extra")
const handle = HtmlLocator.role("separator", { name: "Pane expansion drag handle" })

layer(Layer.merge(TestHost.layer(), TestMediaQueries.layer), { buildPerTest: true })(
  "ListDetailPaneScaffold",
  (hosted) => {
    hosted.effect("compact: the selected item's detail shows alone, with a back action that clears it", () =>
      Effect.gen(function* () {
        yield* at("compact")
        const play = yield* HtmlPlay.make(Mail, { medium: "single" })
        yield* play.expect(listPane).toHaveAttribute("data-shown", "")
        yield* play.expect(detailPane).toHaveAttribute("data-shown", false)
        yield* play.click(HtmlLocator.role("button", { name: "Mail a" }))
        yield* play.expect(listPane).toHaveAttribute("data-shown", false)
        yield* play.expect(detailPane).toHaveAttribute("data-shown", "")
        // One pane: the list draws no selection.
        yield* play.expect(HtmlLocator.role("list", { name: "list, selected: none" })).toExist()
        yield* play.expect(HtmlLocator.role("heading", { name: "Reading a" })).toExist()
        // One pane: no drag handle.
        yield* play.expect(handle).toBeAbsent()
        yield* play.click(back)
        yield* play.expect(listPane).toHaveAttribute("data-shown", "")
        yield* play.expect(Locator.text("Nothing selected")).toExist()
      })
    )

    hosted.effect("expanded: both panes, the selection in the list, no back action and a placeholder", () =>
      Effect.gen(function* () {
        yield* at("expanded")
        const play = yield* HtmlPlay.make(Mail, { medium: "single" })
        yield* play.expect(Locator.text("Nothing selected")).toExist()
        yield* play.click(HtmlLocator.role("button", { name: "Mail b" }))
        yield* play.expect(HtmlLocator.role("list", { name: "list, selected: b" })).toExist()
        yield* play.expect(HtmlLocator.role("heading", { name: "Reading b" })).toExist()
        yield* play.expect(back).toBeAbsent()
      })
    )

    hosted.effect("labels make the panes named regions", () =>
      Effect.gen(function* () {
        yield* at("expanded")
        const play = yield* HtmlPlay.make(Mail, { medium: "single" })
        yield* play.expect(HtmlLocator.role("region", { name: "Mail list" })).toExist()
        yield* play.expect(HtmlLocator.role("region", { name: "Mail detail" })).toExist()
      })
    )

    hosted.effect("medium split: two panes", () =>
      Effect.gen(function* () {
        yield* at("medium")
        const play = yield* HtmlPlay.make(Mail, { medium: "split" })
        yield* play.expect(Locator.className("md-list-detail-pane-scaffold")).toHaveAttribute("data-panes", "2")
        yield* play.click(HtmlLocator.role("button", { name: "Mail a" }))
        yield* play.expect(HtmlLocator.role("list", { name: "list, selected: a" })).toExist()
        yield* play.expect(back).toBeAbsent()
      })
    )

    hosted.effect("the drag handle is a vertical separator between the two panes", () =>
      Effect.gen(function* () {
        yield* at("expanded")
        const play = yield* HtmlPlay.make(Mail, { medium: "single" })
        yield* play.expect(handle).toHaveAttribute("aria-orientation", "vertical")
        yield* play.expect(handle).toHaveAttribute("aria-valuemin", "0")
        yield* play.expect(handle).toHaveAttribute("aria-valuemax", "100")
        yield* play.expect(handle).toHaveAttribute("tabindex", "0")
      })
    )

    hosted.effect("compact: the extra pane is the only pane, with a back action that closes it", () =>
      Effect.gen(function* () {
        yield* at("compact")
        const play = yield* HtmlPlay.make(Mail, { medium: "single" })
        yield* play.click(HtmlLocator.role("button", { name: "Mail a" }))
        yield* play.click(HtmlLocator.role("button", { name: "Info" }))
        yield* play.expect(extraPane).toHaveAttribute("data-shown", "")
        yield* play.expect(detailPane).toHaveAttribute("data-shown", false)
        yield* play.expect(HtmlLocator.role("region", { name: "Mail info" })).toExist()
        yield* play.click(back)
        yield* play.expect(extraPane).toHaveAttribute("data-shown", false)
        yield* play.expect(detailPane).toHaveAttribute("data-shown", "")
      })
    )

    hosted.effect("expanded: the extra pane takes the list's place beside the detail", () =>
      Effect.gen(function* () {
        yield* at("expanded")
        const play = yield* HtmlPlay.make(Mail, { medium: "single" })
        yield* play.click(HtmlLocator.role("button", { name: "Mail a" }))
        yield* play.click(HtmlLocator.role("button", { name: "Info" }))
        yield* play.expect(listPane).toHaveAttribute("data-shown", false)
        yield* play.expect(detailPane).toHaveAttribute("data-shown", "")
        yield* play.expect(extraPane).toHaveAttribute("data-shown", "")
        // The handle sits between list and detail only.
        yield* play.expect(handle).toBeAbsent()
      })
    )

    hosted.effect("extra-large: the extra pane is a third pane, a standard side sheet", () =>
      Effect.gen(function* () {
        yield* at("extraLarge")
        const play = yield* HtmlPlay.make(Mail, { medium: "single" })
        yield* play.click(HtmlLocator.role("button", { name: "Mail a" }))
        yield* play.click(HtmlLocator.role("button", { name: "Info" }))
        yield* play.expect(Locator.className("md-list-detail-pane-scaffold")).toHaveAttribute("data-panes", "3")
        yield* play.expect(listPane).toHaveAttribute("data-shown", "")
        yield* play.expect(extraPane).toHaveAttribute("data-sheet", "")
        yield* play.expect(Locator.text("Info sheet")).toExist()
      })
    )

    hosted.effect("a window shrinking to one pane turns the selection into the detail with a back action", () =>
      Effect.gen(function* () {
        yield* at("large")
        const play = yield* HtmlPlay.make(Mail, { medium: "single" })
        yield* play.click(HtmlLocator.role("button", { name: "Mail a" }))
        yield* play.expect(back).toBeAbsent()
        yield* TestMediaQueries.set(mediaQuery("large"), false)
        yield* at("compact")
        yield* TestHost.settle
        yield* play.expect(back).toExist()
        yield* play.expect(HtmlLocator.role("list", { name: "list, selected: none" })).toExist()
      })
    )
  }
)

// The scaffold's text is its panes' in document order: the main pane's
// heading and button, the supporting pane's, then the closed extra pane's.
const scaffold = Locator.className("md-supporting-pane-scaffold")

layer(Layer.merge(TestHost.layer(), TestMediaQueries.layer), { buildPerTest: true })(
  "SupportingPaneScaffold",
  (hosted) => {
    hosted.effect("the supporting pane is a named aside below the main pane in compact and medium windows", () =>
      Effect.gen(function* () {
        yield* at("medium")
        const play = yield* HtmlPlay.make(Article, { side: "start" })
        yield* play.expect(HtmlLocator.role("complementary", { name: "Related" })).toExist()
        yield* play.expect(scaffold).toHaveText(/^MainNotesRelated/)
      })
    )

    hosted.effect("a leading supporting pane comes first in reading order once it is beside the main one", () =>
      Effect.gen(function* () {
        yield* at("expanded")
        const leading = yield* HtmlPlay.make(Article, { side: "start" })
        yield* leading.expect(scaffold).toHaveText(/^RelatedMainNotes/)
      })
    )

    hosted.effect("a trailing supporting pane follows the main one", () =>
      Effect.gen(function* () {
        yield* at("extraLarge")
        const trailing = yield* HtmlPlay.make(Article, { side: "end" })
        yield* trailing.expect(scaffold).toHaveText(/^MainNotesRelated/)
      })
    )

    hosted.effect("a tall single-pane window reflows the supporting pane into the lower partition", () =>
      Effect.gen(function* () {
        yield* at("medium")
        yield* TestMediaQueries.set(heightMediaQuery("expanded"), true)
        const play = yield* HtmlPlay.make(Article, { side: "end" })
        yield* play.expect(scaffold).toHaveAttribute("data-arrangement", "partitions")
        yield* play.expect(scaffold).toHaveText(/^MainNotesRelated/)
      })
    )

    hosted.effect("a single-pane window of medium height stacks the panes in one scroll", () =>
      Effect.gen(function* () {
        yield* at("compact")
        yield* TestMediaQueries.set(heightMediaQuery("medium"), true)
        const play = yield* HtmlPlay.make(Article, { side: "end" })
        yield* play.expect(scaffold).toHaveAttribute("data-arrangement", "stack")
      })
    )

    hosted.effect("compact: the extra pane shows alone, with a back action that closes it", () =>
      Effect.gen(function* () {
        yield* at("compact")
        const play = yield* HtmlPlay.make(Article, { side: "end" })
        yield* play.click(HtmlLocator.role("button", { name: "Notes" }))
        yield* play.expect(HtmlLocator.role("region", { name: "Notes" })).toExist()
        yield* play.expect(Locator.className("md-supporting-pane-scaffold__main")).toHaveAttribute("data-shown", false)
        yield* play.click(back)
        yield* play.expect(Locator.className("md-supporting-pane-scaffold__main")).toHaveAttribute("data-shown", "")
      })
    )

    hosted.effect("expanded: the extra pane takes the supporting pane's place beside the main one", () =>
      Effect.gen(function* () {
        yield* at("expanded")
        const play = yield* HtmlPlay.make(Article, { side: "end" })
        yield* play.click(HtmlLocator.role("button", { name: "Notes" }))
        yield* play
          .expect(Locator.className("md-supporting-pane-scaffold__supporting"))
          .toHaveAttribute("data-shown", false)
        yield* play.expect(Locator.className("md-supporting-pane-scaffold__extra")).toHaveAttribute("data-shown", "")
      })
    )

    hosted.effect("extra-large: the extra pane is a third pane, a standard side sheet", () =>
      Effect.gen(function* () {
        yield* at("extraLarge")
        const play = yield* HtmlPlay.make(Article, { side: "end" })
        yield* play.click(HtmlLocator.role("button", { name: "Notes" }))
        yield* play
          .expect(Locator.className("md-supporting-pane-scaffold__supporting"))
          .toHaveAttribute("data-shown", "")
        yield* play.expect(Locator.className("md-supporting-pane-scaffold__extra")).toHaveAttribute("data-sheet", "")
        yield* play.expect(Locator.text("Notes sheet")).toExist()
      })
    )
  }
)
