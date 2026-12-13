# Button groups: Specs

## Variants

![Various colors and shapes of standard and connected button groups.](img/specs-00.png)

1. Standard button group
2. Connected button group

| Variant                | M3                            | M3 Expressive |
| ---------------------- | ----------------------------- | ------------- |
| Standard button group  | \--                           | Available     |
| Connected button group | Available as segmented button | Available     |

## Configurations

![Five sizes of button groups and two shapes of button groups.](img/specs-01.png)

Configurations for both variants of button groups:

1. Extra small
2. Small
3. Medium
4. Large
5. Extra large
6. Single-select and multi-select
7. Round and square

| Category      | Configuration                                   | M3                            | M3 Expressive |
| ------------- | ----------------------------------------------- | ----------------------------- | ------------- |
| Size          | XS, S, M, L, XL                                 | \--                           | Available     |
| Default shape | Round, square                                   | \--                           | Available     |
| Selection     | Single-select, multi-select, selection-required | Available as segmented button | Available     |

## Tokens & specs

Standard and connected button group tokens are organized by size. Select the variant and size from the token set menu. Go to the [button](https://m3.material.io/components/buttons/specs/) and [icon button](https://m3.material.io/components/icon-buttons/specs/) pages to view their tokens. [Learn about design tokens](https://m3.material.io/foundations/design-tokens/overview/)

[tokens: md.comp.button-group.standard.xlarge, md.comp.button-group.standard.large, md.comp.button-group.standard.medium, md.comp.button-group.standard.small, md.comp.button-group.standard.xsmall, md.comp.button-group.connected.xlarge, md.comp.button-group.connected.large, md.comp.button-group.connected.medium, md.comp.button-group.connected.small, md.comp.button-group.connected.xsmall]

## Anatomy

Button groups are invisible containers that add padding between buttons and modify button shape. They don’t contain any buttons by default.

![The container outlined on both variants of button groups.](img/specs-02.png)

1. Container

### Common layouts

Mix and match buttons and icon buttons for different scenarios.

![4 common layouts of button groups.](img/specs-03.png)

1. Label buttons
2. Label buttons and icon buttons
3. Extra small icon buttons
4. Large icon buttons

### Color

Button groups have no color properties. They can use the default button or toggle button color styles, like filled, tonal, and outlined. Avoid using standard icon buttons or text buttons, as they have no container treatment.

![The container outlined on both variants of button groups.](img/specs-04.png)

1. Filled
2. Tonal
3. Outlined
4. Elevated

## Selection & activation

**Standard button groups** add interaction between adjacent buttons when a button is selected or activated.  
  
This interaction changes the width, shape, and padding of the selected or activated button, which adjusts the width of buttons directly next to it.

[video: A selected button in a standard group bounces against its adjacent button, changing their widths.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmack7ok2-GM3_Expressive_Button%20Group_Selection%20activation_Standard_3P_AI_v01.mp4?alt=media)

A selected button changes shape, and briefly changes the width of itself and adjacent buttons

**Connected button groups** don’t add any interaction between buttons when selected or activated. 

They only affect the shape of the button being selected or activated.

[video: A selected button in a connected button group only changes its own shape.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmack8xlo-GM3_Button-group_Specs_Selection-%26-activation_Connected_IA_v01.mp4?alt=media)

A selected button changes shape without affecting adjacent buttons

## States

### Standard button group

When a button is pressed, standard button groups modify the width and shape of that button and adjacent buttons.

![5 states of a standard button group.](img/specs-05.png)

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

When a toggle button is selected in a standard button group, its shape should change between square and round. The color should change according to the [button specs](https://m3.material.io/components/buttons/specs).

![5 states of a standard button group with toggle buttons.](img/specs-06.png)

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

### Connected button group

Connected button groups have different shape changes than standard button groups. Selecting a button does not affect adjacent buttons.

![5 states of a segmented button group.](img/specs-07.png)

Connected button group unselected states:

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

![4 states of a segmented button group with toggle buttons.](img/specs-08.png)

Connected button group selected states:

1. Enabled
2. Hovered
3. Focused
4. Pressed

## Measurements

### Standard button group

Standard groups apply padding between all buttons. The amount of padding changes based on button size to ensure a minimum accessible target size of 48dp. More details on padding: [Button specs](https://m3.material.io/components/buttons/specs), [icon button specs](https://m3.material.io/components/icon-buttons/specs)

![Standard button group padding measurements.](img/specs-09.png)

Standard button group inner padding:

1. XS: 18dp
2. S: 12dp
3. M: 8dp
4. L: 8dp
5. XL: 8dp

### Connected button group

For all connected button groups, use 2dp padding. This provides visual consistency at scale.

![Connected button group padding and corner radius measurements.](img/specs-10.png)

Round connected button group inner padding is 2dp at every size. The outer shape is fully round, and the inner shape remains square with the following corner sizes:

1. XS: 4dp
2. S: 8dp
3. M: 8dp
4. L: 16dp
5. XL: 20dp

![Connected button group padding and corner radius measurements for square buttons.](img/specs-11.png)

Square connected button group inner padding is 2dp at every size. The outer shape has the following corner sizes:

1. XS: 4dp
2. S: 8dp
3. M: 8dp
4. L: 16dp
5. XL: 20dp

### Minimum widths

Extra small and small connected button groups have 48dp target areas and a minimum width of 48dp.

![48x48dp accessible target areas on the XS and S connected button groups.](img/specs-12.png)

1. Extra small
2. Small

## Density

Button groups adapt to density of the buttons inside. [More on density](https://m3.material.io/foundations/layout/grids-spacing/density)

![Connected button groups at 0, -1, -2, and -3 density.](img/specs-13.png)

Button groups adapt to the height of the buttons inside, including when density is applied
