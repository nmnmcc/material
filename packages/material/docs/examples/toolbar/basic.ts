import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Toolbar, ToolbarItem } from "@nmnmcc/material/Toolbar"

const Message = UiSchema.TaggedEnum({
  ToggledStyle: { style: Schema.String, selected: Schema.Boolean },
  ClickedLink: {}
})

export const Example = Html.component({
  name: "ToolbarExample",
  model: Schema.Struct({ styles: Schema.Array(Schema.String), links: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ styles: [], links: 0 }),
  update: {
    ToggledStyle: ($, { style, selected }) =>
      $.evolve({ styles: (styles) => (selected ? [...styles, style] : styles.filter((s) => s !== style)) }),
    ClickedLink: ($) => $.evolve({ links: (links) => links + 1 })
  },
  view: (h, model) => {
    const style = (id: string, icon: string, label: string) =>
      ToolbarItem.ToggleIconButton({
        id,
        icon,
        label,
        selected: model.styles.includes(id),
        onToggle: (selected) => Message.ToggledStyle({ style: id, selected })
      })
    return h.div(
      Toolbar(h, {
        label: "Formatting",
        items: [
          style("bold", "format_bold", "Bold"),
          style("italic", "format_italic", "Italic"),
          style("underline", "format_underlined", "Underline"),
          ToolbarItem.IconButton({ id: "link", icon: "link", label: "Insert link", onPress: Message.ClickedLink() })
        ]
      }),
      h.span(model.styles.length === 0 ? "Plain text" : model.styles.join(", "))
    )
  }
})
