/**
 * Chat: a conversation as it happens, messages in bubbles with the newest at
 * the bottom, and a composer for the next one.
 *
 * @see spec/extended/chat/specs.md
 *
 * **Anatomy** A conversation that scrolls, holding day dividers and groups:
 * consecutive messages of one author, in bubbles 2dp apart that join with
 * 4dp corners on the author's side, with the author's avatar and name when
 * more than one other person writes, and a metadata line (the time, and the
 * status of the person's own). Below the last message, the typing indicator;
 * over the conversation's foot, Jump to latest; below it, the composer: a
 * surface container high field that grows to six lines, its actions and the
 * send button. The `assistant` layout draws answers full width without a
 * bubble.
 *
 * **Behaviour** Messages and the draft belong to the caller: `messages`,
 * `draft` with `onDraft`, and `onSend` with the text. The conversation is
 * laid out from the bottom, so it opens at the latest message and stays
 * there as messages arrive; read back more than 56dp and Jump to latest
 * shows, while `KeepChatPlace` keeps what is read in place as messages
 * arrive below it or load above it. Enter or the send button sends a draft that isn't blank and returns to the
 * latest message; Shift+Enter starts a new line.
 *
 * **Accessibility** The conversation is a focusable `log`, so each new
 * message is read once, after its author's name; streaming answers are
 * `aria-busy` until whole; who is typing is a polite status.
 *
 * **Deviations** Material 3 has no chat: the spec is `spec/extended/chat/`.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { Chat, ChatMessage } from "@nmnmcc/material/extended/Chat"
 *
 * const Message = UiSchema.TaggedEnum({
 *   ChangedDraft: { text: Schema.String },
 *   SentMessage: { text: Schema.String }
 * })
 *
 * export const Conversation = Html.component({
 *   name: "Conversation",
 *   model: Schema.Struct({ draft: Schema.String, messages: Schema.Array(ChatMessage) }),
 *   message: Message
 * }).make({
 *   init: () => ({
 *     draft: "",
 *     messages: [{ id: "1", author: "ali", text: "Are we still on for lunch?", time: Date.UTC(2026, 11, 14, 11, 58) }]
 *   }),
 *   update: {
 *     ChangedDraft: ($, { text }) => $.evolve({ draft: () => text }),
 *     SentMessage: ($, { text }) =>
 *       $.evolve({
 *         draft: () => "",
 *         messages: (list) => [
 *           ...list,
 *           { id: `${list.length + 1}`, author: "me", text, time: Date.UTC(2026, 11, 14, 12, 0), status: "sent" }
 *         ]
 *       })
 *   },
 *   view: (h, model) =>
 *     h.div.style({ height: "480px" }).children(
 *       Chat(h, {
 *         label: "Ali",
 *         me: "me",
 *         authors: [{ id: "me", name: "Sam" }, { id: "ali", name: "Ali" }],
 *         messages: model.messages,
 *         draft: model.draft,
 *         onDraft: (text) => Message.ChangedDraft({ text }),
 *         onSend: (text) => Message.SentMessage({ text }),
 *         timeZone: "UTC",
 *         locale: "en-US"
 *       })
 *     )
 * })
 * ```
 *
 * @since 0.4.0
 */
import { Effect, Schema, type Scope } from "effect"
import { Component, Mount, UiSchema, type View } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Icon, type IconInput } from "../../../Icon.ts"
import { className } from "../../../Typography.ts"
import { Button } from "../../../components/Button/Button.ts"
import { ExtendedFab } from "../../../components/Fab/Fab.ts"
import { IconButton } from "../../../components/IconButton/IconButton.ts"
import { LoadingIndicator } from "../../../components/LoadingIndicator/LoadingIndicator.ts"
import { AutoGrow } from "../../../components/TextField/TextField.ts"

// ---------------------------------------------------------------------------
// Specs (md.comp.chat)
// ---------------------------------------------------------------------------

/**
 * The numbers of `spec/extended/chat/specs.md`, in dp, and the time within
 * which messages of one author group.
 *
 * @category tokens
 * @since 0.4.0
 */
