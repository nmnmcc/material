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
on a click, :Kbd[Enter] or :Kbd[Space]. Pressed, it changes shape slightly:
it grows 10dp along the carousel, taking the space from its neighbours, and
springs back when released. Items without `onPress` are still focusable, so
keyboard users can scroll through them.

## Disabled items

`disabled: true` on an item shows its container and its content at 38% and
takes it out of the way: it has `aria-disabled="true"`, Tab and the arrow
keys skip it, and a click, :Kbd[Enter] or :Kbd[Space] never activates it.
With `outlined`, its outline is drawn at 12%.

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

| Keys                              | Action                                                                                  |
| --------------------------------- | --------------------------------------------------------------------------------------- |
| :Kbd[Tab], :Kbd[Shift+Tab]        | Move to the next or previous item                                                       |
| :Kbd[ArrowRight], :Kbd[ArrowLeft] | Move to the next or previous item and scroll it into view (swapped right to left)       |
| :Kbd[ArrowDown], :Kbd[ArrowUp]    | Leave for the next or previous element on the page; in `fullScreen`, move between items |
| :Kbd[Home], :Kbd[End]             | Move to the first or last item                                                          |
| :Kbd[Enter], :Kbd[Space]          | Activate the item                                                                       |

### Show all

On a vertically scrolling page, a horizontal carousel needs a way to see every
item without scrolling sideways (full-screen carousels don't). Material
recommends a **Show all** button 4dp below the carousel that opens a page of
its own, scrolling vertically, with every item. When the carousel has a
header, an arrow icon button (48dp) next to the header, aligned to the
leading edge, can open that page instead; show the header on that page too.
Keep these buttons above or below the carousel, never inside it or beside
it. The button is the page's own, so draw it next to the carousel:
:Kbd[ArrowDown] from any item reaches it.

```ts
h.div
  .style({ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px" })
  .children(
    Carousel(h, { label: "Places", items }),
    Button(h, { label: "Show all", color: "text", onPress: ClickedShowAll() })
  )
```

## Best practices

- Use a carousel for browsing visual content, not for content people must
  read in full: items at the edges are cropped.
- Keep captions short; long text does not fit a narrowing item.
- Do not autoplay; let people scroll.
- On a vertically scrolling page, give the carousel a Show all button or a
  header arrow (see [Show all](#show-all)).
