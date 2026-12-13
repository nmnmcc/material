---
title: Dividers
description: Dividers are thin lines that group content in lists and layouts.
category: Containment
module: Divider
demo: dividers
order: 3
---

# Dividers

`Divider` is a view function: a 1dp line in the outline variant color, with
no state and no events. `DividerSubhead` adds the name of the group that
follows it.

::Example{id="divider/insets"}

## Insets

`inset` sets where the line starts and ends: `"none"` (the default) runs full
width, `"inset"` leaves 16dp at the start, and `"middle"` leaves 16dp at both
ends. Set `--md-divider-inset` on the divider or an ancestor to line the inset
up with your text, for example 72dp past a leading avatar.

```ts
Divider(h, { inset: "inset" }).style({ "--md-divider-inset": "72px" })
```

To separate list rows, prefer `List(h, { dividers: true })`, which inserts and
insets the dividers for you.

## Vertical

`orientation: "vertical"` draws a 1dp column that stretches to the height of
its flex row. The inset then applies to the top and bottom.

::Example{id="divider/vertical"}

## Subheads

`DividerSubhead` draws a divider with a label under it. Give it `level` when
the label names a section, so it becomes a heading of that level for screen
reader navigation.

::Example{id="divider/subhead"}

## Accessibility

- A divider is `role="separator"` with `aria-orientation`, so screen readers
  announce the boundary between groups.
- `decorative: true` writes `role="none"`: use it when the line is purely
  visual, such as between buttons that already form a toolbar.
- `DividerSubhead` with `level` is `role="heading"` with `aria-level`.
- A divider is not focusable and takes no keys.

## Best practices

- Use space before lines: reach for a divider only when grouping by space
  alone is not clear enough.
- Keep dividers subtle; do not restyle them as heavy rules.
- Do not stack a divider against a card or sheet edge that already marks the
  boundary.
