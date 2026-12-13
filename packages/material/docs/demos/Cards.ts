import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import {
  Card,
  CardAction,
  CardActions,
  CardContent,
  CardHeader,
  CardHeadline,
  CardLink,
  CardMedia,
  CardSupportingText,
  type CardVariant
} from "@nmnmcc/material/Card"
import { IconButton } from "@nmnmcc/material/IconButton"
import { ListMonogram } from "@nmnmcc/material/List"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const CardsDemoMessage = UiSchema.TaggedEnum({
  PressedCard: { id: Schema.String },
  ClickedButton: {}
})

const variants: ReadonlyArray<CardVariant> = ["elevated", "filled", "outlined"]

export const CardsDemo = Html.component({
  name: "CardsDemo",
  model: Schema.Struct({ pressed: Schema.Array(Schema.String) }),
  message: CardsDemoMessage
}).make({
  init: () => ({ pressed: [] }),
  update: {
    PressedCard: ($, { id }) => $.evolve({ pressed: (pressed) => [...pressed, id].slice(-3) }),
    ClickedButton: ($) => $.model
  },
  view: (h, model) => {
    const header = (variant: string) =>
      CardHeader(h, {
        headline: "Header",
        subhead: "Subhead",
        leading: [ListMonogram(h, { initial: "A" })],
        trailing: [IconButton(h, { icon: "more_vert", ariaLabel: `More options for the ${variant} card` })]
      })
    const content = CardContent(h).children(
      CardHeadline(h, { title: "Title", subhead: "Subhead" }),
      CardSupportingText(h).children(
        "Explain more about the topic shown in the headline and subhead through supporting text."
      ),
      CardActions(h).children(
        Button(h, { label: "Secondary", color: "outlined", size: "small", onPress: CardsDemoMessage.ClickedButton() }),
        Button(h, { label: "Primary", color: "filled", size: "small", onPress: CardsDemoMessage.ClickedButton() })
      )
    )
    const stacked = { width: "360px" }
    return DemoPage(h, { title: "Cards" }).children(
      DemoSection(h, {
        title: "Stacked",
        children: variants.map((variant) =>
          Card(h, { variant })
            .attr("data-demo", `stacked-${variant}`)
            .style(stacked)
            .children(header(variant), CardMedia(h), content)
        )
      }),
      DemoSection(h, {
        title: "Horizontal",
        children: variants.map((variant) =>
          Card(h, { variant, layout: "horizontal" })
            .attr("data-demo", `horizontal-${variant}`)
            .style(stacked)
            .children(
              CardHeader(h, {
                headline: "Header",
                subhead: "Subhead",
                leading: [ListMonogram(h, { initial: "A" })]
              }),
              CardMedia(h)
            )
        )
      }),
      DemoSection(h, {
        title: "Interactive",
        children: [
          ...variants.map((variant) =>
            Card(h, { variant, layout: "horizontal" })
              .attr("data-demo", `interactive-${variant}`)
              .style(stacked)
              .children(
                CardAction(h, {
                  label: `Open ${variant} card`,
                  onPress: CardsDemoMessage.PressedCard({ id: variant })
                }),
                CardHeader(h, {
                  headline: `${variant[0]!.toUpperCase()}${variant.slice(1)}`,
                  subhead: "Press anywhere",
                  leading: [ListMonogram(h, { initial: variant[0]!.toUpperCase() })]
                }),
                CardMedia(h)
              )
          ),
          Card(h, { variant: "outlined" })
            .attr("data-demo", "interactive-stacked")
            .style(stacked)
            .children(
              CardAction(h, { label: "Open the album", onPress: CardsDemoMessage.PressedCard({ id: "album" }) }),
              header("interactive"),
              CardMedia(h),
              content
            ),
          h.p
            .class(className("bodyMedium"))
            .attr("aria-live", "polite")
            .children(model.pressed.length === 0 ? "Press a card." : `Pressed: ${model.pressed.join(", ")}`)
        ]
      }),
      DemoSection(h, {
        title: "Link",
        children: variants.map((variant) =>
          Card(h, { variant, layout: "horizontal" })
            .attr("data-demo", `link-${variant}`)
            .style(stacked)
            .children(
              CardLink(h, { label: `Read the ${variant} article`, href: "/cards" }),
              CardHeader(h, {
                headline: "Article",
                subhead: "Opens a page",
                leading: [ListMonogram(h, { initial: "L" })]
              }),
              CardMedia(h)
            )
        )
      }),
      DemoSection(h, {
        title: "Dragged",
        children: variants.map((variant) =>
          Card(h, { variant, layout: "horizontal", dragged: true })
            .attr("data-demo", `dragged-${variant}`)
            .style(stacked)
            .children(
              CardAction(h, { label: `Move the ${variant} card` }),
              CardHeader(h, { headline: "Dragged", subhead: variant, leading: [ListMonogram(h, { initial: "D" })] }),
              CardMedia(h)
            )
        )
      }),
      DemoSection(h, {
        title: "Disabled",
        children: variants.map((variant) =>
          Card(h, { variant, layout: "horizontal" })
            .attr("data-demo", `disabled-${variant}`)
            .style(stacked)
            .children(
              CardAction(h, { label: `Open ${variant} card`, disabled: true }),
              CardHeader(h, { headline: "Disabled", subhead: variant, leading: [ListMonogram(h, { initial: "X" })] }),
              CardMedia(h)
            )
        )
      })
    )
  }
})
