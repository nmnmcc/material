---
title: Text fields
description: Text fields let people enter and edit text, filled or outlined, on one line or several.
category: Text input
module: TextField
demo: text-fields
order: 1
---

# Text fields

`TextField` is a view function on the kit's `Field`: your component owns the
value and stores what `onUpdate(value)` reports, so the field never disagrees
with your model. The kit tracks focus. Every field takes a `key`, which
tells sibling fields apart.

::Example{id="text-field/basic"}

## Styles

`style: "filled"` (the default) draws a container with an active indicator
under it; `"outlined"` draws an outline whose notch holds the floating label.
Filled fields stand out in sparse forms, outlined ones keep long forms light.
Use one style throughout a form.

::Example{id="text-field/styles"}

## Icons and icon buttons

`leading` and `trailing` take an icon name for a decorative icon, or an
action `{ icon, label, onPress }` for an icon button, such as "Clear". An
action with `pressed` is a toggle button, as for showing a password: you own
the value and swap `type` yourself.

::Example{id="text-field/icons"}

## Prefix, suffix and counter

`prefix` and `suffix` put fixed text around the value, such as a currency
sign or a domain; `prefixLabel` and `suffixLabel` say what assistive
technology should read for them. `maxLength` limits the length and shows a
counter, unless `counter: false`.

::Example{id="text-field/affixes"}

## Errors

`error: true` marks the field invalid: the outline or indicator turns to the
error color, a trailing icon gives way to an error icon, and `errorText`
replaces the supporting text. Decide when to judge the value in your update;
`onBlur` tells you when the user leaves the field, which is usually the right
moment.

::Example{id="text-field/validation"}

## Multi-line

`multiline: true` draws a `<textarea>` that grows with its text from `rows`
to `maxRows` lines, then scrolls. `fullWidth: true` fills the container
instead of the default 210dp.

::Example{id="text-field/multiline"}

## Input types

`type` takes `text`, `email`, `password`, `number`, `search`, `tel`, `url`
and the date and time types. Date and time fields always float their label,
because the browser draws the format in the field, and show the browser's
picker as their trailing button. `inputMode`, `autocomplete`, `name`,
`pattern`, `min`, `max` and `step` pass through to the native control.

```ts
TextField(h, {
  key: "due",
  label: "Due date",
  type: "date",
  value: model.due,
  onUpdate: (due) => Message.UpdatedDue({ due })
})
```

## Disabled and read-only

`disabled: true` dims the field and removes it from the tab order.
`readOnly: true` keeps it focusable and selectable but not editable, for a
value the user may copy.

## Accessibility

- The visible `label` names the control. A field without one, such as a
  search box with an icon, needs `ariaLabel`.
- The supporting text, prefix, suffix and counter describe the control. An
  error is announced as an alert, and the control gets `aria-invalid`.
- `required: true` sets `required` on the control; the asterisk after the
  label is hidden from assistive technology.
- Icon buttons in the field have their `label` as their name, and a toggle
  reports `aria-pressed`.

| Keys                     | Action                                              |
| ------------------------ | --------------------------------------------------- |
| :Kbd[Tab]                | Move to the field and to its icon buttons, in order |
| :Kbd[Enter], :Kbd[Space] | Press a focused icon button                         |

## Best practices

- Always give a visible label; a placeholder is not a label.
- Explain the format in the supporting text before the user errs, and say
  how to fix it in the error text.
- Validate on blur or on submit, not on every key.
- Pick the matching `type` and `autocomplete`, so phones show the right
  keyboard and browsers can fill the field.
