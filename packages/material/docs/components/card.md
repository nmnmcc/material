---
title: Cards
description: Cards hold content and actions about one subject, on an elevated, filled or outlined surface.
category: Containment
module: Card
demo: cards
order: 1
---

# Cards

`Card` and its parts are view functions: they keep no state. `Card` draws the
`<article>` frame; you fill it with the parts you need, in order: `CardHeader`,
`CardMedia`, and `CardContent` holding `CardHeadline`, `CardSupportingText` and
`CardActions`. Buttons inside a card send your messages as usual.

::Example{id="card/basic"}

## Variants

`variant` picks the surface: `elevated` (the default) casts a shadow, `filled`
sits on a surface container with no shadow, and `outlined` draws a 1dp
outline. The variants carry the same content; choose one per collection so
the cards read as a set.

`layout: "horizontal"` places the header beside the media instead of above
it, for compact rows of cards.

::Example{id="card/variants"}

## Pressable cards

A card that opens something as a whole takes `CardAction` (a button) or
`CardLink` (an `<a>`) as its first child. It covers the card, shows the state
layer and ripple over all of it, and sends `onPress` when pressed anywhere
outside the card's own controls. Buttons in the header or actions keep working
and keep their own tab stops.

::Example{id="card/action"}

Use `CardLink` when pressing the card navigates:

```ts
Card(h, { variant: "filled" }).children(
  CardLink(h, { label: "Read: Twelve songs in one night", href: "/articles/glass-souls" }),
  CardHeader(h, { headline: "Twelve songs in one night", subhead: "Interview" }),
  CardMedia(h, { src: "/images/glass-souls.jpg" })
)
```

`disabled: true` on either dims the whole card and ignores presses; a
disabled `CardLink` drops its `href`.

## Media

`CardMedia` crops an image to cover its box. Give `alt` when the image says
something the text does not; leave it out for decoration. Without `src` it
draws a neutral placeholder.

```ts
CardMedia(h, { src: "/images/harbour.jpg", alt: "Fishing boats at dusk" })
```

## Dragged

The caller owns drag and drop. While a card is being moved, pass
`dragged: true` to raise it and show the dragged state layer.

## Accessibility

- The card is an `<article>`. Its text stays readable to screen readers; only
  the controls in it are focusable.
- `CardAction` and `CardLink` follow the block link pattern: the whole card is
  one tab stop named by `label`. Make the label say where it goes or what it
  does, usually the card's headline.
- A disabled `CardLink` keeps `role="link"` with `aria-disabled="true"`.

| Keys                     | Action                                       |
| ------------------------ | -------------------------------------------- |
| :Kbd[Tab]                | Move to the card's action, then its controls |
| :Kbd[Enter], :Kbd[Space] | Press `CardAction`                           |
| :Kbd[Enter]              | Follow `CardLink`                            |

## Best practices

- Keep a card about one subject; split unrelated content into separate cards.
- Do not put a `CardAction` on a card whose buttons already cover every
  action: two ways to do the same thing confuse.
- Keep actions few, at most two buttons; move the rest into a menu.
- Mix variants only to set one card apart, not at random within a list.
