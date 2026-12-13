# Toolbars: Specs

## Variants

![2 variants of toolbars.](img/specs-00.png)

1. Docked toolbar
2. Floating toolbar

### Baseline variant

The baseline bottom app bar is no longer recommended. It should be replaced with the docked toolbar, which is very similar and more flexible.

![Baseline bottom app bar, which looks like the docked toolbar, but is not recommended.](img/specs-01.png)

1. Bottom app bar (not recommended)

| Variant          | M3        | M3 Expressive                            |
| ---------------- | --------- | ---------------------------------------- |
| Docked toolbar   | \--       | Available                                |
| Floating toolbar | \--       | Available                                |
| Bottom app bar   | Available | Not recommended. Use **docked toolbar**. |

star

Note:

Implementation differs per platform. On Jetpack Compose, the floating toolbar is a separate component from the docked toolbar and bottom app bar.

## Configurations

![Color configuration of toolbars.](img/specs-02.png)

1. Standard and vibrant toolbars
2. Vertical floating toolbar
3. Floating toolbar with FAB

| Category                | Configuration        | M3                          | M3 Expressive |
| ----------------------- | -------------------- | --------------------------- | ------------- |
| Color                   | Standard (default)   | Available as bottom app bar | Available     |
| Color                   | Vibrant              | \--                         | Available     |
| Floating toolbar layout | Horizontal (default) | \--                         | Available     |
| Floating toolbar layout | Vertical             | \--                         | Available     |
| Other elements          | With FAB             | Available as bottom app bar | Available\*   |

star

Note:

\*Implementation differs per platform. On Jetpack Compose, floating toolbar with FAB is [fully supported](https://developer.android.com/reference/kotlin/androidx/compose/material3/package-summary#HorizontalFloatingToolbar%28kotlin.Boolean,androidx.compose.ui.Modifier,androidx.compose.material3.FloatingToolbarColors,androidx.compose.foundation.layout.PaddingValues,androidx.compose.material3.FloatingToolbarScrollBehavior,androidx.compose.ui.graphics.Shape,kotlin.Function1,kotlin.Function1,androidx.compose.ui.unit.Dp,androidx.compose.ui.unit.Dp,kotlin.Function1%29). On other platforms, each component needs to be added separately.

## Tokens & specs

Browse the component elements, attributes, tokens, and their values. [Jump to baseline bottom app bar specs](https://m3.material.io/components/toolbars/specs#ad142675-3e3b-43b8-ba53-12c1f0b7138d)

[tokens: md.comp.toolbar.floating, md.comp.toolbar.docked, md.comp.toolbar.vibrant, md.comp.toolbar.standard, md.comp.toolbar.floating.fab, md.comp.bottom-app-bar]

## Anatomy

![2 elements of a toolbar.](img/specs-03.png)

1. Container
2. Placed components

### Flexibility & slots

When configuring a toolbar, think of it as a container with several slots. 

Each slot can be a different element. The most common elements are icon buttons, buttons, and text fields.

![A toolbar with 5 slots, conceptual spaces for UI elements, next to each other.](img/specs-04.png)

A toolbar is essentially a container with configurable slots

## Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

### Standard

![4 color roles in the standard color scheme  of the floating toolbar in light and dark scheme.](img/specs-05.png)

Standard color schemes and icon button types:

1. Surface container
2. Filled button (Primary, On primary)
3. Toggle tonal button (Secondary container, On secondary container)
4. Standard button (Primary)

### Vibrant

![4 color roles in the vibrant color scheme of the floating toolbar in light and dark scheme.](img/specs-06.png)

Vibrant color scheme and icon button types:

1. Primary container
2. Filled button (Primary, On primary)
3. Toggle tonal button: (Surface container, On surface)
4. Standard button (On primary container)

## Measurements

By default all toolbars are 64dp high, center-aligned, have equal padding between items, and have a minimum outside padding of 16dp.

### Docked toolbar

![Default internal padding of a docked toolbar.](img/specs-07.png)

1. Default margins and padding
2. Margins and padding with leading, middle, and trailing content

![2 docked toolbars with different margins and alignment.](img/specs-08.png)

Alignment and padding can be configured to create unique layouts:

1. Left and right alignment
2. Center-aligned, 8dp padding between items

### Floating toolbar

![Diagram noting margin around edge of floating toolbar.](img/specs-09.png)

Default padding of floating toolbar

![Diagram noting layout measurements.](img/specs-10.png)

Floating toolbar size and padding measurements

![Diagram noting layout margins.](img/specs-11.png)

Floating toolbar margins

---

## Bottom app bar (baseline)

![Diagram of bottom app bar indicating the container.](img/specs-12.png)

1. Container

### Tokens & specs

Bottom app bar tokens are in one token set.

[tokens: md.comp.toolbar.floating, md.comp.toolbar.docked, md.comp.toolbar.vibrant, md.comp.toolbar.standard, md.comp.toolbar.floating.fab, md.comp.bottom-app-bar]

### Color

Color values are implemented through design tokens. For designers, this means working with color values that correspond with tokens. In implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

![Diagram of bottom app bar indicating its color mappings.](img/specs-13.png)

Bottom app bar color role used for light and dark themes:

1. Surface container

### Measurements

![Diagram showing layout values and paddings for bottom app bar.](img/specs-14.png)

Bottom app bar padding and size measurements

### Common layouts

![Side by side view of bottom app bars in different configurations.](img/specs-15.png)

1. Icon buttons and FAB
2. Icon buttons and no FAB