export const spec = {
  padding: 16,
  bubblePaddingBlock: 12,
  bubblePaddingInline: 16,
  bubbleMinHeight: 48,
  bubbleMaxWidth: 560,
  bubbleMaxFraction: 0.8,
  bubbleShape: 20,
  joinedShape: 4,
  groupGap: 2,
  groupSpace: 16,
  avatarSize: 40,
  avatarSpace: 8,
  typingWidth: 56,
  typingIndicatorSize: 24,
  /** How far from the bottom reading back starts and Jump to latest shows. */
  jumpThreshold: 56,
  composerMinHeight: 56,
  composerShape: 28,
  composerMaxLines: 6,
  /** Messages of one author this close in time, on one day, form a group. */
  groupWithin: 5 * 60 * 1000
} as const

// ---------------------------------------------------------------------------
// Messages and authors
// ---------------------------------------------------------------------------

/**
 * The conversation layout, or the assistant layout whose answers have no
 * bubble.
 *
 * @category schemas
 * @since 0.4.0
 */
export const ChatLayout = Schema.Literals(["conversation", "assistant"])

/**
 * A chat layout.
 *
 * @category models
 * @since 0.4.0
 */
export type ChatLayout = typeof ChatLayout.Type

/**
 * How far a message got: the person's own are `sending` to `read`, or
 * `failed`; an answer still being written is `streaming`.
 *
 * @category schemas
 * @since 0.4.0
 */
export const ChatMessageStatus = Schema.Literals(["sending", "sent", "delivered", "read", "failed", "streaming"])

/**
 * The status of a message.
 *
 * @category models
 * @since 0.4.0
 */
export type ChatMessageStatus = typeof ChatMessageStatus.Type

/**
 * A message: its id, its author's id, its text, when it was sent (epoch
 * milliseconds) and its status.
 *
 * @category schemas
 * @since 0.4.0
 */
export const ChatMessage = Schema.Struct({
  id: Schema.String,
  author: Schema.String,
  text: Schema.String,
  time: Schema.Finite,
  status: Schema.optional(ChatMessageStatus)
})

/**
 * A message.
 *
 * @category models
 * @since 0.4.0
 */
export type ChatMessage = typeof ChatMessage.Type

/**
 * Someone in the chat: an id, a name, and a picture's URL; without one, the
 * avatar is the name's first letter.
 *
 * @category schemas
 * @since 0.4.0
 */
export const ChatAuthor = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  avatar: Schema.optional(Schema.String)
})

/**
 * Someone in the chat.
 *
 * @category models
 * @since 0.4.0
 */
export type ChatAuthor = typeof ChatAuthor.Type

/**
 * Consecutive messages of one author.
 *
 * @category models
 * @since 0.4.0
 */
export interface ChatGroup {
  readonly author: string
  readonly messages: ReadonlyArray<ChatMessage>
}

/**
 * The groups of one day, under its divider; `day` is `YYYY-MM-DD` in the
 * time zone.
 *
 * @category models
 * @since 0.4.0
 */
export interface ChatDay {
  readonly day: string
  readonly time: number
  readonly groups: ReadonlyArray<ChatGroup>
}

const dayFormats = new Map<string, Intl.DateTimeFormat>()

/**
 * The calendar day of `time` in `timeZone` (the system's by default), as
 * `YYYY-MM-DD`.
 *
 * @category utils
 * @since 0.4.0
 */
export const dayOf = (time: number, timeZone?: string): string => {
  const cacheKey = timeZone ?? ""
  let format = dayFormats.get(cacheKey)
  if (format === undefined) {
    format = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" })
    dayFormats.set(cacheKey, format)
  }
  const parts = Object.fromEntries(format.formatToParts(time).map((part) => [part.type, part.value]))
  return `${parts["year"]}-${parts["month"]}-${parts["day"]}`
}

/** The day before a `YYYY-MM-DD` day, on the calendar. */
const dayBefore = (day: string): string => {
  const [year, month, date] = day.split("-").map(Number)
  return new Date(Date.UTC(year!, month! - 1, date! - 1)).toISOString().slice(0, 10)
}

/**
 * The messages by day, and within a day by group: messages of one author
 * less than `within` (5 minutes) after the one before.
 *
 * @category utils
 * @since 0.4.0
 */
