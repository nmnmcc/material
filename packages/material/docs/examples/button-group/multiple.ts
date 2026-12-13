import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleButtonGroup } from "@nmnmcc/material/ButtonGroup"

const Message = UiSchema.TaggedEnum({ ChangedFormatting: { value: Schema.Array(Schema.String) } })

export const Example = Html.component({
  name: "MultiSelectButtonGroup",
  model: Schema.Struct({ formatting: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ formatting: ["bold"] }),
  update: {
    ChangedFormatting: ($, { value }) => $.evolve({ formatting: () => value })
  },
  view: (h, model) =>
    h.div(
      ToggleButtonGroup(h, {
        ariaLabel: "Formatting",
        multiple: true,
        iconOnly: true,
        color: "filled",
        items: [
          { value: "bold", label: "Bold", icon: "format_bold" },
          { value: "italic", label: "Italic", icon: "format_italic" },
          { value: "underline", label: "Underline", icon: "format_underlined" }
        ],
        value: model.formatting,
        onChange: (value) => Message.ChangedFormatting({ value })
      }),
      h.span(model.formatting.length === 0 ? "Plain text" : model.formatting.join(" + "))
    )
})
