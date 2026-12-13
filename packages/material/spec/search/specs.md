# Search: Specs

## Variants

[video: Typing “Ping” into a search bar reveals a list of email results.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm28azl5-GM3%20-%20Search%20Bar%20-%20Specs%2001%20-%203P%20-%20v02.mp4?alt=media)

When a person executes a **search**, results appear in a list below the search bar

| Variant | M3        | M3 Expressive |
| ------- | --------- | ------------- |
| Search  | Available | Available     |

## Configurations

### Style

Search comes in two styles:

- Contained: Has an expressive look and feel. It uses a filled container to separate a search bar from a list of suggestions or results
- Divided (baseline): Doesn’t have the latest visual style, motion, or flexibility

![An email inbox search bar in a contained style.](img/specs-00.png)

The contained style has a persistent, filled container, expressive motion, and rounded shape

![An email inbox search bar in a divided style.](img/specs-01.png)

The divided (baseline) style uses a divider to separate the search bar from suggestions and results

### Layout

Search suggestions and results appear in customizable lists, with two layout options: full-screen and docked. [More on search layouts](https://m3.material.io/components/search/guidelines#4f6c921c-795f-4e06-9b12-27ae7d502adb)

![Full-screen search results with a search bar in the contained style.](img/specs-02.png)

Full-screen layout in the contained style

![Docked search results with a search bar in the contained style.](img/specs-03.png)

Docked layout in the contained style

![Full-screen search results with a search bar in the divided style.](img/specs-04.png)

Full-screen layout in the divided style

![Docked search results with a search bar in the divided style.](img/specs-05.png)

Docked layout in the divided style

| Category | Configuration       | M3        | M3 Expressive                   |
| -------- | ------------------- | --------- | ------------------------------- |
| Style    | Contained           | \--       | Available                       |
|          | Divided             | Available | Not recommended. Use contained. |
| Layout   | Docked, full-screen | Available | Available                       |

## Tokens & specs

Use the table's menu to select a token set. The **search bar** set only contains tokens for the unfocused search bar. The **search view** set contains all other tokens when interacting with search, including all styles and layouts. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

[tokens: md.comp.search-view, md.comp.search-bar]

## Anatomy

Search includes a search bar and a container for suggestions and results. The container is empty by default. Use the list component to add content. In the divided (baseline) style, a divider separates the search bar and results.

![6 elements of search.](img/specs-06.png)

1. Search bar container
2. Leading icon
3. Supporting text
4. Trailing icon and avatar (optional)
5. Input text
6. Container for search suggestions or results

### Examples

1. With avatar
2. With one trailing icon button
3. With two trailing icon buttons
4. With trailing icon button and avatar

![4 search bars with different trailing elements.](img/specs-07.png)

## Color

Color values are implemented through design tokens. For designers, this means working with color values that correspond with tokens. In implementation, a color value will be a token that references a value.

### Full-screen layout

![6 full-screen search color roles in light and dark themes.](img/specs-08.png)

Full-screen search color roles used in light and dark themes:

1. Surface container low
2. On surface variant
3. On surface variant
4. Surface container high
5. On surface variant
6. On surface

### Docked layout

![6 docked search color roles in light and dark themes.](img/specs-09.png)

Docked search color roles used in light and dark themes:

1. Surface container high
2. On surface variant
3. On surface variant
4. Surface container high
5. On surface variant
6. On surface

## States

States are visual representations used to communicate the status of a component or an interactive element. In [focused search](https://m3.material.io/components/search/guidelines#a9b2df31-8561-4326-82cd-41ed6532b765), individual elements maintain their own interaction states. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states/overview)

### Search bar

![4 search bar states in light and dark mode.](img/specs-10.png)

1. Enabled
2. Hovered
3. Focused
4. Pressed (ripple)

### Search suggestions & results

Search includes a container for suggestions and results. The container is empty by default. Use the list component to add content.

![4 search result states in light and dark mode.](img/specs-11.png)

1. Enabled
2. Hovered
3. Focused
4. Pressed (ripple)

## Measurements

### Search bar

![Search bar with leading and trailing icon size and padding measurements.](img/specs-12.png)

Unfocused search bar with leading and trailing icon measurements

![Search bar with trailing avatar size and padding measurements.](img/specs-13.png)

Unfocused search bar with avatar measurements

In M3 Expressive, the search bar expands when focused. The margins change from 24dp to 12dp.

![Unfocused search bar margins of 24dp.](img/specs-14.png)

Unfocused search bar margin measurements

![Focused search bar margins of 12dp.](img/specs-15.png)

Focused search bar margin measurements

| Element   | Attribute                                         | Value                          |
| --------- | ------------------------------------------------- | ------------------------------ |
| Container | Width                                             | Min: 360dp, max: 720dp         |
| Container | Height                                            | 56dp                           |
| Container | Label alignment                                   | Start-aligned                  |
| Container | Leading padding                                   | Unfocused: 24dp, focused: 12dp |
| Container | Trailing padding                                  | Unfocused: 24dp, focused: 12dp |
| Container | Leading icon and label padding (from tap target)  | 4dp                            |
| Container | Label and trailing icon padding (from tap target) | 4dp                            |
| Avatar    | Size                                              | 30dp                           |

### Focused search

#### Contained style

![Full-screen layout size and padding measurements in contained style.](img/specs-16.png)

Full-screen search padding and size measurements for contained style

![Docked layout size and padding measurements in contained style.](img/specs-17.png)

Docked search padding and size measurements for contained style

| Element               | Attribute                                        | Value                                 |
| --------------------- | ------------------------------------------------ | ------------------------------------- |
| Full-screen container | Width                                            | Full width                            |
| Full-screen container | Height                                           | Full height                           |
| Docked container      | Width                                            | Min: 360dp, max: 720dp                |
| Docked container      | Height                                           | Min: 240dp, max: 2/3 of screen height |
| Search bar container  | Height                                           | 56dp                                  |
| Search bar container  | Label alignment                                  | Start-aligned                         |
| Search bar container  | Leading padding                                  | 16dp                                  |
| Search bar container  | Trailing padding                                 | 16dp                                  |
| Search bar container  | Leading icon and label padding (from tap target) | 4dp                                   |
| Search bar container  | Leading icon and label padding (from tap target) | 4dp                                   |

#### Divided style

![Full-screen layout size and padding measurements in divided style.](img/specs-18.png)

Full-screen search padding and size measurements for divided style

![Docked layout size and padding measurements in divided style.](img/specs-19.png)

Docked search padding and size measurements for divided style
