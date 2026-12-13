# Time pickers: Specs

## Expressive variants

Scroll time picker was added in the expressive update. Input and dial time pickers have updated visuals.

![Three expressive variants: scroll, input, and dial time pickers.](img/specs-00.png)

1. Scroll time picker
2. Input time picker
3. Dial time picker

## Baseline variants

Baseline variants for input time picker and dial time picker are no longer recommended. [Jump to baseline time picker specs](https://m3.material.io/components/time-pickers/specs#298a79d2-01ae-42ac-bbf0-ec89cecd7d6e)

![Baseline versions of input and dial time picker.](img/specs-01.png)

Baseline time pickers are no longer recommended:  
1\. Input time picker  
2\. Dial time picker

| Variant            | M3        | M3 Expressive |
| ------------------ | --------- | ------------- |
| Scroll time picker | \--       | Available     |
| Input time picker  | Available | Available     |
| Dial time picker   | Available | Available     |

## Configurations

### Behavior: Inline or modal

Expressive scroll and input time pickers can be placed inline with page content. Baseline input time pickers are only available as modal.

#### Scroll time picker

![Inline and modal scroll time pickers. Modal has text buttons for OK and Cancel.](img/specs-02.png)

1. Inline
2. Modal

#### Input time picker

![Inline and modal input time pickers. Modal has text buttons for OK and Cancel.](img/specs-03.png)

1. Inline
2. Modal

#### Dial orientation: horizontal or vertical

![Comparing vertical and horizontal dial time pickers.](img/specs-04.png)

1. Vertical layout (default on mobile)
2. Horizontal layout

#### Time length: 12-hour or 24-hour

24-hour time pickers don’t have the AM or PM buttons, so are have a smaller width when modal. Dial time pickers have an outer dial for 0 to 11, and an inner dial for 12 to 23.

##### Scroll time picker

![2 24-hour scroll time pickers with vertical and horizontal layouts.](img/specs-05.png)

1. Inline
2. Modal

##### Dial time picker

![2 24-hour dial time pickers with vertical and horizontal layouts.](img/specs-06.png)

1. 24h dial in vertical layout (default on mobile)
2. 24h dial in horizontal layout

##### Input time picker

![12-hour and 24-hour input time pickers.](img/specs-07.png)

1. Inline
2. Modal

| Category         | Configuration        | M3                     | M3 Expressive                   |
| ---------------- | -------------------- | ---------------------- | ------------------------------- |
| Behavior         | Inline               | Available (input only) | Available (input & scroll only) |
|                  | Modal                | Available              | Available                       |
| Time length      | 12-hour, 24-hour     | Available              | Available                       |
| Dial orientation | Horizontal, vertical | Available              | Available                       |

## Tokens & specs

Select a component variant below to see its elements, attributes, tokens, and their values. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens)

[tokens: md.comp.time-pickers, md.comp.time-input, md.comp.time-picker]

## Anatomy

### Scroll time picker

![Diagram identifying the 4 elements of a scroll time picker.](img/specs-08.png)

1. Scroll field
2. Separator
3. Period selector
4. Input mode toggle

### Input & dial time picker

![Diagram identifying the 13 elements of a dial and input time picker.](img/specs-09.png)

1. Scroll field
2. Selected active value
3. Separator
4. Container
5. Toggle label button
6. Period selector label text
7. Clock dial selector center
8. Clock dial selector track
9. Text buttons
10. Icon button
11. Clock dial selector container
12. Clock dial label text
13. Clock dial container

## Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

### Scroll time picker color

![Side-by-side light and dark diagrams identifying the 9 different color elements of a scroll time picker.](img/specs-10.png)

Scroll time picker color roles used for light and dark themes:

1. Surface container lowest
2. On surface
3. On surface
4. Outline
5. Primary container
6. On primary container
7. Surface container lowest
8. On surface variant
9. On surface variant

### Dial & input time picker color

![Side-by-side light and dark themed diagrams identifying the 13 different color elements of a dial and input time picker.](img/specs-11.png)

Dial and input time picker color roles used for light and dark themes:

1. Primary
2. Primary
3. On surface
4. Surface container lowest
5. Primary container
6. On primary container
7. Surface container lowest
8. On surface variant
9. Surface container lowest
10. On surface
11. Primary
12. On surface variant
13. Primary

## States

![Digram showing the 4 interactive states of a time picker, in both light theme and dark theme.](img/specs-12.png)

States for scroll (default), text input, and AM/PM buttons:

1. Enabled
2. Hovered
3. Focused
4. Pressed
5. Disabled
6. Error

![Digram showing the 3 interactive states of a time picker’s clock dials, in both light and dark theme.](img/specs-13.png)

States for clock dials:

1. Enabled
2. Hovered
3. Focused

## Measurements

### Inline time picker (input & scroll)

![Diagram of scroll time picker measurements.](img/specs-14.png)

Scroll time picker padding and size measurements

### Modal time picker (input & scroll)

![Diagram of input time picker measurements.](img/specs-15.png)

Input time picker padding and size measurements

### Dial time picker (vertical)

![Diagram of vertical dial time picker measurements.](img/specs-16.png)

Vertical dial time picker padding and size measurements

### Dial time picker (horizontal)

![Diagram of horizontal dial time picker measurements.](img/specs-17.png)

Horizontal dial time picker padding and size measurements

## Baseline

### Tokens & specs

Select a token set to view in the table's menu. Baseline time picker token sets are organized into dial and input sets. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens)