export const groupMessages = (
  messages: ReadonlyArray<ChatMessage>,
  options?: { readonly timeZone?: string | undefined; readonly within?: number | undefined }
): ReadonlyArray<ChatDay> => {
  const within = options?.within ?? spec.groupWithin
  const days: Array<{ day: string; time: number; groups: Array<{ author: string; messages: Array<ChatMessage> }> }> = []
  let previous: ChatMessage | undefined
  for (const message of messages) {
    const day = dayOf(message.time, options?.timeZone)
    let current = days.at(-1)
    if (current === undefined || current.day !== day) {
      current = { day, time: message.time, groups: [] }
      days.push(current)
      previous = undefined
    }
    const group = current.groups.at(-1)
    if (
      group !== undefined &&
      previous !== undefined &&
      group.author === message.author &&
      message.time - previous.time < within
    ) {
      group.messages.push(message)
    } else {
      current.groups.push({ author: message.author, messages: [message] })
    }
    previous = message
  }
  return days
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

/**
 * What `ChatState` needs: the draft, which it sends.
 *
 * @category schemas
 * @since 0.4.0
 */
export const ChatStateProps = Schema.Struct({ draft: Schema.String })

/**
 * The props of `ChatState`.
 *
 * @category models
 * @since 0.4.0
 */
export type ChatStateProps = typeof ChatStateProps.Type

/**
 * The Model of `ChatState`: whether the conversation is read back, more
 * than 56dp from its bottom.
 *
 * @category schemas
 * @since 0.4.0
 */
export const ChatStateModel = Schema.Struct({ away: Schema.Boolean })

/**
 * The state `ChatState` keeps.
 *
 * @category models
 * @since 0.4.0
 */
export type ChatStateModel = typeof ChatStateModel.Type

/**
 * The messages of `ChatState`.
 *
 * @category events
 * @since 0.4.0
 */
export const ChatStateMessage = UiSchema.TaggedEnum({
  /** The conversation scrolled; `top` is 0 at the bottom and negative above it. */
  ScrolledLog: { top: Schema.Finite },
  /** Jump to latest was pressed. */
  ClickedJump: {},
  /** The composer was submitted, by Enter or the send button. */
  SubmittedDraft: {}
})

/**
 * A message `ChatState` handles.
 *
 * @category events
 * @since 0.4.0
 */
export type ChatStateMessage = typeof ChatStateMessage.Type

/**
 * The events of `ChatState`: `Sent`, a draft that isn't blank.
 *
 * @category events
 * @since 0.4.0
 */
export const ChatStateEvents = UiSchema.TaggedEnum({ Sent: { text: Schema.String } })

/**
 * An event `ChatState` emits.
 *
 * @category events
 * @since 0.4.0
 */
export type ChatStateEvents = typeof ChatStateEvents.Type

const End = Html.ref("Chat.end", "span")
const silent = () => Component.noop

/**
 * Marks the chat ready a frame after it first draws, so only messages that
 * arrive later play their entrance. A visual effect only.
 *
 * @category mounts
 * @since 0.4.0
 */
export const MarkChatReady = Mount.make("MarkChatReady", {}, (node: HTMLElement) =>
  Effect.gen(function* () {
    const view = node.ownerDocument.defaultView
    if (view === null) return Component.noop
    const frame = view.requestAnimationFrame(() => node.setAttribute("data-ready", ""))
    yield* Effect.addFinalizer(() =>
      Effect.sync(() => {
        view.cancelAnimationFrame(frame)
        node.removeAttribute("data-ready")
      })
    )
    return Component.noop
  })
)

/**
 * Keeps what is read in place while the conversation is read back: the
 * first message or divider in view stays where it is as messages arrive
 * below it, load above it, or grow. At the latest message the reversed
 * layout keeps the bottom in view instead. It does what CSS scroll anchoring
 * does, in every engine (Safari has none), so it turns that off where it is.
 * A visual effect only: it reads boxes and writes the scroll position.
 *
 * @category mounts
 * @since 0.4.0
 */
export const KeepChatPlace = Mount.make("KeepChatPlace", {}, (node: HTMLElement) =>
  Effect.gen(function* () {
    const view = node.ownerDocument.defaultView
    const log = node.firstElementChild
    if (view === null || log === null || view.ResizeObserver === undefined) return Component.noop
    let anchor: Element | null = null
    let anchorTop = 0
    const pick = () => {
      const top = node.getBoundingClientRect().top
      anchor = null
      for (const element of log.querySelectorAll(".md-chat__message, .md-chat__day-divider")) {
        const box = element.getBoundingClientRect()
        if (box.bottom > top) {
          anchor = element
          anchorTop = box.top
          return
        }
      }
    }
    const keep = () => {
      // Below 1px from the bottom, the reversed layout holds the latest message in view.
      if (anchor !== null && anchor.isConnected && Math.abs(node.scrollTop) >= 1) {
        const moved = anchor.getBoundingClientRect().top - anchorTop
        if (moved !== 0) node.scrollTop += moved
      }
      pick()
    }
    // Both correcting at once would move the conversation twice.
    node.style.setProperty("overflow-anchor", "none")
    pick()
    const observer = new view.ResizeObserver(keep)
    observer.observe(log)
    node.addEventListener("scroll", pick, { passive: true })
    yield* Effect.addFinalizer(() =>
      Effect.sync(() => {
        observer.disconnect()
        node.removeEventListener("scroll", pick)
      })
    )
    return Component.noop
  })
)

/**
 * The headless behaviour of a chat. Parts: `log` (the scroller), `end` (the
 * point after the last message), `jump` (Jump to latest), `composer` (the
 * `<form>`) and `field` (its `<textarea>`); value `away`, true while the
 * conversation is read back.
 *
 * @category components
 * @since 0.4.0
 */
export const ChatState = Html.component({
  name: "ChatState",
  props: ChatStateProps,
  model: ChatStateModel,
  message: ChatStateMessage,
  events: ChatStateEvents
}).make({
  init: () => ({ away: false }),
  update: {
    ScrolledLog: ($, { top }) => {
      const away = Math.abs(top) > spec.jumpThreshold
      return away === $.model.away ? $.model : $.evolve({ away: () => away })
    },
    // `auto` follows the scroller's `scroll-behavior`: smooth, unless motion is reduced.
    ClickedJump: ($) => $.run(HtmlCommand.scrollIntoView(End, silent, { behavior: "auto", block: "nearest" })),
    SubmittedDraft: ($) =>
      $.props.draft.trim() === ""
        ? $.model
        : $.emit(ChatStateEvents.Sent({ text: $.props.draft })).run(
            HtmlCommand.scrollIntoView(End, silent, { behavior: "auto", block: "nearest" })
          )
  },
  parts: (p, model) => ({
    away: model.away,
    log: p.part("div", (b) => b.on("scroll", ({ top }) => ChatStateMessage.ScrolledLog({ top }))),
    end: p.part("span", (b) => b.ref(End)),
    jump: p.part("button", (b) => b.on("click", ChatStateMessage.ClickedJump())),
    composer: p.part("form", (b) => b.on("submit", ChatStateMessage.SubmittedDraft(), { preventDefault: true })),
    field: p.part("textarea", (b) =>
      b.on(
        "keydown",
        (event) =>
          event.key === "Enter" && !event.shift && !event.composing && !event.alt && !event.ctrl && !event.meta
            ? ChatStateMessage.SubmittedDraft()
            : undefined,
        { preventDefault: true }
      )
    )
  })
})

// ---------------------------------------------------------------------------
// View
// ---------------------------------------------------------------------------

/**
 * The words a chat says, for another language. Times and dates follow
 * `locale` and `timeZone`.
 *
 * @category models
 * @since 0.4.0
 */
export interface ChatStrings {
  readonly you: string
  readonly typing: (names: ReadonlyArray<string>) => string
  readonly status: { readonly [S in ChatMessageStatus]: string }
  readonly retry: string
  readonly today: string
  readonly yesterday: string
  readonly jump: string
  readonly composer: string
  readonly placeholder: string
  readonly send: string
}

/**
 * The words of a chat in English.
 *
 * @category utils
 * @since 0.4.0
 */
export const englishStrings: ChatStrings = {
  you: "You",
  typing: (names) =>
    names.length === 0
      ? ""
      : names.length === 1
        ? `${names[0]} is typing`
        : `${names.slice(0, -1).join(", ")} and ${names.at(-1)} are typing`,
  status: {
    sending: "Sending",
    sent: "Sent",
    delivered: "Delivered",
    read: "Read",
    failed: "Not sent",
    streaming: "Writing"
  },
  retry: "Retry",
  today: "Today",
  yesterday: "Yesterday",
  jump: "Jump to latest",
  composer: "Message",
  placeholder: "Message",
  send: "Send"
}

/**
 * An action before the composer's field, such as attaching a file.
 *
 * @category models
 * @since 0.4.0
 */
export interface ChatAction<M> {
  readonly icon: IconInput
  readonly label: string
  readonly onPress: M
}

/**
 * What a chat takes.
 *
 * - `label`: the conversation's accessible name, such as who it is with.
 * - `me`: the person's own author id; their messages sit at the end.
 * - `authors`, `messages`: everyone in the chat, and the messages in order.
 * - `layout`: `conversation` (the default) or `assistant`.
 * - `typing`: the ids of authors writing now.
 * - `content`: draws a message's body, such as rich text; its text by default.
 * - `names`, `avatars`: show authors' names and avatars; by default when
 *   more than one other person is in the chat.
 * - `draft`, `onDraft`, `onSend`: the composer's text, which the caller
 *   owns, and the messages with a change and a sent draft. Without
 *   `onSend` there is no composer.
 * - `actions`: up to two icon buttons before the field.
 * - `onRetry`: offers Retry on a failed message.
 * - `now`, `timeZone`, `locale`: for Today and Yesterday, and the days and
 *   times shown; the system's zone and language by default.
 * - `strings`: the words, for another language.
 * - `key`: tells apart two chats drawn by one component.
 *
 * @category models
 * @since 0.4.0
 */
export interface ChatOptions<M> {
  readonly key?: string | undefined
  readonly label: string
  readonly me: string
  readonly authors: ReadonlyArray<ChatAuthor>
  readonly messages: ReadonlyArray<ChatMessage>
  readonly layout?: ChatLayout | undefined
  readonly typing?: ReadonlyArray<string> | undefined
  readonly content?: ((message: ChatMessage) => View.Children<M, Scope.Scope>) | undefined
  readonly names?: boolean | undefined
  readonly avatars?: boolean | undefined
  readonly draft?: string | undefined
  readonly onDraft?: ((text: string) => M) | undefined
  readonly onSend?: ((text: string) => M) | undefined
  readonly actions?: ReadonlyArray<ChatAction<M>> | undefined
  readonly onRetry?: ((id: string) => M) | undefined
  readonly now?: number | undefined
  readonly timeZone?: string | undefined
  readonly locale?: string | undefined
  readonly strings?: Partial<ChatStrings> | undefined
}

type ChatParts = Parameters<NonNullable<Parameters<typeof ChatState>[1]["view"]>>[0]

const draw = <M>(h: Html.H<M>, chat: ChatParts, options: ChatOptions<M>) => {
  const strings = { ...englishStrings, ...options.strings }
  const layout = options.layout ?? "conversation"
  const authors = new Map(options.authors.map((author) => [author.id, author]))
  const others = options.authors.filter((author) => author.id !== options.me).length
  const names = options.names ?? others > 1
  const avatars = options.avatars ?? others > 1
  const time = new Intl.DateTimeFormat(options.locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: options.timeZone
  })
  const date = new Intl.DateTimeFormat(options.locale, { dateStyle: "medium", timeZone: options.timeZone })
  const today = options.now === undefined ? null : dayOf(options.now, options.timeZone)
  const dayLabel = (day: ChatDay) =>
    day.day === today
      ? strings.today
      : today !== null && day.day === dayBefore(today)
        ? strings.yesterday
        : date.format(day.time)
  const nameOf = (id: string) => (id === options.me ? strings.you : (authors.get(id)?.name ?? id))

  const avatar = (id: string) => {
    const author = authors.get(id)
    return author?.avatar === undefined
      ? h.span
          .class("md-chat__avatar", "md-chat__avatar--initial", className("titleMedium"))
          .attr("aria-hidden", "true")
          .children(Array.from(author?.name ?? id)[0]?.toLocaleUpperCase(options.locale) ?? "")
      : h.img.class("md-chat__avatar").attrs({ src: author.avatar, alt: "", "aria-hidden": "true" })
  }

  const metadata = (group: ChatGroup, own: boolean) => {
    const last = group.messages.at(-1)!
    if (own && last.status === "failed") {
      return h.div.class("md-chat__metadata", "md-chat__metadata--failed", className("labelSmall")).children(
        Icon(h, "error").class("md-chat__metadata-icon"),
        h.span.children(strings.status.failed),
        options.onRetry === undefined
          ? null
          : Button(h, {
              label: strings.retry,
              color: "text",
              size: "extraSmall",
              onPress: options.onRetry(last.id)
            }).class("md-chat__retry")
      )
    }
    const status =
      own && last.status !== undefined && last.status !== "streaming" ? strings.status[last.status] : undefined
    const text =
      last.status === "sending"
        ? status!
        : status === undefined
          ? time.format(last.time)
          : `${time.format(last.time)} · ${status}`
    return h.div.class("md-chat__metadata", className("labelSmall")).children(text)
  }

  const groupView = (group: ChatGroup, key: string) => {
    const own = group.author === options.me
    const author = nameOf(group.author)
    const count = group.messages.length
    return h.div
      .key(key)
      .class("md-chat__group")
      .attr("data-side", own ? "outgoing" : "incoming")
      .children(
        !own && avatars ? avatar(group.author) : null,
        h.div.class("md-chat__stack").children(
          !own && names
            ? h.div.class("md-chat__author", className("labelMedium")).attr("aria-hidden", "true").children(author)
            : null,
          group.messages.map((message, index) =>
            h.div
              .key(message.id)
              .class("md-chat__message", className("bodyLarge"))
              .attrs({
                "data-first": index === 0 ? "" : undefined,
                "data-last": index === count - 1 ? "" : undefined,
                "aria-busy": message.status === "streaming" ? "true" : undefined
              })
              .children(
                h.span.class("md-visually-hidden").children(`${author}: `),
                options.content === undefined
                  ? h.span.class("md-chat__text").children(message.text)
                  : h.div.class("md-chat__content").children(options.content(message))
              )
          ),
          metadata(group, own)
        )
      )
  }

  const typing = (options.typing ?? []).filter((id) => id !== options.me)
  const log = chat
    .log(h.div)
    .class("md-chat__scroller")
    .attrs({ role: "log", "aria-label": options.label, tabindex: "0" })
    .onMount(KeepChatPlace())
    .children(
      h.div.class("md-chat__log").children(
        groupMessages(options.messages, { timeZone: options.timeZone }).map((day) => {
          const label = dayLabel(day)
          return h.div
            .key(day.day)
            .class("md-chat__day")
            .children(
              h.div
                .class("md-chat__day-divider", className("labelSmall"))
                .attrs({ role: "separator", "aria-label": label })
                .children(h.span.children(label)),
              day.groups.map((group) => groupView(group, group.messages[0]!.id))
            )
        }),
        typing.length === 0
          ? null
          : h.div
              .key("typing")
              .class("md-chat__group", "md-chat__group--typing")
              .attr("data-side", "incoming")
              .children(
                avatars ? avatar(typing[0]!) : null,
                h.div
                  .class("md-chat__stack")
                  .children(
                    h.div
                      .class("md-chat__message", "md-chat__typing")
                      .attrs({ "data-first": "", "data-last": "", "aria-hidden": "true" })
                      .children(LoadingIndicator(h, {}))
                  )
              ),
        chat.end(h.span).class("md-chat__end")
      )
    )

  const draft = options.draft ?? ""
  const onSend = options.onSend
  const onDraft = options.onDraft
  const composer =
    onSend === undefined
      ? null
      : chat
          .composer(h.form)
          .class("md-chat__composer")
          .children(
            h.div.class("md-chat__field", "md-focus-ring-within").children(
              (options.actions ?? []).map((action) =>
                IconButton(h, { icon: action.icon, ariaLabel: action.label, onPress: action.onPress }).class(
                  "md-chat__action"
                )
              ),
              chat
                .field(h.textarea)
                .class("md-chat__input", className("bodyLarge"))
                .attrs({ rows: "1", "aria-label": strings.composer, placeholder: strings.placeholder })
                .value(draft)
                .on("input", ({ value }) => onDraft?.(value))
                .onMount(AutoGrow()),
              IconButton(h, {
                icon: "send",
                ariaLabel: strings.send,
                color: "filled",
                disabled: draft.trim() === "",
                type: "submit"
              }).class("md-chat__send")
            )
          )

  return h.div
    .class("md-chat", `md-chat--${layout}`)
    .attr("data-away", chat.away ? "" : undefined)
    .onMount(MarkChatReady())
    .children(
      h.div.class("md-chat__viewport").children(
        log,
        // Out of the tab order and the accessibility tree while hidden.
        h.div
          .class("md-chat__jump")
          .attr("inert", chat.away ? undefined : "")
          .children(
            chat.jump(ExtendedFab(h, { label: strings.jump, icon: "arrow_downward", color: "secondaryContainer" }))
          )
      ),
      h.div
        .class("md-visually-hidden")
        .attr("role", "status")
        .children(strings.typing(typing.map(nameOf))),
      composer
    )
}

/**
 * A chat: the conversation, and a composer when it takes `onSend`.
 *
 * @category components
 * @since 0.4.0
 */
export const Chat = <M>(h: Html.H<M>, options: ChatOptions<M>) => {
  const onSend = options.onSend
  return ChatState(h, {
    key: options.key,
    props: { draft: options.draft ?? "" },
    onEmit: { Sent: ({ text }) => onSend?.(text) },
    view: (chat) => draw(h, chat, options)
  })
}
