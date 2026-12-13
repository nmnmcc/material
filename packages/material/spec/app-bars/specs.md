# App bars: Specs

## Variants

![4 variants of app bars.](img/specs-00.png)

1. Search app bar
2. Small
3. Medium flexible
4. Large flexible

### Baseline variants

The baseline M3 **medium** and **large** app bars are no longer recommended in M3 Expressive, and should be replaced with **medium flexible** and **large flexible** app bars, which are similar visually, but have multi-line support, a shorter height, and can contain a wide variety of elements, like images. [Jump to baseline app bar specs](https://m3.material.io/components/app-bars/specs#faec9baf-140f-41dc-8b88-2792e90d9d5d)

![2 baseline app bar variants, medium and large.](img/specs-01.png)

Baseline variants

1. Medium
2. Large

| Variant           | M3        | M3 Expressive                                           |
| ----------------- | --------- | ------------------------------------------------------- |
| Search app bar    | \--       | Available                                               |
| Small             | Available | Available                                               |
| Center-aligned    | Available | Merged into **small**. Use centered-text configuration. |
| Medium (baseline) | Available | Not recommended.Use **medium flexible**                 |
| Medium flexible   | \--       | Available                                               |
| Large (baseline)  | Available | Not recommended.Use **large flexible**                  |
| Large flexible    | \--       | Available                                               |

## Configurations

### Text alignment

![4 variants of app bars with different left and center aligned text headlines.](img/specs-02.png)

Text labels, including supporting text, can be aligned to the leading edge or centered

| Category       | Configuration          | M3        | M3 Expressive |
| -------------- | ---------------------- | --------- | ------------- |
| Text alignment | Leading edge (default) | Available | Available     |
| Text alignment | Centered               | \--       | Available     |

## Tokens & specs

Select a token set to view in the table's menu. App bar token sets are organized into a common token set, and size-specific tokens. [Learn about design tokens](https://m3.material.io/foundations/design-tokens/overview)

[tokens: md.comp.app-bar, md.comp.app-bar.medium, md.comp.app-bar.large, md.comp.app-bar.small, md.comp.app-bar.large-flexible, md.comp.app-bar.medium-flexible, md.comp.top-app-bar.small.centered, md.comp.top-app-bar.small, md.comp.top-app-bar.medium, md.comp.top-app-bar.large]

### Search component tokens & specs

The default search component tokens are used in the search app bar.

[tokens: md.comp.search-view, md.comp.search-bar]

## Anatomy

![5 elements of the component.](img/specs-03.png)

1. Container
2. Leading button
3. Trailing elements
4. Headline
5. Subtitle

App bars can be customized to include:

- An image or logo
- A subtitle
- A filled icon button

Avoid customizing the size of the heading and subtitle, or adding too many actions.

![3 app bars: 1 with a newspaper logo, 1 with a subtitle, and 1 with a filled icon button.](img/specs-04.png)

The app bar can have different layouts depending on which elements are shown

### Search

The search app bar can include trailing actions inside and outside the search bar. When the search bar is selected, it should open the search view component.

![5 elements of the search app bar.](img/specs-05.png)

1. Container
2. Leading icon button
3. Hinted search text
4. Trailing icon or avatar
5. Search container

![3 layouts of icons in the search app bar.](img/specs-06.png)

1. A leading element and a trailing element outside search
2. A leading element, a trailing element inside search, and a trailing element outside search
3. A leading element and two trailing elements outside search

### Image 

An image can be placed in the app bar. In small app bars, this can replace the label text.

![Graphic replacing text headline content.](img/specs-07.png)

Images can be added to app bars and can replace label text on small app bars

### Filled trailing icon button

The app bar's trailing icon buttons can be replaced with a single, primary, or tonal filled icon button in default or wide sizes.

![App bars configured with filled trailing icons.](img/specs-08.png)

The trailing icons can be configured to be a single filled icon button

### Subtitle

![App bars configured with subtitles below their headlines.](img/specs-09.png)

The medium flexible and large flexible app bars hug the text contents, so they are taller when a subtitle is visible

1. Small
2. Small with subtitle
3. Medium flexible
4. Medium flexible with subtitle
5. Large flexible
6. Large flexible with subtitle

## Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

All app bars share the same color roles. On scroll, the container changes color to **surface container**.

![4 color roles of the leading edge app bar in light and dark scheme.](img/specs-10.png)

App bar color roles used for light and dark themes:

1. Surface
2. On surface
3. On surface variant
4. On surface
5. On surface variant
6. Surface container (on scroll)

![4 color roles of the center-aligned app bar in light and dark scheme.](img/specs-11.png)

Search app bar color roles used for light and dark themes:

1. Surface
2. On surface variant
3. On surface variant
4. On surface variant
5. Surface container
6. Surface container
7. Surface container highest

### Scroll states

![Color roles for app bars when flat and on scroll.](img/specs-12.png)

The app bar changes color when flat or on scroll. The search bar can also change color on scroll.

1. Flat
2. On scroll

## Measurements

### Search app bar

![Search app bar size and padding measurements.](img/specs-13.png)

Search app bar padding and size measurements

### Small app bar

![Small app bar size and padding measurements.](img/specs-14.png)

Small app bar padding and size measurements

### Medium flexible app bar

![Medium flexible app bar padding and size measurements.](img/specs-15.png)

Medium flexible app bar padding and size measurements

### Large flexible app bar

![Large flexible app bar padding and size measurements](img/specs-16.png)

Large flexible app bar padding and size measurements

---

## Baseline app bars

The **medium** and **large** app bars are no longer recommended in M3 Expressive. Use the **medium flexible** and **large flexible** app bars in their place.

![4 elements of medium and large app bars.](img/specs-17.png)

Medium and large app bars have the same elements:

1. Container
2. Leading button
3. Trailing icons
4. Headline

### Tokens & specs

Select a token set to view in the table's menu. Baseline app bar token sets are organized into medium, large, and older baseline token sets. [Learn about design tokens](https://m3.material.io/foundations/design-tokens/overview)

[tokens: md.comp.app-bar, md.comp.app-bar.medium, md.comp.app-bar.large, md.comp.app-bar.small, md.comp.app-bar.large-flexible, md.comp.app-bar.medium-flexible, md.comp.top-app-bar.small.centered, md.comp.top-app-bar.small, md.comp.top-app-bar.medium, md.comp.top-app-bar.large]

### Color

Color values are implemented through design tokens. For designers, this means working with color values that correspond with tokens. In implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

![4 color roles of the medium top app bar in light and dark scheme.](img/specs-18.png)

Medium top app bar color roles used for light and dark schemes:

1. Surface
2. On surface
3. On surface
4. On surface variant

### Measurements

#### Medium app bar

![Diagram of medium app bar padding and size measurements.](img/specs-19.png)

Medium app bar padding and size measurements

#### Large app bar

![Diagram of large app bar padding and size measurements.](img/specs-20.png)

Large app bar padding and size measurements
