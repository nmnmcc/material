import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Search } from "@nmnmcc/material/Search"

const Message = UiSchema.TaggedEnum({
  ClickedSearch: {},
  ClosedSearch: {},
  UpdatedQuery: { query: Schema.String },
  PickedContact: { contact: Schema.String }
})

const contacts = [
  { value: "ada", label: "Ada Lovelace", supportingText: "ada@example.com", icon: "person" },
  { value: "alan", label: "Alan Turing", supportingText: "alan@example.com", icon: "person" },
  { value: "grace", label: "Grace Hopper", supportingText: "grace@example.com", icon: "person" }
]

export const Example = Html.component({
  name: "SearchFullScreen",
  model: Schema.Struct({ query: Schema.String, open: Schema.Boolean, contact: Schema.String }),
  message: Message
}).make({
  init: () => ({ query: "", open: false, contact: "" }),
  update: {
    ClickedSearch: ($) => $.evolve({ open: () => true }),
    ClosedSearch: ($) => $.evolve({ open: () => false }),
    UpdatedQuery: ($, { query }) => $.evolve({ query: () => query }),
    PickedContact: ($, { contact }) => $.evolve({ contact: () => contact, query: () => "", open: () => false })
  },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", width: "100%", maxWidth: "412px" }).children(
      Search(h, {
        key: "contacts",
        label: "Search contacts",
        layout: "fullScreen",
        query: model.query,
        open: model.open,
        filter: "contains",
        suggestions: contacts,
        onRequestOpen: Message.ClickedSearch(),
        onRequestClose: Message.ClosedSearch(),
        onUpdate: (query) => Message.UpdatedQuery({ query }),
        onPick: (contact) => Message.PickedContact({ contact })
      }),
      h.p(`Picked: ${contacts.find(({ value }) => value === model.contact)?.label ?? "nobody yet"}`)
    )
})
