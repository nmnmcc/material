---
"@nmnmcc/material": patch
---

`PlainTooltip` now follows the `md.comp.plain-tooltip` size tokens. It is at least 40dp wide and at most 56dp tall, which is three lines of text. Text that runs past the third line ends in an ellipsis instead of growing the tooltip. The trigger's accessible description still carries the whole text.
