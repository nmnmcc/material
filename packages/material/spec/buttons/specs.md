# Buttons: Specs

## Variants

![Diagram comparing buttons with toggle buttons.](img/specs-00.png)

1. Default button
2. Toggle button

| Variant            | M3        | M3 Expressive |
| ------------------ | --------- | ------------- |
| Default            | Available | Available     |
| Toggle (selection) | \--       | Available     |

## Configurations

![Diagram showing configurations of buttons.](img/specs-01.png)

1. Size
2. Shape
3. Color
4. Small button padding

| Category             | Configuration                                     | M3        | M3 Expressive            |
| -------------------- | ------------------------------------------------- | --------- | ------------------------ |
| Size                 | Small (default)                                   | Available | Available                |
| Size                 | XS, M, L, XL                                      | \--       | Available                |
| Shape                | Round (default)                                   | Available | Available                |
| Shape                | Square                                            | \--       | Available                |
| Color                | Elevated, filled (default), tonal, outlined, text | Available | Available                |
| Small button padding | 24dp                                              | Available | Not recommended.Use 16dp |
| Small button padding | 16dp                                              | \--       | Available                |

## Tokens & specs

Use the table's menu to select a token set. Button token sets are separated into common tokens, color, and size. [View baseline tokens](https://m3.material.io/components/buttons/specs#c305d304-a6c0-466a-a48c-8d0718a29ae2)

[tokens: md.comp.button, md.comp.button.filled, md.comp.button.xsmall, md.comp.button.small, md.comp.button.medium, md.comp.button.large, md.comp.button.xlarge, md.comp.button.elevated, md.comp.button.text, md.comp.button.outlined, md.comp.button.tonal, md.comp.text-button, md.comp.filled-button, md.comp.outlined-button, md.comp.elevated-button, md.comp.filled-tonal-button]

## Anatomy

![Diagram labeling 3 parts of a button.](img/specs-02.png)

1. Container
2. Label text
3. Icon (optional)

## Color

Color values are implemented through design tokens. For designers, this means working with color values that correspond with tokens. In implementation, a color value will be a token that references a value.

- There are five built-in button color styles: elevated, filled, tonal, outlined, and text
- The default and toggle buttons use different colors
- Toggle buttons don’t use the text style

star

Note:

These color roles were chosen to create design coherence and familiarity. Other color roles can be used as long as the container and text have a 3:1 contrast ratio. For example, tertiary and on tertiary.

![Diagram shows dark and light color schemes for buttons.](img/specs-03.png)

A. Elevated, B. Filled, C. Tonal, D. Outlined, E. Text

1. Default
2. Toggle: unselected
3. Toggle: selected

| 1\. Default                             | 2\. Toggle unselected                       | 3\. Toggle selected                         |                                   |
| --------------------------------------- | ------------------------------------------- | ------------------------------------------- | --------------------------------- |
| Elevated containerElevated icon & label | Surface container lowPrimary                | Surface container lowPrimary                | PrimaryOn primary                 |
| Filled containerFilled icon & label     | PrimaryOn primary                           | Surface containerOn surface variant         | PrimaryOn primary                 |
| Tonal containerTonal icon & label       | Secondary containerOn secondary container   | Secondary containerOn secondary container   | SecondaryOn secondary             |
| Outlined containerOutlined icon & label | Outline variant (outline)On surface variant | Outline variant (outline)On surface variant | Inverse surfaceInverse on surface |
| Text icon & label                       | Primary                                     | \--                                         | \--                               |

## States

States are visual representations used to communicate the status of a component or interactive element.

### Elevated button states

The elevated button style has an elevation of 1 by default and 0 when disabled.

#### Default

![Elevated button states.](img/specs-04.png)

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

#### Toggle

![Toggle elevated button states.](img/specs-05.png)

A. Unselected, B. Selected

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

### Filled button states

#### Default

![Filled button states.](img/specs-06.png)

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

#### Toggle

![Toggle filled button states.](img/specs-07.png)

A. Unselected, B. Selected

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

### Tonal button states

#### Default

![Tonal button states.](img/specs-08.png)

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

#### Toggle

![Toggle tonal button states.](img/specs-09.png)

A. Unselected, B. Selected

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

### Outlined button states

The outlined button’s container fill is invisible at rest, but the opacity and state layers behave the same as other button styles when disabled, hovered, focused, or pressed.

#### Default

![Outlined button states.](img/specs-10.png)

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

#### Toggle

![Outlined button states.](img/specs-11.png)

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

### Text button style states

The text button’s container is invisible at rest, but the opacity and state layers behave the same as other button styles when disabled, hovered, focused, or pressed. There is no toggle text button.

![Default text button style states.](img/specs-12.png)

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

## Shape morph

### Pressed state

When pressed, buttons can morph to become more square. Both round and square buttons should have the same pressed shape.

The corner radius value differs for each button size. [See full button corner measurements](https://m3.material.io/components/buttons/specs#b1f39738-6f3a-409b-8f08-4cab6d78d756)

![Shape changes of a button.](img/specs-13.png)

A. Round button, B. Square button

1. Enabled
2. Hovered
3. Pressed

### When selected

In addition to changing shape when pressed, toggle buttons also change the resting shape from round (unselected) to square (selected). 

If the resting unselected shape is square, the selected shape should be round.

![Shape changes of a toggle button.](img/specs-14.png)

A. Round button, B. Square button

1. Enabled
2. Hovered
3. Pressed
4. Selected

## Measurements

![Diagram of measurements of all button sizes.](img/specs-15.png)

Padding and size measurements of each button size

1. Extra small
2. Small
3. Medium
4. Large
5. Extra large

### Target areas

Extra small and small icon buttons must have a target size of 48x48dp or larger to be accessible.

![Diagram of small button target areas.](img/specs-16.png)

A. Extra small B. Small

1. Round button
2. Button with icon
3. Square button

### Corner sizes

![Diagram of corner radii of buttons.](img/specs-17.png)



|                  | XS   | S    | M    | L    | XL   |
| ---------------- | ---- | ---- | ---- | ---- | ---- |
| A. Round button  | Full | Full | Full | Full | Full |
| B. Square button | 12dp | 12dp | 16dp | 28dp | 28dp |
| C. Pressed state | 8dp  | 8dp  | 12dp | 16dp | 16dp |

## Baseline tokens

Use the table's menu to switch token sets. The baseline button token sets are organized by color.

[tokens: md.comp.button, md.comp.button.filled, md.comp.button.xsmall, md.comp.button.small, md.comp.button.medium, md.comp.button.large, md.comp.button.xlarge, md.comp.button.elevated, md.comp.button.text, md.comp.button.outlined, md.comp.button.tonal, md.comp.text-button, md.comp.filled-button, md.comp.outlined-button, md.comp.elevated-button, md.comp.filled-tonal-button]
