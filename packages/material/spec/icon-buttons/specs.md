# Icon buttons: Specs

## Variants

![Side by side view of default and toggle icon buttons.](img/specs-00.png)

1. Default icon button
2. Toggle icon button

| Variant            | M3        | M3 Expressive |
| ------------------ | --------- | ------------- |
| Default            | Available | Available     |
| Toggle (selection) | Available | Available     |

## Configurations

![Side by side view of size, shape, color, and width variations.](img/specs-01.png)

1. Five sizes
2. Two shapes
3. Four color styles
4. Three widths

| Category | Options                                     | M3        | M3 Expressive |
| -------- | ------------------------------------------- | --------- | ------------- |
| Size     | Small (default)                             | Available | Available     |
| Size     | XS, M, L, XL                                | \--       | Available     |
| Shape    | Round (default)                             | Available | Available     |
| Shape    | Square                                      | \--       | Available     |
| Color    | Filled (default), tonal, outlined, standard | Available | Available     |
| Width    | Default                                     | Available | Available     |
| Width    | Narrow, wide                                | \--       | Available     |

## Tokens & specs

Icon button token sets are organized by common tokens, color, and size. Select the token set from the table’s menu. [Learn about design tokens](https://m3.material.io/foundations/design-tokens/overview/)

[tokens: md.comp.icon-button, md.comp.icon-button.filled, md.comp.icon-button.xsmall, md.comp.icon-button.small, md.comp.icon-button.medium, md.comp.icon-button.large, md.comp.icon-button.xlarge, md.comp.icon-button.outlined, md.comp.icon-button.standard, md.comp.icon-button.tonal, md.comp.filled-icon-button, md.outlined-icon-button, md.comp.filled-tonal-icon-button]

## Anatomy

![Diagram indicating anatomy of filled icon button.](img/specs-02.png)

1. Icon
2. Container

## Color

Color values are implemented through design tokens. For designers, this means working with color values that correspond with tokens; in implementation, a color value will be a token that references a value.

There are four built-in color styles: filled, tonal, outlined, and standard. Default and toggle buttons use different color roles per style.

star

Note:

These color roles were chosen to create design coherence and familiarity. Other color roles can be used as long as the container and text have a 3:1 contrast ratio. For example, tertiary and on tertiary.

![Color roles of default and toggle buttons in 4 visual styles.](img/specs-03.png)

A: Filled, B: Tonal, C: Outlined, D: Standard  

1. Default
2. Toggle, unselected
3. Toggle, selected

| 1\. Default                     | 2\. Toggle, unselected                      | 3\. Toggle, selected                        |                                   |
| ------------------------------- | ------------------------------------------- | ------------------------------------------- | --------------------------------- |
| Filled containerFilled icon     | Primary On primary                          | Surface containerOn surface variant         | Primary On primary                |
| Tonal containerTonal icon       | Secondary containerOn secondary container   | Secondary containerOn secondary container   | Secondary On secondary            |
| Outlined containerOutlined icon | Outline variant (outline)On surface variant | Outline variant (outline)On surface variant | Inverse surfaceInverse on surface |
| Standard icon                   | On surface variant                          | On surface variant                          | Primary                           |

## States

States are visual representations used to communicate the status of a component or interactive element. State layers slightly change button color. Disabled states have different base colors. [View tokens for details](https://m3.material.io/foundations/design-tokens/overview)

### Filled button states

#### Default

![5 states of filled icon button.](img/specs-04.png)

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

#### Toggle

![5 states of filled toggle icon button.](img/specs-05.png)

A: Unselected. B: Selected

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

### Tonal button states

#### Default

![5 states of tonal icon button.](img/specs-06.png)

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

#### Toggle

![5 states of tonal toggle icon button.](img/specs-07.png)

A: Unselected. B: Selected

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

### Outlined button states

#### Default

![5 states of outlined icon button.](img/specs-08.png)

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

#### Toggle

![5 states of outlined toggle icon button.](img/specs-09.png)

A: Unselected. B: Selected

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

### Standard icon button states

The standard icon button’s container is invisible at rest, but visible when the state layer is applied.

#### Default

![5 states of standard icon button.](img/specs-10.png)

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

#### Toggle

![5 states of standard toggle icon button.](img/specs-11.png)

A: Unselected. B: Selected

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

## Shape morph

### Pressed state

While pressed, icon buttons can morph to become more square. 

Both round and square icon buttons should have the same pressed shape radius.  
  
The corner radius value differs for each button size. [See full icon button corner measurements](https://m3.material.io/components/icon-buttons/specs#b3df1f02-d313-44e9-9542-37f7e0e24dc7)

![Shape changes for round and square icon buttons in 3 states.](img/specs-12.png)

A. Round, B. Square

1. Enabled
2. Hovered
3. Pressed

### When selected

In addition to changing shape when pressed, toggle icon buttons also change the resting shape from round (unselected) to square (selected) by default.  
  
If the resting shape is square, the selected shape should be round.

![Shape changes for round and square toggle icon buttons in 3 states.](img/specs-13.png)

A. Round, B. Square

1. Enabled
2. Hovered
3. Pressed
4. Selected

## Measurements

![Diagram of 5 sizes of icon buttons in 4 widths.](img/specs-14.png)

A. Extra small B. Small C. Medium D. Large E. Extra large

1. Icon size
2. Default width size
3. Narrow width size
4. Wide width size

### Target sizes

Extra small and small icon buttons must have a target size of 48x48dp or larger to be accessible.

![Diagram of target sizes.](img/specs-15.png)

A. Extra small icon button size B. Small icon button size

1. Narrow width
2. Default width
3. Wide width

### Button corner radius

![Diagram of icon button corner radius.](img/specs-16.png)



|                  | XS   | S    | M    | L    | XL   |
| ---------------- | ---- | ---- | ---- | ---- | ---- |
| A. Round button  | Full | Full | Full | Full | Full |
| B. Square button | 12dp | 12dp | 16dp | 28dp | 28dp |
| C. Pressed state | 8dp  | 8dp  | 12dp | 16dp | 16dp |

## Baseline tokens

Use the table's menu to select a token set. Filled, tonal, and outlined icon button tokens are now deprecated in favor of the new token sets. All other tokens are still available in the module at the top of the page.

[tokens: md.comp.icon-button, md.comp.icon-button.filled, md.comp.icon-button.xsmall, md.comp.icon-button.small, md.comp.icon-button.medium, md.comp.icon-button.large, md.comp.icon-button.xlarge, md.comp.icon-button.outlined, md.comp.icon-button.standard, md.comp.icon-button.tonal, md.comp.filled-icon-button, md.outlined-icon-button, md.comp.filled-tonal-icon-button]
