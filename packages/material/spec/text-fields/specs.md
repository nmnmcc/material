# Text fields: Specs

## Tokens & specs

Browse the component elements, attributes, tokens, and their values. [Learn about design tokens](https://m3.material.io/foundations/design-tokens/overview)

[tokens: md.comp.text-fields, md.comp.outlined-text-field, md.comp.filled-text-field, md.comp.outlined-select, md.comp.filled-select, md.comp.filled-autocomplete, md.comp.outlined-autocomplete]

## Filled text field

![Diagram of a filled text field indicating the 10 parts of its anatomy.](img/specs-00.png)

1. Container
2. Leading icon (optional)
3. Label text in empty field
4. Label text in populated field
5. Trailing icon (optional)
6. Focused active Indicator
7. Caret
8. Input text
9. Supporting text (optional)
10. Enabled active indicator

### Filled text field color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

![Diagram of a filled text field indicating its color mappings. ](img/specs-01.png)

Filled text field color roles used for light and dark schemes:

1. Surface container highest
2. On surface variant
3. On surface variant
4. Primary
5. On surface variant
6. Primary
7. Primary
8. On surface
9. On surface variant
10. On surface

### Filled text field states

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states/overview)

![Side by side view of empty and populated filled text fields across different states, showing the differences between enabled, focused, hovered, and disabled. ](img/specs-02.png)

1. Enabled (empty)
2. Focused (empty)
3. Hovered (empty)
4. Disabled (empty)
5. Enabled (populated)
6. Focused (populated)
7. Hovered (populated)
8. Disabled (populated)

### Filled text field error states

Error states are visual representations used to communicate the status of a component or interactive element. An error message can display instructions on how to fix it. Error messages are displayed below the text field as supporting text until fixed.

![Side by side view of empty and populated filled text fields across different error states, showing the differences between enabled, focused, hovered. ](img/specs-03.png)

1. Enabled (empty)
2. Focused (empty)
3. Hovered (empty)
4. Enabled (populated)
5. Focused (populated)
6. Hovered (populated)

### Filled text field measurements

![Diagram showing layout values and paddings for filled text fields without icons. ](img/specs-04.png)

Padding and size measurements without icons

![Diagram showing layout values and paddings for outlined text fields with leading and trailing icons. ](img/specs-05.png)

Padding and size measurements with icons

![A diagram showing layout values and paddings for supporting text, and supporting text in combination with a character count. ](img/specs-06.png)

Padding and size measurements with supporting text and character count

| Attribute                                             | Value               |
| ----------------------------------------------------- | ------------------- |
| Default container height                              | 56dp                |
| Label alignment (unpopulated)                         | Vertically centered |
| Top/bottom padding                                    | 8dp                 |
| Left/right padding without icons                      | 16dp                |
| Left/right padding with icons                         | 12dp                |
| Icon alignment                                        | Vertically centered |
| Padding between icons and text                        | 16dp                |
| Supporting text and character counter top padding     | 4dp                 |
| Padding between supporting text and character counter | 16dp                |
| Target size                                           | 56dp                |

### Filled text field configurations

![Side by side view of filled text fields in different configurations.](img/specs-07.png)

Empty and populated filled text fields with:

1. Supporting text
2. Trailing icon
3. Leading icon
4. Leading and trailing icons
5. Prefix
6. Suffix
7. Multi-line text field

## Outlined text field

![Diagram of an outlined text field indicating the 9 parts of its anatomy](img/specs-08.png)

1. Enabled container outline
2. Leading icon (optional)
3. Label text in empty field
4. Label text in populated field
5. Trailing icon (optional)
6. Focused container outline
7. Caret
8. Input text
9. Supporting text (optional)

### Outlined text field color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

![Diagram of an outlined text field indicating its color mappings ](img/specs-09.png)

Outlined text field color roles used for light and dark schemes:

1. Outline
2. On surface variant
3. On surface variant
4. Primary
5. On surface variant
6. Primary
7. Primary
8. On surface
9. On surface variant

### Outlined text field states

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](https://m3.material.io/m3/pages/interaction-states/overview)

![Side by side view of empty and populated outlined text fields across different states, showing the differences between enabled, focused, hovered, and disabled. ](img/specs-10.png)

1. Enabled (empty)
2. Focused (empty)
3. Hovered (empty)
4. Disabled (empty)
5. Enabled (populated)
6. Focused (populated)
7. Hovered (populated)
8. Disabled (populated)

### Outlined text field error states

Error states are visual representations used to communicate the status of a component or interactive element. An error message can display instructions on how to fix it. Error messages are displayed below the text field as supporting text until fixed.

![Side by side view of empty and populated filled text fields across different error states, showing the differences between enabled, focused, hovered. ](img/specs-11.png)

1. Enabled (empty)
2. Focused (empty)
3. Hovered (empty)
4. Enabled (populated)
5. Focused (populated)
6. Hovered (populated)

### Outlined text field measurements

![A diagram showing layout values and paddings for outlined text fields without icons. ](img/specs-12.png)

Padding and size measurements without icons

![A diagram showing layout values and paddings for outlined text fields with leading and trailing icons. ](img/specs-13.png)

Padding and size measurements with icons

![A diagram showing layout values and paddings for supporting text, and supporting text in combination with a character count. ](img/specs-14.png)

Padding and size measurements with supporting text and character count

| Attribute                                             | Value               |
| ----------------------------------------------------- | ------------------- |
| Container height                                      | 56dp                |
| Left/right padding without icons                      | 16dp                |
| Left/right padding with icons                         | 12dp                |
| Padding between icons and text                        | 16dp                |
| Icon alignment                                        | Vertically centered |
| Supporting text and character counter top padding     | 4dp                 |
| Padding between supporting text and character counter | 16dp                |
| Label alignment                                       | Vertically centered |
| Left/right padding populated label text               | 4dp                 |
| Target size                                           | 56dp                |

### Outlined text field configurations

![A side by side view of outlined text fields in different configurations.](img/specs-15.png)

Empty and populated outlined text fields with:

1. Supporting text
2. Trailing icon
3. Leading icon
4. Leading and trailing icons
5. Prefix
6. Suffix
7. Multi-line text field
