---
title: Carousel
description: Carousels show a scrolling set of items, usually images, that grow and shrink as they move through the view.
category: Containment
module: Carousel
demo: carousel
order: 7
---

# Carousel

`Carousel` is a view function over a headless component, `CarouselBase`,
which owns what only the browser knows: the measured size, the scroll
position and the reduced-motion preference. You pass the items; each one has
a `key`, a `label`, its `children` (usually an image and a
`CarouselCaption`), and an optional `onPress` message that makes it
pressable. Items fill their slot and keep the large item's size inside it, so
the image moves more slowly than its mask as the carousel scrolls.

::Example{id="carousel/basic"}

## Layouts

`layout` picks how items are sized as they scroll:

| Layout         | What it shows                                          | Snaps |
| -------------- | ------------------------------------------------------ | ----- |
| `multiBrowse`  | Large, medium and small items at once; the default     | Yes   |
| `uncontained`  | Items of one width that are cut off at the edge        | No    |
| `multiAspect`  | Like `uncontained`, each item at its own `aspectRatio` | No    |
| `hero`         | One large item and a small one peeking at the end      | Yes   |
| `centeredHero` | One large item centred, with small ones at both sides  | Yes   |
| `fullScreen`   | One item filling the carousel, scrolling vertically    | Yes   |

`itemWidth` is the large item's preferred width in `multiBrowse` and the hero
layouts, and every item's width in `uncontained`; 188dp by default. The
carousel fits as many items as its width allows around it.

::Example{id="carousel/hero"}

::Example{id="carousel/uncontained"}

## Captions

`CarouselCaption` draws a label, and optional supporting text, over a scrim
at the bottom of an item. It fades as the item narrows. The caption is hidden
from screen readers: the item's `label` is what they announce, so make it
say the same thing.

## Pressable items

An item with `onPress` shows a state layer and ripple, and sends the message
on a click, :Kbd[Enter] or :Kbd[Space]. Items without it are still focusable,
so keyboard users can scroll through them.

## Size

The carousel fills the width of its container and is 220dp tall by default;
items fill its height inside 8dp of padding. Set `--md-carousel-height` on a
container to change the height:

```ts
h.div.style({ "--md-carousel-height": "320px" }).children(Carousel(h, { label: "Places", items }))
```

`outlined: true` gives each item a 1dp outline, for images that would otherwise blend with the
background. Give each carousel a `key` when a view draws more than one.

## Accessibility

- The carousel is a `region` with `aria-roledescription="carousel"`, named
  by `label`.
- Each item is a `group` with `aria-roledescription="slide"`, named with its
  position: "Lakeside, 1 of 8".
- Under `prefers-reduced-motion`, every item keeps the large size, unmasked,
  and scrolling does not animate.
- Images inside items are usually decorative (`alt: ""`) when the item's
  `label` already names them.

| Keys                              | Action                                                                            |
| --------------------------------- | --------------------------------------------------------------------------------- |
| :Kbd[Tab], :Kbd[Shift+Tab]        | Move to the next or previous item                                                 |
| :Kbd[ArrowRight], :Kbd[ArrowLeft] | Move to the next or previous item and scroll it into view (swapped right to left) |
| :Kbd[ArrowDown], :Kbd[ArrowUp]    | The same, in a `fullScreen` carousel                                              |
| :Kbd[Home], :Kbd[End]             | Move to the first or last item                                                    |
| :Kbd[Enter], :Kbd[Space]          | Activate the item                                                                 |

## Best practices

- Use a carousel for browsing visual content, not for content people must
  read in full: items at the edges are cropped.
- Keep captions short; long text does not fit a narrowing item.
- Do not autoplay; let people scroll.
- Offer a way to see every item, such as a "Show all" link, when the set is
  long.
