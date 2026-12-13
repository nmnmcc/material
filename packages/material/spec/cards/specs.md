# Cards: Specs

## Tokens & specs

Select a component variant below to see its elements, attributes, tokens, and their values.

[tokens: md.comp.elevated-card, md.comp.filled-card, md.comp.outlined-card]

## Elevated card

![Diagram indicating elevated card container.](img/specs-00.png)

1. Container

### Elevated card color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview/)

![Color diagram indicating elevated card surface color.](img/specs-01.png)

Elevated card color roles used for light and dark themes:

1. Surface container low

### Elevated card states

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states)

![Diagram of 5 elevated card states.](img/specs-02.png)

Elevated card states: 

1. Hovered
2. Focused
3. Pressed
4. Dragged
5. Disabled

## Filled card

![Diagram indicating filled card container.](img/specs-03.png)

1. Container

### Filled card color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview/)

![Color diagram indicating filled card surface color.](img/specs-04.png)

Filled card color roles used for light and dark themes:

1. Surface container highest

### Filled card states

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states)

![Diagram of 5 filled card states.](img/specs-05.png)

Filled card states: 

1. Hovered
2. Focused
3. Pressed
4. Dragged
5. Disabled

## Outlined card

![Diagram indicating outlined card container and outline.](img/specs-06.png)

1. Container
2. Outline

### Outlined card color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview/)

![Outlined card color roles in light and dark themes.](img/specs-07.png)

Outlined card color roles used for light and dark themes:

1. Surface
2. Outline variant

### Outlined card states

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states)

![Diagram of 5 outlined card states.](img/specs-08.png)

Outlined card states: 

1. Hovered
2. Focused
3. Pressed
4. Dragged
5. Disabled

## Measurements

![Diagram with card layout measurements.](img/specs-09.png)

Card padding and size measurements

| Attribute             | Value              |
| --------------------- | ------------------ |
| Shape                 | 12dp corner radius |
| Left/right padding    | 16dp               |
| Padding between cards | 8dp max            |
| Label text alignment  | Start-aligned      |
