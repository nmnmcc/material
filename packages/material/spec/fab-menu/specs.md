# FAB menu: Specs

## Variants

![The FAB menu in its single variant.](img/specs-00.png)

There’s one variant of FAB menu

| Variant  | M3  | M3 Expressive |
| -------- | --- | ------------- |
| FAB menu | \-- | Available     |

## Configurations

![3 color configurations of FAB menus.](img/specs-01.png)

Three color sets:

1. Primary
2. Secondary
3. Tertiary

| Category | Configuration                            | M3  | M3 Expressive |
| -------- | ---------------------------------------- | --- | ------------- |
| Color    | Primary set, secondary set, tertiary set | \-- | Available     |

## Tokens & specs

Use the table's menu to switch token sets. The FAB menu has a common token set and six color sets, three for each element (close button and menu item). [Learn about design tokens](https://m3.material.io/foundations/design-tokens/overview/)

[tokens: md.comp.fab-menu.tertiary-container, md.comp.fab-menu.secondary-container, md.comp.fab-menu.primary-container, md.comp.fab-menu, md.comp.fab-menu.tertiary.close-button, md.comp.fab-menu.secondary.close-button, md.comp.fab-menu.primary.close-button]

## Anatomy

![2 elements of a FAB menu.](img/specs-02.png)

1. Close button
2. Menu item

![5 FAB menus showing the range of 2–6 items.](img/specs-03.png)

The FAB menu can have up to six items

## Color

Color values are implemented through design tokens. For designers, this means working with color values that correspond with tokens. In implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

![12 colors of the FAB menu.](img/specs-04.png)

1. On primary container
2. Primary container
3. On primary
4. Primary
5. On secondary container
6. Secondary container
7. On secondary
8. Secondary
9. On tertiary container
10. Tertiary container
11. On tertiary
12. Tertiary

## States

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states)

### Close button

![4 states of the FAB menu close button.](img/specs-05.png)

Close button states in light and dark themes: 

1. Enabled
2. Hovered
3. Focused
4. Pressed

### Menu item

![4 states of the FAB menu items.](img/specs-06.png)

Menu item states in light and dark themes:

1. Enabled
2. Hovered
3. Focused
4. Pressed

## Measurements

FAB menu items share the same measurements as the medium button specs. 

The close button should always be 56dp.

![FAB menu size measurements.](img/specs-07.png)

FAB menu size measurements

The FAB menu animates from the top trailing edge of the FAB to ensure a smooth animation.

![FAB on a mobile screen with 16dp margins annotated.](img/specs-08.png)

The FAB should always have 16dp margins

![FAB menu opened from a FAB has matching margins of 16dp.](img/specs-09.png)

The close button and FAB share the top trailing corner as an anchor and appear in the same place

Larger FABs will place the FAB menu slightly higher, with larger margins underneath.

![Medium FAB on a mobile screen with 16dp margins annotated.](img/specs-10.png)

The medium FAB placement has 16dp margins

![FAB menu opened from the medium FAB has a 40dp margin from bottom of screen.](img/specs-11.png)

The close button is placed higher to align with the top of the medium FAB



![Large FAB on a mobile screen with 16dp margins annotated.](img/specs-12.png)

The large FAB placement has 16dp margins

![FAB menu opened from the large FAB has a 56dp margin from bottom of screen.](img/specs-13.png)

The close button is placed higher to align with the top of the large FAB

On web, the FAB menu opens from the FAB, and inherits its states and specs from the baseline menu component. 

The gap between the FAB and menu can vary, but 4dp is recommended.

![FAB menu on web states and specifications.](img/specs-14.png)

Spacing and interaction on FAB menu for web:

1. Enabled
2. Hovered
3. Selected
