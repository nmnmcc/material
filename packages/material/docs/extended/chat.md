---
title: Chat
description: A conversation as it happens, messages in bubbles with the newest at the bottom, and a composer for the next one.
category: Communication
module: Chat
demo: chat
order: 1
---

# Chat

`Chat` shows a conversation between people, or with an assistant: messages
in bubbles grouped by author and day, the newest at the bottom, who is
typing, and a composer for the next message.

::Example{id="chat/conversation"}

## Messages

`messages` are `ChatMessage`s: an `id`, the `author`'s id, the `text`, the
`time` in milliseconds, and for the person's own, a `status`. `me` is the
person's id, and `authors` names everyone. Consecutive messages of one
author less than 5 minutes apart form a group: bubbles 2dp apart that join
with 4dp corners on the author's side, the author's avatar and name when
more than one other person writes, and a line under the group with the time
and the status. `content` draws a message's body in place of its text.

A failed message says "Not sent" in error with a Retry button that calls
`onRetry`. A `streaming` message is still arriving: it is busy until whole.

## Composer

With `onSend`, the chat has a composer: a field in surface container high
that grows to six lines, with `actions` before it and the send button after.
The caller owns `draft` and hears each change from `onDraft`. Enter or the
send button sends a draft that isn't blank and returns to the latest
message; Shift+Enter starts a new line. Without `onSend`, the chat is a
transcript.

## Layouts

`layout: "conversation"` (the default) puts the person's own messages in
primary bubbles on the end side and everyone else's in surface container
high on the start side. `layout: "assistant"` draws answers full width
without a bubble, as text to read, beside the assistant's avatar when
`avatars` is set.

::Example{id="chat/assistant"}

## Reading back

The chat opens at the latest message and stays there as messages arrive.
Read back more than 56dp and Jump to latest shows over the foot of the
conversation; while reading back, messages that arrive or load don't move
what is read.

## Behaviour

- Messages that arrive rise 8dp into place on the fast spatial spring and
  fade in on fast effects; messages present when the chat first draws don't
  move.
- Jump to latest scales from 80% and fades; it scrolls back smoothly unless
  motion is reduced.
- `typing` shows a typing bubble with a loading indicator below the last
  message.

## Accessibility

- The conversation is a focusable `log` named by `label`, so each new
  message is read once, after its author's name ("Ali: Lunch at noon?").
- Metadata is in words ("12:00 PM · Read"), and day dividers are separators
  named by their day.
- Who is typing is a polite status ("Noor is typing").
- `strings`, `locale` and `timeZone` change the words, times and days.

## Best practices

- Show a status only on the person's own messages.
- Keep actions in the composer to the few people use most.
- Give the chat a fixed height, so the conversation scrolls and the composer
  stays in view.
