import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Chat, type ChatAuthor, ChatMessage } from "@nmnmcc/material/extended/Chat"

const at = (hour: number, minute: number) => Date.UTC(2026, 11, 14, hour, minute)

const people: ReadonlyArray<ChatAuthor> = [
  { id: "me", name: "Sam" },
  { id: "ali", name: "Ali" },
  { id: "noor", name: "Noor" }
]

const Message = UiSchema.TaggedEnum({
  ChangedDraft: { text: Schema.String },
  SentMessage: { text: Schema.String }
})

export const Example = Html.component({
  name: "ChatConversationExample",
  model: Schema.Struct({ draft: Schema.String, messages: Schema.Array(ChatMessage) }),
  message: Message
}).make({
  init: () => ({
    draft: "",
    messages: [
      { id: "1", author: "ali", text: "Lunch at noon?", time: at(11, 40) },
      { id: "2", author: "ali", text: "The new place on the corner", time: at(11, 41) },
      { id: "3", author: "noor", text: "I'm in!", time: at(11, 45) },
      { id: "4", author: "me", text: "See you there", time: at(11, 47), status: "read" }
    ]
  }),
  update: {
    ChangedDraft: ($, { text }) => $.evolve({ draft: () => text }),
    SentMessage: ($, { text }) =>
      $.evolve({
        draft: () => "",
        messages: (list) => [
          ...list,
          { id: `${list.length + 1}`, author: "me", text, time: at(11, 50), status: "sent" }
        ]
      })
  },
  view: (h, model) =>
    h.div.style({ width: "100%", maxWidth: "480px", height: "480px" }).children(
      Chat(h, {
        label: "Lunch crew",
        me: "me",
        authors: people,
        messages: model.messages,
        typing: ["noor"],
        draft: model.draft,
        onDraft: (text) => Message.ChangedDraft({ text }),
        onSend: (text) => Message.SentMessage({ text }),
        now: at(12, 0),
        timeZone: "UTC",
        locale: "en-US"
      })
    )
})
