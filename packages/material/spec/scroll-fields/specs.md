# Scroll fields: Specs

## Tokens & specs

Select a component variant below to see its elements, attributes, tokens, and their values. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens)

[tokens: md.comp.scroll-field]

## Anatomy

![Diagram identifying the 6 elements of a scroll field.](img/specs-00.png)

1. Scroll field container
2. Inactive number
3. Active number
4. Selected scroll field container
5. Selected active number
6. Cursor

## Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens)

![Side-by-side light and dark diagrams indicating the 6 different color elements of a scroll field.](img/specs-01.png)

Scroll field color roles used for light and dark themes:

1. Surface container lowest
2. Outline
3. On surface
4. Primary
5. Primary
6. Primary

## States

![Side-by-side light and dark diagram showing the 8 interactive states of scroll fields.](img/specs-02.png)

1. Enabled (inactive)
2. Hovered (inactive)
3. Focused (inactive)
4. Disabled (inactive)
5. Enabled (active)
6. Hovered (active)
7. Focused (active)
8. Disabled (active)

## Measurements

Scroll fields hug the contents by default, down to a minimum width and height per size. In larger windows, the fields can fill the container instead, or have a custom fixed size.

![Diagram of width and height measurements for scroll fields, by number of digits. ](img/specs-03.png)

1. Small (1-2 digits)
2. Medium (3 digits)
3. Large (4 digits)

## High contrast

High contrast mode is an accessibility feature that aims to maximize legibility by using a limited color palette, like black and white. [Learn more about high contrast](https://m3.material.io/styles/color/system/how-the-system-works#0207ef40-7f0d-4da8-9280-f062aa6b3e04)

![Two fields, one with scroll and one with direct input, using high-contrast mode.](img/specs-04.png)

Scroll field in high-contrast mode
