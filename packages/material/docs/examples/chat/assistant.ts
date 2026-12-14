import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Chat, ChatMessage } from "@nmnmcc/material/extended/Chat"

const time = Date.UTC(2026, 11, 14, 10, 0)

const Message = UiSchema.TaggedEnum({
  ChangedDraft: { text: Schema.String },
  SentMessage: { text: Schema.String }
})

export const Example = Html.component({
  name: "ChatAssistantExample",
  model: Schema.Struct({ draft: Schema.String, messages: Schema.Array(ChatMessage) }),
  message: Message
}).make({
  init: () => ({
    draft: "",
    messages: [
      { id: "1", author: "me", text: "How long does it take to boil an egg?", time, status: "sent" },
      {
        id: "2",
        author: "assistant",
        text: "About 7 minutes for a jammy yolk and 10 for a firm one, counted from when the water boils.",
        time
      }
    ]
  }),
  update: {
    ChangedDraft: ($, { text }) => $.evolve({ draft: () => text }),
    SentMessage: ($, { text }) =>
      $.evolve({
        draft: () => "",
        messages: (list) => [
          ...list,
          { id: `${list.length + 1}`, author: "me", text, time, status: "sent" },
          { id: `${list.length + 2}`, author: "assistant", text: "Let me think", time, status: "streaming" }
        ]
      })
  },
  view: (h, model) =>
    h.div.style({ width: "100%", maxWidth: "560px", height: "480px" }).children(
      Chat(h, {
        label: "Assistant",
        layout: "assistant",
        me: "me",
        authors: [
          { id: "me", name: "Sam" },
          { id: "assistant", name: "Assistant" }
        ],
        avatars: true,
        messages: model.messages,
        draft: model.draft,
        onDraft: (text) => Message.ChangedDraft({ text }),
        onSend: (text) => Message.SentMessage({ text }),
        timeZone: "UTC",
        locale: "en-US"
      })
    )
})
