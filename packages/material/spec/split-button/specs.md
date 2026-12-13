# Split buttons: Specs

## Variants

![1 type of split button.](img/specs-00.png)



| Variant      | M3  | M3 Expressive |
| ------------ | --- | ------------- |
| Split button | \-- | Available     |

## Configurations

![4 colors and 5 sizes of split buttons.](img/specs-01.png)

1. Color configurations: Elevated, filled, tonal, outlined
2. Size configurations: XS, S, M, L, XL

| Category | Configuration                     | M3  | M3 Expressive |
| -------- | --------------------------------- | --- | ------------- |
| Size     | XS, S, M, L, XL                   | \-- | Available     |
| Color    | Elevated, filled, tonal, outlined | \-- | Available     |

## Tokens & specs

Use the table's menu to select a token set. Split button token sets are organized by size. [Learn about design tokens](https://m3.material.io/foundations/design-tokens/overview/)

[tokens: md.comp.button.filled, md.comp.split-button.xsmall, md.comp.split-button.small, md.comp.split-button.medium, md.comp.split-button.large, md.comp.split-button.xlarge, md.comp.button.elevated, md.comp.button.outlined, md.comp.button.tonal]

## Anatomy

![4 elements of a split button.](img/specs-02.png)

1. Leading button
2. Icon
3. Label text
4. Trailing button

The leading button in split buttons can have an icon, label text, or both. The trailing button should always have a menu icon.

![3 customizations of the leading button in the split button.](img/specs-03.png)

1. Label + icon
2. Label
3. Icon

## Color

Color values are implemented through design tokens. For designers, this means working with color values that correspond with tokens; in implementation, a color value will be a token that references a value.

Split buttons use the same color schemes as standard buttons. However, unlike toggle buttons, the split button color doesn’t change when selected—only a state layer is applied.

Split buttons use the same colors and state layers as buttons, shown in the following token module. [Go to buttons](https://m3.material.io/components/buttons/overview) for more details.

![4 color roles of the split button when unselected and selected in light and dark theme.](img/specs-04.png)

A: Unselected, B: Selected trailing icon  

1. Elevated
2. Filled
3. Tonal
4. Outlined

[tokens: md.comp.button.filled, md.comp.split-button.xsmall, md.comp.split-button.small, md.comp.split-button.medium, md.comp.split-button.large, md.comp.split-button.xlarge, md.comp.button.elevated, md.comp.button.outlined, md.comp.button.tonal]

## States

States are visual representations used to communicate the status of a component or an interactive element. 

Split button states use the same colors and state layers as buttons and icon buttons. Go to those specs for details.

### Leading button shape

The inner corners change shape for hovered, focused, and pressed states.

![5 states of the leading button in the split button.](img/specs-05.png)

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed, pressed with focus

### Trailing button shape

The inner corners change shape for hovered, focused, and pressed states, and the icon becomes centered when selected.

![6 states of the trailing menu button in the split button.](img/specs-06.png)

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed, pressed with focus
6. Selected, selected with focus

## Measurements

Text and icons are optically centered when the buttons are asymmetrical. They’re centered normally when symmetrical.

![Padding and size measurements of the split button.](img/specs-07.png)

Menu icon offset when unselected:

1. XS: -1dp from center
2. S: -1dp from center
3. M: -2dp from center
4. L: -3dp from center
5. XL: -6dp from center

The inner corner radius changes depending on button sizing. The space should always be 2dp.

![Inner padding and inner corner measurements of the split button.](img/specs-08.png)

1. Extra small 4dp
2. Small 4dp
3. Medium 4dp
4. Large 8dp
5. Extra large 12dp
