# Segmented buttons: Specs

star

Note:

 Segmented buttons are no longer recommended in the Material 3 expressive update. For those who have updated, use the [connected button group](https://m3.material.io/components/button-groups/overview/) instead, which has mostly the same functionality but with an updated visual design.

![Diagram of segmented button indicating 3 parts of its anatomy.](img/specs-00.png)

1. Container
2. Icon (optional for unselected state)
3. Label text

## Tokens and specs

Browse the component elements, attributes, tokens, and their values. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

[tokens: md.comp.outlined-segmented-button]

## Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

![Diagram of segmented button indicating its color mappings](img/specs-01.png)

Segmented button color roles used for light and dark schemes:

1. On surface
2. Outline
3. Secondary container
4. On secondary container

## States

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states/overview)

### Unselected

![Side by side view of segmented buttons with 5 unselected states.](img/specs-02.png)

Unselected button states:

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

### Selected

![Side by side view of segmented buttons with 4 selected states.](img/specs-03.png)

Selected button states:

1. Selected
2. Hovered on selected
3. Focused on selected
4. Pressed on selected

## Measurements

![Diagram indicating layout values, paddings, and target size for segmented buttons](img/specs-04.png)

1. Padding and container size
2. Target size

| Attribute                | Value                                           |
| ------------------------ | ----------------------------------------------- |
| Container width          | Dynamic based on labels                         |
| Segment width            | Container width / total segments (Example: 1/3) |
| Height                   | 40dp                                            |
| Outline width            | 1dp                                             |
| Label alignment          | Center                                          |
| Left/right padding       | Min 12dp                                        |
| Padding between elements | 8dp                                             |
| Target size              | 48dp                                            |

### Density

Density can be used in denser UIs where space is limited. Density is only applied to the height.

![Side by side view of segmented buttons with 4 different density heights](img/specs-05.png)

Each step down in density removes 4dp from the height
