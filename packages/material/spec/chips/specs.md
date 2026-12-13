# Chips: Specs

## Variants

**Filter** chips and **input** chips have new colors and shapes in the expressive update. **Assist** and **suggestion chips** are no longer recommended, and should be replaced with extra-small buttons.

![2 expressive chip variants: filter and input.](img/specs-00.png)

1. Filter chip
2. Input chip

### Baseline variants: Filter, suggestion, assist, & input chips

Baseline chips are still available to use, but don’t have the latest color update and corner shapes. [Jump to baseline chips specs](https://m3.material.io/components/chips/specs#0712b915-5d5b-4c1e-a023-ab28519003ad)

![4 baseline chip variants: assist, filter, input, and suggestion.](img/specs-01.png)

Baseline chips don’t have a fully rounded selection state and lack expressive’s color update

| **Variant**      | **M3**    | **M3 Expressive**             |
| ---------------- | --------- | ----------------------------- |
| Input chip       | Available | Available                     |
| Filter chips     | Available | Available                     |
| Assist chips     | Available | Not recommended.Use XS button |
| Suggestion chips | Available | Not recommended.Use XS button |

## Configurations

### Filter chip: elevated or outlined

![Elevated configurations for an expressive filter chip, offering slight contrast between container and background.](img/specs-02.png)

1. Outlined
2. Elevated

### Input chip: default or avatar

The avatar configuration rounds corners and adds a leading image. Use this configuration for people chips.

![Unselected and selected states for an expressive input chip’s default and avatar configurations.](img/specs-03.png)

1. Default
2. Avatar

| **Category**     | **Configuration**  | **M3**    | **M3 Expressive** |
| ---------------- | ------------------ | --------- | ----------------- |
| Style            | Elevated, outlined | Available | Available         |
| Input chip shape | Default, avatar    | Available | Available         |

## Tokens & specs

Select a component variant below to see its elements, attributes, tokens, and values. [More on design tokens](https://m3.material.io/foundations/design-tokens/overview)

[tokens: md.comp.chips, md.comp.assist-chip, md.comp.filter-chip, md.comp.input-chip, md.comp.suggestion-chip]

## Anatomy

### Filter & input chip

![Expressive filter and input chip diagram numbering 4 elements.](img/specs-04.png)

1. Container
2. Label text
3. Trailing icon
4. Leading icon

## Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

### Filter & input chip

![Diagram for expressive filter and input chips numbering 5 color elements.](img/specs-05.png)

Chip color roles used for light and dark themes:

1. Outline variant
2. On surface variant
3. Secondary container
4. On secondary container
5. Surface container low (optional for outline)

## States

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states/overview)

### Filter chip

![24 expressive filter chips showing combinations of elevated, non-elevated, selected, and non-selected styles, and 6 interaction states.](img/specs-06.png)

Selected and unselected filter chip states:

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Dragged

### Input chip

![33 expressive input chips illustrating combinations of styles, selection and non-selection, and 6 interaction states.](img/specs-07.png)

Selected and unselected input chip states:

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Dragged

## Measurements

### Filter chip measurements

![3 expressive filter chips with measurements for leading, trailing, and no icon.](img/specs-08.png)

Filter chip padding and size measurements

### Input chip measurements

People chips are fully rounded in both selected and unselected states.

![2 expressive input chips with measurements: 1 with a trailing icon only; 1 with an avatar as a leading icon and a trailing icon.](img/specs-09.png)

Input chip padding and size measurements

### Multi-action component

Filter and input chips can have multiple actions. Each action's tap target needs to be at least 48x48dp.

For a filter chip:

- Tapping the left target selects the chip
- Tapping the right target reveals more filter options in a menu

![Diagram showing left and right tap targets for a filter chip.](img/specs-10.png)

Filter chip tap targets allow:

1. Selection
2. Opening additional filter options

For an input chip:

- Tapping the left target selects the chip and prepares it to be edited or moved
- Tapping the right target, with a **Remove** icon, deletes the chip

![Diagram showing left and right tap targets for an input chip.](img/specs-11.png)

Input chip tap targets allow:

1. Selection
2. Deleting the chip

## Baseline chips

**Assist** and **suggestion** chips are only available in baseline. They’re no longer recommended in M3 Expressive; use extra-small [buttons](https://m3.material.io/components/buttons/overview) instead.

### Tokens & specs

Select a component variant below to see its elements, attributes, tokens, and values.

[tokens: md.comp.chips, md.comp.assist-chip, md.comp.filter-chip, md.comp.input-chip, md.comp.suggestion-chip]

### Configurations

#### Elevated or outlined

![Elevated configurations for baseline filter chip variants, offering slight contrast between container and background.](img/specs-12.png)

1. Assist, filter, and suggestion chip outlined
2. Assist, filter, and suggestion chip elevated

#### Input chip: default or avatar

![Unselected and selected states for baseline input chips’ default and avatar configurations.](img/specs-13.png)

1. Default
2. Avatar

### Anatomy

#### Suggestion & assist chips

Suggestion and assist chips have the same anatomy in expressive and baseline.

![Baseline assist and suggestion chip diagram numbering 3 elements.](img/specs-14.png)

1. Container
2. Label text
3. Leading icon

### Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

#### Filter chip

![Baseline filter chip diagram numbering 6 color elements.](img/specs-15.png)

Suggestion chip color roles used for light and dark themes:

1. Surface container low (optional for outline)
2. On surface variant
3. On surface
4. Outline variant
5. On secondary container
6. Secondary container

#### Input chip

![Baseline input chip diagram numbering 7 color elements.](img/specs-16.png)

Suggestion chip color roles used for light and dark themes:

1. Primary
2. On surface variant
3. Outline variant
4. On secondary container
5. Primary
6. Secondary container
7. Surface container low (optional for outline)

#### Assist chip

![Baseline assist chip diagram numbering 4 color elements.](img/specs-17.png)

Assist chip color roles used for light and dark themes:

1. Surface container low (optional for outline)
2. On surface
3. Outline variant
4. Primary

#### Suggestion chip

![Baseline suggestion chip diagram numbering 3 color elements.](img/specs-18.png)

Suggestion chip color roles used for light and dark themes:

1. Outline variant
2. Surface container low (optional for outline)
3. On surface variant

### States

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states/overview)

#### Assist chip

![36 baseline assist chips illustrating combinations of styles, selection and non-selection, and 6 interaction states.](img/specs-19.png)

Regular and elevated assist chip states:

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Dragged

#### Suggestion chip

![24 baseline suggestion chips illustrating combinations of styles across 6 interaction states.](img/specs-20.png)

Regular and elevated suggestion chip states:

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Dragged

[State specs are in the token module above](https://m3.material.io/components/chips/specs#0712b915-5d5b-4c1e-a023-ab28519003ad)

### Measurements

#### Filter chip

![Baseline filter chip measurements, including leading, trailing, and both leading and trailing icons.](img/specs-21.png)

Filter chip padding and size measurements

| **Attribute**                | **Baseline** | **M3 Expressive** |
| ---------------------------- | ------------ | ----------------- |
| Padding between elements     | 8dp          | 4dp               |
| Left/right padding with icon | 8dp          | 4dp               |
| Corner radius                | 8dp          | 12dp              |

#### Input chip

![Baseline input chip, in both default and avatar configurations.](img/specs-22.png)

Input chip padding and size measurements

| **Attribute**            | **Baseline**                     | **M3 Expressive** |
| ------------------------ | -------------------------------- | ----------------- |
| Right padding for avatar | 8dp                              | 4dp               |
| Space between elements   | 8dp                              | 4dp               |
| Corner radius            | 8dp (people chips fully rounded) | 12dp              |

#### Assist chip

![3 baseline assist chips with measurements shown for variants with and without a leading icon.](img/specs-23.png)

Assist chip padding and size measurements

| **Attribute**                   | **Value**         |
| ------------------------------- | ----------------- |
| Height                          | 32dp              |
| Shape                           | 8dp corner radius |
| Icon size                       | 18dp              |
| Vertical label text alignment   | Center-aligned    |
| Horizontal label text alignment | Start-aligned     |
| Left/right padding              | 16dp              |
| Left/right padding with icon    | 8dp               |
| Padding between elements        | 8dp               |

#### Suggestion chip

![2 baseline suggestion chips with measurements shown for variants with and without a leading icon.](img/specs-24.png)

Suggestion chip padding and size measurements

| **Attribute**                   | **Value**         |
| ------------------------------- | ----------------- |
| Container height                | 32dp              |
| Container shape                 | 8dp corner radius |
| Icon size                       | 18dp              |
| Vertical label text alignment   | Center-aligned    |
| Horizontal label text alignment | Start-aligned     |
| Left/right padding without icon | 16dp              |
| Left/right padding with icon    | 8dp               |
| Padding between elements        | 8dp               |
