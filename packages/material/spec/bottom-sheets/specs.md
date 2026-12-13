# Bottom sheets: Specs

## Anatomy

Modal bottom sheets are above a scrim while standard bottom sheets don't have a scrim. Besides this, both variants of bottom sheets have the same specs.

![Diagram of a bottom sheet’s container, drag handle, scrim.](img/specs-00.png)

1. Container
2. Drag handle (optional)
3. Scrim (modal only)

## Tokens & specs

Browse the component elements, attributes, tokens, and their values. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

[tokens: md.comp.sheet.bottom]

## Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

![2 diagrams featuring bottom sheet elements in light and dark modes.](img/specs-01.png)

Bottom sheet color roles used for both light and dark themes:

1. Scrim\*
2. On surface variant
3. Surface container low

\*On Android platforms, the scrim color and opacity is automatically handled by the system UI.

## Measurements

Bottom sheets span the full window width up to 640dp. When the window width exceeds 640dp, bottom sheets adjust to have a top margin of 56dp and side margins of 56dp.

![Bottom sheet on larger device with 56dp top and 56dp side margins.](img/specs-02.png)

Bottom sheet padding and size measurements

| Attribute                               | Value                             |
| --------------------------------------- | --------------------------------- |
| Drag handle alignment (horizontal)      | Center                            |
| Drag handle padding top/bottom          | 16dp                              |
| Top margin                              | 72dp                              |
| Top margin (window width > 640dp)       | 56dp                              |
| Start/end margin (window width > 640dp) | 56dp                              |
| Width                                   | Full width, up to max-width 640dp |
| Height                                  | Variable                          |
