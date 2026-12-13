import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TopAppBar, TopAppBarVariant } from "@nmnmcc/material/TopAppBar"

const frame = { width: "100%", maxWidth: "412px", outline: "1px solid var(--md-sys-color-outline-variant)" }

export const Example = Html.component({
  name: "TopAppBarVariants",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", width: "100%" }).children(
      TopAppBarVariant.literals
        .filter((variant) => variant !== "search")
        .map((variant) =>
          h.div
            .key(variant)
            .style(frame)
            .children(
              TopAppBar(h, {
                variant,
                title: variant === "small" ? "Small" : variant === "medium" ? "Medium flexible" : "Large flexible",
                subtitle: variant === "large" ? "With a subtitle" : undefined,
                headingLevel: 3,
                navigation: { icon: "arrow_back", label: "Back" },
                actions: [{ icon: "more_vert", label: "More options" }]
              })
            )
        )
    )
})