[tokens: md.comp.time-pickers, md.comp.time-input, md.comp.time-picker]

## Configurations

Vertical and horizontal orientation for dial time picker is the same for expressive and baseline.

#### 24-hour dial time picker

![2 24-hour baseline time picker dials with vertical and horizontal layouts.](img/specs-18.png)

1. 24h dial in vertical layout (default on mobile)
2. 24h dial in horizontal layout

#### 12-hour and 24-hour input time pickers

![Compare 12-hour and 24-hour baseline time picker inputs.](img/specs-19.png)

1. 12h input
2. 24h input

### Anatomy

#### Input time picker

![Diagram identifying the 10 elements of a baseline input time picker.](img/specs-20.png)

1. Headline
2. Time input field separator
3. Container
4. Period selector container
5. Period selector label text
6. Text buttons
7. Icon button
8. Time input field supporting text
9. Time input field label text
10. Time input field container

#### Dial time picker

![Diagram identifying the 14 elements of a baseline dial time picker.](img/specs-21.png)

1. Headline
2. Time selector separator
3. Container
4. Period selector container
5. Period selector label text
6. Clock dial selector center
7. Clock dial selector track
8. Text buttons
9. Icon button
10. Clock dial selector container
11. Clock dial label text
12. Clock dial container
13. Time selector label text
14. Time selector container

### Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

#### Input time picker color

![Side-by-side light and dark diagrams indicating the 13 different color elements of a time picker input.](img/specs-22.png)

Input time picker color roles used for light and dark themes:

1. On surface variant
2. On surface
3. Surface container highest
4. On surface
5. Tertiary container
6. On tertiary container
7. Surface container high
8. Outline
9. On surface
10. Primary
11. On surface variant
12. On primary container
13. Primary container

#### Dial time picker color

![Side-by-side light and dark diagrams identifying the 17 different color elements of a baseline dial time picker.](img/specs-23.png)

Dial time picker color roles used for light and dark themes:

1. On surface variant
2. On surface
3. Surface container highest
4. On surface
5. Tertiary container
6. On tertiary container
7. Surface container high
8. Outline
9. On surface
10. Primary
11. On primary
12. Primary
13. On surface variant
14. On surface
15. Surface container highest
16. On primary container
17. Primary container

### States

![Digram showing the 4 interactive states of a time picker, in both light theme and dark theme.](img/specs-24.png)

1. Enabled
2. Hover
3. Focus
4. Pressed

[States specs can be found in the token module above](https://m3.material.io/components/time-pickers/specs#2ccd9809-9246-4667-85fa-7747f4ac7349)

### Measurements

#### Input time picker

![Diagram of time picker input measurements.](img/specs-25.png)

Time picker input padding and size measurements

| Element                    | Attribute          | Value   |
| -------------------------- | ------------------ | ------- |
| Container                  | Width              | Dynamic |
| Container                  | Height             | Dynamic |
| Container                  | Headline alignment | Left    |
| Container                  | Top/bottom padding | 24dp    |
| Container                  | Left/right padding | 24dp    |
| Time input field container | Width              | 96dp    |
| Time input field container | Height             | 72dp    |
| Period selector container  | Width              | 52dp    |
| Period selector container  | Height             | 72dp    |

#### Dial time picker (vertical)

![Diagram of baseline vertical dial time picker measurements.](img/specs-26.png)

Vertical dial time picker padding and size measurements

| Element                    | Attribute                  | Value   |
| -------------------------- | -------------------------- | ------- |
| Container                  | Width                      | Dynamic |
| Container                  | Height                     | Dynamic |
| Container                  | Headline alignment         | Left    |
| Container                  | Top/bottom padding         | 24dp    |
| Container                  | Left/right padding         | 24dp    |
| Time selector container    | Width                      | 96dp    |
| Time selector container    | Width (24h vertical)       | 114dp   |
| Time selector container    | Height                     | 80dp    |
| Period selector container  | Width (vertical layout)    | 52dp    |
| Period selector container  | Height (vertical layout)   | 80dp    |
| Period selector container  | Width (horizontal layout)  | 216dp   |
| Period selector container  | Height (horizontal layout) | 38dp    |
| Clock dial container       | Size                       | 256dp   |
| Clock dial selector handle | Size                       | 48dp    |
| Clock dial selector center | Size                       | 8dp     |
| Clock dial selector track  | Width                      | 2dp     |

#### Dial time picker (horizontal)

![Diagram of baseline horizontal dial time picker measurements.](img/specs-27.png)

Horizontal dial time picker padding and size measurements

| Element                    | Attribute                  | Value   |
| -------------------------- | -------------------------- | ------- |
| Container                  | Width                      | Dynamic |
| Container                  | Height                     | Dynamic |
| Container                  | Headline alignment         | Left    |
| Container                  | Top/bottom padding         | 24dp    |
| Container                  | Left/right padding         | 24dp    |
| Time selector container    | Width                      | 96dp    |
| Time selector container    | Width (24h vertical)       | 114dp   |
| Time selector container    | Height                     | 80dp    |
| Period selector container  | Width (vertical layout)    | 52dp    |
| Period selector container  | Height (vertical layout)   | 80dp    |
| Period selector container  | Width (horizontal layout)  | 216dp   |
| Period selector container  | Height (horizontal layout) | 38dp    |
| Clock dial container       | Size                       | 256dp   |
| Clock dial selector handle | Size                       | 48dp    |
| Clock dial selector center | Size                       | 8dp     |
| Clock dial selector track  | Width                      | 2dp     |
