# Carousel: Specs

![4 elements of a carousel.](img/specs-00.png)

1. Container
2. Large carousel item
3. Medium carousel item
4. Small carousel item

## Tokens & specs

Browse the component elements, attributes, tokens, and their values.

[tokens: md.comp.carousel-item]

## Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview/)

![2 color roles of a carousel.](img/specs-01.png)

Carousel color roles used for light and dark schemes:

1. Container
2. Surface

## States

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states/overview)

![5 states of a carousel in light and dark schemes.](img/specs-02.png)

1. Enabled
2. Hovered
3. Focused
4. Pressed
5. Disabled

## Carousel item dynamic widths

All kinds of carousel items dynamically adapt to the width of the container.

Large items have a customizable maximum width that's used to optimally fit carousel items into the available space.

Small carousel items have a minimum width of 40dp and a maximum width of 56dp.

Items change size as they move through the carousel layout.

![Measurements for a small carousel item.](img/specs-03.png)

Small carousel items have a minimum and maximum width

## Multi-browse

The multi-browse layout shows at least one large, medium, and small carousel item.

![4 elements of a multi-browse carousel layout.](img/specs-04.png)

1. Container
2. Large carousel item
3. Medium carousel item
4. Small carousel item

### Measurements

![Measurements of a multi-browse carousel layout.](img/specs-05.png)

Multi-browse carousels have padding on both sides of the container

| Attribute                | Value                |
| ------------------------ | -------------------- |
| Alignment                | Vertically centered  |
| Leading/trailing padding | 16dp                 |
| Top/bottom padding       | 8dp                  |
| Padding between elements | 8dp                  |
| Large item width         | Dynamic, or user-set |
| Medium item width        | Dynamic              |
| Small item width         | 40–56dp, dynamic     |
| Item corner radius       | 28dp                 |

## Uncontained

The uncontained layout shows items that scroll to the edge of the container.

![4 elements of an uncontained carousel layout.](img/specs-06.png)

1. Container
2. Large carousel item

### Measurements

![Measurements of an uncontained carousel layout.](img/specs-07.png)

Uncontained carousel items bleed over the padding on each side when scrolling

| Attribute                | Value               |
| ------------------------ | ------------------- |
| Alignment                | Vertically centered |
| Leading padding          | 16dp                |
| Top/bottom padding       | 8dp                 |
| Padding between elements | 8dp                 |
| Item corner radius       | 28dp                |

## Uncontained mutli-aspect ratio

The uncontained multi-aspect ratio layout shows carousel items of various widths.

![4 elements of an uncontained carousel layout](img/specs-08.png)

1. Container
2. Carousel item (16:9)
3. Carousel item (9:16)
4. Carousel item (1:1)
5. Carousel item (3:4)

### Measurements

![](img/specs-09.png)

Uncontained multi-aspect ratio carousels only have leading padding, with 8dp of padding between items.

| Attribute                | Value               |
| ------------------------ | ------------------- |
| Alignment                | Vertically centered |
| Leading padding          | 16dp                |
| Top/bottom padding       | 8dp                 |
| Padding between elements | 8dp                 |
| Item corner radius       | 28dp                |

## Hero

The hero layout shows at least one large item and one small item.

![3 elements of a hero carousel layout.](img/specs-10.png)

1. Container
2. Large carousel item
3. Small carousel item

### Measurements

![Measurements of a hero carousel layout.](img/specs-11.png)

Hero carousels have padding on both sides of the container

| Attribute                | Value               |
| ------------------------ | ------------------- |
| Alignment                | Vertically centered |
| Leading/Trailing padding | 16dp                |
| Top/bottom padding       | 8dp                 |
| Padding between elements | 8dp                 |
| Large item width         | Dynamic             |
| Small item width         | 40-56dp, dynamic    |
| Item corner radius       | 28dp                |

## Center-aligned hero

The center-aligned hero layout shows at least one large item and two small items.

![3 elements of a center-aligned hero carousel layout.](img/specs-12.png)

1. Container
2. Large carousel item
3. Small carousel item

### Measurements

![Measurements of a center-aligned hero carousel layout.](img/specs-13.png)

Center-aligned hero carousels have padding on both sides of the container

| Attribute                | Value               |
| ------------------------ | ------------------- |
| Alignment                | Vertically centered |
| Leading/Trailing padding | 16dp                |
| Top/bottom padding       | 8dp                 |
| Padding between elements | 8dp                 |
| Large item width         | Dynamic             |
| Small item width         | 40-56dp, dynamic    |
| Item corner radius       | 28dp                |

## Full-screen

The full-screen layout shows one edge-to-edge large item.

![2 elements of a full-screen carousel layout.](img/specs-14.png)

1. Container
2. Large carousel item

### Measurements

![Measurements of a full-screen carousel layout.](img/specs-15.png)

Full-screen carousels fill the window edge-to-edge

| Attribute                | Value    |
| ------------------------ | -------- |
| Alignment                | Centered |
| Leading/Trailing padding | 0dp      |
| Top/bottom padding       | 0dp      |
| Padding between elements | 16dp     |
