# Loading indicator: Specs

## Variants

![2 elements of a loading indicator.](img/specs-00.png)

1. Loading indicator

| Variant           | M3  | M3 Expressive |
| ----------------- | --- | ------------- |
| Loading indicator | \-- | Available     |

## Configurations

![2 configurations of loading indicators.](img/specs-01.png)

1. Default
2. Contained

| Category    | Configuration | M3  | M3 Expressive |
| ----------- | ------------- | --- | ------------- |
| Containment | Default       | \-- | Available     |
| Containment | Contained     | \-- | Available     |

## Tokens & specs

Loading indicators have a single token set.

[tokens: md.comp.loading-indicator]

## Anatomy

![2 elements of a loading indicator.](img/specs-02.png)

1. Active indicator
2. Container

## Color

### Default

Color values are implemented through design tokens. For designers, this means working with color values that correspond with tokens; in implementation, a color value will be a token that references a value.

![2 color roles of a loading progress indicator in light and dark themes.: the active indicator is primary and the container is secondary container.](img/specs-03.png)

Loading indicator color roles used for light and dark schemes:  

1. Primary

### Contained

![2 color roles of a loading progress indicator in light and dark themes. The active indicator is primary and the container is secondary container.](img/specs-04.png)

Contained loading indicator color roles used for light and dark schemes:  

1. On primary container
2. Primary container

## Measurements

![Loading progress indicator measurements.](img/specs-05.png)

To ensure sufficient margins, the size is 48dp while the shape container is 38dp
