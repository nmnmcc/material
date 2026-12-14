import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { Menu, MenuItem } from "@nmnmcc/material/Menu"

const styles = [
  { value: "bold", label: "Bold", icon: "format_bold" },
  { value: "italic", label: "Italic", icon: "format_italic" },
  { value: "underline", label: "Underline", icon: "format_underlined" }
] as const

const Message = UiSchema.TaggedEnum({
  RequestedMenu: { open: Schema.Boolean },
  ToggledStyle: { style: Schema.String, on: Schema.Boolean }
})

export const Example = Html.component({
  name: "MenuHorizontal",
  model: Schema.Struct({ open: Schema.Boolean, styles: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, styles: ["bold"] }),
  update: {
    RequestedMenu: ($, { open }) => $.evolve({ open: () => open }),
    ToggledStyle: ($, { style, on }) =>
      $.evolve({ styles: (all) => (on ? [...all, style] : all.filter((other) => other !== style)) })
  },
  view: (h, model) =>
    Menu(h, {
      key: "format",
      props: {
        open: model.open,
        orientation: "horizontal",
        items: styles.map((style) => ({
          value: style.value,
          label: style.label,
          checked: model.styles.includes(style.value)
        }))
      },
      onEmit: (event) =>
        event._tag === "Picked"
          ? Message.ToggledStyle({ style: event.value, on: event.checked === true })
          : event._tag === "RequestedOpen" || event._tag === "RequestedClose"
            ? Message.RequestedMenu({ open: event._tag === "RequestedOpen" })
            : undefined,
      view: (menu) =>
        h.div(
          menu.trigger({ element: Button(h, { label: "Format", icon: "format_paint", color: "tonal" }) }),
          menu.positioner(h.div).children(
            menu.popup(h.div.attr("aria-label", "Format")).children(
              styles.map((style) =>
                menu.checkboxItem({
                  element: MenuItem(h, { label: style.label, leadingIcon: style.icon, iconOnly: true }),
                  value: style.value
                })
              )
            )
          )
        )
    })
})
