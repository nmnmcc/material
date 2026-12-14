// Chat as a user meets it: the named log, messages read with their author,
// metadata in words, typing, retry, and the composer's Enter, Shift+Enter
// and send button. Behaviour from spec/extended/chat/accessibility.md.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { Chat, ChatMessage } from "../../src/extended/components/Chat/Chat.ts"

const at = (daysAgo: number, hour: number, minute: number) => Date.UTC(2026, 11, 14 - daysAgo, hour, minute)

const messages: ReadonlyArray<ChatMessage> = [
  { id: "1", author: "ali", text: "Lunch?", time: at(1, 11, 58) },
  { id: "2", author: "noor", text: "Yes!", time: at(0, 12, 0) },
  { id: "3", author: "me", text: "On my way", time: at(0, 12, 1), status: "read" },
  { id: "4", author: "me", text: "Running late", time: at(0, 12, 2), status: "failed" }
]

const Message = UiSchema.TaggedEnum({
  ChangedDraft: { text: Schema.String },
  Sent: { text: Schema.String },
  Retried: { id: Schema.String }
})

const Demo = Html.component({
  name: "Demo",
  model: Schema.Struct({ draft: Schema.String, sent: Schema.Array(Schema.String), retried: Schema.String }),
  message: Message
}).make({
  init: () => ({ draft: "", sent: [], retried: "" }),
  update: {
    ChangedDraft: ($, { text }) => $.evolve({ draft: () => text }),
    Sent: ($, { text }) => $.evolve({ draft: () => "", sent: (sent) => [...sent, text] }),
    Retried: ($, { id }) => $.evolve({ retried: () => id })
  },
  view: (h, model) =>
    h.div(
      h.p.attr("data-test", "sent").children(model.sent.join("|")),
      h.p.attr("data-test", "retried").children(model.retried),
      Chat(h, {
        label: "Lunch crew",
        me: "me",
        authors: [
          { id: "me", name: "Sam" },
          { id: "ali", name: "Ali" },
          { id: "noor", name: "Noor" }
        ],
        messages,
        typing: ["ali"],
        draft: model.draft,
        onDraft: (text) => Message.ChangedDraft({ text }),
        onSend: (text) => Message.Sent({ text }),
        onRetry: (id) => Message.Retried({ id }),
        now: at(0, 12, 30),
        timeZone: "UTC",
        locale: "en-US"
      })
    )
})

const log = HtmlLocator.role("log", { name: "Lunch crew" })
const field = HtmlLocator.role("textbox", { name: "Message" })
const send = HtmlLocator.role("button", { name: "Send" })
const sent = Locator.attr("data-test", "sent")

layer(TestHost.layer(), { buildPerTest: true })("Chat", (it) => {
  it.effect("names the log, and reads every message after its author", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(log).toHaveAttribute("tabindex", "0")
      const message = Locator.className("md-chat__message").pipe(Locator.inside(log))
      yield* play.expect(message.pipe(Locator.and(Locator.text("Ali: Lunch?")))).toExist()
      yield* play.expect(message.pipe(Locator.and(Locator.text("You: On my way")))).toExist()
      // The visible name is hidden from assistive technology, so it isn't read twice.
      yield* play
        .expect(Locator.className("md-chat__author").pipe(Locator.and(Locator.text("Noor"))))
        .toHaveAttribute("aria-hidden", "true")
    })
  )

  it.effect("divides the days, and puts the time and status in words under each group", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(HtmlLocator.role("separator", { name: "Yesterday" })).toExist()
      yield* play.expect(HtmlLocator.role("separator", { name: "Today" })).toExist()
      yield* play.expect(Locator.className("md-chat__metadata").pipe(Locator.and(Locator.text("12:00 PM")))).toExist()
      yield* play.expect(Locator.className("md-chat__metadata--failed")).toHaveText(/Not sent/)
      yield* play.click(HtmlLocator.role("button", { name: "Retry" }))
      yield* play.expect(Locator.attr("data-test", "retried")).toHaveText("4")
    })
  )

  it.effect("says who is typing in a polite status", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(HtmlLocator.role("status")).toHaveText("Ali is typing")
    })
  )

  it.effect("sends with Enter or the send button, never a blank draft, and keeps Shift+Enter for a new line", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(send).toBeDisabled()
      yield* play.keydown(field, "Enter")
      yield* play.expect(sent).toHaveText("")
      yield* play.type(field, "See you")
      yield* play.expect(send).toBeDisabled(false)
      yield* play.keydown(field, "Enter", { shift: true })
      yield* play.expectIgnored()
      yield* play.expect(sent).toHaveText("")
      yield* play.keydown(field, "Enter")
      yield* play.expect(sent).toHaveText("See you")
      yield* play.expect(field).toHaveValue("")
      yield* play.type(field, "Bye")
      yield* play.submit(field)
      yield* play.expect(sent).toHaveText("See you|Bye")
    })
  )

  it.effect("keeps Jump to latest out of reach until the log is read back past 56dp", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      const jump = Locator.className("md-chat__jump")
      yield* play.expect(jump).toHaveAttribute("inert", "")
      yield* play.fire(log, "scroll", { top: -40, left: 0 })
      yield* play.expect(jump).toHaveAttribute("inert", "")
      yield* play.fire(log, "scroll", { top: -80, left: 0 })
      yield* play.expect(jump).toHaveAttribute("inert", false)
    })
  )
})
