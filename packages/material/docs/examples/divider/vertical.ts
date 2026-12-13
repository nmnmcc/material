import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Divider } from "@nmnmcc/material/Divider"
import { IconButton } from "@nmnmcc/material/IconButton"

export const Example = Html.component({
  name: "DividerVertical",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div.style({ alignItems: "stretch", gap: "4px" }).children(
      IconButton(h, { icon: "format_bold", ariaLabel: "Bold" }),
      IconButton(h, { icon: "format_italic", ariaLabel: "Italic" }),
      Divider(h, { orientation: "vertical", inset: "middle", decorative: true }).style({
        "--md-divider-inset": "8px"
      }),
      IconButton(h, { icon: "format_align_left", ariaLabel: "Align left" }),
      IconButton(h, { icon: "format_align_center", ariaLabel: "Align center" })
    )
})
