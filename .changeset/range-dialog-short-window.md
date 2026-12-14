---
"@nmnmcc/material": patch
---

`DateRangePickerDialog` goes full-screen only in a compact window (narrower than 600dp), as the guidelines' breakpoints are window widths. A medium or expanded window that is too short for the 696dp dialog now keeps the dialog and shortens it, its months scrolling, instead of covering the screen. The range picker's hidden weekday headers no longer stretch the dialog's viewport, so the dialog can no longer be scrolled out of view.
