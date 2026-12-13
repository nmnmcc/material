import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NavigationBar } from "@nmnmcc/material/NavigationBar"

const Message = UiSchema.TaggedEnum({ SelectedPage: { page: Schema.String } })

export const Example = Html.component({
  name: "NavigationBarHorizontal",
  model: Schema.Struct({ page: Schema.String }),
  message: Message
}).make({
  init: () => ({ page: "home" }),
  update: {
    SelectedPage: ($, { page }) => $.evolve({ page: () => page })
  },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", width: "100%" }).children(
      NavigationBar(h, {
        label: "Main",
        layout: "horizontal",
        value: model.page,
        destinations: [
          { value: "home", label: "Home", icon: "home" },
          { value: "explore", label: "Explore", icon: "explore" },
          { value: "library", label: "Library", icon: "video_library" }
        ],
        onSelect: (page) => Message.SelectedPage({ page })
      })
    )
})
