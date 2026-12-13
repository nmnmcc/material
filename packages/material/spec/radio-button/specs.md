# Radio button: Specs

![Diagram of enabled radio button.](img/specs-00.png)

1. Radio button icon

## Tokens & specs

[Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

[tokens: md.comp.radio-button]

## Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

![Diagram of selected and unselected radio button colors.](img/specs-01.png)

Radio button color roles used for light and dark themes:

1. Primary
2. On surface variant

### Adjacent text label color

Use the color role **on surface** for adjacent text labels. This remains the same even if interacting with the label or component.

![Radio buttons with labels. The labels are the same color for both selected and unselected radio buttons.](img/specs-02.png)

The text color remains the same regardless if the button is selected or not

## States

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states/overview)

![Diagram of radio button states including enabled, hover, focus, pressed, and disabled.](img/specs-03.png)

1. Enabled
2. Hover
3. Focus
4. Pressed
5. Disabled

[State specs are in the token module above](https://m3.material.io/components/radio-button/specs#3eef19a6-cdcb-4ecf-b1af-2b8095d485ac)

## Measurements

![Diagram of radio button layout values.](img/specs-04.png)

Radio button size measurements

| Attribute        | Value |
| ---------------- | ----- |
| Icon size        | 20dp  |
| State layer size | 40dp  |
| Target size      | 48dp  |
