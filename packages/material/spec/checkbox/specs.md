# Checkbox: Specs

## Tokens & specs

Browse the component elements, attributes, tokens, and their values.

[tokens: md.comp.checkbox]

## Checkbox

![Diagram of checkbox indicating the 2 parts of its anatomy.](img/specs-00.png)

1. Container
2. Icon

## Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

![Checkbox color roles in light and dark themes.](img/specs-01.png)

1. Checkbox
2. State-layer
3. Icon

### Adjacent text label color

Use the color role **on surface** for adjacent text labels. This remains the same even if interacting with the label or component.

![Checkboxes with text labels. The text color is the same for checked and unchecked checkboxes.](img/specs-02.png)

The text color remains the same regardless if the checkbox is selected or not

## States

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states/overview)

![Side by side view of states in light and dark themes.](img/specs-03.png)

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

## Measurements

![Diagram of a selected checkbox with a container width and height of 18dp and a state-layer width and height of 40dp.](img/specs-04.png)

| Attribute              | Value          |
| ---------------------- | -------------- |
| Container size         | 18dp           |
| Container corner shape | 2dp            |
| Icon size              | 18dp           |
| Icon alignment         | Center-aligned |
| Target size            | 48dp           |
| State-layer size       | 40dp           |
