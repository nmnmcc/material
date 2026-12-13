# Switch: Specs

![3 elements of a switch.](img/specs-00.png)

1. Track
2. Handle (formerly "thumb")
3. Icon

## Tokens & specs

Browse the component elements, attributes, tokens, and their values. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

[tokens: md.comp.switch]

## Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview/)

![6 color roles of a switch in light and dark themes.](img/specs-01.png)

Switch color roles used for light and dark themes:

1. Surface container highest
2. Outline
3. Outline
4. Primary
5. On primary
6. On primary container

### Adjacent text label color

Use the color role **on surface** for adjacent text labels. This remains the same even if interacting with the label or component.

![The large body text adjacent to switches uses "on surface" color and the body text uses "on surface variant."](img/specs-02.png)

The text label uses **on surface**. Supporting text may use **on surface variant**.

## States

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states)

![5 states of a switch shown in light and dark themes.](img/specs-03.png)

1. Enabled
2. Hovered
3. Focused
4. Pressed
5. Disabled

[State specs are in the token module above](https://m3.material.io/components/switch/specs#3708644e-b4d7-4237-bb0a-7afeeae4a9b0)

## Measurements

![Measurements of switches without icons.](img/specs-04.png)

Switches without icons

![Measurements of pressed switches without icons.](img/specs-05.png)

Pressed switches without icons

![Measurements of switches with icons.](img/specs-06.png)

Switches with icons

![Measurements of pressed switches with icons.](img/specs-07.png)

Pressed switches with icons

| Element     | Attribute           | Value                                                                                                                    |
| ----------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Track       | Height              | 32dp                                                                                                                     |
| Track       | Width               | 52dp                                                                                                                     |
| Track       | Outline width       | 2dp                                                                                                                      |
| Track       | Shape               | [md.sys.shape.corner.full](https://m3.material.io/styles/shape/corner-radius-scale#56e2bfb5-4bec-49bd-b3a3-bd822c8ab88e) |
| Handle      | Height (unselected) | 16dp                                                                                                                     |
| Handle      | Height - with icon  | 24dp                                                                                                                     |
| Handle      | Height (selected)   | 24dp                                                                                                                     |
| Handle      | Height (pressed)    | 28dp                                                                                                                     |
| Handle      | Width (unselected)  | 16dp                                                                                                                     |
| Handle      | Width - with icon   | 24dp                                                                                                                     |
| Handle      | Width (selected)    | 24dp                                                                                                                     |
| Handle      | Width (pressed)     | 28dp                                                                                                                     |
| Handle      | Shape               | [md.sys.shape.corner.full](https://m3.material.io/styles/shape/corner-radius-scale#56e2bfb5-4bec-49bd-b3a3-bd822c8ab88e) |
| State layer | Size                | 40dp                                                                                                                     |
| State layer | Shape               | [md.sys.shape.corner.full](https://m3.material.io/styles/shape/corner-radius-scale#56e2bfb5-4bec-49bd-b3a3-bd822c8ab88e) |
| Target      | Size                | 48dp                                                                                                                     |
| Icon        | Size (selected)     | 16dp                                                                                                                     |
| Icon        | Size (unselected)   | 16dp                                                                                                                     |

## Configurations

1. Without icons
2. Icon on selected switch
3. Icon on selected and unselected switch

![3 example switches with and without icons in on and off states. ](img/specs-08.png)
