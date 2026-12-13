---
title: Badges
description: Badges show a dot or a short count on an icon, such as unread messages on a navigation item.
category: Communication
module: Badge
demo: badges
order: 1
---

# Badges

`Badge` and `BadgeAnchor` are view functions: they keep no state. Your
component owns the count and decides whether a badge shows at all;
`BadgeAnchor` places the badge on the upper trailing corner of an icon.

::Example{id="badge/basic"}

## Small and large

Without a `value` the badge is small: a 6dp dot that says "something new"
without a number. With a `value` it is large: a 16dp pill holding a count or a
text of up to four characters. Counts above `max` (999 by default) show as
`999+`; `badgeText(value, max)` gives the same text if you need it elsewhere.

::Example{id="badge/sizes"}

## Hiding a badge

Pass `badge: null` to `BadgeAnchor` to draw none, as the example above does
when the count reaches zero. The anchor takes no extra space either way, so
the icon does not move when the badge comes and goes.

## On navigation items

The navigation bar, rail and drawer draw their own badges: give a destination
`badge: true` for a dot or a string for a large badge, with `badgeLabel` for
screen readers.

```ts
{ id: "inbox", label: "Inbox", icon: "inbox", badge: "12", badgeLabel: "12 unread messages" }
```

## Accessibility

- A badge adds to the name of the control around it. Give it a `label`
  ("3 unread", "New activity"): assistive technology reads the label in
  place of the glyphs.
- Without a `label`, a large badge reads its text as is and a small one is
  hidden from assistive technology, so a dot with no label conveys nothing
  to a screen reader.
- Badges are not focusable and take no keys.

## Best practices

- Use a dot for "something changed" and a count only when the number matters.
- Keep counts short: let `max` cap them rather than showing long numbers.
- Do not put a badge on every item: it marks what needs attention.
- Hide the badge once the user has seen what it points to.
