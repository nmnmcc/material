---
"@nmnmcc/material": minor
---

`TimePickerDialog` lays out its dial to fit the window, as the time picker guidelines ask: without an `orientation` it is horizontal in a landscape window and vertical in a portrait one, as Compose's `TimePickerDefaults.layoutType()` does. A short window no longer cuts off or scrolls the vertical dial. Pass `orientation` to keep a fixed layout.
