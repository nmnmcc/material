---
title: Loading indicator
description: The loading indicator morphs through Material shapes to show a short wait.
category: Communication
module: LoadingIndicator
demo: loading-indicator
order: 3
---

# Loading indicator

`LoadingIndicator` is a view function: it keeps no state. Draw it while your
component waits and remove it when the content arrives. It sends no messages.

::Example{id="loading-indicator/basic"}

## Contained

`contained: true` puts the indicator on a circular container, so it stands out
over content such as a list being refreshed. Without it the shape sits on
whatever is behind it.

## Determinate

With `progress`, from 0 to 1, the indicator stops spinning and draws a circle
that morphs into a soft burst as the value grows: the form pull-to-refresh
uses, where `progress` follows how far the user has pulled.

::Example{id="loading-indicator/determinate"}

## Size

The indicator is 48dp. `--md-loading-indicator-size` resizes it from 24dp to
240dp; the shape keeps its share of the container.

```ts
LoadingIndicator(h, { label: "Loading photos" }).style({ "--md-loading-indicator-size": "96px" })
```

## Behaviour

- Indeterminate, it morphs through seven shapes every 650ms while it turns,
  until you remove it.
- With reduced motion the shape holds and pulses instead.

## Accessibility

- The root has `role="progressbar"`, named by `label` ("Loading" by default).
- Only a determinate indicator has `aria-valuenow`, as a percentage.
- The indicator is not focusable and takes no keys.

## Best practices

- Use it for waits under five seconds; for longer tasks with known progress,
  use a progress indicator.
- Give a `label` that says what is loading.
- Show one at a time, in place of the content that is coming.
