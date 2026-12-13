# Chips: Overview

- Use chips to allow user input or to filter information
- Two expressive variants: filter and input
- Four baseline variants: filter, input, assist, and suggestion
- Elevation configuration can be used to provide more visual separation

![2 expressive chip variants, filter and input, in 2 UIs.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwjkd608-01.png?alt=media)

Filter and input chips feature updated color and corner radii

## Availability & resources

## M3 Expressive update

The expressive update changed the shape and color of filter and input chips, and recommends migrating assist and suggestion chips to buttons. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

star

Note:

Expressive is known as vibrant in Compose code.

**Aug 2026**

Variants

- Updated **filter chips** and **input chips** with expressive styles
- People chips are fully rounded in selected and unselected states
- **Assist chips** and **suggestion chips** are recommended to become XS buttons, with square and outlined or elevated styling

Expressive styles:

- Unselected corner radii is 12dp
- Selected state is fully rounded
- For filter, assist, and suggestion: Icon color uses **on surface variant** instead of **primary**
- For assist and suggestion: Label text uses **on surface variant** instead of **on surface**

![Chart showing assist and suggestion chips becoming buttons. Input and filter chips gain expressive corners and color.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwbxpcaz-03.png?alt=media)

Only **filter chips** and **input chips** are used in expressive

## Previous updates

### Stroke color softened to improve hierarchy

**Aug 2024**

Updated stroke color from **outline** to **outline variant**.

![A chip with a clear outline is now a chip with a subtle outline.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd752esp-02.png?alt=media)

The stroke color was softened to improve visual hierarchy between chips and buttons

## Differences from M2 to M3 baseline

- Color: New color mappings and compatibility with dynamic color
- Shape: Rounded rectangle
- Variants: Action chips have been separated into assist chips and suggestion chips. Choice chips are now a subset of filter chips.

![M2 chip variants.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8se5ler-05.png?alt=media)

M2: Variants of chips are input, choice, filter, and action chips

![M3 chip variants.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8se6c0w-06.png?alt=media)

M3: Variants of chips updated to assist, filter, input, and suggestion chips

### People chips

People chips are the smallest representation of a person that contains rich info and actions.

![People chip with round avatar and fully rounded corners.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwby1h9t-08.png?alt=media)

People chips contain a person’s info and actions
