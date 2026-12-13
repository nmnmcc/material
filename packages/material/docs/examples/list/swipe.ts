import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { List, ListIcon, ListItem, ListSwipeItem } from "@nmnmcc/material/List"

const Message = UiSchema.TaggedEnum({ PressedAction: { subject: Schema.String, action: Schema.String } })

const actions = [
  { id: "snooze", icon: "schedule", label: "Snooze" },
  { id: "archive", icon: "archive", label: "Archive" }
]

export const Example = Html.component({
  name: "ListSwipeExample",
  model: Schema.Struct({ archived: Schema.Array(Schema.String), last: Schema.String }),
  message: Message
}).make({
  init: () => ({ archived: [], last: "Swipe a row towards its start, or Tab to its actions." }),
  update: {
    PressedAction: ($, { action, subject }) =>
      $.evolve({
        archived: (archived) => (action === "archive" ? [...archived, subject] : archived),
        last: () => `${action === "archive" ? "Archived" : "Snoozed"} “${subject}”`
      })
  },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", width: "360px" }).children(
      List(h, { label: "Messages" }).children(
        ["Lunch on Friday?", "Build failed", "Weekly report"]
          .filter((subject) => !model.archived.includes(subject))
          .map((subject) =>
            ListSwipeItem(h, {
              key: subject,
              props: { actions },
              onEmit: { PressedAction: ({ id }) => Message.PressedAction({ subject, action: id }) },
              slots: {
                item: ListItem(h, {
                  element: h.div,
                  interactive: false,
                  headline: subject,
                  leading: [ListIcon(h, "mail")]
                })
              }
            })
          )
      ),
      h.span(model.last)
    )
})
