---
"@nmnmcc/material": minor
---

The full-screen `Dialog` gains its bottom action bar: buttons in the new `actionBar` slot sit at the end of a 56dp bar across the dialog, on surface, which rises to level 2 while content scrolls under it. `DockedDatePicker` and `DatePicker` buttons with a keyboard shortcut now show it in a plain tooltip, such as "Previous year (Shift+Page up)", which screen readers also read as the button's description. Shift+Y opens the modal `DatePicker`'s year list, and Shift+M and Shift+Y now work from a focused day in `DockedDatePicker`, where focus lands when the calendar opens.
