---
title: Tooltips
description: Tooltips show a short label or a rich note beside an element on hover, focus or long press.
category: Communication
module: Tooltip
demo: tooltips
order: 5
---

# Tooltips

`PlainTooltip`, `RichTooltip` and `PersistentRichTooltip` are headless
components: each owns whether it is open, and you draw the markup through
its parts (`anchor`, `trigger`, `positioner`, `popup`). They send no events
to your component. Wrap your app in the kit's `TooltipProvider` so only one
tooltip shows at a time.

::Example{id="tooltip/plain"}

## Plain tooltip

A plain tooltip is a short label above its trigger, for an icon button or
another control whose purpose an icon alone does not say. Wrap the trigger
and the positioner in `anchor`, an inline wrapper that draws no box.
Keep it to one line: it wraps at 320dp and shows three lines at most, the
third ending in an ellipsis. Longer text belongs in a rich tooltip.

## Rich tooltip

A rich tooltip shows below the trigger, from its start, and holds a subhead
(`RichTooltipSubhead`) and supporting text (`RichTooltipText`). It opens and
closes like a plain one.

::Example{id="tooltip/rich"}

## Persistent rich tooltip

`PersistentRichTooltip` opens on a press and stays until dismissed, with up
to two text buttons. It is built on the kit's `Popover`: the popup appears
in `portal`, which is `undefined` while closed, and each action goes through
`close`. `defaultOpen: true` shows it on load, as when introducing a feature.

::Example{id="tooltip/persistent"}

## Placement

Plain and rich tooltips take the kit `Tooltip`'s props, such as `side`,
`align`, `sideOffset`, `delay` and `closeDelay`; a persistent one takes the
`Popover`'s placement props. They keep 4dp from the trigger and flip to stay
on screen.

```ts
PlainTooltip(h, { props: { side: "bottom", delay: 300 }, view: (tooltip) => ... })
```

## Static previews

`PlainTooltipSurface(h, text)` and `RichTooltipSurface(h)` draw the
containers without behaviour, for documentation and design reviews.

## Behaviour

- Plain and rich tooltips open after the pointer rests on the trigger for
  500ms, at once on keyboard focus, and on a 500ms touch long press.
- They stay 1.5s after the pointer or finger leaves, and the pointer can move
  onto the tooltip without closing it.
- A persistent tooltip opens on a press of its trigger and closes on a press
  outside, :Kbd[Escape] or one of its actions; focus returns to the trigger.

## Accessibility

- Plain and rich tooltips have `role="tooltip"` and describe their trigger
  (`aria-describedby`). The trigger still needs its own name, such as
  `ariaLabel` on an icon button.
- A persistent tooltip is a non-modal dialog named by its subhead. Do not
  attach one to an icon button, whose press should do its own action.

| Keys                     | Action                                             |
| ------------------------ | -------------------------------------------------- |
| :Kbd[Tab]                | Focus the trigger and show a plain or rich tooltip |
| :Kbd[Escape]             | Close the tooltip                                  |
| :Kbd[Enter], :Kbd[Space] | Open or close a persistent tooltip                 |

## Best practices

- Keep plain tooltips to a few words; do not repeat a visible label.
- Never put essential information or interactive content in a plain or rich
  tooltip: touch users rarely see it.
- Use a persistent rich tooltip for actions, and a dialog for anything that
  needs an answer.
