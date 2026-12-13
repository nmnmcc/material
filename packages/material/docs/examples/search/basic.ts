import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Search } from "@nmnmcc/material/Search"

const Message = UiSchema.TaggedEnum({
  ClickedSearch: {},
  ClosedSearch: {},
  UpdatedQuery: { query: Schema.String },
  SubmittedQuery: { query: Schema.String }
})

export const Example = Html.component({
  name: "SearchExample",
  model: Schema.Struct({ query: Schema.String, open: Schema.Boolean, searched: Schema.String }),
  message: Message
}).make({
  init: () => ({ query: "", open: false, searched: "" }),
  update: {
    ClickedSearch: ($) => $.evolve({ open: () => true }),
    ClosedSearch: ($) => $.evolve({ open: () => false }),
    UpdatedQuery: ($, { query }) => $.evolve({ query: () => query }),
    SubmittedQuery: ($, { query }) => $.evolve({ searched: () => query, open: () => false })
  },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", width: "100%", maxWidth: "412px" }).children(
      Search(h, {
        key: "recipes",
        label: "Search recipes",
        query: model.query,
        open: model.open,
        filter: "contains",
        suggestions: [
          { value: "pancakes", label: "Pancakes", icon: "history" },
          { value: "pad-thai", label: "Pad thai", icon: "history" },
          { value: "paella", label: "Paella", supportingText: "Spanish rice dish", icon: "restaurant" }
        ],
        emptyText: "No matching recipes",
        onRequestOpen: Message.ClickedSearch(),
        onRequestClose: Message.ClosedSearch(),
        onUpdate: (query) => Message.UpdatedQuery({ query }),
        onSubmit: (query) => Message.SubmittedQuery({ query })
      }),
      h.p(model.searched === "" ? "Nothing searched yet" : `Results for “${model.searched}”`)
    )
})
