# Chat: Overview

- Chat shows a conversation as it happens: messages in bubbles, newest at the bottom, and a composer to write the next one
- Drawn from Material color roles, type scale, shape, the loading indicator, the extended FAB and icon buttons
- Two layouts: a **conversation** between people, and an **assistant** layout whose answers run full width without bubbles
- Consecutive messages from one author join into a group, as segmented list items do
- The conversation stays at the latest message, and keeps its place while people read back

## Elements

| Element           | Shows                                                         |
| ----------------- | ------------------------------------------------------------- |
| Conversation      | Every message in order, under day dividers                    |
| Message bubble    | One message's text; the author's side tells who wrote it      |
| Avatar, name      | Who wrote a group, when more than one person answers          |
| Metadata          | When the group's last message was sent, and how far it got    |
| Typing indicator  | That someone is writing                                       |
| Jump to latest    | A way back to the newest message after reading back           |
| Composer          | The draft, and the send button                                |

## Sources

Material 3 has no chat component. Google's Material 3 sample [Jetchat](https://github.com/android/compose-samples/tree/main/Jetchat) builds one from Compose Material 3, and these pages follow it where it decides, on Material's foundations where it doesn't:

- From Jetchat: the conversation laid out from the bottom (`reverseLayout`), body large message text in bubbles of 20dp corners padded 12dp by 16dp, 16dp between authors, and a jump-to-bottom extended FAB shown past 56dp from the bottom
- Jetchat's colors (`inversePrimary` and `primaryContainer`) are close in light themes; here the person's own bubbles are primary and others' surface container high, so the two sides differ in tone as well as place
- Grouped bubbles follow segmented list items: 2dp apart, with small corners where they join ([lists](https://m3.material.io/components/lists/specs))
- The composer follows the search bar: a 56dp surface container high field of body large text ([search](https://m3.material.io/components/search/specs))
- Typing uses the loading indicator, Material's sign of a short wait ([loading indicator](https://m3.material.io/components/loading-indicator/overview))
- Semantics follow WAI-ARIA's [`log` role](https://www.w3.org/TR/wai-aria-1.2/#log): a live region where new messages are read in order
