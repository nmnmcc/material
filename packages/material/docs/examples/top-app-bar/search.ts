import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TopAppBar } from "@nmnmcc/material/TopAppBar"

const Message = UiSchema.TaggedEnum({ ClickedSearch: {} })

export const Example = Html.component({
  name: "TopAppBarSearch",
  model: Schema.Struct({ searches: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ searches: 0 }),
  update: {
    ClickedSearch: ($) => $.evolve({ searches: (searches) => searches + 1 })
  },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", width: "100%", maxWidth: "412px" }).children(
      TopAppBar(h, {
        variant: "search",
        title: "Search mail",
        headingLevel: 3,
        search: {
          placeholder: "Search mail",
          onPress: Message.ClickedSearch(),
          trailing: { icon: "mic", label: "Search by voice" }
        },
        navigation: { icon: "menu", label: "Open navigation" },
        avatar: { label: "Account", monogram: "A" }
      }),
      h.p(`Search requests: ${model.searches}`)
    )
})
