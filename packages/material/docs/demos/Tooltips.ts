import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { TooltipProvider } from "effect/ui/kit"
import { Button } from "@nmnmcc/material/Button"
import { IconButton } from "@nmnmcc/material/IconButton"
import {
  PersistentRichTooltip,
  PlainTooltip,
  PlainTooltipSurface,
  RichTooltip,
  RichTooltipActions,
  RichTooltipSubhead,
  RichTooltipSurface,
  RichTooltipText
} from "@nmnmcc/material/Tooltip"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const supporting = "Rich tooltips bring attention to a particular element or feature that warrants the user's focus."

const plainOnIconButton = <M>(h: Html.H<M>, key: string, icon: string, label: string) =>
  PlainTooltip(h, {
    key,
    props: {},
    view: (tooltip) =>
      tooltip
        .anchor(h.span)
        .children(
          tooltip.trigger(IconButton(h, { icon, ariaLabel: label }).attr("data-demo", `${key}-trigger`)),
          tooltip.positioner(h.div).children(tooltip.popup(h.div.attr("data-demo", `${key}-popup`)).children(label))
        )
  })

export const TooltipsDemo = Html.component({
  name: "TooltipsDemo",
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    // The provider keeps one tooltip on screen at a time.
    TooltipProvider(h, {
      props: {},
      view: () =>
        DemoPage(h, { title: "Tooltips" }).children(
          DemoSection(h, {
            title: "Plain tooltip",
            children: [
              PlainTooltipSurface(h, "Supporting text").attr("data-demo", "plain-single"),
              PlainTooltipSurface(
                h,
                "Plain tooltips briefly describe a UI element with no label of its own, and wrap at 320dp"
              ).attr("data-demo", "plain-multi"),
              PlainTooltipSurface(h, "OK").attr("data-demo", "plain-short"),
              PlainTooltipSurface(
                h,
                "A plain tooltip shows three lines at most: text that runs past the third line, as this sentence does once it wraps at 320dp, ends in an ellipsis where the 56dp container stops"
              ).attr("data-demo", "plain-long")
            ]
          }),
          DemoSection(h, {
            title: "Rich tooltip",
            children: [
              RichTooltipSurface(h).attr("data-demo", "rich-text").children(RichTooltipText(h, supporting)),
              RichTooltipSurface(h)
                .attr("data-demo", "rich-subhead")
                .children(RichTooltipSubhead(h, "Rich tooltip"), RichTooltipText(h, supporting)),
              RichTooltipSurface(h)
                .attr("data-demo", "rich-actions")
                .children(
                  RichTooltipSubhead(h, "Rich tooltip"),
                  RichTooltipText(h, supporting),
                  RichTooltipActions(h).children(
                    Button(h, { label: "Action", color: "text" }),
                    Button(h, { label: "Action", color: "text" })
                  )
                )
            ]
          }),
          DemoSection(h, {
            title: "On hover, focus and long press",
            children: [
              plainOnIconButton(h, "tip-bookmark", "bookmark", "Save to favorites"),
              plainOnIconButton(h, "tip-share", "share", "Share"),
              plainOnIconButton(h, "tip-delete", "delete", "Move to trash"),
              RichTooltip(h, {
                key: "tip-rich",
                props: {},
                view: (tooltip) =>
                  tooltip
                    .anchor(h.span)
                    .children(
                      tooltip.trigger(
                        Button(h, { label: "Storage", icon: "cloud", color: "outlined" }).attr(
                          "data-demo",
                          "tip-rich-trigger"
                        )
                      ),
                      tooltip
                        .positioner(h.div)
                        .children(
                          tooltip
                            .popup(h.div.attr("data-demo", "tip-rich-popup"))
                            .children(
                              RichTooltipSubhead(h, "Cloud storage"),
                              RichTooltipText(h, "Your files sync to the cloud whenever you're online.")
                            )
                        )
                    )
              })
            ]
          }),
          DemoSection(h, {
            title: "Persistent rich tooltip",
            children: [
              PersistentRichTooltip(h, {
                key: "tip-persistent",
                props: {},
                view: (tooltip) =>
                  h.span.style({ display: "contents" }).children(
                    tooltip.trigger({
                      element: Button(h, { label: "Backups", icon: "info", color: "outlined" }).attr(
                        "data-demo",
                        "tip-persistent-trigger"
                      )
                    }),
                    tooltip
                      .portal(h.div)
                      ?.children(
                        tooltip
                          .positioner(h.div)
                          .children(
                            tooltip
                              .popup(h.div.attr("data-demo", "tip-persistent-popup"))
                              .children(
                                tooltip.subhead(h.h2).children("Automatic backups"),
                                tooltip
                                  .supportingText(h.p)
                                  .children("Photos and videos back up every night while your phone charges on Wi-Fi."),
                                tooltip
                                  .actions(h.div)
                                  .children(
                                    tooltip.close(Button(h, { label: "Learn more", color: "text" })),
                                    tooltip.close(Button(h, { label: "Got it", color: "text" }))
                                  )
                              )
                          )
                      )
                  )
              })
            ]
          })
        )
    })
})
