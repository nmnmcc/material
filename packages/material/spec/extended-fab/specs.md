# Extended FABs: Specs

## Variants

![3 variants of extended FABs.](img/specs-00.png)

1. Small extended FAB
2. Medium extended FAB
3. Large extended FAB

### Baseline variants

The baseline extended FAB is no longer recommended in the M3 expressive update. Use a small extended FAB; the type style was updated from **label large** to **title medium**, and the inner padding was reduced. [View baseline extended FAB specs](https://m3.material.io/components/extended-fab/specs#01e114e6-8c3d-4d39-9376-65aa5c10e01b)

![1 baseline extended FAB.](img/specs-01.png)

1. Extended FAB

| Variant                 | M3        | M3 Expressive                               |
| ----------------------- | --------- | ------------------------------------------- |
| Small extended FAB      | \--       | Available                                   |
| Medium extended FAB     | \--       | Available                                   |
| Large extended FAB      | \--       | Available                                   |
| Extended FAB (baseline) | Available | Not recommended.Use **small extended FAB.** |

## Tokens & specs

Use the table's menu to select a token set. Extended FAB tokens are organized by size and color.

[tokens: md.comp.extended-fab.branded, md.comp.extended-fab.primary, md.comp.extended-fab.secondary, md.comp.extended-fab.surface, md.comp.extended-fab.tertiary, md.comp.extended-fab.tertiary-container, md.comp.extended-fab.secondary-container, md.comp.extended-fab.primary-container, md.comp.extended-fab.medium, md.comp.extended-fab.large, md.comp.extended-fab, md.comp.extended-fab.small]

## Anatomy

![3 elements of extended FABs.](img/specs-02.png)

1. Container
2. Label text
3. Icon

## Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview/)

### Color styles

Extended FABs can use several combinations of **color** and **on color** styles, such as **primary** and **on primary**. The following color mappings provide the same level of contrast and functionality, so choose a color mapping based on visual preference.

![6 extended FAB color styles.](img/specs-03.png)

Extended FAB color roles used for light and dark schemes:

1. Primary container & on primary container (default)
2. Secondary container & on secondary container
3. Tertiary container & on tertiary container
4. Primary & on primary
5. Secondary & on secondary
6. Tertiary & on tertiary

### Baseline color styles

Extended FABs should no longer use surface color styles. They’re still available, but not recommended.

![1 baseline extended FAB color style.](img/specs-04.png)

1. Surface container FAB

## States

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states/overview)

When using a non-default color mapping for extended FABs, make sure the state layer color is the same as the icon color. For example, the state layer color for primary mapping should be md.sys.color.primary.

![4 states of extended FABs.](img/specs-05.png)

1. Enabled
2. Hovered - elevation 4
3. Focused
4. Pressed

## Measurements

![Extended FAB padding and size measurements.](img/specs-06.png)

Size and padding measurements of the small, medium, and large extended FABs

![Extended FAB margin measurements.](img/specs-07.png)

Extended FABs should have margins of 16dp

## Baseline extended FAB

![3 elements of baseline extended FAB.](img/specs-08.png)

1. Container
2. Label text
3. Icon

### Baseline configurations

![Baseline extended FAB with icon.](img/specs-09.png)

With icon

![Baseline extended FAB without icon.](img/specs-10.png)

Without icon

### Baseline tokens

Use the table's menu to select a token set. The baseline extended FAB token sets are organized by common tokens, then by surface and branded color styles. Other color styles like primary, secondary, and tertiary are still used by the latest extended FABs.

[tokens: md.comp.extended-fab.branded, md.comp.extended-fab.primary, md.comp.extended-fab.secondary, md.comp.extended-fab.surface, md.comp.extended-fab.tertiary, md.comp.extended-fab.tertiary-container, md.comp.extended-fab.secondary-container, md.comp.extended-fab.primary-container, md.comp.extended-fab.medium, md.comp.extended-fab.large, md.comp.extended-fab, md.comp.extended-fab.small]

### Baseline colors

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview/)

![3 baseline extended FAB color roles.](img/specs-11.png)

Extended FAB color roles used for light and dark schemes:

1. Primary container + shadow
2. On primary container
3. On primary container

#### Additional color mappings

Extended FABs can use other combinations of container and icon colors. The color mappings below provide the same legibility and functionality as the default, so the color mapping you use depends on style alone.

![3 deprecated extended FABs with different container and icon colors.](img/specs-12.png)

Extended FABs can use different combinations of container and icon colors

### Baseline states

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states)

![4 states of baseline extended FAB.](img/specs-13.png)

1. Enabled
2. Hovered
3. Focused
4. Pressed

### Baseline measurements

![Margins of baseline extended FAB.](img/specs-14.png)

Extended FABs have a padding of 16dp

![Size of baseline extended FAB while on screen.](img/specs-15.png)

Extended FAB height, width, and icon size

| Attribute        | Value              |
| ---------------- | ------------------ |
| Container height | 56dp               |
| Container width  | Dynamic, 80dp min  |
| Container shape  | 16dp corner radius |
| Icon size        | 24dp               |
| Padding          | 16dp               |
