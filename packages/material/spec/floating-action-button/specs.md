# FABs: Specs

## Variants

![An icon on the container of a FAB, medium FAB, and large FAB.](img/specs-00.png)

1. FAB
2. Medium FAB
3. Large FAB

### Baseline variants

The small FAB is still available, but no longer recommended. [Jump to baseline specs](https://m3.material.io/components/floating-action-button/specs#cd336045-e97d-4a6d-ac23-f778fa695e3c)

![An icon on the container of a small FAB.](img/specs-01.png)

1\. Small FAB

| Variant    | M3        | M3 Expressive                      |
| ---------- | --------- | ---------------------------------- |
| FAB        | Available | Available                          |
| Medium FAB | \--       | Available                          |
| Large FAB  | Available | Available                          |
| Small FAB  | Available | Not recommended.Use a larger size. |

## Configurations

In the expressive update, the **primary**, **secondary**, and **tertiary** set colors were renamed to **primary container**, **secondary container**, and **tertiary container** to match the actual color roles used. New primary, secondary, and tertiary color styles were created to match the corresponding color roles. [View details in the color styles section](https://m3.material.io/components/floating-action-button/specs#67e71ec7-b520-405a-aa06-2decfa0b92a3)

| Category | Configuration                                              | M3                                        | M3 Expressive |
| -------- | ---------------------------------------------------------- | ----------------------------------------- | ------------- |
| Color    | Primary container, secondary container, tertiary container | Available as primary, secondary, tertiary | Available     |
| Color    | Primary. secondary, tertiary                               | \--                                       | Available     |

## Tokens & specs

Use the table's menu to select a token set. FAB tokens are organized by size and color. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview/)

[tokens: md.comp.fab.small, md.comp.fab.secondary.small, md.comp.fab, md.comp.fab.surface, md.comp.fab.secondary, md.comp.fab.branded, md.comp.fab.primary, md.comp.fab.tertiary-container, md.comp.fab.secondary-container, md.comp.fab.primary-container, md.comp.fab.primary.small, md.fab.surface.small, md.comp.fab.tertiary.small, md.comp.fab.medium, md.comp.fab.large, md.comp.fab.tertiary.large, md.comp.fab.tertiary, md.comp.fab.surface.large, md.comp.fab.primary.large, md.comp.fab.secondary.large, md.comp.fab.branded.large]

## Anatomy

![2 elements of the FAB.](img/specs-02.png)

1\. Container

2\. Icon

## Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. In implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens)

### Color styles

FABs can use several combinations of **color** and **on-color** styles, such as **primary** and **on-primary**. The following color mappings provide the same legibility and functionality, so the color mapping you use depends on style alone.

![6 FAB color styles in light and dark themes. Each style has 2 color roles, 1 for the container and icon.](img/specs-03.png)

1. Primary container & On primary container (default)
2. Secondary container & On secondary container
3. Tertiary container & On tertiary container
4. Primary & On primary
5. Secondary & On secondary
6. Tertiary & On tertiary

### Baseline color styles

Surface FAB color styles are still available, but no longer recommended.

![Baseline FAB style in all 3 sizes.](img/specs-04.png)

1. Surface FABs

## States

States are visual representations used to communicate the status of a component or interactive element.  
  
When using a non-default color mapping for FABs, make sure the state layer color is the same as the icon color. For example, the state layer color for the **primary** color style should be md.sys.color.primary.

![4 states of a FAB shown in light and dark themes.](img/specs-05.png)

1. Enabled
2. Hovered (8% state layer) - elevation 4
3. Focused (10% state layer)
4. Pressed (10% state layer)

## Measurements

### FAB

![FAB size measurements.](img/specs-06.png)

FAB size measurements

![FAB padding measurements.](img/specs-07.png)

FAB padding measurements

### Medium FAB

![Medium FAB size measurements.](img/specs-08.png)

Medium FAB size measurements

![Medium FAB padding measurements.](img/specs-09.png)

Medium FAB padding measurements

### Large FAB

![Large FAB size measurements.](img/specs-10.png)

Large FAB size measurements

![Large FAB padding measurements.](img/specs-11.png)

Large FAB padding measurements

## Baseline tokens & specs

Use the table's menu to select a token set. This only includes tokens for small and surface FABs, which are both no longer recommended. It doesn't include other colors, or large or regular FABs, since those are still currently used.

[tokens: md.comp.fab.small, md.comp.fab.secondary.small, md.comp.fab, md.comp.fab.surface, md.comp.fab.secondary, md.comp.fab.branded, md.comp.fab.primary, md.comp.fab.tertiary-container, md.comp.fab.secondary-container, md.comp.fab.primary-container, md.comp.fab.primary.small, md.fab.surface.small, md.comp.fab.tertiary.small, md.comp.fab.medium, md.comp.fab.large, md.comp.fab.tertiary.large, md.comp.fab.tertiary, md.comp.fab.surface.large, md.comp.fab.primary.large, md.comp.fab.secondary.large, md.comp.fab.branded.large]
