# Navigation drawer: Specs

star

Note:

The navigation drawer is no longer recommended in the Material 3 Expressive update. For those who have updated, use an [expanded navigation rail](https://m3.material.io/components/navigation-rail/overview/), which has mostly the same functionality of the navigation drawer and adapts better across breakpoints.

![Navigation drawer diagram numbering 7 elements](img/specs-00.png)

1. Container
2. Headline
3. Label text
4. Active indicator
5. Badge label text
6. Scrim
7. Icon

## Tokens & specs

The navigation drawer has one token set. [Learn about design tokens](https://m3.material.io/foundations/design-tokens/overview/)

[tokens: md.comp.navigation-drawer]

## Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

![Navigation drawer diagram numbering 9 color roles.](img/specs-01.png)

Navigation drawer color roles used for light and dark schemes:

1. Surface container low
2. On surface variant
3. On secondary container
4. On secondary container
5. Secondary container
6. On secondary container
7. On surface variant
8. On surface variant
9. Scrim

For divider color roles, go to [divider specs](https://m3.material.io/components/divider/specs).

## States

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states/overview)

![4 navigation drawers illustrating enabled, hovered, focused, and pressed states.](img/specs-02.png)

Navigation drawer states: 

1. Enabled
2. Hovered
3. Focused
4. Pressed

[State specs are in the tokens module above](https://m3.material.io/components/navigation-drawer/specs#6207b00f-a259-41d2-8146-b6efc6380976)

## Measurements

### Standard navigation drawer

![Standard navigation drawer with measurements shown for various elements.](img/specs-03.png)

Element size measurements

![Standard navigation drawer with measurements shown for padding and margins.](img/specs-04.png)

Padding and margins

| Attribute                  | Value                    |
| -------------------------- | ------------------------ |
| Container height           | 100%                     |
| Container width            | 360dp                    |
| Container shape            | 0,16,16,0dp corner radii |
| Icon size                  | 24dp                     |
| Active indicator height    | 56dp                     |
| Active indicator shape     | 28dp                     |
| Active indicator width     | 336dp                    |
| Horizontal label alignment | Start-aligned            |
| Left padding               | 28dp                     |
| Right padding              | 28dp                     |
| Active indicator padding   | 12dp                     |
| Padding between elements   | 0dp                      |

### Modal navigation drawer

![Modal navigation drawer with measurements shown for various elements.](img/specs-05.png)

Element size measurements

![Modal navigation drawer with measurements shown for padding and margins.](img/specs-06.png)

Padding and margins

| Attribute                  | Value         |
| -------------------------- | ------------- |
| Container height           | 100%          |
| Container width            | 360dp         |
| Icon size                  | 24dp          |
| Active indicator height    | 56dp          |
| Active indicator shape     | 28dp          |
| Active indicator width     | 336dp         |
| Horizontal label alignment | Start-aligned |
| Left padding               | 28dp          |
| Right padding              | 28dp          |
| Active indicator padding   | 12dp          |
| Padding between elements   | 0dp           |
