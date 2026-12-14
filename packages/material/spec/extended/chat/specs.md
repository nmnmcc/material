# Chat: Specs

## Anatomy

1. Conversation
2. Day divider
3. Message bubble, incoming
4. Message bubble, outgoing
5. Avatar
6. Author name
7. Metadata: time and status
8. Typing indicator
9. Jump to latest
10. Composer: field, actions (optional) and send button

## Tokens & specs

[tokens: md.comp.chat]

## Color

| Element                           | Role                                         |
| --------------------------------- | -------------------------------------------- |
| Conversation                      | None: the surface the chat is on             |
| Outgoing bubble                   | Primary; text on primary                     |
| Incoming bubble                   | Surface container high; text on surface      |
| Assistant layout: own bubble      | Surface container high; text on surface      |
| Assistant layout: answer          | No container; text on surface                |
| Author name, metadata             | On surface variant                           |
| Failed metadata                   | Error                                        |
| Day divider text                  | On surface variant                           |
| Day divider lines                 | Outline variant (`md.comp.divider.color`)    |
| Typing indicator                  | Incoming bubble; loading indicator in primary |
| Avatar without a picture          | Primary container; initial on primary container, as a list's monogram |
| Jump to latest                    | Extended FAB, secondary container            |
| Composer field                    | Surface container high (`md.comp.search-bar.container.color`); text on surface, placeholder on surface variant |
| Send button                       | Filled icon button: primary, icon on primary |

In the assistant layout a person's prompt keeps a bubble and an answer doesn't: answers are long, and hold lists, tables and code that a bubble would squeeze.

## Measurements

| Element                     | Value                                                                       |
| --------------------------- | --------------------------------------------------------------------------- |
| Conversation padding        | 16dp (`md.sys.measurement.space200`)                                        |
| Bubble padding              | 12dp top and bottom, 16dp start and end, as Jetchat                         |
| Bubble height               | 48dp at least: one line of body large                                       |
| Bubble width                | At most 80% of the conversation and 560dp, about 70 characters              |
| Bubble shape                | 20dp (`md.sys.shape.corner.large-increased`); 4dp (`md.sys.shape.corner.extra-small`) on the author's side where it joins another bubble of its group |
| Space in a group            | 2dp (`md.comp.list.segmented.gap`)                                          |
| Space between groups        | 16dp                                                                        |
| Avatar                      | 40dp circle (`md.comp.list.list-item.leading-avatar.size`), 8dp from the bubbles; level with the bottom of a group's last bubble, or the top of its first in the assistant layout |
| Author name                 | 4dp above a group's first bubble, 16dp in from its edge                     |
| Metadata                    | 4dp below a group's last bubble, 16dp in from its edge; a 16dp error icon 4dp before a failure |
| Day divider                 | 1dp lines 16dp from the text; 16dp above and below                          |
| Typing indicator            | A 56 × 48dp bubble holding a 24dp loading indicator                          |
| Jump to latest              | Small extended FAB (56dp), centered, 16dp above the conversation's bottom edge. Jetchat's is transparent; here it has a container, so it holds its edge over bubbles |
| Composer padding            | 8dp above, 16dp start, end and bottom                                       |
| Composer field              | 56dp at least, 8dp padding, corner 28dp (`md.sys.shape.corner.extra-large`): fully round on one line, and the same corners as it grows |
| Composer text               | 8dp padding; grows to 6 lines, then scrolls                                  |
| Actions, send button        | Small icon buttons (40dp, 48dp targets), at the field's bottom as it grows   |

An answer in the assistant layout has no padding and spans the conversation, avatar aside.

## Typography

| Element             | Type role    |
| ------------------- | ------------ |
| Message text        | Body large   |
| Author name         | Label medium |
| Metadata            | Label small  |
| Day divider         | Label small  |
| Composer text       | Body large   |
| Avatar initial      | Title medium |

## States

| State          | Element                                                                       |
| -------------- | ----------------------------------------------------------------------------- |
| Sending        | Metadata reads "Sending"                                                      |
| Sent, delivered, read | Metadata reads the time, then the status                              |
| Failed         | Metadata in error: an `error` icon, "Not sent", and a Retry button when retrying is offered |
| Streaming      | An answer still being written: its text grows, and it is busy                 |
| Typing         | The typing indicator below the last message, with the writer's avatar          |
| Read back      | Scrolled more than 56dp from the bottom: Jump to latest shows                  |
| Empty draft    | Send button disabled: container on surface at 10%, icon on surface at 38%     |
| Composer focus | The focus ring, 3dp secondary, around the field                               |

## Motion

| Change                                                  | Spring        |
| ------------------------------------------------------- | ------------- |
| A new message enters: rises 8dp                          | Fast spatial  |
| A new message enters: fades in                           | Fast effects  |
| A bubble's corners change as its group grows            | Fast spatial  |
| Jump to latest shows and hides: scale from 80%          | Fast spatial  |
| Jump to latest shows and hides: opacity                 | Fast effects  |
| Send button enables                                     | Fast effects  |

Messages present when the chat first draws don't move: only messages that arrive later do. Jump to latest scrolls smoothly unless motion is reduced.
