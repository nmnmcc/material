# Side sheets: Specs

## Tokens & specs

Browse the component elements, attributes, tokens, and their values. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

[tokens: md.comp.sheet.side]

## Standard side sheet

![4 elements of a standard side sheet.](img/specs-00.png)

1. Divider (optional)
2. Headline
3. Container
4. Close icon button

### Standard side sheet color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview/)

![4 color roles applied to a side sheet in light and dark themes.](img/specs-01.png)

Side sheet color roles used for light and dark themes:

1. Outline variant
2. On surface variant
3. Surface
4. On surface variant

### Standard side sheet measurements

![Standard side sheet padding and size measurements.](img/specs-02.png)

Side sheet padding and size measurements

| Attribute                             | Value |
| ------------------------------------- | ----- |
| Start/end padding                     | 24dp  |
| Padding between top elements          | 12dp  |
| Bottom actions height                 | 72dp  |
| Bottom actions top padding            | 16dp  |
| Bottom actions bottom padding         | 24dp  |
| Bottom actions alignment (horizontal) | Left  |
| Max-width                             | 400dp |
| Margins (when detached)               | 16dp  |

## Modal side sheet

![7 elements of a modal side sheet.](img/specs-03.png)

1. Back icon button (optional)
2. Headline
3. Container
4. Close icon button
5. Divider (optional)
6. Action buttons (optional)
7. Scrim

### Modal side sheet color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview/).

![4 color roles applied to a modal side sheet in light and dark themes.](img/specs-04.png)

Side sheet color roles used for light and dark themes:

1. On surface variant
2. On surface variant
3. Surface container low
4. On surface variant

### Modal side sheet measurements

![Modal side sheet padding and size measurements](img/specs-05.png)

Modal side sheet padding and size measurements

| Attribute                             | Value |
| ------------------------------------- | ----- |
| Start/end padding                     | 24dp  |
| Start padding with icon               | 16dp  |
| Padding between top elements          | 12dp  |
| Bottom actions height                 | 72dp  |
| Bottom actions top padding            | 16dp  |
| Bottom actions bottom padding         | 24dp  |
| Bottom actions alignment (horizontal) | Left  |
| Max-width                             | 400dp |
| Margins (when detached)               | 16dp  |
