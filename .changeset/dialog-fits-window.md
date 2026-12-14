---
"@nmnmcc/material": patch
---

`Dialog` now fits windows smaller than its 560dp limits. A basic dialog in a window narrower than 608dp keeps 24dp from each side and wraps its text, where it used to overflow the right edge. In a short window the dialog shrinks to keep 24dp above and below, and its body scrolls with the actions in view, where it used to run off the bottom with the actions out of reach.
