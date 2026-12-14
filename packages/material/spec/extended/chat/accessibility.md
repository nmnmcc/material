# Chat: Accessibility

## Use cases

People should be able to do the following using assistive technology:

- Hear each new message once, with who wrote it, as it arrives
- Read the conversation in order, with each message's author, time and status
- Hear that someone is typing
- Write and send a message, and retry one that failed
- Scroll the conversation from the keyboard

## Interaction & style

The conversation is a `log`, named by the chat's label: a polite live region, so assistive technology reads each message added at its end, in order. It is focusable, so the arrow keys and Page Up and Down scroll it.

Each message starts with its author's name for assistive technology ("You" for the person's own), so a message read alone says who wrote it; the visible name above a group is hidden from it, so names aren't read twice. Avatars are decorative. The metadata line is read as text, the status in words: Sending, Sent, Delivered, Read, Not sent.

An answer that is still streaming is `aria-busy`, so it is read when it is complete rather than a word at a time. The typing indicator is a polite status that names who is typing ("Ali is typing"). Day dividers are separators named by their date.

| Keys            | Action                                      |
| --------------- | ------------------------------------------- |
| Tab             | Conversation, Jump to latest, composer actions, field, send button |
| Arrows, Page Up, Page Down | Scroll the focused conversation   |
| Enter           | Send the draft, in the field                |
| Shift+Enter     | New line, in the field                      |

The field is a multi-line text box named by the composer's label ("Message"); the send button is named "Send". After sending, focus stays in the field. Jump to latest is out of the tab order while it is hidden.

Who wrote a message never rests on its side or color alone: the name read before each message says it. In forced colors, bubbles keep a 1dp outline.
