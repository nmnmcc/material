import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ListAccordion, ListAccordionItem, ListIcon, ListItem } from "@nmnmcc/material/List"

const Message = UiSchema.TaggedEnum({ ToggledSections: { open: Schema.Array(Schema.String) } })

const sections = [
  {
    value: "shipping",
    headline: "Shipping",
    icon: "local_shipping",
    rows: ["Standard, 3–5 days", "Express, next day"]
  },
  { value: "returns", headline: "Returns", icon: "undo", rows: ["Free within 30 days", "Refund to the original card"] }
]

export const Example = Html.component({
  name: "ListAccordionExample",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: ["shipping"] }),
  update: { ToggledSections: ($, { open }) => $.evolve({ open: () => open }) },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", width: "360px" }).children(
      ListAccordion(h, {
        key: "faq",
        label: "Delivery questions",
        value: model.open,
        multiple: true,
        onToggle: (open) => Message.ToggledSections({ open }),
        children: sections.map((section) =>
          ListAccordionItem(h, {
            value: section.value,
            headline: section.headline,
            leading: [ListIcon(h, section.icon)],
            children: section.rows.map((row) =>
              ListItem(h, { element: h.div, interactive: false, headline: row }).key(row)
            )
          })
        )
      })
    )
})
