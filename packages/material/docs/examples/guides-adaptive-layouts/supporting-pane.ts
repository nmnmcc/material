import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SupportingPaneScaffold } from "@nmnmcc/material/adaptive/SupportingPaneScaffold"
import { List, ListItem } from "@nmnmcc/material/List"
import { className } from "@nmnmcc/material/Typography"

// Below the main pane in compact and medium windows, beside it from expanded up.
export const Example = Html.component({
  name: "AdaptiveSupportingPaneExample",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div.style({ display: "block", width: "100%", height: "360px" }).children(
      SupportingPaneScaffold(h, {
        supportingLabel: "Up next",
        // A drag handle between the panes; the widths last while they stand side by side.
        resizable: true,
        main: [
          h.h3.class(className("headlineSmall")).children("Sunrise over the bay"),
          h.p.class(className("bodyLarge")).children("A time-lapse from the end of the pier.")
        ],
        supporting: [
          h.h3.class(className("titleMedium")).children("Up next"),
          List(h, { label: "Up next" }).children(
            ["Low tide", "Harbour lights", "Fog bank"].map((title) => ListItem(h, { headline: title }).key(title))
          )
        ]
      })
    )
})
