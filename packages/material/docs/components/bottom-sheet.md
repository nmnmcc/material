---
title: Bottom sheets
description: Bottom sheets show supplementary content anchored to the bottom of the window, modal or standard, at one height or several.
category: Containment
module: BottomSheet
demo: sheets
order: 5
---

# Bottom sheets

`BottomSheet` is a component with a `content` slot. Your model owns `open`
and, for a sheet with several heights, `snapPoint`. A swipe down, Escape, a
press on the scrim, the drag handle and Android's back gesture never close
the sheet themselves: they emit `RequestedClose` with the reason, or
`Snapped` with the height asked for, and you store the answer. `Settled`
reports when a motion has finished.

::Example{id="bottom-sheet/basic"}

## Modal sheets

A modal sheet (the default) slides up over a scrim, at most 640dp wide, and
opens at its content's height, but never above half the window: taller
content opens at half the window and can be pulled up to its full height,
where it scrolls. The handle, the arrow keys and a swipe move it between the
two, `Snapped` reports each move, and the next open starts at half again.
Everything behind it is inert until it closes.
`label` names it; there is no visible headline, so put one in the content
when the purpose is not obvious from the action that opened it. The content
slot scrolls and has no padding of its own: lists sit edge to edge, and text
needs 16dp at the sides.

## Detents

`snapPoints` lists the heights the sheet can rest at, from lowest to tallest:
a number up to `1` is a fraction of the window's height, a larger number is
pixels, and a string is a CSS length such as `"320px"`. A swipe, a press on
the handle or the arrow keys on it emit `Snapped`; store the value and pass
it back as `snapPoint`. `snapLabels` are announced as the sheet changes
height. Pass `snapPoints` when you want to own the heights, such as `[0.5, 1]`
with labels of your own.

::Example{id="bottom-sheet/detents"}

## Standard sheets

`modal: false` draws a sheet without a scrim that leaves the page usable:
presses outside do not ask to close it, and opening or closing it leaves
focus where it is. Use it for content that accompanies the page, such as a
player.

::Example{id="bottom-sheet/standard"}

## The drag handle

The handle at the top is a button named by `handleLabel` (`"Drag handle"` by
default). On a sheet with detents it cycles through them; on one without, it
asks to close (`reason: "close-press"`). Dragging from it moves the sheet.
`showDragHandle: false` removes it; keep another way to close the sheet.

## Accessibility

- The sheet is a `dialog` named by `label`. A modal sheet traps focus while it
  is open and returns focus to the opener when it closes.
- The handle is a real button, so keyboard and screen reader users can
  resize or close the sheet without dragging. On a sheet with detents, a
  visually hidden status announces the current one (`snapLabels`, or
  "Partially expanded" and "Expanded").
- `disablePointerDismissal: true` stops a press on the scrim from asking to
  close.

| Keys                                         | Action                                           |
| -------------------------------------------- | ------------------------------------------------ |
| :Kbd[Enter], :Kbd[Space] on the handle       | Move to the next detent, or request to close     |
| :Kbd[ArrowUp], :Kbd[ArrowDown] on the handle | Move to the next taller or lower detent          |
| :Kbd[Home], :Kbd[End] on the handle          | Move to the lowest or tallest detent             |
| :Kbd[Escape]                                 | Request to close (`reason: "escape-key"`)        |
| :Kbd[Tab], :Kbd[Shift+Tab]                   | Move between controls, kept inside a modal sheet |

## Best practices

- Use a modal bottom sheet for a short choice or a few actions on compact
  screens; on wide screens prefer a menu, a dialog or a side sheet.
- Keep the content scrollable inside the sheet rather than letting it grow
  past the window.
- Do not stack a sheet on another sheet.
- Close the sheet once the user has picked what it offered.
