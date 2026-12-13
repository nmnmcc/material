import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ListSortable } from "@nmnmcc/material/List"

const Message = UiSchema.TaggedEnum({ ReorderedStops: { from: Schema.Finite, to: Schema.Finite } })

const move = (stops: ReadonlyArray<string>, from: number, to: number) => {
  const next = [...stops]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

export const Example = Html.component({
  name: "ListSortableExample",
  model: Schema.Struct({ stops: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ stops: ["Bakery", "Post office", "Pharmacy", "Library"] }),
  update: { ReorderedStops: ($, { from, to }) => $.evolve({ stops: (stops) => move(stops, from, to) }) },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", width: "360px" }).children(
      ListSortable(h, {
        key: "stops",
        label: "Errands, in order",
        items: model.stops.map((stop, index) => ({ id: stop, headline: stop, supportingText: `Stop ${index + 1}` })),
        onReorder: (from, to) => Message.ReorderedStops({ from, to })
      })
    )
})
