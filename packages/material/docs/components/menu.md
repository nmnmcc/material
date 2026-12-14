---
title: Menus
description: Menus show a temporary list of actions, links or choices, anchored to a button or opened at the pointer.
category: Selection
module: Menu
demo: menus
order: 6
---

# Menus

`Menu` is a headless component: it wraps the kit's `Menu`, which owns focus,
the keys, typeahead and positioning, and adds the Material container. You
draw the trigger and the items in its `view` from the parts it gives you,
with `MenuItem` as each item's element. Your component owns `open`: the menu
asks with `RequestedOpen` and `RequestedClose`, and reports the item picked
with `Picked`.

::Example{id="menu/basic"}

## Items

List every item in `props.items` (`value`, `label`, and `disabled` or
`checked` where they apply), in the order they are drawn: navigation and
typeahead read this list. Then draw each with a part, passing a `MenuItem` as
its `element`:

- `menu.item` for an action, `menu.linkItem` with `MenuLinkItem` for
  navigation.
- `menu.checkboxItem` for an option that toggles; `Picked` carries the new
  `checked`.
- `menu.radioItem` inside `menu.radioGroup` for one choice of several.
- `menu.separator(h.div)` for a divider between items.

`MenuItem` shows the `label`, an optional `leadingIcon` (or `indent: true` to
keep its space), `supportingText` on a second line, and at the end a
`trailingIcon`, `trailingText` such as a shortcut, or a `badge`. A checked
checkbox or radio item shows as selected.

## Sections and colors

`menu.group` with a `MenuGroup` element draws a section, set 2dp apart from
the next, and `menu.groupLabel` with `MenuGroupLabel` titles it.
`color: "vibrant"` draws the menu in tertiary colors for more emphasis than
the `"standard"` surface. `variant: "baseline"` gives the original M3 menu,
which takes `density` from `0` to `-3` (items 48dp to 36dp tall).

::Example{id="menu/sections"}

## Horizontal menus

`orientation: "horizontal"` lays the items in a row inside a fully rounded
container, for a short set of actions such as text formatting. Each item is
32dp tall; `iconOnly: true` on `MenuItem` shows only its `leadingIcon`, 16dp
around it, and keeps the label as the item's accessible name. A hovered,
focused or pressed item rounds to medium corners, and a selected one rounds
fully. :Kbd[ArrowRight] and :Kbd[ArrowLeft] move along the menu (mirrored in
right-to-left text) and :Kbd[ArrowDown] opens a submenu. A horizontal menu is
always Expressive: the baseline variant has no horizontal layout.

::Example{id="menu/horizontal"}

## Context menus

Draw `menu.contextTrigger` around content instead of a trigger button: a
right click, a long press or :Kbd[Shift+F10] opens the menu at the pointer.

::Example{id="menu/context"}

## Submenus

A submenu is another `Menu`, drawn inside the parent's popup with the
parent item's value as `parentItem`. Its trigger is the parent's item
drawn with the submenu's `submenuTrigger` part:

```ts
Menu(h, {
  key: "share",
  props: { open: model.shareOpen, parentItem: "share", items: shareItems },
  onEmit: onShareEvent,
  view: (share) =>
    h.div.style({ display: "contents" }).children(
      menu.item({
        element: share.submenuTrigger(MenuItem(h, { label: "Share", trailingIcon: "arrow_right" })),
        value: "share"
      }),
      share.positioner(h.div).children(share.popup(h.div).children(/* items */))
    )
})
```

## Behaviour

- The menu opens and closes only when you store what `RequestedOpen` and
  `RequestedClose` ask. Picking an item asks to close it; `closeOnClick`
  on a checkbox or radio item does too.
- A root menu lines up with the start of its trigger, below it, and flips or
  shifts to stay 8dp inside the window. `matchAnchorWidth: true` makes the
  popup at least as wide as its trigger, for a menu used as a select.
- The container grows from the edge at its anchor and collapses back to it
  as it closes; :Kbd[Escape] closes it at once.
- A menu with sections doesn't scroll: the guidelines ask for no gaps in a
  scrollable menu, so separate the items of a menu that can outgrow the
  window with dividers.
- A menu that scrolls keeps a scrollbar in view, as the guidelines ask: where
  the system's scrollbar hides when idle, the menu draws a 4dp thumb of its
  own at its end edge. Scrolling itself stays the system's. For a static
  menu, add `.onMount(MenuScrollbar())` to its `MenuSurface`.
- For a static picture of a menu, such as in a design review, draw
  `MenuSurface`, `MenuGroup`, `MenuItem` and `MenuDivider` without the kit.

## Accessibility

- The popup has `role="menu"`; name it with an `aria-label` on the popup.
  The trigger gets `aria-haspopup="menu"` and `aria-expanded`.
- Items are `menuitem`, `menuitemcheckbox` or `menuitemradio`, named by their
  label. A disabled item can take focus but cannot be picked.
- Opening the menu moves focus into it; closing returns focus to the trigger.

| Keys                                      | Action                                      |
| ----------------------------------------- | ------------------------------------------- |
| :Kbd[Enter], :Kbd[Space], :Kbd[ArrowDown] | Open the menu from its trigger              |
| :Kbd[ArrowDown], :Kbd[ArrowUp]            | Move to the next or previous item, wrapping |
| :Kbd[Home], :Kbd[End]                     | Move to the first or last item              |
| A letter                                  | Move to the next item starting with it      |
| :Kbd[Enter], :Kbd[Space]                  | Pick the focused item                       |
| :Kbd[ArrowRight], :Kbd[ArrowLeft]         | Open or close a submenu                     |
| :Kbd[Escape]                              | Close the menu                              |
| :Kbd[Shift+F10]                           | Open a context menu                         |

## Best practices

- Keep item labels short and start with a verb where they are actions.
- Put the most used items first, and separate destructive ones such as
  "Delete" with a divider.
- Use a menu for a choice the user makes now and then; for a choice that is
  always visible, use radio buttons or a segmented button.
