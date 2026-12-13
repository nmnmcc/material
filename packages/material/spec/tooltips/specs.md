# Tooltips: Specs

## Tokens & specs

Select a component variant below to see its attributes, tokens, and values.

[tokens: md.comp.plain-tooltip, md.comp.rich-tooltip]

## Plain tooltip

![2 elements of a plain tooltip.](img/specs-00.png)

1. Supporting text
2. Container

### Plain tooltip colors

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

![2 color roles of a plain tooltip.](img/specs-01.png)

Plain tooltip color roles used for light and dark themes:

1. Inverse on surface
2. Inverse surface

### Plain tooltip measurements

![Measurements of a plain tooltip.](img/specs-02.png)

Plain tooltip padding and size measurements

| Attribute        | Value    |
| ---------------- | -------- |
| Container height | 24dp min |
| Padding          | 8dp      |

## Rich tooltip

![4 elements of a rich tooltip.](img/specs-03.png)

1. Subhead
2. Container
3. Supporting text
4. Text button

### Rich tooltip colors

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

![4 color roles of a rich tooltip.](img/specs-04.png)

Rich tooltip color roles used for light and dark themes:

1. On surface variant
2. Surface container
3. On surface variant
4. Primary

### Rich tooltip measurements

![Measurements of a rich tooltip.](img/specs-05.png)

Rich tooltip padding and size measurements

| Attribute                    | Value |
| ---------------------------- | ----- |
| Top padding                  | 12dp  |
| Bottom padding               | 8dp   |
| Leading and trailing padding | 16dp  |

### Rich tooltip configurations

Rich tooltips can have a headline, body, and up to two buttons. The headline and number of buttons can be configured.

![5 common configurations of a rich tooltip.](img/specs-06.png)

1. Subhead, supporting text, and two buttons
2. Subhead, supporting text, and one button
3. Subhead and supporting text
4. Supporting text and one button
5. Supporting text and two buttons
