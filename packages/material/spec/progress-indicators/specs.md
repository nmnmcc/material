# Progress indicators: Specs

## Variants

![2 variant of progress indicators.](img/specs-00.png)

1. Linear progress indicator
2. Circular progress indicator

| Variant                     | M3        | M3 Expressive |
| --------------------------- | --------- | ------------- |
| Linear progress indicator   | Available | Available     |
| Circular progress indicator | Available | Available     |

## Configurations

![4 configurations of the linear determinate progress indicator.](img/specs-01.png)

1. Behavior: Determinate and indeterminate
2. Thickness: Default (4dp) and variable
3. Shape: Flat and wavy

| Category        | Configuration                        | M3        | M3 Expressive |
| --------------- | ------------------------------------ | --------- | ------------- |
| Behavior        | Determinate (default), Indeterminate | Available | Available     |
| Track thickness | Fixed (4dp)                          | Available | Available     |
| Track thickness | Configurable                         | \--       | Available     |
| Shape           | Flat (default)                       | Available | Available     |
| Shape           | Wavy                                 | \--       | Available     |

## Tokens & specs

Browse the component elements, attributes, tokens, and their values. [View baseline tokens](https://m3.material.io/components/progress-indicators/specs#c6f484b0-2bc6-4d37-bd75-f859a35a3594)

[tokens: md.comp.progress-indicator, md.comp.progress-indicator.circular, md.comp.progress-indicator.linear, md.comp.linear-progress-indicator, md.comp.circular-progress-indicator]

## Anatomy

![3 elements of a progress indicator.](img/specs-02.png)

1. Active indicator
2. Track
3. Stop indicator

## Color

![2 color roles of a linear progress indicator in light and dark themes: the active indicator and stop indicator are primary and the track is secondary container.](img/specs-03.png)

Progress indicator color roles used for light and dark schemes:

1. Primary
2. Secondary container

## Measurements

Wavy indicators use **amplitude** and **wavelength** to determine the shape of the wave. The height is the overall container height.

![Definitions of wave measurements for height and amplitude.](img/specs-04.png)

**Amplitude** measures from the center of the resting position to the center of the peak

![Definitions of wave measurements for wavelength.](img/specs-05.png)

**Wavelength** measures the distance between two adjacent peaks

![Linear progress indicator measurements.](img/specs-06.png)

Size measurements for linear progress indicators. The thicker variants are provided as sample measurement for makers to adjust the default version based on their use cases.

![Circular progress indicator measurements.](img/specs-07.png)

Size measurements for circular progress indicators. The thicker variants are provided as sample measurement for makers to adjust the default version based on their use cases.

![4dp padding on the left and right of the linear progress indicator.](img/specs-08.png)

The linear progress indicator is inset from the edge of the screen by 4dp

## Baseline tokens

The circular and linear progress indicator had separate token sets. These are no longer recommended.

[tokens: md.comp.progress-indicator, md.comp.progress-indicator.circular, md.comp.progress-indicator.linear, md.comp.linear-progress-indicator, md.comp.circular-progress-indicator]
