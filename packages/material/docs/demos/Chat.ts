import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Chat, type ChatAuthor, ChatMessage } from "@nmnmcc/material/extended/Chat"
import { Button } from "@nmnmcc/material/Button"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const minute = 60 * 1000
// A fixed clock and zone, so every run draws the same days and times.
const now = Date.UTC(2026, 11, 14, 12, 30)
const at = (daysAgo: number, hour: number, min: number) => Date.UTC(2026, 11, 14 - daysAgo, hour, min)

const people: ReadonlyArray<ChatAuthor> = [
  { id: "me", name: "Sam" },
  { id: "ali", name: "Ali" },
  { id: "noor", name: "Noor" }
]

const group: ReadonlyArray<ChatMessage> = [
  { id: "g1", author: "ali", text: "Is everyone still up for the hike on Saturday?", time: at(1, 18, 2) },
  { id: "g2", author: "noor", text: "Yes! I'll bring snacks.", time: at(1, 18, 5) },
  { id: "g3", author: "me", text: "Count me in", time: at(1, 18, 9), status: "read" },
  { id: "g4", author: "ali", text: "Great. Meet at the trailhead at 8?", time: at(0, 9, 12) },
  { id: "g5", author: "ali", text: "The forecast says sun all morning ☀️", time: at(0, 9, 13) },
  { id: "g6", author: "me", text: "8 works for me.", time: at(0, 9, 20), status: "delivered" },
  {
    id: "g7",
    author: "me",
    text: "I can drive two people. Message me if you need a ride, and I'll pick you up on the way.",
    time: at(0, 9, 21),
    status: "failed"
  }
]

const assistant: ReadonlyArray<ChatMessage> = [
  { id: "a1", author: "me", text: "What should I pack for a morning hike?", time: at(0, 10, 0), status: "sent" },
  {
    id: "a2",
    author: "assistant",
    text: "For a few hours on the trail, bring:\n\n• Water, about half a liter an hour\n• A snack, such as nuts or fruit\n• A layer for the summit wind\n• Sunscreen and a hat\n\nWear shoes you've already walked in.",
    time: at(0, 10, 0)
  },
  { id: "a3", author: "me", text: "And if it rains?", time: at(0, 10, 2), status: "sent" },
  {
    id: "a4",
    author: "assistant",
    text: "Then a light rain shell matters most, and",
    time: at(0, 10, 2),
    status: "streaming"
  }
]

const long: ReadonlyArray<ChatMessage> = Array.from({ length: 30 }, (_, i) => ({
  id: `l${i}`,
  author: i % 3 === 0 ? "me" : "ali",
  text: `Message ${i + 1}`,
  time: at(0, 8, 0) + i * 2 * minute,
  status: i % 3 === 0 ? ("read" as const) : undefined
}))

const Message = UiSchema.TaggedEnum({
  ChangedDraft: { chat: Schema.String, text: Schema.String },
  SentMessage: { chat: Schema.String, text: Schema.String },
  RetriedMessage: { id: Schema.String },
  ReceivedMessage: {}
})

const Model = Schema.Struct({
  drafts: Schema.Record(Schema.String, Schema.String),
  group: Schema.Array(ChatMessage),
  assistant: Schema.Array(ChatMessage),
  long: Schema.Array(ChatMessage)
})

const frame = { width: "100%", maxWidth: "480px", height: "560px", minWidth: "0" } as const

export const ChatDemo = Html.component({ name: "ChatDemo", model: Model, message: Message }).make({
  init: () => ({ drafts: {}, group, assistant, long }),
  update: {
    ChangedDraft: ($, { chat, text }) => $.evolve({ drafts: (drafts) => ({ ...drafts, [chat]: text }) }),
    SentMessage: ($, { chat, text }) => {
      const list = chat === "long" ? $.model.long : chat === "assistant" ? $.model.assistant : $.model.group
      const message: ChatMessage = {
        id: `${chat}-${list.length + 1}`,
        author: "me",
        text,
        time: now + list.length * minute,
        status: "sent"
      }
      return $.evolve({
        drafts: (drafts) => ({ ...drafts, [chat]: "" }),
        group: (messages) => (chat === "group" ? [...messages, message] : messages),
        assistant: (messages) => (chat === "assistant" ? [...messages, message] : messages),
        long: (messages) => (chat === "long" ? [...messages, message] : messages)
      })
    },
    // A reply from Ali in the long chat, to show the reader's place kept.
    ReceivedMessage: ($) =>
      $.evolve({
        long: (messages) => [
          ...messages,
          { id: `long-${messages.length + 1}`, author: "ali", text: "Are you still there?", time: now }
        ]
      }),
    RetriedMessage: ($, { id }) =>
      $.evolve({
        group: (messages) =>
          messages.map((message) => (message.id === id ? { ...message, status: "sent" as const } : message))
      })
  },
  view: (h, model) => {
    const box = (name: string) => h.div.attr("data-demo", name).style(frame)
    const common = (chat: string) =>
      ({
        key: chat,
        me: "me",
        now,
        timeZone: "UTC",
        locale: "en-US",
        draft: model.drafts[chat] ?? "",
        onDraft: (text: string) => Message.ChangedDraft({ chat, text }),
        onSend: (text: string) => Message.SentMessage({ chat, text })
      }) as const
    return DemoPage(h, { title: "Chat" }).children(
      DemoSection(h, {
        title: "Conversation",
        children: [
          box("conversation").children(
            Chat(h, {
              ...common("group"),
              label: "Hiking group",
              authors: people,
              messages: model.group,
              typing: ["noor"],
              actions: [
                { icon: "add", label: "Attach", onPress: Message.ChangedDraft({ chat: "group", text: "📎 " }) }
              ],
              onRetry: (id) => Message.RetriedMessage({ id })
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Assistant",
        children: [
          box("assistant").children(
            Chat(h, {
              ...common("assistant"),
              label: "Assistant",
              layout: "assistant",
              authors: [
                { id: "me", name: "Sam" },
                { id: "assistant", name: "Assistant" }
              ],
              avatars: true,
              messages: model.assistant
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Reading back",
        children: [
          box("long").children(
            Chat(h, {
              ...common("long"),
              label: "Ali",
              authors: people.slice(0, 2),
              messages: model.long
            })
          ),
          h.div
            .attr("data-demo", "receive")
            .children(Button(h, { label: "Receive a reply", color: "tonal", onPress: Message.ReceivedMessage() }))
        ]
      }),
      DemoSection(h, {
        title: "Transcript",
        children: [
          h.div
            .attr("data-demo", "transcript")
            .style({ ...frame, height: "320px" })
            .children(
              Chat(h, {
                key: "transcript",
                label: "Transcript",
                me: "me",
                authors: people.slice(0, 2),
                messages: group.slice(3, 6),
                now,
                timeZone: "UTC",
                locale: "en-US"
              })
            )
        ]
      })
    )
  }
})
