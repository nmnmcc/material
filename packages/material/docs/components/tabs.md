---
title: Tabs
description: Primary tabs head a content pane, secondary tabs divide one; fixed or scrollable, with icons and badges.
category: Navigation
module: Tabs
demo: tabs
order: 7
---

# Tabs

`Tabs` is a view function built on the headless kit `Tabs`. You own the
selected tab (`value`) and receive `onSelect(value)`; `panel(value)` draws the
selected tab's content, which the tabs wrap in a `tabpanel`.

::Example{id="tabs/basic"}

## Primary and secondary

`variant: "primary"` (the default) is for the top of a content pane, under an
app bar: a tab with both an icon and a label stacks them, and the indicator
spans the content. `variant: "secondary"` divides content within a pane: the
icon sits beside the label and the indicator spans the whole tab.

::Example{id="tabs/secondary"}

## Scrollable

Tabs are fixed by default: they share the width equally. `scrollable: true`
lets each tab hug its label and the row scroll; selecting a tab brings it to
the middle of the row.

::Example{id="tabs/scrollable"}

## Icons and badges

A tab takes a `label`, an `icon` or both. `iconOnly: true` draws only the icon
and keeps the label as its accessible name. `badge: true` draws a dot and a
string a large badge; `badgeLabel` says what it means for screen readers.

```ts
const tabs = [
  { value: "chats", label: "Chats", icon: "chat", iconOnly: true, badge: "4", badgeLabel: "4 unread" },
  { value: "calls", label: "Calls", icon: "call", iconOnly: true }
]
```

## Theming

The bar reads custom properties you can set on it or an ancestor:
`--md-tabs-container-color`, `--md-tabs-container-shape`, `--md-tabs-height`,
`--md-tabs-divider-color`, `--md-tabs-active-color`,
`--md-tabs-indicator-color`, `--md-tabs-indicator-height` and
`--md-tabs-indicator-shape`. For a pill behind the selected label, set the
indicator height to `100%` and its shape to a full corner.

## Accessibility

- The tab list is named by `label`; each tab is a `tab` with `aria-selected`,
  and its panel is a `tabpanel` labelled by it.
- The list is one tab stop. By default moving focus selects the tab;
  `activation: "manual"` waits for :Kbd[Enter] or :Kbd[Space], for panels
  that are slow to draw.
- A disabled tab takes focus but cannot be selected.

| Keys                              | Action                                      |
| --------------------------------- | ------------------------------------------- |
| :Kbd[Tab]                         | Move into the tab list, then into the panel |
| :Kbd[ArrowRight], :Kbd[ArrowLeft] | Move to the next or previous tab, wrapping  |
| :Kbd[Home], :Kbd[End]             | Move to the first or last tab               |
| :Kbd[Enter], :Kbd[Space]          | Select the focused tab (manual activation)  |

## Best practices

- Use tabs for peer views of the same content; use a `NavigationBar` or
  `NavigationRail` to move between destinations of the app.
- Keep labels short and parallel; do not mix tabs with and without icons.
- Use fixed tabs for two to four tabs, scrollable ones beyond that.
- Do not nest primary tabs; use secondary tabs inside a primary tab's panel.
