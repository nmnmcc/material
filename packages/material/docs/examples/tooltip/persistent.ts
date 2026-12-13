import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { PersistentRichTooltip } from "@nmnmcc/material/Tooltip"

export const Example = Html.component({
  name: "PersistentRichTooltipExample",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      PersistentRichTooltip(h, {
        props: {},
        view: (tooltip) =>
          h.span
            .style({ display: "contents" })
            .children(
              tooltip.trigger({ element: Button(h, { label: "Backups", icon: "info", color: "outlined" }) }),
              tooltip
                .portal(h.div)
                ?.children(
                  tooltip
                    .positioner(h.div)
                    .children(
                      tooltip
                        .popup(h.div)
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
    )
})
