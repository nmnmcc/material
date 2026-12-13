// Card: structure, the block-link action and its events.
import { describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import {
  Card,
  CardAction,
  CardActions,
  CardContent,
  CardHeader,
  CardHeadline,
  CardLink,
  CardMedia,
  CardSupportingText
} from "../src/components/Card/Card.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const DemoMessage = UiSchema.TaggedEnum({ OpenedAlbum: {}, ClickedShare: {} })

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ disabled: Schema.Boolean }),
  model: Schema.Struct({ opened: Schema.Finite, shared: Schema.Finite }),
  message: DemoMessage
}).make({
  init: () => ({ opened: 0, shared: 0 }),
  update: {
    OpenedAlbum: ($) => $.evolve({ opened: (n) => n + 1 }),
    ClickedShare: ($) => $.evolve({ shared: (n) => n + 1 })
  },
  view: (h, model) =>
    h.div(
      Card(h, { variant: "outlined" })
        .attr("data-testid", "album")
        .children(
          CardAction(h, { label: "Glass Souls", onPress: DemoMessage.OpenedAlbum(), disabled: h.props.disabled }),
          CardHeader(h, { headline: "Glass Souls", subhead: "Rae" }),
          CardMedia(h, { src: "cover.png", alt: "" }),
          CardContent(h).children(
            CardHeadline(h, { title: "World tour", subhead: "12 cities" }),
            CardSupportingText(h).children("Tickets on sale now."),
            CardActions(h).children(
              h.button.attr("type", "button").on("click", DemoMessage.ClickedShare()).children("Share")
            )
          )
        ),
      Card(h, { variant: "filled", layout: "horizontal", dragged: true })
        .attr("data-testid", "article")
        .children(
          CardLink(h, { label: "Read the article", href: "/article", disabled: h.props.disabled }),
          CardHeader(h, { headline: "Article" })
        ),
      h.output.children(`opened: ${model.opened}, shared: ${model.shared}`)
    )
})

const open = HtmlLocator.role("button", { name: "Glass Souls" })
const link = HtmlLocator.role("link", { name: "Read the article" })

describe("Card", () => {
  it.effect("is an article with the variant and layout classes", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: false }), 2)
      s.expect(Locator.testId("album"))
        .toHaveAttribute("class", /md-card--outlined/)
        .expect(Locator.testId("album"))
        .toHaveAttribute("class", /md-card--stacked/)
        .expect(Locator.testId("article"))
        .toHaveAttribute("class", /md-card--horizontal/)
        .expect(Locator.testId("article"))
        .toHaveAttribute("data-dragged", "")
        .expect(HtmlLocator.role("article"))
        .toExist()
    })
  )

  it.effect("the action is a button named by the card, and its press is the caller's message", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: false }), 2)
      s.expect(open)
        .toHaveAttribute("type", "button")
        .click(open)
        .expect(Locator.text("opened: 1, shared: 0"))
        .toExist()
        .click(HtmlLocator.role("button", { name: "Share" }))
        .expect(Locator.text("opened: 1, shared: 1"))
        .toExist()
    })
  )

  it.effect("a link card navigates; disabled, it has no href", () =>
    Effect.gen(function* () {
      const enabled = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: false }), 2)
      enabled.expect(link).toHaveAttribute("href", "/article")
      const disabled = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: true }), 2)
      disabled
        .expect(link)
        .toHaveAttribute("aria-disabled", "true")
        .expect(Locator.and(link, Locator.attr("href")))
        .toHaveCount(0)
        .expect(open)
        .toBeDisabled()
    })
  )
})
